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

  function account() {
    let nav = 1, peak = 1, drawdown = 0, correct = 0, invested = false;

    function mark() {
      peak = Math.max(peak, nav);
      drawdown = Math.min(drawdown, nav / peak - 1);
    }

    // At execution the previous interval has just accrued. Mark this close after fees.
    function switchTo(target) {
      if (target !== invested) nav *= 1 - FEE;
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
        return {net: nav - 1, drawdown, correct};
      }
    };
  }

  function arenaPaired(data, rival) {
    const left = account(), right = account();
    let count = 0, disagree = 0, previous = null;
    const result = () => ({count, disagree, desk: left.result(), rival: right.result()});
    if (!day(data?.date) || !Array.isArray(data.rounds) || !rival || rival === "desk") return result();

    let last = "";
    for (const row of data.rounds) {
      if (!day(row?.date) || !day(row.execution) || !day(row.settlement)
          || !(row.date < row.execution && row.execution < row.settlement) || row.settlement > data.date) continue;
      // The release ledger has at most one observation per date in ascending order.
      if (row.date <= last) continue;
      last = row.date;
      const a = action(row.entries?.desk), b = action(row.entries?.[rival]);
      const valid = a && b && Number.isFinite(row.marketReturn) && row.marketReturn >= -1;
      if (previous && (!valid || previous.execution !== row.date)) {
        left.gap();
        right.gap();
        previous = null;
      }
      if (!valid) continue;
      left.step(a, row.marketReturn);
      right.step(b, row.marketReturn);
      previous = row;
      count++;
      if (a !== b) disagree++;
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
  arenaPaired.teamSetup = teamSetup;
  arenaPaired.trio = trio;

  root.arenaPaired = arenaPaired;
  if (typeof module === "object" && module.exports) module.exports = arenaPaired;
})(globalThis);
