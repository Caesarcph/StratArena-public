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

  function attendance(data, index, reference) {
    const rows = through(data,index);
    if (!rows.length || rows.length !== index+1) return [];
    const roster = new Map();
    for (const row of rows) {
      const rival = call(row,reference);
      for (const key of Object.keys(row.entries)) {
        if (key === "passive" || !/^[a-z][a-z0-9_-]{0,31}$/.test(key)) continue;
        if (!roster.has(key)) roster.set(key,{key,listed:0,accepted:0,settled:0,pending:0,missingResult:0,
          hits:0,shared:0,sharedHits:0,referenceHits:0,matches:[],last:null,late:0,unavailable:0,unconfirmed:0,not_submitted:0,invalid:0});
        const stat=roster.get(key), status=slot(row,key);
        stat.listed++;
        stat[status]++;
        if (status !== "accepted") continue;
        stat.last=row.date;
        if (row.move===null) {
          if (row.settlement>rows.at(-1).date) stat.pending++;
          else stat.missingResult++;
          continue;
        }
        const action=call(row,key),success=Number(hit(action,row.move));
        stat.settled++;
        stat.hits+=success;
        if (!rival || key===reference) continue;
        stat.shared++;
        stat.sharedHits+=success;
        const rivalCorrect=hit(rival,row.move);
        stat.referenceHits+=Number(rivalCorrect);
        stat.matches.push({date:row.date,execution:row.execution,settlement:row.settlement,
          move:row.move,action,rival,correct:Boolean(success),rivalCorrect});
      }
    }
    return [...roster.values()].sort((a,b)=>a.key.localeCompare(b.key));
  }

  const markets = ["BTC-USD","SPY","GLD","EURUSD=X"];
  function marketDuels(snapshot, cutoff, left, right) {
    if (!day(cutoff) || left===right || ![left,right].every(k=>typeof k==="string" &&
        k!=="passive" && /^[a-z][a-z0-9_-]{0,31}$/.test(k))) throw Error("Invalid comparison");
    return markets.map(symbol=>{
      const data=symbol==="BTC-USD"?snapshot:snapshot?.markets?.[symbol];
      const none={symbol,asOf:null,shared:0,firstHits:null,secondHits:null,split:null,firstWins:null,secondWins:null};
      if(data?.symbol!==symbol || !Array.isArray(data.rounds) || !day(data.date))return none;
      const index=data.rounds.findLastIndex(r=>day(r?.date)&&r.date<=cutoff&&r.date<=data.date);
      if(index<0)return none;
      const roster=attendance(data,index,right);
      if(!roster.length)return none;
      const asOf=data.rounds[index].date;
      const stats=roster.find(r=>r.key===left);
      if(!stats?.shared)return {...none,asOf};
      const split=stats.matches.filter(m=>m.action!==m.rival);
      const firstWins=split.filter(m=>m.correct).length;
      return {symbol,asOf,shared:stats.shared,firstHits:stats.sharedHits,secondHits:stats.referenceHits,
        split:split.length,firstWins,secondWins:split.length-firstWins};
    });
  }

  function duelsCsv(snapshot,cutoff,left,right){
    const lines=["market,cutoff,signal_through,first,second,shared,first_hits,second_hits,disagreements,first_split_hits,second_split_hits"];
    for(const row of marketDuels(snapshot,cutoff,left,right)){
      lines.push([row.symbol,cutoff,row.asOf,left,right,row.shared,row.firstHits,row.secondHits,
        row.split,row.firstWins,row.secondWins].join(","));
    }
    return lines.join("\r\n")+"\r\n";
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

  // Replay from the same initial cash, without reading a later account snapshot.
  function funds(data, index = data?.rounds?.length - 1) {
    const rows = through(data, index);
    if (!rows.length || rows.length !== index + 1 || data.feeBps !== 10) return [];
    const keys = new Set(["majority", "inverse", "passive"]);
    const signals = [];
    for (const [i, row] of rows.entries()) {
      const previous = rows[i - 1];
      // A missing session or missing due return cannot be treated as a flat day.
      if (previous && (previous.execution !== row.date || previous.settlement !== row.execution)) return [];
      if (row.settlement <= rows.at(-1).date && row.move === null) return [];
      for (const key of Object.keys(row.entries)) {
        if (key === "majority" || key === "inverse") return [];
        if (key && key !== "passive") keys.add(key);
      }
      const {long, keys: voters} = votes(row);
      const margin = 2 * long - voters.length;
      signals.push({
        majority: !margin ? null : margin > 0 ? "long" : "cash",
        inverse: !margin ? null : margin > 0 ? "cash" : "long",
        passive: "long"
      });
    }

    const accounts = [];
    for (const key of keys) {
      const history = [], nav = [];
      let balance = 100000, peak = balance, held = false;
      let drawdown = 0, changes = 0, settled = 0, hits = 0;
      for (const [i, row] of rows.entries()) {
        const {date, execution, settlement, move} = row;
        const action = Object.hasOwn(signals[i], key) ? signals[i][key] : call(row, key);
        // At this close the older holding settles before yesterday's order executes.
        if (held) balance *= 1 + history[i - 2].move;
        const target = history[i - 1]?.action === "long";
        if (held !== target) {
          balance *= 1 - data.feeBps / 10000;
          changes++;
        }
        held = target;
        if (!Number.isFinite(balance)) return [];
        peak = Math.max(peak, balance);
        drawdown = Math.min(drawdown, balance / peak - 1);
        nav.push(balance);
        history.push({date, action, execution, settlement, move});
        if (key !== "passive" && action && move !== null) {
          settled++;
          if (hit(action, move)) hits++;
        }
      }
      accounts.push({key, nav, net: balance / nav[0] - 1, drawdown, changes, settled, hits, history});
    }
    return accounts;
  }

  // Only restart after a skipped signal day, never over an invalid realized return.
  function fundWindow(data, index) {
    const rows = through(data, index);
    if (!rows.length || rows.length !== index + 1) return {start: 0, accounts: []};
    let start = 0;
    for (let i = 1; i < rows.length; i++) {
      if (rows[i - 1].execution < rows[i].date) start = i;
    }
    const slice = {...data, date: rows[index].date, rounds: data.rounds.slice(start, index + 1)};
    return {start, accounts: funds(slice)};
  }

  // Compare overlapping close-to-close windows on the exact replay already displayed.
  function persistence(account, rival, span) {
    const nav = account?.nav, ref = rival?.nav;
    if (![5, 20, 60].includes(span) || !Array.isArray(nav) || !Array.isArray(ref) ||
        nav.length !== ref.length || !nav.length ||
        [account, rival].some(a => a.history?.length !== nav.length ||
          !a.nav.every((v,i) => Number.isFinite(v) && v > 0 && day(a.history[i]?.date) &&
            a.history[i].date === account.history[i]?.date && (!i || a.history[i-1].date < a.history[i].date)))) return null;
    const end = nav.length - 1;
    if (end < span) return {needed:span - end};
    let wins = 0, ties = 0, worst = Infinity, best = -Infinity;
    for (let i = span; i <= end; i++) {
      const net = nav[i] / nav[i-span] - 1;
      const edge = net - (ref[i] / ref[i-span] - 1);
      if (Math.abs(edge) < 1e-12) ties++;
      else if (edge > 0) wins++;
      worst = Math.min(worst, net);
      best = Math.max(best, net);
    }
    const start = end - span;
    let top = 1, date = null;
    for (let i = start + 1; i <= end; i++) {
      const factor = nav[i] / nav[i-1];
      if (factor > top) {
        top = factor;
        date = account.history[i].date;
      }
    }
    const ratio = nav[end] / nav[start];
    const adjusted = ratio / top - 1;
    return {needed:0, count:start + 1, wins, ties, worst, best, date,
      from:account.history[start].date, to:account.history[end].date,
      recent:ratio - 1, benchmark:ref[end] / ref[start] - 1,
      withoutBest:date ? (Math.abs(adjusted) < 1e-12 ? 0 : adjusted) : null};
  }

  const api = Object.freeze({marketDuels, duelsCsv, attendance, persistence, fundWindow, consensus, profile, pair, roundResults, resultsCsv, funds});
  root.arenaInsights = api;
  if (typeof module === "object" && module.exports) module.exports = api;
})(globalThis);
