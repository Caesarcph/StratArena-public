import pandas as pd
import numpy as np

STRATEGY = {'id': 'REG-14',
 'name': 'Volatility Regime Switch',
 'mode': 'single',
 'tags': ['Regime', 'Volatility', 'Adaptive'],
 'summary': 'Sizes positions from both realized-volatility rank and the 50-day price trend.',
 'description': 'This rule combines a realized-volatility percentile with a fixed '
                'closing-price SMA. The volatility regime and trend jointly determine the '
                'daily exposure.',
 'bestOn': 'Markets with volatility clustering',
 'frequency': 'Daily',
 'assetClasses': ['Index', 'Commodity', 'FX'],
 'holdingPeriod': 'Days to weeks',
 'instruments': ['SPY', 'GLD', 'USO', 'EURUSD=X'],
 'pseudocode': {'Entry': ['Below the low percentile, target 100% in an uptrend or 50% '
                          'otherwise.',
                          'Between thresholds, including equality, target 75% in an uptrend '
                          'or 25% otherwise.'],
                'Exit': ['Above the high percentile, target cash. Carry the prior target if '
                         'volatility rank is missing.'],
                'Indicators': ['Volatility is the sample standard deviation of vol_lookback '
                               'daily returns multiplied by √252. Rank is the share of the '
                               'rolling volatility window strictly below the current value.',
                               'Trend is up when the close strictly exceeds the 50-day SMA.'],
                'Inputs': ['vol_lookback = 20, percentile_window = 252, low_percentile = 50, '
                           'high_percentile = 80. The trend SMA is fixed at 50 days.'],
                'Position sizing': ['0%, 25%, 50%, 75% or 100% long.']},
 'notes': ['The rule can retain partial long exposure even when the trend test fails, '
           'depending on the volatility rank.'],
 'updated': '2026-01-11',
 'recommendedCompare': ['SPY', 'GLD']}


def generate_signals(prices, config=None):
    config = config or {}
    vol_lookback = int(config.get("vol_lookback", 20))
    percentile_window = int(config.get("percentile_window", 252))
    low_percentile = float(config.get("low_percentile", 50))
    high_percentile = float(config.get("high_percentile", 80))

    close = prices.copy()
    n = len(close)

    # Calculate realized volatility
    returns = close.pct_change()
    vol = returns.rolling(vol_lookback).std() * np.sqrt(252)

    # Calculate volatility percentile
    def percentile_rank(x):
        if len(x) < 20:
            return 50
        current = x.iloc[-1]
        return (x < current).sum() / len(x) * 100

    vol_percentile = vol.rolling(percentile_window).apply(percentile_rank, raw=False)

    # Also use trend as confirmation
    ma = close.rolling(50).mean()
    uptrend = close > ma

    signal = pd.Series(0.0, index=close.index)

    warmup = max(vol_lookback, percentile_window, 50)

    for i in range(warmup, n):
        curr_pct = vol_percentile.iloc[i]
        in_uptrend = uptrend.iloc[i]

        if pd.isna(curr_pct):
            signal.iloc[i] = signal.iloc[i - 1]
            continue

        # Regime-based position sizing
        if curr_pct < low_percentile:
            # Low vol regime: full position if uptrend
            if in_uptrend:
                signal.iloc[i] = 1.0
            else:
                signal.iloc[i] = 0.5  # Partial position even in downtrend
        elif curr_pct > high_percentile:
            # High vol regime: exit or minimal
            signal.iloc[i] = 0.0
        else:
            # Medium vol: follow trend
            if in_uptrend:
                signal.iloc[i] = 0.75
            else:
                signal.iloc[i] = 0.25

    return signal.fillna(0.0)


# ---------------------------------------------------------------------------
# Runner added by Quant Arena (https://quantarenas.com/code/) so this file works on its own.
#
#   pip install pandas numpy yfinance
#   python REG-14.py SPY              # downloads daily prices with yfinance
#   python REG-14.py prices.csv       # daily Date and Close; include Open, High, Low for OHLC rules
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
