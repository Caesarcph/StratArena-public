import pandas as pd
import numpy as np

STRATEGY = {'id': 'MOM-11',
 'name': 'Momentum Crash Protection',
 'mode': 'single',
 'tags': ['Momentum', 'Risk Management', 'Crash Protection'],
 'summary': 'Reduces long exposure when the underlying momentum rule experiences a drawdown.',
 'description': 'The drawdown tracker follows a hypothetical long-or-cash momentum rule on '
                'the same instrument. Its equity curve measures the stress of that baseline '
                'for position sizing.',
 'bestOn': 'Single-asset momentum with exposure scaled by baseline losses',
 'frequency': 'Daily',
 'assetClasses': ['Index', 'Commodity', 'FX'],
 'holdingPeriod': 'Weeks to months',
 'instruments': ['SPY', 'GLD', 'USO', 'EURUSD=X'],
 'pseudocode': {'Entry': ['After the 272-row warmup, positive momentum and baseline drawdown '
                          'of 10% or less set the target to 100%.'],
                'Exit': ['Go to cash if current momentum is zero or negative, or if baseline '
                         'drawdown is greater than 20%.'],
                'Indicators': ["Accumulate the instrument's daily returns on rows where prior "
                               'momentum was positive. Measure drawdown from that baseline '
                               "equity curve's highest level so far."],
                'Inputs': ['Default momentum lookback 252 sessions, first drawdown threshold '
                           '10%, severe threshold 20% and lower exposure at the severe '
                           'threshold 50%.'],
                'Position sizing': ['For positive momentum and a drawdown above 10% through '
                                    '20%, scale linearly from 100% to 50%.']},
 'notes': ['The site evaluates each instrument separately and applies the daily target to the '
           'next available return interval.',
           'The legacy recovery_pct setting has no effect. Exposure can rise again as the '
           'same momentum and drawdown conditions improve.',
           'The Pine example uses a 0.1% equity gap before rebalancing a nonzero target.'],
 'updated': '2026-01-12',
 'recommendedCompare': ['SPY', 'GLD']}


def generate_signals(prices, config=None):
    config = config or {}

    mom_lookback = int(config.get("mom_lookback", 252))
    dd_threshold = float(config.get("dd_threshold", 0.10))
    severe_dd = float(config.get("severe_dd", 0.20))
    scale_factor = float(config.get("scale_factor", 0.5))
    recovery_pct = float(config.get("recovery_pct", 0.5))

    close = prices.copy()
    n = len(close)

    # Calculate momentum
    momentum = close.pct_change(mom_lookback)

    # Create a "momentum equity" - cumulative performance of momentum strategy
    # This tracks how momentum itself is doing
    mom_signal = (momentum > 0).astype(float)
    returns = close.pct_change()
    mom_returns = mom_signal.shift(1) * returns

    mom_equity = (1 + mom_returns.fillna(0)).cumprod()

    # Calculate momentum drawdown
    mom_peak = mom_equity.expanding().max()
    mom_drawdown = (mom_equity - mom_peak) / mom_peak

    signal = pd.Series(0.0, index=close.index)

    warmup = mom_lookback + 20

    for i in range(warmup, n):
        curr_mom = momentum.iloc[i]
        curr_dd = mom_drawdown.iloc[i]

        if pd.isna(curr_mom) or pd.isna(curr_dd):
            signal.iloc[i] = signal.iloc[i - 1]
            continue

        # Base signal from momentum
        if curr_mom <= 0:
            # Negative momentum - no position
            signal.iloc[i] = 0.0
            continue

        # Positive momentum - apply crash protection
        if curr_dd < -severe_dd:
            # Severe drawdown - exit completely
            signal.iloc[i] = 0.0
        elif curr_dd < -dd_threshold:
            # Moderate drawdown - scale down
            # Linear scaling from 1.0 at threshold to scale_factor at severe
            dd_range = severe_dd - dd_threshold
            dd_excess = abs(curr_dd) - dd_threshold
            scale = 1.0 - (1.0 - scale_factor) * (dd_excess / dd_range)
            signal.iloc[i] = max(scale_factor, min(1.0, scale))
        else:
            # No significant drawdown - full position
            signal.iloc[i] = 1.0

    return signal.fillna(0.0)


# ---------------------------------------------------------------------------
# Runner added by Quant Arena (https://quantarenas.com/code/) so this file works on its own.
#
#   pip install pandas numpy yfinance
#   python MOM-11.py SPY              # downloads daily prices with yfinance
#   python MOM-11.py prices.csv       # daily Date and Close; include Open, High, Low for OHLC rules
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
