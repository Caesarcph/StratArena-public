// Frozen season accounts are read verbatim. Challengers use public data only.
(function (root) {
  "use strict";
  const neural = typeof module === "object" ? require("./arena-neural.js") : root.arenaNeural;
  function requireData(ok) {
    if (!ok) throw new Error("Incompatible season or price data");
  }

  // Retrieve 12 similar eight-return windows. Do not use overlapping query labels.
  function analog(prices, t) {
    const change = i => Math.log(prices[i] / prices[i - 1]);
    const samples = [];
    for (let i = Math.max(8, t - 504); i <= t - 10; i++) {
      let distance = 0;
      for (let k = 0; k < 8; k++) distance += (change(t - k) - change(i - k)) ** 2;
      samples.push({distance, up: prices[i + 2] > prices[i + 1]});
    }
    return samples.sort((a, b) => a.distance - b.distance).slice(0, 12)
      .reduce((sum, x) => sum + Number(x.up), 0);
  }

  function simulate(gross, targets, bps) {
    let wealth = 1;
    return gross.map((level, t) => {
      const held = targets[t - 2] ?? 0;
      const next = targets[t - 1] ?? 0;
      if (t) wealth *= (1 + held * (level / gross[t - 1] - 1)) * (1 - Math.abs(next - held) * bps / 10000);
      return wealth;
    });
  }

  function prepare(data, series, threshold = 3) {
    requireData([2, 3, 4].includes(threshold));
    const symbol = series.symbol;
    const {dates} = data.windows[symbol];
    const start = series.dates.indexOf(dates[0]);
    const prices = (series.strategies["MOM-10"].benchmark || series.benchmark).slice(0, start + dates.length);
    requireData(data.schemaVersion === 1 && ["active", "completed"].includes(data.state)
      && start >= 147 && dates.length >= 3 && prices.length === start + dates.length
      && dates.every((day, i) => day === series.dates[start + i] && (!i || day > dates[i - 1])));
    const teams = data.submissions.filter(s => ["observed", "no-trades"].includes(s.status) && s.markets[symbol]?.rules.length === 6);
    requireData(teams.length === 2 && teams[0].provider !== teams[1].provider);
    const base = teams[0].markets[symbol].benchmark;
    const aligned = xs => Array.isArray(xs) && xs.length === dates.length && xs.every(x => Number.isFinite(x) && x > 0);
    requireData(aligned(base.gross.equity));
    const frozen = teams.map(s => {
      const m = s.markets[symbol];
      requireData(m.dates.length === dates.length && dates.every((day, i) =>
        day === m.dates[i] && m.benchmark.gross.equity[i] === base.gross.equity[i]
        && m.rules.every(rule => [0, 1].includes(rule.targets[i]))));
      return {name: s.provider, model: s.reportedModel || s.requestedModel, rules: m.rules,
        costs: m.aggregate.costs, votes: dates.map((_, i) => m.rules.reduce((n, r) => n + r.targets[i], 0))};
    });
    const scores = neural(prices).slice(start);
    const matches = dates.map((_, i) => analog(prices, start + i));
    const memory = matches.map(n => Number(n >= 7));
    const net = scores.map(p => Number(p >= 0.52));
    const votes = dates.map((_, i) => net[i] + memory[i] + frozen.reduce((n, s) => n + Number(s.votes[i] >= 4), 0));
    const council = votes.map(n => Number(n >= threshold));
    function accounts(bps) {
      requireData([0, 5, 10, 25].includes(bps));
      const paths = [...frozen.map(row => row.costs[bps].equity),
        ...[net, memory, council].map(x => simulate(base.gross.equity, x, bps)), base.costs[bps].equity];
      requireData(paths.every(aligned));
      return paths;
    }
    return {dates, frozen, scores, matches, votes, net, memory, council, accounts};
  }
  const api = {prepare, simulate, analog};
  if (typeof module === "object") module.exports = api;
  else root.arenaMatch = api;
})(globalThis);
