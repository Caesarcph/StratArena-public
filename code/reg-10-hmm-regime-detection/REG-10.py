import pandas as pd
import numpy as np

STRATEGY = {'id': 'REG-10',
 'name': 'HMM Regime Detection',
 'mode': 'single',
 'tags': ['Regime', 'Statistical'],
 'summary': 'Classifies recent returns using two Gaussian distributions fitted to past '
            'returns.',
 'description': 'HMM Regime Detection is the historical name. The backtest sorts a trailing '
                'return sample, fits separate Gaussian distributions to the two halves and '
                'classifies the recent mean return by their relative likelihoods.',
 'bestOn': 'Markets with distinct return regimes',
 'frequency': 'Daily',
 'assetClasses': ['Index', 'Commodity', 'FX'],
 'holdingPeriod': 'Weeks',
 'instruments': ['SPY', 'GLD', 'USO', 'EURUSD=X'],
 'pseudocode': {'Entry': ['After warm-up, go long if the likelihood comparison selects the '
                          'higher-mean group.'],
                'Exit': ['Set the target to cash when the comparison selects the lower-mean '
                         'group.'],
                'Indicators': ['Sort the prior lookback daily returns. Estimate the mean and '
                               'population standard deviation of each half, flooring the '
                               'standard deviation at 0.000001.',
                               'Score the mean of the recent min(smooth_window, 20) returns '
                               'under both Gaussian distributions. Exclude the current bar '
                               'from both windows.'],
                'Inputs': ['Default: lookback = 252, smooth_window = 20 (capped at 20), two '
                           'groups.'],
                'Position sizing': ['100% long or cash.']},
 'notes': ['There is no transition model. Classification uses the higher-mean group, '
           'irrespective of whether its mean is positive.',
           'The source reads n_states but always uses two groups. The recent mean uses at '
           'most 20 bars.',
           'After warm-up, an estimation window with fewer than 50 valid returns defaults to '
           'a long target.'],
 'updated': '2025-06-01',
 'recommendedCompare': ['SPY', 'GLD']}


def estimate_hmm_params(returns, n_states=2):
    """
    Simple HMM parameter estimation using K-means-like approach.
    Returns means and stds for each state.
    """
    returns = returns.dropna().values

    if len(returns) < 50:
        return None, None

    # Initialize with quantile-based clustering
    sorted_returns = np.sort(returns)
    n = len(sorted_returns)

    # State 0: lower returns (bear), State 1: higher returns (bull)
    state_0_returns = sorted_returns[: n // 2]
    state_1_returns = sorted_returns[n // 2 :]

    means = np.array([state_0_returns.mean(), state_1_returns.mean()])
    stds = np.array([state_0_returns.std(), state_1_returns.std()])

    # Ensure stds are positive
    stds = np.maximum(stds, 1e-6)

    return means, stds


def classify_regime(returns, means, stds):
    """
    Classify current regime based on recent returns.
    Uses log-likelihood of observations under each state.
    """
    if means is None or stds is None:
        return 1  # Default to bullish

    # Recent returns
    recent = returns.iloc[-20:].mean()

    # Log-likelihood under each state
    ll_0 = -0.5 * ((recent - means[0]) / stds[0]) ** 2 - np.log(stds[0])
    ll_1 = -0.5 * ((recent - means[1]) / stds[1]) ** 2 - np.log(stds[1])

    # Return state with higher likelihood
    # State 1 is bullish (higher mean)
    if means[1] > means[0]:
        bullish_state = 1
    else:
        bullish_state = 0

    if ll_1 > ll_0:
        return 1 if bullish_state == 1 else 0
    else:
        return 1 if bullish_state == 0 else 0


def generate_signals(prices, config=None):
    config = config or {}
    lookback = int(config.get("lookback", 252))
    n_states = int(config.get("n_states", 2))
    smooth_window = int(config.get("smooth_window", 20))

    close = prices.copy()
    returns = close.pct_change()

    signal = pd.Series(0.0, index=close.index)

    for i in range(lookback, len(close)):
        # Get lookback window
        window_returns = returns.iloc[i - lookback : i]

        # Estimate HMM parameters
        means, stds = estimate_hmm_params(window_returns, n_states)

        # Classify current regime
        recent_returns = returns.iloc[max(0, i - smooth_window) : i]
        regime = classify_regime(recent_returns, means, stds)

        # Signal based on regime
        signal.iloc[i] = 1.0 if regime == 1 else 0.0

    return signal.fillna(0.0)


# ---------------------------------------------------------------------------
# Runner added by Quant Arena (https://quantarenas.com/code/) so this file works on its own.
#
#   pip install pandas numpy yfinance
#   python REG-10.py SPY              # downloads daily prices with yfinance
#   python REG-10.py prices.csv       # daily Date and Close; include Open, High, Low for OHLC rules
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
