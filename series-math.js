(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.QASeries = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MAX_BYTES = 1024 * 1024, MAX_ROWS = 10000;
  // Synthetic examples: deposits at April and November closes, withdrawal in August.
  const samples = [
    "date,equity,flow\n2024-12-31,10000,0\n2025-01-31,10200,0\n2025-02-28,10100,0\n" +
      "2025-03-31,10350,0\n2025-04-30,10720,500\n2025-05-30,11110,0\n2025-06-30,11225,0\n" +
      "2025-07-31,11160,0\n2025-08-29,11040,-250\n2025-09-30,11420,0\n2025-10-31,11200,0\n" +
      "2025-11-28,11960,500\n2025-12-31,12130,0",
    "date,return\n2024-12-31,0\n2025-01-31,0.018\n2025-02-28,-0.021\n" +
      "2025-03-31,0.016\n2025-04-30,0.009\n2025-05-30,0.031\n2025-06-30,-0.006\n" +
      "2025-07-31,-0.012\n2025-08-29,0.015\n2025-09-30,0.024\n2025-10-31,-0.008\n" +
      "2025-11-28,0.034\n2025-12-31,0.011"
  ];

  function numeric(value, error = "number") {
    if (typeof value === "string") {
      const text = value.trim();
      if (text.length > 64 || !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(text)) throw Error(error);
      value = Number(text);
      if (value === 0 && /[1-9]/.test(text.split(/e/i)[0])) throw Error(error);
    }
    if (!Number.isFinite(value)) throw Error(error);
    return value;
  }

  function bound(n) {
    if (!Number.isFinite(n) || Math.abs(n) > 1e15) throw Error("overflow");
    return n;
  }

  function monthOf(date) {
    if (typeof date !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date)) throw Error("date");
    const [year, month, day] = date.split("-").map(Number);
    if (month < 1 || month > 12 || day < 1 || day > new Date(Date.UTC(year, month, 0)).getUTCDate()) {
      throw Error("date");
    }
    return year * 12 + month - 1;
  }

  function validate(kind, rows) {
    if (!["equity", "return"].includes(kind) || !Array.isArray(rows) || !rows.length) throw Error("format");
    if (rows.length > MAX_ROWS) throw Error("size");
    const checked = [];
    for (const row of rows) {
      const date = row?.date;
      monthOf(date);
      if (checked.length && date <= checked[checked.length - 1].date) throw Error("order");
      const value = bound(numeric(row.value));
      const flow = row.flow === undefined ? 0 : bound(numeric(row.flow));
      if (!checked.length && (flow !== 0 || (kind === "return" && value !== 0))) throw Error("baseline");
      if (kind === "return" && flow !== 0) throw Error("format");
      if (kind === "equity" ? value <= 0 || value - flow <= 0 : value <= -1) throw Error("wealth");
      checked.push({ date, value, flow });
    }
    return { kind, rows: checked };
  }

  // Only scalar cells are accepted. Embedded delimiters, labels and formulas are unsupported.
  function cells(line) {
    return line.split(",").map(raw => {
      const field = raw.trim();
      if (!field.includes('"')) return field;
      if (!/^"[^"]*"$/.test(field)) throw Error("format");
      return field.slice(1, -1).trim();
    });
  }

  function parse(csv) {
    if (typeof csv !== "string") throw Error("format");
    if (csv.length > MAX_BYTES || new TextEncoder().encode(csv).length > MAX_BYTES) throw Error("size");
    const lines = csv.replace(/^\uFEFF/, "").trim().split(/\r\n?|\n/);
    if (lines.length > MAX_ROWS + 1) throw Error("size");
    const header = cells(lines.shift()).join(",").toLowerCase();
    if (!["date,equity", "date,equity,flow", "date,return"].includes(header)) throw Error("format");
    const columns = header.split(",");
    const rows = lines.map(line => {
      const fields = cells(line);
      if (fields.length !== columns.length) throw Error("format");
      return { date: fields[0], value: fields[1], flow: fields[2] };
    });
    return validate(columns[1], rows);
  }

  function series(input) {
    return typeof input === "string" ? parse(input) : validate(input?.kind, input?.rows);
  }

  // Retain unmatched intermediate observations. A flow at t is external money
  // already included in that close, so remove it before linking t-1 to t.
  function interval(source, start, end) {
    const { kind, rows } = source;
    let growth = 1;
    for (let i = start + 1; i <= end; i++) {
      const factor = kind === "return" ? 1 + rows[i].value : (rows[i].value - rows[i].flow) / rows[i - 1].value;
      growth *= factor;
      if (!Number.isFinite(growth) || growth <= 0) throw Error("overflow");
    }
    if (growth - 1 <= -1) throw Error("overflow");
    return bound(growth - 1);
  }

  function stats(values) {
    const n = values.length;
    if (!n) return { mean: null, volatility: null, sharpe: null };
    const mean = values.reduce((a, b) => a + b, 0) / n;
    if (n === 1) return { mean, volatility: null, sharpe: null };
    const sum = values.reduce((acc, r) => acc + (r - mean) ** 2, 0);
    // The same rate linked through different numbers of closes can differ by a few ulps.
    const flat = Math.sqrt(sum / (n - 1)) <= 8 * Number.EPSILON * Math.max(1, Math.abs(mean));
    const volatility = flat ? 0 : Math.sqrt(sum / (n - 1)) * Math.sqrt(12);
    return { mean, volatility, sharpe: flat ? null : mean * 12 / volatility };
  }

  function contributions(months, start, initial, monthly) {
    const contributed = bound(initial + monthly * months.length);
    let ending = initial, lumpSum = contributed;
    const path = [{ date: start, contributed: initial, ending, lumpSum }];
    for (const row of months) {
      const factor = 1 + row.primary;
      ending = bound(ending * factor + monthly);
      lumpSum = bound(lumpSum * factor);
      if (lumpSum <= 0) throw Error("overflow");
      path.push({ date: row.date, contributed: initial + monthly * path.length, ending, lumpSum });
    }
    return { contributed, ending, lumpSum, periods: months.length, path };
  }

  function compare(input) {
    const a = series(input?.primary), b = series(input?.benchmark);
    const initial = numeric(input.initial, "capital"), monthly = numeric(input.monthly, "capital");
    if (initial < 0 || monthly < 0 || initial > 1e12 || monthly > 1e12 || initial + monthly === 0) throw Error("capital");
    const dates = new Map(b.rows.map((row, i) => [row.date, i]));
    const common = new Map();
    let matched = 0;
    a.rows.forEach(({ date }, i) => {
      if (dates.has(date)) {
        matched++;
        const month = monthOf(date);
        common.set(month, { date, month, a: i, b: dates.get(date) });
      }
    });
    const endpoints = Array.from(common.values());
    if (endpoints.length < 2) throw Error("overlap");
    let missingMonths = 0, skippedMonths = 0;
    const months = [];
    for (let i = 1; i < endpoints.length; i++) {
      const prev = endpoints[i - 1], next = endpoints[i];
      const missing = next.month - prev.month - 1;
      if (missing > 0) {
        missingMonths += missing;
        skippedMonths++;
        continue;
      }
      months.push({ date: next.date, primary: interval(a, prev.a, next.a), benchmark: interval(b, prev.b, next.b) });
    }
    const primary = stats(months.map(m => m.primary));
    const benchmark = stats(months.map(m => m.benchmark));
    let correlation = null;
    if (primary.volatility && benchmark.volatility) {
      const sum = months.reduce((acc, r) => acc + (r.primary - primary.mean) * (r.benchmark - benchmark.mean), 0);
      const ratio = (sum / (months.length - 1)) * 12 / (primary.volatility * benchmark.volatility);
      correlation = Math.max(-1, Math.min(1, ratio));
    }
    const start = endpoints[0].date, end = endpoints[endpoints.length - 1].date;
    return { start, end, matched, endpoints: endpoints.length,
      primaryOnly: a.rows.length - matched, benchmarkOnly: b.rows.length - matched,
      missingMonths, skippedMonths, months, primary, benchmark, correlation,
      dca: missingMonths ? null : contributions(months, start, initial, monthly) };
  }

  return { MAX_BYTES, MAX_ROWS, samples, parse, compare };
});
