// Online binary classifier. Each call starts a fresh model for one ordered market.
// At close t the newest available label is for the features saved at close t-2.
// The score at t estimates P(close[t+2] > close[t+1]); it is not calibrated.
function arenaNeural(closes) {
  if (!Array.isArray(closes) && !(ArrayBuffer.isView(closes) && Number.isInteger(closes.length))) {
    throw new TypeError("Expected an ordered array of closes");
  }

  const lookback = 20;
  const warmup = 126;
  const rate = 0.025;
  let seed = 1729;
  function layer(inputs, units) {
    const scale = Math.sqrt(6 / (inputs + units));
    return Array.from({ length: units }, () => ({
      weights: Array.from({ length: inputs }, () => {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        return (2 * seed / 4294967296 - 1) * scale;
      }),
      bias: 0
    }));
  }

  const layers = [layer(8, 10), layer(10, 6), layer(6, 1)];
  function forward(input) {
    const activations = [input];
    for (const layer of layers) {
      const previous = activations[activations.length - 1];
      const output = layer.map(({ weights, bias }) => {
        let z = bias;
        for (let i = 0; i < previous.length; i++) z += previous[i] * weights[i];
        return layer.length === 1 ? 1 / (1 + Math.exp(-z)) : Math.tanh(z);
      });
      activations.push(output);
    }
    return activations;
  }

  function train(input, label) {
    const a = forward(input);
    // Sigmoid + binary cross-entropy. Propagate through the pre-update weights.
    let delta = [a[3][0] - label];
    for (let k = layers.length - 1; k >= 0; k--) {
      const previous = a[k];
      const back = Array(previous.length).fill(0);
      for (let j = 0; j < layers[k].length; j++) {
        const unit = layers[k][j];
        unit.bias -= rate * delta[j];
        for (let i = 0; i < previous.length; i++) {
          back[i] += unit.weights[i] * delta[j];
          unit.weights[i] -= rate * delta[j] * previous[i];
        }
      }
      if (k > 0) delta = back.map((g, i) => g * (1 - previous[i] ** 2));
    }
  }

  const scores = Array(closes.length).fill(0.5);
  const returns = Array(lookback).fill(0);
  const pending = [null, null];
  let trained = 0;
  for (let t = 0; t < closes.length; t++) {
    if (!Number.isFinite(closes[t]) || closes[t] <= 0) {
      throw new RangeError("Expected finite positive closing prices");
    }
    if (t === 0) continue;
    returns[t % lookback] = Math.log(closes[t]) - Math.log(closes[t - 1]);
    if (t < lookback) continue;
    if (pending[t % 2]) {
      train(pending[t % 2], Number(closes[t] > closes[t - 1]));
      trained++;
    }

    // Native-market volatility scale, computed only from the trailing window.
    const rms = Math.max(1e-8, Math.sqrt(returns.reduce((s, r) => s + r * r, 0) / lookback));
    const features = Array.from({ length: 8 }, (_, lag) =>
      Math.tanh(returns[(t - lag) % lookback] / rms));
    pending[t % 2] = features;
    if (trained >= warmup) scores[t] = forward(features)[3][0];
  }
  return scores;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = arenaNeural;
  module.exports.arenaNeural = arenaNeural;
}
