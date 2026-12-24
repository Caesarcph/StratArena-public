import pandas as pd
import numpy as np

STRATEGY = {'id': 'SUPER-01',
 'name': 'Supertrend',
 'mode': 'single',
 'input': 'ohlc',
 'tags': ['Trend', 'ATR', 'Stop'],
 'summary': 'Sets trend direction from trailing bands built with EMA-smoothed true range.',
 'description': 'The backtest uses OHLC bars and measures the bands from the high–low '
                'midpoint. Full long exposure follows the uptrend state.',
 'bestOn': 'GLD 3Y Trend Score Top5',
 'frequency': 'Daily',
 'assetClasses': ['Index', 'Commodity', 'FX'],
 'holdingPeriod': 'Days to weeks',
 'instruments': ['SPY', 'GLD', 'USO', 'EURUSD=X'],
 'pseudocode': {'Entry': ['After atr_period + 3 bars, initialize as an uptrend if the close '
                          'exceeds (high + low)/2, else as a downtrend. Later a close above '
                          'the upper trailing band turns a downtrend upward.'],
                'Exit': ['A close below the lower trailing band turns an uptrend downward. '
                         'Otherwise preserve direction.'],
                'Indicators': ['ATR is an EMA of OHLC true range with span atr_period. Raw '
                               'bands are (high + low)/2 ± multiplier × ATR.',
                               'Trail or reset the bands with the previous trailing bands and '
                               'previous close.'],
                'Inputs': ['atr_period = 10, multiplier = 2.5, allow_short = false.'],
                'Position sizing': ['100% long or cash by default. Optional short target '
                                    '−100%.']},
 'notes': ['The production backtest uses the OHLC branch. The Python helper also has a '
           'separate close-only approximation.'],
 'updated': '2026-01-09',
 'recommendedCompare': ['GLD', 'SPY', 'USO']}


def generate_signals(prices, config=None):
    """
    Supertrend indicator - ATR-based trailing stop trend system.
    Uses smoothed ATR for band calculation, with proper trailing logic.
    """
    config = config or {}
    atr_period = int(config.get("atr_period", 10))
    multiplier = float(config.get("multiplier", 2.5))
    allow_short = bool(config.get("allow_short", False))

    # Handle both DataFrame (OHLC) and Series (close only) inputs
    if isinstance(prices, pd.DataFrame) and "High" in prices.columns:
        high = prices["High"]
        low = prices["Low"]
        close = prices["Close"]
        # True Range with OHLC
        tr = pd.concat(
            [(high - low), (high - close.shift(1)).abs(), (low - close.shift(1)).abs()],
            axis=1,
        ).max(axis=1)
        hl2 = (high + low) / 2
    else:
        # Approximate with close-only data
        close = prices if isinstance(prices, pd.Series) else prices["Close"]
        # Use rolling high/low to approximate range
        rolling_high = close.rolling(3).max()
        rolling_low = close.rolling(3).min()
        tr = rolling_high - rolling_low
        tr = tr.clip(lower=close.diff().abs())  # At least the daily change
        hl2 = close

    # Smoothed ATR
    atr = tr.ewm(span=atr_period, adjust=False).mean()

    n = len(close)
    if n == 0:
        return pd.Series(dtype=float)

    # Initialize arrays
    upper_band = np.zeros(n)
    lower_band = np.zeros(n)
    supertrend = np.zeros(n)
    direction = np.zeros(n)

    # First valid index
    warmup = atr_period + 3

    for i in range(warmup, n):
        # Basic bands
        basic_upper = hl2.iloc[i] + multiplier * atr.iloc[i]
        basic_lower = hl2.iloc[i] - multiplier * atr.iloc[i]

        # Final upper band (can only move down)
        if basic_upper < upper_band[i - 1] or close.iloc[i - 1] > upper_band[i - 1]:
            upper_band[i] = basic_upper
        else:
            upper_band[i] = upper_band[i - 1]

        # Final lower band (can only move up)
        if basic_lower > lower_band[i - 1] or close.iloc[i - 1] < lower_band[i - 1]:
            lower_band[i] = basic_lower
        else:
            lower_band[i] = lower_band[i - 1]

        # Determine trend direction
        if i == warmup:
            # Initialize based on price vs midpoint
            if close.iloc[i] > hl2.iloc[i]:
                direction[i] = 1
                supertrend[i] = lower_band[i]
            else:
                direction[i] = -1
                supertrend[i] = upper_band[i]
        else:
            prev_dir = direction[i - 1]

            if prev_dir == 1:  # Was in uptrend
                if close.iloc[i] < lower_band[i]:
                    direction[i] = -1
                    supertrend[i] = upper_band[i]
                else:
                    direction[i] = 1
                    supertrend[i] = lower_band[i]
            else:  # Was in downtrend
                if close.iloc[i] > upper_band[i]:
                    direction[i] = 1
                    supertrend[i] = lower_band[i]
                else:
                    direction[i] = -1
                    supertrend[i] = upper_band[i]

    # Convert to signal
    signal = pd.Series(direction, index=close.index)

    if not allow_short:
        signal = signal.clip(lower=0.0)

    return signal.fillna(0.0)


# ---------------------------------------------------------------------------
# Runner added by Quant Arena (https://quantarenas.com/code/) so this file works on its own.
#
#   pip install pandas numpy yfinance
#   python SUPER-01.py SPY              # downloads daily prices with yfinance
#   python SUPER-01.py prices.csv       # daily Date and Close; include Open, High, Low for OHLC rules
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
