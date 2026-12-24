import pandas as pd
import numpy as np

STRATEGY = {'id': 'MOM-06',
 'name': 'Residual Momentum',
 'mode': 'single',
 'tags': ['Momentum', 'Statistical'],
 'summary': 'Trade momentum of returns demeaned by their own trailing average.',
 'description': 'Residual Momentum is the historical label. This single-series rule does not '
                'load SPY or estimate beta: it subtracts a 60-observation mean from each '
                'return, then sums earlier demeaned returns.',
 'bestOn': 'Assets with distinct factor exposures',
 'frequency': 'Daily',
 'assetClasses': ['Commodity', 'FX'],
 'holdingPeriod': 'Weeks',
 'instruments': ['GLD', 'USO', 'EURUSD=X'],
 'pseudocode': {'Entry': ['Long when the residual sum is positive and indicator history is '
                          'available.'],
                'Exit': ['Cash when the sum is nonpositive or unavailable.'],
                'Indicators': ['r=one-row close return; residual=r−SMA60(r). Sum '
                               'momentum_lookback−skip_period residuals after shifting them '
                               'skip_period rows.'],
                'Inputs': ['momentum_lookback=252, skip_period=21; trailing mean fixed 60; '
                           'beta_window=252 is accepted but unused.'],
                'Position sizing': ['100% long or cash.']},
 'notes': ['Default full indicator history first exists at zero-based row 311. This proxy '
           'does not remove market exposure or establish alpha.'],
 'updated': '2025-06-01',
 'recommendedCompare': ['GLD', 'USO']}


def generate_signals(prices, config=None):
    """
    For single-asset mode, we compare the asset's residual momentum to zero.
    Uses SPY as the market benchmark internally.
    """
    config = config or {}
    beta_window = int(config.get("beta_window", 252))
    momentum_lookback = int(config.get("momentum_lookback", 252))
    skip_period = int(config.get("skip_period", 21))

    close = prices.copy()
    n = len(close)

    # Calculate returns
    returns = close.pct_change()

    # For single asset mode, we need a market benchmark
    # This strategy works best when prices is NOT SPY itself
    # Calculate a simple momentum as fallback if can't compute residual

    # Rolling beta and residual calculation
    residuals = pd.Series(0.0, index=close.index)

    # Use simple momentum as approximation since we only have one asset
    # The "residual" is approximated by excess return over trailing mean
    trailing_mean = returns.rolling(60).mean()
    residuals = returns - trailing_mean

    # Cumulative residual momentum (skip most recent month)
    shifted_residuals = residuals.shift(skip_period)
    residual_momentum = shifted_residuals.rolling(momentum_lookback - skip_period).sum()

    signal = pd.Series(0.0, index=close.index)

    for i in range(momentum_lookback, n):
        # Buy when residual momentum is positive
        if residual_momentum.iloc[i] > 0:
            signal.iloc[i] = 1.0
        else:
            signal.iloc[i] = 0.0

    return signal.fillna(0.0)


# ---------------------------------------------------------------------------
# Runner added by Quant Arena (https://quantarenas.com/code/) so this file works on its own.
#
#   pip install pandas numpy yfinance
#   python MOM-06.py SPY              # downloads daily prices with yfinance
#   python MOM-06.py prices.csv       # daily Date and Close; include Open, High, Low for OHLC rules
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
