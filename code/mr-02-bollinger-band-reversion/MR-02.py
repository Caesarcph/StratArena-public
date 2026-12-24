import pandas as pd
import numpy as np

STRATEGY = {'id': 'MR-02',
 'name': 'Bollinger Band Reversion',
 'mode': 'single',
 'tags': ['Mean Reversion', 'Volatility'],
 'summary': 'Buy a lower-band touch when bandwidth is above its recent average.',
 'description': 'Uses closing-price Bollinger bands and a bandwidth filter. The stop follows '
                'the current lower band; it is not a fixed loss from the entry price.',
 'bestOn': 'Range-bound markets',
 'frequency': 'Daily',
 'assetClasses': ['Index', 'Commodity', 'FX'],
 'holdingPeriod': 'Days',
 'instruments': ['SPY', 'GLD', 'USO', 'EURUSD=X'],
 'pseudocode': {'Entry': ['Close≤lower band AND bandwidth>its moving average.'],
                'Exit': ['Close≥middle, holding age≥10 observations, or close<0.97×current '
                         'lower band.'],
                'Indicators': ['SMA20 ±2 sample standard deviations; '
                               'bandwidth=(upper−lower)/middle, compared with its 20-row '
                               'SMA.'],
                'Inputs': ['period=20, num_std=2, max_hold=10; decisions start at row 40 with '
                           'defaults.'],
                'Position sizing': ['100% long or cash.']},
 'notes': ['Above-average bandwidth need not be rising. Two-standard-deviation bands do not '
           'guarantee 95% price coverage.'],
 'updated': '2025-06-01',
 'recommendedCompare': ['SPY', 'GLD']}


def generate_signals(prices, config=None):
    config = config or {}
    period = int(config.get("period", 20))
    num_std = float(config.get("num_std", 2.0))
    max_hold = int(config.get("max_hold", 10))

    close = prices.copy()

    # Calculate Bollinger Bands
    middle = close.rolling(period).mean()
    std = close.rolling(period).std()
    upper = middle + num_std * std
    lower = middle - num_std * std

    # Bandwidth for volatility filter
    bandwidth = (upper - lower) / middle
    bandwidth_ma = bandwidth.rolling(20).mean()
    vol_expansion = bandwidth > bandwidth_ma

    signal = pd.Series(0.0, index=close.index)
    entry_idx = None

    for i in range(period + 20, len(close)):
        prev_signal = signal.iloc[i - 1]

        # No position - check entry
        if prev_signal == 0:
            # Enter long when price touches lower band and volatility expanding
            if close.iloc[i] <= lower.iloc[i] and vol_expansion.iloc[i]:
                signal.iloc[i] = 1.0
                entry_idx = i
            else:
                signal.iloc[i] = 0.0

        # Holding long position
        else:
            hold_days = i - entry_idx if entry_idx else 0

            # Exit conditions
            if close.iloc[i] >= middle.iloc[i]:  # Revert to middle band
                signal.iloc[i] = 0.0
            elif hold_days >= max_hold:  # Max holding period
                signal.iloc[i] = 0.0
            elif close.iloc[i] < lower.iloc[i] * 0.97:  # Stop loss (3% below lower)
                signal.iloc[i] = 0.0
            else:
                signal.iloc[i] = 1.0

    return signal.fillna(0.0)


# ---------------------------------------------------------------------------
# Runner added by Quant Arena (https://quantarenas.com/code/) so this file works on its own.
#
#   pip install pandas numpy yfinance
#   python MR-02.py SPY              # downloads daily prices with yfinance
#   python MR-02.py prices.csv       # daily Date and Close; include Open, High, Low for OHLC rules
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
