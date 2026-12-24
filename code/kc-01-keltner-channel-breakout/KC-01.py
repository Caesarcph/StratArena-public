import pandas as pd
import numpy as np

STRATEGY = {'id': 'KC-01',
 'name': 'Keltner Channel Breakout',
 'mode': 'single',
 'input': 'ohlc',
 'tags': ['Trend', 'Breakout', 'Channel'],
 'summary': 'Trades closing-price breakouts from a Keltner channel and exits across its '
            'midline.',
 'description': 'The channel centers on a closing-price EMA and uses a simple average of OHLC '
                'true range for its width. Outside-band signals take precedence over midline '
                'exits.',
 'bestOn': 'SPY 3Y Trend Score Top5',
 'frequency': 'Daily',
 'assetClasses': ['Index', 'Commodity', 'FX'],
 'holdingPeriod': 'Days to weeks',
 'instruments': ['SPY', 'GLD', 'USO', 'EURUSD=X'],
 'pseudocode': {'Entry': ['Close above the upper band sets the long target. Below the lower '
                          'band, set a short target if allow_short is enabled or go flat '
                          'otherwise.'],
                'Exit': ['Within the outer bands, exit a long below the EMA and exit a short '
                         'above it. At the EMA the prior target carries forward.'],
                'Indicators': ['Middle = EMA of closes. ATR = simple moving average of true '
                               'range. Upper and lower bands = middle ± multiplier × ATR.'],
                'Inputs': ['ema_period = 20, atr_period = 20, multiplier = 2, allow_short = '
                           'false.'],
                'Position sizing': ['100% long or cash by default. Optional short target '
                                    '−100%.']},
 'notes': ['A close beyond the opposite outer band can directly reverse an enabled long/short '
           'target.'],
 'updated': '2026-01-09',
 'recommendedCompare': ['SPY', 'GLD', 'USO']}


def generate_signals(prices, config=None):
    config = config or {}
    ema_period = int(config.get("ema_period", 20))
    atr_period = int(config.get("atr_period", 20))
    multiplier = float(config.get("multiplier", 2.0))
    allow_short = bool(config.get("allow_short", False))

    close = prices["Close"]
    high = prices["High"]
    low = prices["Low"]

    middle = close.ewm(span=ema_period, adjust=False).mean()
    tr = pd.concat(
        [(high - low), (high - close.shift(1)).abs(), (low - close.shift(1)).abs()],
        axis=1,
    ).max(axis=1)
    atr = tr.rolling(atr_period).mean()
    upper = middle + multiplier * atr
    lower = middle - multiplier * atr

    position = pd.Series(0.0, index=close.index)
    for idx in range(1, len(close)):
        if close.iloc[idx] > upper.iloc[idx]:
            position.iloc[idx] = 1.0
        elif close.iloc[idx] < lower.iloc[idx]:
            position.iloc[idx] = -1.0 if allow_short else 0.0
        elif position.iloc[idx - 1] == 1.0 and close.iloc[idx] < middle.iloc[idx]:
            position.iloc[idx] = 0.0
        elif (
            allow_short
            and position.iloc[idx - 1] == -1.0
            and close.iloc[idx] > middle.iloc[idx]
        ):
            position.iloc[idx] = 0.0
        else:
            position.iloc[idx] = position.iloc[idx - 1]

    return position.fillna(0.0)


# ---------------------------------------------------------------------------
# Runner added by Quant Arena (https://quantarenas.com/code/) so this file works on its own.
#
#   pip install pandas numpy yfinance
#   python KC-01.py SPY              # downloads daily prices with yfinance
#   python KC-01.py prices.csv       # daily Date and Close; include Open, High, Low for OHLC rules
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
