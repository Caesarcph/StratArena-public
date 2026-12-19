// Read-only stress checks for the rule worker's existing close-by-close ledger.
// All outputs are wealth factors. A null result means the comparison is unavailable.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.QARuleSensitivity = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const valid = value => value > 0 && value <= 1e15 && Number.isFinite(value);
  const bounded = value => valid(value) ? value : null;

  // Original target t fills at t+1. Here it fills at t+2, without revisiting
  // any indicator or stop. Cash earns nothing, and there is no final-day buy.
  function delay(path, first, keep) {
    let entry = null, units = 0, net = 1, trades = 0;
    for (let i = first + 1; i < path.length; i++) {
      const close = path[i].close;
      const long = i < path.length - 1 && path[i-2].target === 1;
      if (units) {
        net = units * close;
        if (!long) {
          net *= keep;
          units = 0;
          trades++;
        }
      } else if (long) {
        if (entry === null) entry = i;
        net *= keep;
        units = net / close;
        if (!Number.isFinite(units) || !units) return null;
      }
      if (!valid(net)) return null;
    }
    return trades ? {net, entry, trades} : null;
  }

  function evaluate(result, first, fee) {
    const {path, net, trades} = result;
    if (!trades || !Number.isInteger(first) || first < 1 || first >= path.length - 1 ||
        !Number.isFinite(fee) || fee < 0 || fee > 500 || path[first-1].net !== 1 ||
        path.at(-1).net !== net) return null;
    let entry = null, best = null, round = 0;
    for (let i = first; i < path.length; i++) {
      const row = path[i];
      if (!valid(row.net) || !valid(row.close) || ![0,1].includes(path[i-1].target)) return null;
      if (row.action === "buy" && entry === null) {
        entry = i;
      } else if (entry !== null && ["sell","stop","close"].includes(row.action)) {
        // Both sides are already charged. Cash immediately before the buy
        // is the denominator, even when the entry is the first executable row.
        const factor = row.net / path[entry-1].net;
        if (!valid(factor)) return null;
        round++;
        if (!best || factor > best.factor) best = {entry, exit:i, factor, round};
        entry = null;
      } else if (row.action !== "none") return null;
    }
    if (entry !== null || round !== trades) return null;
    best.without = trades > 1 ? bounded(net / best.factor) : null;

    // Split executable rows, carrying any open position across the boundary.
    const count = path.length - first, cut = first + Math.floor(count / 2);
    const early = path[cut-1].net, late = net / early;
    const halves = count >= 4 && valid(late) ? {cut, early, late} : null;

    // Replace each existing cost factor, never charge the original fee twice.
    const keep = 1 - fee / 10000;
    const cost = fee <= 490 ? bounded(net * ((1 - (fee + 10) / 10000) / keep) ** (2 * trades)) : null;
    return {best, halves, cost, delayed:delay(path, first, keep)};
  }

  return {evaluate};
});
