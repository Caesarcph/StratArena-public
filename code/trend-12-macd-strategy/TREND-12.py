import pandas as pd
import numpy as np

STRATEGY = {'id': 'TREND-12',
 'name': 'MACD Strategy',
 'mode': 'single',
 'tags': ['Trend', 'Momentum'],
 'summary': 'Holds long when MACD is above its signal line.',
 'description': 'The strategy uses the relative position of the closing-price MACD and its '
                'signal line after the warm-up.',
 'bestOn': 'Trending markets',
 'frequency': 'Daily',
 'assetClasses': ['Index', 'Commodity', 'FX'],
 'holdingPeriod': 'Days',
 'instruments': ['SPY', 'GLD', 'USO', 'EURUSD=X'],
 'pseudocode': {'Entry': ['From zero-based bar slow + signal onward, set long whenever MACD '
                          'exceeds its signal line.'],
                'Exit': ['Use cash before warm-up or when MACD is at or below the signal '
                         'line.'],
                'Indicators': ['MACD = closing EMA(fast) − EMA(slow). Signal line = EMA(MACD, '
                               'signal).'],
                'Inputs': ['fast = 12, slow = 26, signal = 9.'],
                'Position sizing': ['100% long or cash.']},
 'notes': ['With defaults the first 35 bars remain flat. The rule can go long on its first '
           'eligible bar.'],
 'updated': '2025-06-01',
 'recommendedCompare': ['SPY', 'GLD']}


def generate_signals(prices, config=None):
    config = config or {}
    fast = int(config.get("fast", 12))
    slow = int(config.get("slow", 26))
    signal_period = int(config.get("signal", 9))

    close = prices.copy()

    # Calculate MACD
    ema_fast = close.ewm(span=fast, adjust=False).mean()
    ema_slow = close.ewm(span=slow, adjust=False).mean()
    macd = ema_fast - ema_slow

    # Signal line
    signal_line = macd.ewm(span=signal_period, adjust=False).mean()

    # Generate signals
    signal = pd.Series(0.0, index=close.index)
    warmup = slow + signal_period

    for i in range(warmup, len(close)):
        # MACD above signal line = bullish
        if macd.iloc[i] > signal_line.iloc[i]:
            signal.iloc[i] = 1.0
        else:
            signal.iloc[i] = 0.0

    return signal.fillna(0.0)


# ---------------------------------------------------------------------------
# Runner added by Quant Arena (https://quantarenas.com/code/) so this file works on its own.
#
#   pip install pandas numpy yfinance
#   python TREND-12.py SPY              # downloads daily prices with yfinance
#   python TREND-12.py prices.csv       # daily Date and Close; include Open, High, Low for OHLC rules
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
