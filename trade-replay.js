(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.QAReplay = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MAX_TRIALS = 10000;
  const MAX_DRAWS = 5000000;
  const MAX_TRADES = 100000;

  function number(value, min, max, key = "invalid") {
    if (typeof value === "string") {
      const text = value.trim();
      if (text.length > 64 || !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(text)) throw Error(key);
      value = Number(text);
      if (value === 0 && /[1-9]/.test(text.split(/e/i)[0])) throw Error(key);
    }
    if (!Number.isFinite(value) || value < min || value > max) throw Error(key);
    return value;
  }

  function integer(value, min, max, key = "invalid") {
    const n = number(value, min, max, key);
    if (!Number.isInteger(n)) throw Error(key);
    return n;
  }

  function safe(value) {
    if (!Number.isSafeInteger(value)) throw Error("overflow");
    return value;
  }

  // A common decimal scale keeps exact floor touches and shuffled sums order-independent.
  function ledger(input, includeFloor) {
    const trades = input?.trades;
    if (!Array.isArray(trades) || !trades.length) throw Error("invalid");
    if (trades.length > MAX_TRADES) throw Error("limit");
    let scale = 1;
    function cash(value, min, max) {
      const n = number(value, min, max);
      const text = n.toFixed(8).replace(/0+$/, "");
      const normalized = Number(text);
      if (Math.abs(normalized - n) > Math.abs(n) * Number.EPSILON * 8) throw Error("invalid");
      scale = Math.max(scale, 10 ** (text.length - text.indexOf(".") - 1));
      return normalized;
    }
    const capital = cash(input.capital, 1e-8, 1e12);
    const floor = includeFloor ? cash(input.floor, 0, capital) : 0;
    const values = Float64Array.from(trades, row =>
      cash(row && typeof row === "object" ? row.net : row, -1e12, 1e12));
    const units = n => safe(Math.round(n * scale));
    return { capital: units(capital), floor: units(floor), values: values.map(units), scale };
  }

  // Mulberry32, local to each run. Integer seeds including zero produce reproducible samples.
  function generator(seed) {
    let state = seed;
    return n => {
      state = (state + 0x6d2b79f5) >>> 0;
      let x = Math.imul(state ^ (state >>> 15), state | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return Math.floor(((x ^ (x >>> 14)) >>> 0) / 4294967296 * n);
    };
  }

  function percentiles(values) {
    values.sort();
    function at(percent) {
      const index = (values.length - 1) * percent / 100;
      const left = Math.floor(index);
      return values[left] + (values[Math.ceil(index)] - values[left]) * (index - left);
    }
    return { p05: at(5), p50: at(50), p95: at(95) };
  }

  function simulate(input) {
    const { capital, floor, values, scale } = ledger(input, true);
    const n = values.length;
    const { method } = input;
    if (!["bootstrap", "permutation", "block"].includes(method)) throw Error("invalid");
    const trials = integer(input.trials === undefined ? 500 : input.trials, 1, Number.MAX_SAFE_INTEGER);
    if (trials > MAX_TRIALS || n * trials > MAX_DRAWS) throw Error("limit");
    const seed = integer(input.seed, 0, 0xffffffff);
    const blockSize = method === "block" ? integer(input.blockSize, 1, n) : null;
    const random = generator(seed);
    const shuffle = method === "permutation" ? new Float64Array(n) : null;
    const endings = new Float64Array(trials);
    const depths = new Float64Array(trials);
    let hits = 0;
    for (let trial = 0; trial < trials; trial++) {
      if (shuffle) {
        shuffle.set(values);
        for (let i = n - 1; i > 0; i--) {
          const j = random(i + 1);
          const temp = shuffle[i];
          shuffle[i] = shuffle[j];
          shuffle[j] = temp;
        }
      }
      let balance = capital, peak = capital, depth = 0, hit = capital <= floor, index = 0;
      for (let i = 0; i < n; i++) {
        // Sample a fresh block start with replacement, wrapping through the original series.
        if (!shuffle) index = !blockSize || i % blockSize === 0 ? random(n) : (index + 1) % n;
        balance = safe(balance + (shuffle ? shuffle[i] : values[index]));
        if (balance <= floor) hit = true;
        peak = Math.max(peak, balance);
        depth = Math.max(depth, (peak - balance) / peak);
      }
      if (hit) hits++;
      endings[trial] = balance / scale;
      depths[trial] = 100 * depth;
    }
    return { method, seed, trials, blockSize, tradeCount: n, hits, hitRate: hits / trials,
      drawdown: percentiles(depths), ending: percentiles(endings) };
  }

  function instant(raw, offsetMinutes) {
    if (typeof raw !== "string") throw Error("time");
    const parts = /^(\d{4})([-.])(\d\d)\2(\d\d)[T ](\d\d):(\d\d):(\d\d)(?:\.(\d{1,3}))?(Z|([+-])(\d\d):?(\d\d))?$/.exec(raw);
    if (!parts) throw Error("time");
    const [, y, , month, day, hour, minute, second, fraction = "", zone, sign, hh, mm] = parts;
    if (+y < 1000 || +month < 1 || +month > 12 || +hour > 23 || +minute > 59 || +second > 59) throw Error("time");
    const utc = Date.UTC(+y, month - 1, +day, +hour, +minute, +second, +fraction.padEnd(3, "0"));
    if (new Date(utc).getUTCDate() !== +day) throw Error("time");
    let offset = 0;
    if (!zone) offset = integer(offsetMinutes, -840, 840, "offset");
    else if (zone !== "Z") {
      if (+mm > 59 || +hh * 60 + +mm > 840) throw Error("time");
      offset = (sign === "-" ? -1 : 1) * (+hh * 60 + +mm);
    }
    return utc - offset * 60000;
  }

  function calendar(timezone) {
    if (typeof timezone !== "string" || !/^[A-Za-z][A-Za-z0-9_+./-]{0,79}$/.test(timezone)) throw Error("timezone");
    let format;
    try {
      format = new Intl.DateTimeFormat("en-US", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" });
    } catch {
      throw Error("timezone");
    }
    return t => {
      const fields = Object.fromEntries(format.formatToParts(t).map(p => [p.type, p.value]));
      return fields.year + "-" + fields.month + "-" + fields.day;
    };
  }

  // For inclusive breaches, the smallest representable loss reaching the limit
  // is its ceiling in ledger units. Compute it without floating point rounding.
  function threshold(capital, percentage, max) {
    const pct = number(percentage, 1e-8, max);
    const digits = pct.toFixed(8);
    if (Number(digits) !== pct) throw Error("invalid");
    const product = BigInt(capital) * BigInt(digits.replace(".", ""));
    const denominator = 10000000000n;
    return { amount: capital * pct / 100, units: safe(Number((product + denominator - 1n) / denominator)) };
  }

  function challenge(input) {
    const { capital, values, scale } = ledger(input, false);
    const { mode, timezone, trades } = input;
    if (!["fixed", "trailing"].includes(mode)) throw Error("invalid");
    const daily = threshold(capital, input.dailyLoss, 100);
    const total = threshold(capital, input.maxLoss, 100);
    const goal = threshold(capital, input.target, 1000000);
    const minDays = integer(input.minDays, 1, MAX_TRADES);
    const dayOf = calendar(timezone);
    const times = trades.map(trade => instant(trade?.time, input.offsetMinutes));
    for (let i = 1; i < times.length; i++) if (times[i] < times[i - 1]) throw Error("order");
    const dates = new Set();
    let balance = capital, peak = capital, open = capital, date, dailyFloor, totalFloor;
    let firstBreach = null, passedAt = null, observed = 0;
    for (let i = 0; i < trades.length; i++) {
      const day = dayOf(times[i]);
      if (day !== date) {
        open = balance;
        date = day;
        dates.add(day);
      }
      balance = safe(balance + values[i]);
      observed++;
      peak = Math.max(peak, balance);
      const anchor = mode === "trailing" ? peak : capital;
      dailyFloor = (open - daily.amount) / scale;
      totalFloor = (anchor - total.amount) / scale;
      const dailyHit = open - balance >= daily.units;
      const totalHit = anchor - balance >= total.units;
      const point = { index: observed, time: trades[i].time, day, balance: balance / scale };
      if (dailyHit || totalHit) {
        const rule = dailyHit && totalHit ? "both" : dailyHit ? "daily" : "total";
        firstBreach = { ...point, rule, dailyFloor, totalFloor };
        break;
      }
      if (balance - capital >= goal.units && dates.size >= minDays) {
        passedAt = point;
        break;
      }
    }
    return { status: firstBreach ? "breached" : passedAt ? "passed" : "incomplete",
      balance: balance / scale, peak: peak / scale, days: dates.size, observed,
      firstBreach, passedAt, targetBalance: (capital + goal.amount) / scale,
      dailyFloor, totalFloor, closeOnly: true };
  }

  return { MAX_DRAWS, MAX_TRIALS, simulate, challenge };
});
