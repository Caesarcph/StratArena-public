import pandas as pd

STRATEGY = {'id': 'MOM-10',
 'name': 'Accelerating Momentum',
 'mode': 'single',
 'ruleVersion': 'configurable-momentum-periods-v2',
 'corrections': ['use-configured-short-momentum-period'],
 'tags': ['Momentum', 'Multi-Timeframe', 'Trend'],
 'summary': 'Uses four standardized momentum horizons to set graduated long exposure.',
 'description': 'Recent periods get more weight in the composite. A positive composite can '
                'produce a partial position even when one of the shorter horizons is '
                'negative.',
 'bestOn': 'Single-asset trend measurements across multiple horizons',
 'frequency': 'Daily',
 'assetClasses': ['Index', 'Commodity', 'FX'],
 'holdingPeriod': 'Weeks to months',
 'instruments': ['SPY', 'GLD', 'USO', 'EURUSD=X'],
 'pseudocode': {'Entry': ['After warming up, a score above the strong-entry threshold and '
                          'three positive periods sets 75%. Four positive periods and a '
                          'positive shortest return set 100% in that same branch. Otherwise a '
                          'positive score with at least two positive periods sets 50%.'],
                'Exit': ['If neither entry branch applies, a negative composite or at most '
                         'one positive period sets zero. Otherwise retain the previous '
                         'target.'],
                'Indicators': ['Divide each period return by its own trailing 63-row sample '
                               'standard deviation plus a small constant. Weight these ratios '
                               'and count the periods with positive returns.'],
                'Inputs': ['Default periods 21, 63, 126 and 252 sessions. Corresponding '
                           'weights 0.4, 0.3, 0.2 and 0.1. Strong-entry threshold 0.'],
                'Position sizing': ['Targets are cash or 50%, 75% or 100% long.']},
 'notes': ['The site evaluates each instrument separately and applies the daily target to the '
           'next available return interval.',
           'The Pine example attempts to rebalance each confirmed close. Symbol lot sizes and '
           'simulated fills can affect the realized weight.'],
 'updated': '2026-01-11',
 'recommendedCompare': ['SPY', 'GLD']}


def generate_signals(prices, config=None):
    config = config or {}

    # Momentum periods (in trading days)
    periods = config.get("periods", [21, 63, 126, 252])
    # Weights for each period (short-term gets higher weight)
    weights = config.get("weights", [0.4, 0.3, 0.2, 0.1])
    # Threshold for entry
    entry_threshold = float(config.get("entry_threshold", 0.0))
    short_period = min(periods)

    close = prices.copy()
    n = len(close)

    # Calculate returns for each period
    returns = {}
    for period in periods:
        returns[period] = close.pct_change(period)

    # Calculate weighted composite momentum score
    composite = pd.Series(0.0, index=close.index)
    for period, weight in zip(periods, weights):
        ret = returns[period].fillna(0)
        # Normalize by period volatility for comparability
        vol = ret.rolling(63).std()
        normalized = ret / (vol + 1e-10)
        composite += weight * normalized

    # Count positive momentum periods
    positive_count = pd.Series(0, index=close.index)
    for period in periods:
        positive_count += (returns[period] > 0).astype(int)

    signal = pd.Series(0.0, index=close.index)

    warmup = max(periods) + 63  # Need enough data for all periods + volatility

    for i in range(warmup, n):
        score = composite.iloc[i]
        pos_cnt = positive_count.iloc[i]
        short_ret = returns[short_period].iloc[i]

        if pd.isna(score):
            signal.iloc[i] = signal.iloc[i - 1]
            continue

        # Strong entry: all periods positive and high score
        if score > entry_threshold and pos_cnt >= 3:
            # Scale position by momentum strength
            if pos_cnt == 4 and short_ret > 0:
                signal.iloc[i] = 1.0  # Full position - all aligned
            elif pos_cnt >= 3:
                signal.iloc[i] = 0.75  # Partial position
            else:
                signal.iloc[i] = 0.5
        elif score > 0 and pos_cnt >= 2:
            # Moderate signal
            signal.iloc[i] = 0.5
        elif score < 0 or pos_cnt <= 1:
            # Exit conditions
            signal.iloc[i] = 0.0
        else:
            # Hold previous
            signal.iloc[i] = signal.iloc[i - 1]

    return signal.fillna(0.0)


