// Turns a TradingView "List of trades" export (CSV or XLSX) into the CSV that
// trade-report.js reads: one opening deposit, then one row per closed trade.
// Runs in the browser only. Symbols, signal names and comments are dropped.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.QATradingView = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MAX_BYTES = 20 * 1024 * 1024, MAX_XML = 120 * 1024 * 1024, MAX_ROWS = 200000;

  function check(condition, reason = "tv_layout") {
    if (!condition) throw new Error(reason);
  }

  // Header names seen in exports from 2022 to 2026 (English and French), plus
  // the Chinese names. The currency is part of the name: "Net P&L USD".
  const key = text => text.toLowerCase().replace(/[\s_.\u00a0-]+/g, "");
  const money = "(?:[a-z]{2,6}|[$€£¥₿])?$";
  const names = {
    trade: /^(?:trade#|tradeno|trade№|n°detransaction|n°detrade|交易#|交易编号|交易号)$/,
    type: /^(?:type|类型)$/,
    signal: /^(?:signal|信号)$/,
    time: /^(?:date\/time|dateandtime|date\/heure|dateetheure|日期\/时间|日期和时间)$/,
    net: new RegExp("^(?:netp&l|profit|p&l|p&lnet|净损益|净盈亏|盈亏|获利|利润)" + money),
    cum: new RegExp("^(?:cumulativep&l|cumulativeprofit|cumprofit|profitcumulé|p&lcumulé|累计损益|累计盈亏|累计获利|累计利润)" + money),
    cumPct: /^(?:cumulativep&l|cumulativeprofit|cumprofit|profitcumulé|p&lcumulé|累计损益|累计盈亏|累计获利|累计利润)%$/,
    netPct: /^(?:netp&l|profit|p&l|p&lnet|净损益|净盈亏|盈亏|获利|利润)%$/,
    value: /^positionsize\(value\)$/
  };

  function header(row) {
    const index = {};
    row.forEach((label, i) => {
      const text = key(label);
      for (const [name, pattern] of Object.entries(names)) {
        if (!(name in index) && pattern.test(text)) { index[name] = i; break; }
      }
    });
    return ["trade", "type", "time", "net"].every(name => name in index) ? index : null;
  }

  // Many "%" columns but unknown names: most likely an export in another language.
  const foreign = row => row.length >= 9 && row.filter(label => label.includes("%")).length >= 3;

  function csvRows(text) {
    const first = text.split(/[\r\n]/, 1)[0];
    const delimiter = first.includes("\t") ? "\t" : first.includes(";") ? ";" : ",";
    const rows = [];
    let row = [], field = "", quoted = false;
    for (let i = 0; i <= text.length; i++) {
      const char = i === text.length ? "\n" : text[i];
      if (quoted) {
        if (char !== '"') field += char;
        else if (text[i + 1] === '"') { field += char; i++; }
        else quoted = false;
      } else if (char === '"') quoted = true;
      else if (char === delimiter) { row.push(field.trim()); field = ""; }
      else if (char === "\n" || char === "\r") {
        row.push(field.trim());
        field = "";
        if (row.some(Boolean)) rows.push(row);
        check(rows.length <= MAX_ROWS, "too_large");
        row = [];
        if (rows.length === 1 && !header(rows[0])) return { rows, comma: false };
      } else field += char;
    }
    check(!quoted);
    return { rows, comma: delimiter === ";" };
  }

  // --- XLSX: a zip of small XML files. Only the parts with cell values are read.
  async function inflate(bytes) {
    const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
    const parts = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_XML) { reader.cancel(); throw new Error("too_large"); }
      parts.push(value);
    }
    return new Blob(parts).text();
  }

  function unzip(bytes) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let end = bytes.length - 22;
    while (end >= 0 && end > bytes.length - 65558 && view.getUint32(end, true) !== 0x06054b50) end--;
    check(end >= 0 && view.getUint32(end, true) === 0x06054b50);
    const files = new Map();
    let at = view.getUint32(end + 16, true);
    for (let left = view.getUint16(end + 10, true); left > 0; left--) {
      check(at + 46 <= bytes.length && view.getUint32(at, true) === 0x02014b50);
      const nameSize = view.getUint16(at + 28, true);
      const name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nameSize));
      files.set(name, { method: view.getUint16(at + 10, true), size: view.getUint32(at + 20, true), offset: view.getUint32(at + 42, true) });
      at += 46 + nameSize + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
    }
    return {
      names: Array.from(files.keys()),
      async text(name) {
        const file = files.get(name);
        if (!file) return "";
        check(file.offset + 30 <= bytes.length && view.getUint32(file.offset, true) === 0x04034b50);
        const start = file.offset + 30 + view.getUint16(file.offset + 26, true) + view.getUint16(file.offset + 28, true);
        const data = bytes.subarray(start, start + file.size);
        check(file.method === 0 || file.method === 8);
        return file.method ? inflate(data) : new TextDecoder().decode(data);
      }
    };
  }

  const entities = { lt: "<", gt: ">", quot: '"', apos: "'", amp: "&" };
  const plain = xml => xml.replace(/<[^>]*>/g, "").replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi,
    (all, hex, dec, name) => name ? entities[name] ?? all : String.fromCodePoint(parseInt(hex || dec, hex ? 16 : 10)));
  // Phonetic hints (rPh) are not part of a cell's text.
  const strings = xml => (xml.match(/<t(?:\s[^>]*)?>[^<]*<\/t>/g) || []).map(plain).join("");

  function sheetRows(xml, shared) {
    const rows = [];
    for (const [, body] of xml.matchAll(/<row\b[^>]*?>([\s\S]*?)<\/row>/g)) {
      const row = [];
      for (const [, attributes, cell] of body.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const letters = /\br="([A-Z]{1,3})\d+"/.exec(attributes)?.[1];
        let column = row.length;
        if (letters) column = [...letters].reduce((sum, letter) => sum * 26 + letter.charCodeAt(0) - 64, 0) - 1;
        check(column < 256);
        const type = /\bt="(\w+)"/.exec(attributes)?.[1];
        const value = /<v[^>]*>([^<]*)<\/v>/.exec(cell || "")?.[1] ?? "";
        while (row.length < column) row.push("");
        row[column] = (type === "s" ? shared[+value] ?? "" : type === "inlineStr" ? strings(cell || "") : plain(value)).trim();
      }
      if (row.some(Boolean)) rows.push(row);
      check(rows.length <= MAX_ROWS, "too_large");
      if (rows.length === 1 && !header(rows[0])) return rows;
    }
    return rows;
  }

  async function xlsxRows(bytes) {
    check(typeof DecompressionStream === "function", "tv_xlsx");
    const zip = unzip(bytes);
    const shared = ((await zip.text("xl/sharedStrings.xml"))
      .replace(/<rPh\b[\s\S]*?<\/rPh>/g, "").match(/<si>[\s\S]*?<\/si>|<si\/>/g) || []).map(strings);
    let unknown = false;
    for (const name of zip.names.filter(item => /^xl\/worksheets\/[^/]+\.xml$/.test(item))) {
      const rows = sheetRows(await zip.text(name), shared);
      if (rows.length && header(rows[0])) return rows;
      unknown ||= rows.length > 0 && foreign(rows[0]);
    }
    throw new Error(unknown ? "tv_language" : "tv_sheet");
  }

  // --- Values
  function number(raw, comma) {
    let text = raw.replace(/^−/, "-").replace(/[\s\u00a0\u2009\u202f]/g, "");
    text = comma ? text.replace(/\.(?=\d{3}(?:\D|$))/g, "").replace(",", ".") : text.replace(/,(?=\d{3}(?:\D|$))/g, "");
    check(/^[+-]?\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(text) && Math.abs(Number(text)) < 1e11);
    return Number(text);
  }

  // A number without exponent and with at most eight decimals.
  const amount = value => value.toFixed(8).replace(/\.?0+$/, "").replace(/^-0$/, "0");
  const two = value => String(value).padStart(2, "0");

  // Reads the dates of all trades at once, because 03/04/2026 alone does not say
  // which number is the month: closing times must not run backwards.
  function clock(rows, index, notes) {
    const raw = rows.map(row => row[index.time] || "");
    const slashed = raw.map(text => /^(\d\d?)[/.](\d\d?)[/.](\d{4})(?:,?\s+(\d\d?):(\d\d)(?::(\d\d))?)?$/.exec(text));
    let dayFirst = null;
    if (slashed.some(Boolean)) {
      if (slashed.some(m => m && +m[1] > 12)) dayFirst = true;
      if (slashed.some(m => m && +m[2] > 12)) { check(dayFirst === null, "tv_date"); dayFirst = false; }
      if (dayFirst === null) {
        const ordered = first => {
          const times = slashed.filter(Boolean).map(m => m[3] + two(first ? m[2] : m[1]) + two(first ? m[1] : m[2]));
          const ups = times.filter((time, i) => i && time > times[i - 1]).length;
          const downs = times.filter((time, i) => i && time < times[i - 1]).length;
          return Math.min(ups, downs);
        };
        const day = ordered(true), month = ordered(false);
        dayFirst = day < month;
        notes.add("tv_date_order");
      }
    }
    return raw.map((text, i) => {
      const m = slashed[i];
      if (m) {
        return `${m[3]}-${two(dayFirst ? m[2] : m[1])}-${two(dayFirst ? m[1] : m[2])}` +
          (m[4] ? `T${two(m[4])}:${m[5]}:${m[6] || "00"}` : "");
      }
      if (/^\d{5}(?:\.\d+)?$/.test(text)) { // A spreadsheet date: days since 1899-12-30.
        return new Date(Math.round((Number(text) - 25569) * 86400) * 1000).toISOString().slice(0, 19);
      }
      return text.replace(/([+-]\d\d)(\d\d)$/, (all, hour, minute, at) => at > 10 ? `${hour}:${minute}` : all);
    });
  }

  // The export leaves out the starting capital. Every row gives a range for it
  // (cumulative P&L ÷ cumulative %, which is rounded to 0.01), so take the
  // roundest number that fits all rows. Null when the rows do not agree.
  function startingCapital(rows, index, comma, scale) {
    if (!("cum" in index && "cumPct" in index) || !scale) return null;
    let low = 0, high = Infinity, seen = 0;
    for (const row of rows) {
      if (!row[index.cum] || !row[index.cumPct]) continue;
      const total = Math.abs(number(row[index.cum], comma)), share = Math.abs(number(row[index.cumPct], comma)) * scale;
      if (!total || share < 0.02) continue;
      seen++;
      low = Math.max(low, (total - 0.006) / (share + 0.0051) * 100);
      high = Math.min(high, (total + 0.006) / (share - 0.0051) * 100);
    }
    if (!seen || low > high || high - low > high * 0.05) return null;
    for (let step = 10 ** Math.floor(Math.log10(high)); step >= 0.01; step /= 10) {
      const value = Math.ceil(low / step - 1e-9) * step;
      if (value <= high) return Number(value.toFixed(2));
    }
    return null;
  }

  // In a workbook a percentage may be stored as 2.06 or as 0.0206.
  function percentScale(rows, index, comma, workbook) {
    if (!workbook) return 1;
    if (!("netPct" in index && "value" in index)) return 0;
    let best = null;
    for (const row of rows) {
      if (!row[index.netPct] || !row[index.value]) continue;
      const net = Math.abs(number(row[index.net], comma)), value = Math.abs(number(row[index.value], comma));
      if (net && value && (!best || net > best.net)) best = { net, share: Math.abs(number(row[index.netPct], comma)) / (net / value) };
    }
    if (!best) return 0;
    return best.share > 50 && best.share < 200 ? 1 : best.share > 0.5 && best.share < 2 ? 100 : 0;
  }

  function convertRows(all, comma, workbook) {
    const index = header(all[0]), rows = all.slice(1), notes = new Set();
    const times = clock(rows, index, notes), trades = new Map();
    rows.forEach((row, i) => {
      const id = row[index.trade], type = key(row[index.type] || "");
      const closing = /^(?:exit|close|sortie|退出|离场|出场|平)/.test(type);
      check(id && (closing || /^(?:entry|entrée|进场|入场|开)/.test(type)));
      const trade = trades.get(id) || {};
      check(!(closing ? trade.close : trade.open));
      trades.set(id, trade);
      if (!closing) { trade.open = times[i]; return; }
      // A position still open at the end of the test is listed with the signal "Open".
      const pending = !times[i] || /^(?:open|未平仓)$/.test(key(row[index.signal] || ""));
      trade.close = pending ? "open" : times[i];
      if (!pending) trade.net = number(row[index.net], comma);
      trade.order = Number(id.replace(/\D/g, "")) || 0;
    });
    const closed = Array.from(trades.values()).filter(trade => trade.net !== undefined);
    if (closed.length < trades.size) notes.add("tv_open");
    check(closed.length, "no_trades");
    // With a UTC offset the clock can jump back in autumn, so compare instants.
    const instant = time => Date.parse(/(?:Z|[+-]\d\d:\d\d)$/.test(time) || time.length <= 10 ? time : time + "Z") || 0;
    closed.sort((a, b) => instant(a.close) - instant(b.close) || a.order - b.order);
    const capital = startingCapital(rows, index, comma, percentScale(rows, index, comma, workbook));
    const lines = ["time,type,net"];
    if (capital) {
      lines.push(`${closed[0].close},deposit,${amount(capital)}`);
      notes.add("tv_capital");
    }
    for (const trade of closed) lines.push(`${trade.close},trade,${amount(trade.net)}`);
    return { csv: lines.join("\n"), notes: Array.from(notes), capital, count: closed.length };
  }

  // Null when the file is not a TradingView export.
  async function convert(input, decode) {
    const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
    check(bytes.length <= MAX_BYTES, "too_large");
    if (bytes[0] === 0x50 && bytes[1] === 0x4b) return convertRows(await xlsxRows(bytes), false, true);
    const text = decode(bytes).trim();
    if (text.startsWith("<")) return null;
    const { rows, comma } = csvRows(text);
    if (!rows.length) return null;
    if (!header(rows[0])) {
      check(!foreign(rows[0]), "tv_language");
      return null;
    }
    return convertRows(rows, comma, false);
  }

  return { convert };
});
