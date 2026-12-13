// Local long/cash rules. Each target is known only at the close that produces it.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.QARules = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MAX_BYTES = 1024 * 1024, MAX_ROWS = 10000;
  const parameters = {
    dual: ["fast", "slow"], triple: ["fast", "mid", "slow"],
    rsi: ["period", "low", "high"], bands: ["period", "width"]
  };

  function check(ok, reason) {
    if (!ok) throw Error(reason);
  }

  // Accept only the named data properties. Never evaluate user expressions.
  function fields(obj, names, reason) {
    check(obj && typeof obj === "object" && !Array.isArray(obj), reason);
    const proto = Object.getPrototypeOf(obj);
    check((!proto || Object.getPrototypeOf(proto) === null) && Reflect.ownKeys(obj).length === names.length, reason);
    for (const key of names) {
      const desc = Object.getOwnPropertyDescriptor(obj, key);
      check(desc && desc.enumerable && Object.hasOwn(desc, "value"), reason);
    }
  }

  function validate(config) {
    const rule = config && Object.getOwnPropertyDescriptor(config, "rule")?.value;
    check(typeof rule === "string" && Object.hasOwn(parameters, rule), "config");
    const keys = ["version", "rule", "fee", "stop", ...parameters[rule]];
    fields(config, keys, "config");
    const between = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
    check(config.version === 1 && between(config.fee, 0, 500) && between(config.stop, 0, 90), "config");
    const windows = rule === "dual" || rule === "triple" ? parameters[rule] : ["period"];
    let last = 1;
    for (const key of windows) {
      const n = config[key];
      check(Number.isInteger(n) && n > last && n <= 500, "config");
      last = n;
    }
    if (rule === "rsi") check(between(config.low, 1, 99) && between(config.high, 1, 99) &&
      config.low < config.high, "config");
    if (rule === "bands") check(between(config.width, 0.1, 5), "config");
    return Object.fromEntries(keys.map(key => [key, config[key]]));
  }

  function bar(date, close, previous) {
    check(typeof date === "string" && /^[1-9]\d{3}-\d\d-\d\d$/.test(date) &&
      Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date, "date");
    check(!previous || date > previous, "order");
    check(Number.isFinite(close) && close >= 1e-10 && close <= 1e12, "price");
    return { date, close };
  }

  function parse(csv) {
    check(typeof csv === "string", "format");
    check(csv.length <= MAX_BYTES && new TextEncoder().encode(csv).length <= MAX_BYTES, "size");
    const lines = csv.replace(/^\uFEFF/, "").replace(/(?:\r\n?|\n)$/, "").split(/\r\n?|\n/, MAX_ROWS + 2);
    check(lines.length <= MAX_ROWS + 1, "size");
    check(lines.length > 1 && lines.shift().trim().toLowerCase() === "date,close", "format");
    const rows = [];
    for (const line of lines) {
      const cells = line.split(",", 3);
      check(cells.length === 2, "format");
      const value = cells[1].trim();
      check(value.length <= 64 && /^\+?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(value), "price");
      rows.push(bar(cells[0].trim(), Number(value), rows.at(-1)?.date));
    }
    return rows;
  }

  // Compensate additions and removals independently. Constant windows must tie
  // exactly, even when their decimal close cannot be represented precisely.
  function movingAverage(prices, n) {
    let sum = 0, added = 0, removed = 0, same = 0;
    return prices.map((price, i) => {
      if (i >= n) {
        const change = -prices[i - n] - removed;
        const next = sum + change;
        removed = (next - sum) - change;
        sum = next;
      }
      const change = price - added;
      const next = sum + change;
      added = (next - sum) - change;
      sum = next;
      same = price === prices[i - 1] ? same + 1 : 1;
      if (i < n - 1) return null;
      return same >= n ? price : sum / n;
    });
  }

  function indicator(prices, c) {
    if (c.rule === "dual" || c.rule === "triple") {
      const fast = movingAverage(prices, c.fast), slow = movingAverage(prices, c.slow);
      if (c.rule === "dual") return i => Number(fast[i] > slow[i]);
      const middle = movingAverage(prices, c.mid);
      return (i, prior) => {
        if (fast[i] > middle[i] && middle[i] > slow[i]) return 1;
        if (fast[i] < middle[i] && middle[i] < slow[i]) return 0;
        return prior;
      };
    }
    if (c.rule === "rsi") {
      // Simple trailing gains and losses, with a neutral flat window.
      return (i, prior) => {
        let gain = 0, loss = 0;
        for (let j = i - c.period + 1; j <= i; j++) {
          const delta = prices[j] - prices[j - 1];
          if (delta > 0) gain += delta;
          else loss -= delta;
        }
        const rsi = gain + loss ? 100 * gain / (gain + loss) : 50;
        return rsi < c.low ? 1 : rsi > c.high ? 0 : prior;
      };
    }
    const mean = movingAverage(prices, c.period);
    return (i, prior) => {
      if (prices[i] >= mean[i]) return 0;
      let squares = 0;
      for (let j = i - c.period + 1; j <= i; j++) squares += (prices[j] - mean[i]) ** 2;
      const sigma = Math.sqrt(squares / c.period);
      return sigma > 0 && prices[i] <= mean[i] - c.width * sigma ? 1 : prior;
    };
  }

  function run(rows, config) {
    const c = validate(config);
    check(Array.isArray(rows), "format");
    check(rows.length <= MAX_ROWS, "size");
    const first = c.slow ?? (c.period + Number(c.rule === "rsi"));
    check(rows.length >= first + 2, "short");
    const path = [];
    for (const row of rows) {
      fields(row, ["date", "close"], "format");
      path.push(bar(row.date, row.close, path.at(-1)?.date));
    }
    const decide = indicator(path.map(row => row.close), c);
    const rate = c.fee / 10000;
    let net = 1, hold = 1, peak = 1, drawdown = 0, fees = 0, trades = 0, invested = 0;
    let target = 0, position = 0, entry = 0, stopPending = false;
    for (let i = 0; i < path.length; i++) {
      const { close } = path[i];
      const final = i === path.length - 1;
      // Earn the previous close's position before filling the previous target.
      if (i > first) {
        const growth = close / path[i - 1].close;
        hold *= growth;
        if (position) {
          net *= growth;
          invested++;
        }
      }
      if (i === first || final) hold *= 1 - rate;
      let action = "none";
      const next = final ? 0 : target;
      if (position !== next) {
        action = next ? "buy" : stopPending ? "stop" : target ? "close" : "sell";
        if (next) entry = close;
        else trades++;
        fees += net * rate;
        net *= 1 - rate;
        position = next;
      }
      check(net > 0 && net <= 1e15 && hold > 0 && hold <= 1e15 && Number.isFinite(fees), "overflow");
      peak = Math.max(peak, net);
      drawdown = Math.max(drawdown, 1 - net / peak);
      // Final liquidation is accounting only. Keep the last signal observable.
      const held = position || action === "close";
      stopPending = !!(held && c.stop && close * 100 <= entry * (100 - c.stop));
      target = i < first - 1 || stopPending ? 0 : decide(i, target);
      Object.assign(path[i], { target, position, net, hold, action });
    }
    return { path, net, hold, drawdown, trades, fees, exposure: invested / (path.length - first - 1) };
  }

  return { MAX_BYTES, MAX_ROWS, parse, validate, run };
});