# ---------------------------------------------------------------------------
# Runner added by Quant Arena (https://quantarenas.com/code/) so this file works on its own.
#
#   pip install pandas numpy yfinance
#   python MOM-10.py SPY              # downloads daily prices with yfinance
#   python MOM-10.py prices.csv       # daily Date and Close; include Open, High, Low for OHLC rules
#
# This default-parameter example does not replay the site's walk-forward fits
# or archived data. Evidence downloads replay the published run's recorded
# arithmetic and include archived source. Recomputing strategy decisions needs
# the exact original inputs, which may not be public.
# Convention, same as the site: the position decided at the close of day t earns
# the return of day t+1. Results are before trading costs. Not investment advice.
# ---------------------------------------------------------------------------
def _load_prices(source):
    import numpy as np

    if source.lower().endswith(".csv"):
        frame = pd.read_csv(source, index_col=0, parse_dates=True)
    else:
        import yfinance as yf
        try:
            frame = yf.download(source, start="2010-01-01", auto_adjust=True, progress=False)
        except Exception as error:
            raise ValueError("Could not download daily prices: " + str(error)) from error
        if not isinstance(frame, pd.DataFrame):
            raise ValueError("Expected a table of daily prices for one ticker.")
        if isinstance(frame.columns, pd.MultiIndex):
            levels = [level for level in range(frame.columns.nlevels)
                      if "Close" in frame.columns.get_level_values(level)]
            if len(levels) != 1:
                raise ValueError("Expected daily prices for one ticker.")
            frame.columns = frame.columns.get_level_values(levels[0])
    required = ["Open", "High", "Low", "Close"] if STRATEGY.get("input") == "ohlc" else ["Close"]
    if frame.columns.has_duplicates:
        raise ValueError("Expected one column per price field for one ticker.")
    missing = [name for name in required if name not in frame.columns]
    if missing:
        raise ValueError("Missing price columns: " + ", ".join(missing))
    if not isinstance(frame.index, pd.DatetimeIndex) or frame.index.hasnans or frame.index.normalize().has_duplicates:
        raise ValueError("Prices need one row per valid calendar date.")
    frame = frame.copy()
    frame[required] = frame[required].apply(pd.to_numeric, errors="raise")
    frame = frame.sort_index().dropna(subset=required)
    prices = frame[required].to_numpy(dtype=float)
    if len(frame) < 2:
        raise ValueError("Need at least two complete daily observations.")
    if not np.isfinite(prices).all() or (prices <= 0).any():
        raise ValueError("Prices must be finite and positive.")
    if source.upper().endswith("=X"):
        # Yahoo stamps a currency close with the start of its date, so the close of a day is on the next row.
        # The row of a day that is still running holds the current price; its open is the price at the start.
        today = pd.Timestamp.now("UTC").date()
        if "Open" in frame:
            frame["Close"] = frame["Close"].where(frame.index.date < today, frame["Open"])
        frame["Close"] = frame["Close"].shift(-1)
        frame = frame.dropna(subset=required)
        if "High" in required:
            frame["High"] = frame[["High", "Close"]].max(axis=1)
            frame["Low"] = frame[["Low", "Close"]].min(axis=1)
    return frame


if __name__ == "__main__":
    import sys

    try:
        prices = _load_prices(sys.argv[1] if len(sys.argv) > 1 else "SPY")
    except (OSError, TypeError, ValueError) as error:
        raise SystemExit("Input error: " + str(error)) from error
    close = prices["Close"]
    signal_input = prices if STRATEGY.get("input") == "ohlc" else close
    position = generate_signals(signal_input).reindex(close.index).ffill().fillna(0.0)
    daily = close.pct_change().fillna(0.0) * position.shift(1).fillna(0.0)
    equity = (1 + daily).cumprod()
    years = (close.index[-1].date() - close.index[0].date()).days / 365.25
    print(STRATEGY["id"], STRATEGY["name"], "|", close.index[0].date(), "to", close.index[-1].date())
    print("Total return   {:+.1%}".format(equity.iloc[-1] - 1))
    print("CAGR           {:+.1%}".format(equity.iloc[-1] ** (1 / years) - 1))
    print("Sharpe         {:.2f}".format(daily.mean() / daily.std() * 252 ** 0.5 if daily.std() else 0.0))
    print("Max drawdown   {:.1%}".format((equity / equity.cummax() - 1).min()))
    print("Days in market {:.0%}".format((position != 0).mean()))
    print("Buy and hold   {:+.1%}".format(close.iloc[-1] / close.iloc[0] - 1))
