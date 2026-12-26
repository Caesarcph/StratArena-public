// Signals are known at the selected round. Outcomes require a completed settlement by that date.
(function (root) {
  "use strict";

  function day(s) {
    return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) &&
      Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
  }

  function through(data, index) {
    if (!Array.isArray(data?.rounds) || !day(data.date)) return [];
    if (index === undefined) index = data.rounds.length - 1;
    if (!Number.isInteger(index) || index < 0 || index >= data.rounds.length) return [];
    const cutoff = data.rounds[index]?.date;
    if (!day(cutoff) || cutoff > data.date) return [];
    const rows = [];
    for (let i = 0; i <= index; i++) {
      const r = data.rounds[i];
      if (!day(r?.date) || !day(r.execution) || !day(r.settlement) ||
          !(r.date < r.execution && r.execution < r.settlement) ||
          r.date <= (rows.at(-1)?.date ?? "") || r.date > cutoff ||
          !r.entries || typeof r.entries !== "object" || Array.isArray(r.entries)) {
        if (i === index) return [];
        continue;
      }
      const settled = r.settlement <= cutoff && Number.isFinite(r.marketReturn) && r.marketReturn >= -1;
      rows.push({date: r.date, execution: r.execution, settlement: r.settlement,
        entries: r.entries, move: settled ? r.marketReturn : null});
    }
    return rows;
  }

  function call(row, key) {
    if (!row || typeof key !== "string" || !key || key === "passive" || !Object.hasOwn(row.entries, key)) return null;
    const entry = row.entries[key];
    return entry?.status === "accepted" && ["long", "cash"].includes(entry.action) ? entry.action : null;
  }

  function flip(prev, row, key) {
    if (prev?.execution !== row.date) return null;
    const from = call(prev, key), to = call(row, key);
    return from && to && from !== to ? {key, from, to} : null;
  }

  function hit(action, move) {
    return (action === "long") === (move > 0);
  }

  function votes(row) {
    const keys = [], missing = [];
    let long = 0;
    for (const name of Object.keys(row?.entries ?? {}).sort()) {
      if (!name || name === "desk" || name === "passive") continue;
      const action = call(row, name);
      if (!action) missing.push(name);
      else {
        keys.push(name);
        if (action === "long") long++;
      }
    }
    return {keys, missing, long};
  }

  function consensus(data, index) {
    const rows = through(data, index);
    const current = rows.pop();
    const {keys, missing, long} = votes(current);
    const total = keys.length, cash = total - long;
    const direction = !total ? "none" : long === cash ? "tie" : long > cash ? "long" : "cash";
    const share = total ? Math.max(long, cash) / total : null;
    const flips = keys.map(key => flip(rows.at(-1), current, key)).filter(Boolean);
    const history = {count: 0, hits: long === cash ? null : 0, meanReturn: null};
    if (total) {
      for (const r of rows) {
        if (r.move === null) continue;
        const prior = votes(r);
        if (prior.long !== long || prior.keys.length !== total || prior.keys.some((k, i) => k !== keys[i])) continue;
        history.count++;
        if (history.hits !== null && hit(direction, r.move)) history.hits++;
        const mean = history.meanReturn ?? 0;
        history.meanReturn = mean + (r.move - mean) / history.count;
      }
    }
    return {total, long, cash, direction, share, flips, missing, history};
  }

  function profile(data, key, index) {
    const rows = through(data, index);
    let long = 0, cash = 0, settled = 0, hits = 0, flips = 0, streak = 0;
    for (const [i, row] of rows.entries()) {
      const action = call(row, key);
      if (!action) continue;
      if (action === "long") long++;
      else cash++;
      if (flip(rows[i - 1], row, key)) flips++;
      if (row.move === null) continue;
      settled++;
      if (hit(action, row.move)) {
        hits++;
        streak = Math.max(streak, 0) + 1;
      } else {
        streak = Math.min(streak, 0) - 1;
      }
    }
    return {calls: long + cash, settled, hits, long, cash, flips, streak, accuracy: settled ? hits / settled : null};
  }

  function pair(data, key, rival, index) {
    const stats = {count: 0, agree: 0, settled: 0, bothWrong: 0};
    if (key === rival) return stats;
    for (const row of through(data, index)) {
      const a = call(row, key), b = call(row, rival);
      if (!a || !b) continue;
      stats.count++;
      if (a === b) stats.agree++;
      if (row.move === null) continue;
      stats.settled++;
      if (!hit(a, row.move) && !hit(b, row.move)) stats.bothWrong++;
    }
    return stats;
  }

  function slot(row, key) {
    if (key === "passive" || !Object.hasOwn(row.entries, key)) return "not_entered";
    if (call(row, key)) return "accepted";
    const status = row.entries[key]?.status;
    return ["late", "unavailable", "unconfirmed", "not_submitted"].includes(status) ? status : "invalid";
  }

  // The recap uses results known at the snapshot date. Profiles still stop at their selected signal.
  function roundResults(data, key = null) {
    return through(data).map((row, i, rows) => {
      const {date, execution, settlement, move} = row;
      const previous = rows[i - 1];
      const gap = previous && previous.execution < date ? previous.execution : null;
      const status = key === null ? null : slot(row, key);
      const action = key === null ? null : call(row, key);
      const {keys, missing} = key === null ? votes(row) : {
        keys: action ? [key] : [], missing: !action && status !== "not_entered" ? [key] : []
      };
      const correct = move === null || !keys.length ? null : keys.filter(k => hit(call(row, k), move)).length;
      return {date, execution, settlement, move, gap, status, action, correct, total: keys.length, absent: missing.length};
    });
  }

  function resultsCsv(data) {
    if (!["BTC-USD", "SPY", "GLD", "EURUSD=X"].includes(data?.symbol)) throw Error("Unknown market");
    const lines = ["market,signal,execution,settlement,participant,status,action,hit"];
    for (const row of through(data)) {
      for (const key of Object.keys(row.entries).sort()) {
        // Export only constrained tokens and scores. Never include free-form provider text or price moves.
        if (key === "passive" || !/^[a-z][a-z0-9_-]{0,31}$/.test(key)) continue;
        const action = call(row, key);
        const score = action && row.move !== null ? Number(hit(action, row.move)) : "";
        lines.push([data.symbol, row.date, row.execution, row.settlement, key,
          slot(row, key), action, score].join(","));
      }
    }
    return lines.join("\r\n") + "\r\n";
  }

  const api = Object.freeze({consensus, profile, pair, roundResults, resultsCsv});
  root.arenaInsights = api;
  if (typeof module === "object" && module.exports) module.exports = api;
})(globalThis);
