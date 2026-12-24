import pandas as pd
import numpy as np

STRATEGY = {'id': 'MR-04',
 'ruleVersion': 'ou-centered-ols-v2',
 'name': 'Ornstein-Uhlenbeck Mean Reversion',
 'mode': 'single',
 'tags': ['Mean Reversion', 'Statistical'],
 'summary': 'Use a fitted mean-reversion half-life to gate OU deviation trades.',
 'description': 'Fit an intercept and lag coefficient to the previous 60 closes, excluding '
                'the decision close. Only a valid mean-reverting fit with an eligible '
                'half-life can hold a position.',
 'bestOn': 'Assets with stable mean-reversion characteristics',
 'frequency': 'Daily',
 'assetClasses': ['Index', 'Commodity', 'FX'],
 'holdingPeriod': 'Days',
 'instruments': ['SPY', 'GLD', 'USO', 'EURUSD=X'],
 'pseudocode': {'Entry': ['Valid fit, half-life within inclusive[1,30], and current z<−1.5.'],
                'Exit': ['Exit if z>−.5, the fit becomes invalid, or its half-life leaves the '
                         'allowed range.'],
                'Indicators': ['OLS slope uses matched covariance/variance normalization. For '
                               '0<b<1, theta=−log(b), mu=a/(1−b), half-life=log(2)/theta; z '
                               'uses fitted equilibrium volatility.'],
                'Inputs': ['lookback=60, entry_std=1.5, exit_std=.5, min_halflife=1, '
                           'max_halflife=30.'],
                'Position sizing': ['100% long or cash.']},
 'notes': ['The corrected OLS normalization changes prior estimates; historical evidence must '
           'identify its actual rule version. No fixed holding-time stop is implemented.'],
 'updated': '2025-06-01',
 'recommendedCompare': ['SPY', 'GLD']}


def estimate_ou_parameters(series):
    """Estimate OU parameters via OLS regression."""
    X = series.values
    n = len(X)

    if n < 10 or not np.isfinite(X).all():
        return None, None, None, None

    # Regression: X[t] = a + b * X[t-1]
    X_lag = X[:-1]
    X_curr = X[1:]

    # OLS estimation
    centered_lag = X_lag - X_lag.mean()
    var_lag = np.mean(centered_lag ** 2)

    if var_lag < 1e-10:
        return None, None, None, None

    # Use the same normalization for covariance and variance in the slope.
    b = np.mean(centered_lag * (X_curr - X_curr.mean())) / var_lag
    a = np.mean(X_curr) - b * np.mean(X_lag)

    residuals = X_curr - (a + b * X_lag)
    sigma_residual = np.std(residuals)

    # Convert to OU parameters (assuming dt = 1)
    if b <= 0 or b >= 1 or sigma_residual == 0:
        return None, None, None, None

    theta = -np.log(b)
    mu = a / (1 - b)
    sigma = sigma_residual * np.sqrt(-2 * np.log(b) / (1 - b**2))
    halflife = np.log(2) / theta

    return mu, theta, sigma, halflife


def generate_signals(prices, config=None):
    config = config or {}
    lookback = int(config.get("lookback", 60))
    entry_std = float(config.get("entry_std", 1.5))
    exit_std = float(config.get("exit_std", 0.5))
    min_halflife = float(config.get("min_halflife", 1))
    max_halflife = float(config.get("max_halflife", 30))

    close = prices.copy()
    n = len(close)

    signal = pd.Series(0.0, index=close.index)

    for i in range(lookback, n):
        window = close.iloc[i - lookback : i]

        # Estimate OU parameters
        mu, theta, sigma, halflife = estimate_ou_parameters(window)

        # Skip if parameters invalid or halflife out of range
        if mu is None or halflife is None:
            signal.iloc[i] = 0.0
            continue

        if halflife < min_halflife or halflife > max_halflife:
            signal.iloc[i] = 0.0
            continue

        # Equilibrium volatility
        sigma_eq = sigma / np.sqrt(2 * theta)

        # Current z-score
        current_z = (close.iloc[i] - mu) / sigma_eq

        prev_signal = signal.iloc[i - 1]

        # Trading logic
        if prev_signal == 0:
            if current_z < -entry_std:
                signal.iloc[i] = 1.0  # Buy undervalued
            else:
                signal.iloc[i] = 0.0
        else:
            if current_z > -exit_std:
                signal.iloc[i] = 0.0  # Exit when reverting
            else:
                signal.iloc[i] = 1.0

    return signal.fillna(0.0)


# ---------------------------------------------------------------------------
# Runner added by Quant Arena (https://quantarenas.com/code/) so this file works on its own.
#
#   pip install pandas numpy yfinance
#   python MR-04.py SPY              # downloads daily prices with yfinance
#   python MR-04.py prices.csv       # daily Date and Close; include Open, High, Low for OHLC rules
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
