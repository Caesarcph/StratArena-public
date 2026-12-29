// Rebuild both accounts from the same settled calls, independent of full-season NAV.
(function (root) {
  "use strict";
  const FEE = 10 / 10000;

  function day(value) {
    return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
      && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
  }

  function action(entry) {
    return entry?.status === "accepted" && ["long", "cash"].includes(entry.action) ? entry.action : null;
  }

  function account(extended) {
    let switches = 0;
    let nav = 1, peak = 1, drawdown = 0, correct = 0, invested = false;

    function mark() {
      peak = Math.max(peak, nav);
      drawdown = Math.min(drawdown, nav / peak - 1);
    }

    // At execution the previous interval has just accrued. Mark this close after fees.
    function switchTo(target) {
      if (target !== invested) { nav *= 1 - FEE; switches++; }
      invested = target;
      mark();
    }

    return {
      gap() { switchTo(false); },
      step(call, move) {
        switchTo(call === "long");
        if (invested) nav *= 1 + move;
        if (invested === (move > 0)) correct++;
      },
      result() {
        mark(); // The final settled return earns no hypothetical liquidation.
        const stats = {net: nav - 1, drawdown, correct};
        if (extended) stats.switches = switches;
        return stats;
      }
    };
  }

  function arenaPaired(data, rival) {
    return replayPair(data, "desk", rival, data?.date, false);
  }

  function replayPair(data, first, rival, asOf, extended) {
    const left = account(extended), right = account(extended), benchmark = extended ? account(true) : null;
    let count = 0, disagree = 0, previous = null, largest = null;
    const result = () => extended
      ? {count, disagree, largest, first: left.result(), second: right.result(), benchmark: benchmark.result()}
      : {count, disagree, desk: left.result(), rival: right.result()};
    if (!day(asOf) || !Array.isArray(data?.rounds) || !rival || rival === first) return result();

    let last = "";
    for (const row of data.rounds) {
      if (!day(row?.date) || !day(row.execution) || !day(row.settlement)
          || !(row.date < row.execution && row.execution < row.settlement) || row.settlement > asOf) continue;
      // The release ledger has at most one observation per date in ascending order.
      if (row.date <= last) continue;
      last = row.date;
      const a = action(row.entries?.[first]), b = action(row.entries?.[rival]);
      const valid = a && b && Number.isFinite(row.marketReturn) && row.marketReturn >= -1;
      if (previous && (!valid || previous.execution !== row.date)) {
        left.gap();
        right.gap();
        benchmark?.gap();
        previous = null;
      }
      if (!valid) continue;
      left.step(a, row.marketReturn);
      right.step(b, row.marketReturn);
      benchmark?.step("long", row.marketReturn);
      previous = row;
      count++;
      if (a !== b) {
        disagree++;
        // One equal-size interval before fees, independent of each account's compounded balance.
        if (extended && (!largest || Math.abs(row.marketReturn) > Math.abs(largest.move))) {
          largest = {signal:row.date, settlement:row.settlement, first:a, second:b,
            move:row.marketReturn, difference:(a==="long"?1:-1)*row.marketReturn};
        }
      }
    }
    return result();
  }

  const independent = ["openai","anthropic","kronos","qwen","deepseek","google","grok","chronos","smol"];
  function validTrio(keys) {
    return Array.isArray(keys) && keys.length === 3 && new Set(keys).size === 3 &&
      Array.from(keys).every(key => independent.includes(key));
  }

  // Run the two vote thresholds through the same cash, fee and timing logic as other funds.
  function trio(data, index, keys, math) {
    if (!Array.isArray(data?.rounds) || !Number.isInteger(index) || index < 0 || index >= data.rounds.length ||
        !validTrio(keys) || !math?.fundWindow) return null;
    const ballots = [];
    const rounds = [];
    for (const row of data.rounds.slice(0,index+1)) {
      if (!row?.entries || typeof row.entries !== "object" || Array.isArray(row.entries)) return null;
      const actions = keys.map(key => Object.hasOwn(row.entries,key) ? action(row.entries[key]) : null);
      const full = !actions.includes(null);
      const count = actions.filter(v => v === "long").length;
      ballots.push({actions, full, count});
      const threshold = n => full ? {status:"accepted", action:count >= n ? "long" : "cash"} : {status:"absent"};
      rounds.push({...row, entries:{two:threshold(2), three:threshold(3)}});
    }
    const {start, accounts} = math.fundWindow({...data, rounds},index);
    const two = accounts.find(a => a.key === "two");
    const three = accounts.find(a => a.key === "three");
    if (!two || !three) return null;
    const current = ballots.slice(start);
    return {start, two, three, actions:current.at(-1).actions,
      missed:current.filter(b => !b.full).length,
      disagreements:current.filter(b => b.full && b.count === 2).length};
  }
  // Version 1 is the member team's settings-only import format. Never serialize a snapshot.
  function teamSetup(symbol, keys, threshold) {
    if (!["BTC-USD","SPY","GLD","EURUSD=X"].includes(symbol) ||
        !["two","three"].includes(threshold) || !validTrio(keys)) throw Error("Invalid team");
    const weights = Object.fromEntries(independent.map(key => [key, Number(keys.includes(key))]));
    return {
      version:1, symbol,
      settings:{weights, capital:100000, coverage:1, threshold:threshold==="two" ? .6 : 1,
        maxDrawdown:null, veto:null, rival:"desk"}
    };
  }
  // Keep the direction-only CSV prefix stable. Unscored markets have empty return fields.
  arenaPaired.duelReport = function(snapshot, cutoff, first, second, math) {
    const rows = math.marketDuels(snapshot,cutoff,first,second);
    const csv = math.duelsCsv(snapshot,cutoff,first,second).trimEnd().split("\r\n");
    csv[0] += ",fee_bps,first_net,first_drawdown,first_switches,second_net,second_drawdown,second_switches,benchmark_net,benchmark_drawdown,benchmark_switches";
    for (const [i,row] of rows.entries()) {
      const data = row.symbol === "BTC-USD" ? snapshot : snapshot.markets?.[row.symbol];
      const score = row.shared && data?.feeBps === 10 ? replayPair(data,first,second,row.asOf,true) : null;
      if (score && score.count===row.shared && score.disagree===row.split &&
          score.first.correct===row.firstHits && score.second.correct===row.secondHits &&
          [score.first,score.second,score.benchmark].every(book=>Number.isFinite(book.net) && Number.isFinite(book.drawdown))) {
        row.score = score;
        const values = [score.first,score.second,score.benchmark].flatMap(book=>[book.net,book.drawdown,book.switches]);
        csv[i+1] += "," + [data.feeBps,...values].join(",");
      } else {
        row.score = null;
        csv[i+1] += ",".repeat(10);
      }
    }
    return {rows, csv:csv.join("\r\n")+"\r\n"};
  };

  // Match the reader's local import contract. Never serialize the ledger or provider fields.
  arenaPaired.watchlist = function(snapshot, cutoff, key, rival, depth, math) {
    const known = id => id === "desk" || independent.includes(id);
    if (!known(key) || !known(rival) || key===rival || ![0,3].includes(depth)) throw Error("Invalid watchlist");
    const items=[];
    for (const row of math.marketDuels(snapshot,cutoff,key,rival)) {
      if (!row.asOf) continue;
      const m=row.symbol==="BTC-USD"?snapshot:snapshot.markets[row.symbol];
      const end=m.rounds.findIndex(r=>r.date===row.asOf);
      if (end<0) continue;
      const since=m.rounds[Math.max(0,end-depth)].date;
      items.push({market:row.symbol,key,rival,since});
    }
    return {kind:"qa-models-v1",items};
  };
  // Reuse the public settlement rules and stop each market at its own last published signal.
  arenaPaired.modelArchive = function(snapshot,key,cutoff,math){
    if(!day(cutoff)||!(key==="desk"||independent.includes(key)))throw Error("Invalid archive");
    const markets=[],rows=[];
    for(const symbol of ["BTC-USD","SPY","GLD","EURUSD=X"]){
      const data=symbol==="BTC-USD"?snapshot:snapshot.markets?.[symbol];
      if(data?.symbol!==symbol||!day(data.date)||!Array.isArray(data.rounds))continue;
      const index=data.rounds.findLastIndex(r=>day(r.date)&&r.date<=cutoff&&r.date<=data.date);
      if(index<0)continue;
      const asOf=data.rounds[index].date;
      const rounds=data.rounds.slice(0,index+1);
      const records=math.roundResults({date:asOf,rounds},key);
      if(records.length!==rounds.length)continue;
      const stats=math.profile(data,key,index);
      const group={symbol,asOf,...stats,pending:0,unresolved:0,missing:0,notEntered:0};
      for(const [i,r] of records.entries()){
        const outcome=!r.action?r.status==="not_entered"?"notEntered":"missing":
          r.correct===null?r.settlement>asOf?"pending":"unresolved":r.correct?"hit":"miss";
        if(!["hit","miss"].includes(outcome))group[outcome]++;
        const model=rounds[i].entries[key]?.model;
        rows.push({symbol,asOf,date:r.date,execution:r.execution,settlement:r.settlement,action:r.action,
          status:r.status,outcome,move:r.action?r.move:null,model:r.action&&typeof model==="string"?model:""});
      }
      markets.push(group);
    }
    rows.sort((a,b)=>b.date.localeCompare(a.date));
    return {key,cutoff,markets,rows};
  };

  arenaPaired.archiveCsv = function(book,rows){
    const lines=["model,market,market_as_of,signal,execution,settlement,submission,action,outcome,market_return"];
    for(const r of rows)lines.push([book.key,r.symbol,r.asOf,r.date,r.execution,r.settlement,r.status,r.action,r.outcome,r.move].join(","));
    return lines.join("\r\n")+"\r\n";
  };

  arenaPaired.teamSetup = teamSetup;
  arenaPaired.trio = trio;

  root.arenaPaired = arenaPaired;
  if (typeof module === "object" && module.exports) module.exports = arenaPaired;
})(globalThis);
