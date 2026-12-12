// Local-only report parser. Never instantiate an imported document or retain
// filenames, account details, deal identifiers, symbols or comments.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.QAReport = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MAX_BYTES = 20 * 1024 * 1024;
  const MAX_ROWS = 100000, MAX_CELLS = 128, MAX_FIELD = 8192;
  const fields = {
    time: ["time", "date", "datetime", "timestamp", "closetime", "时间", "日期", "日期时间", "平仓时间"],
    type: ["type", "dealtype", "类型", "交易类型", "成交类型"],
    direction: ["direction", "entry", "方向", "出入", "进出", "出入场", "入场"],
    profit: ["profit", "pnl", "p&l", "grosspnl", "利润", "盈利", "盈亏", "获利"],
    net: ["net", "netpnl", "netp&l", "netprofit", "净利润", "净盈亏", "净盈利"],
    commission: ["commission", "commissions", "佣金", "手续费"],
    swap: ["swap", "swaps", "interest", "隔夜利息", "库存费", "利息", "隔夜费"],
    fees: ["fee", "fees", "费用", "其他费用"],
    balance: ["balance", "账户余额", "余额", "结余"],
    equity: ["equity", "净值", "账户净值"]
  };
  const aliases = new Map(Object.entries(fields).flatMap(([key, names]) => names.map(name => [name, key])));
  const samples = Object.freeze([`time,type,profit,commission,swap,balance
2026-01-05T08:00:00Z,deposit,10000,0,0,10000
2026-01-05T10:00:00Z,trade,130,-2,0,10128
2026-01-05T14:00:00Z,trade,-85,-2,0,10041
2026-01-06T10:00:00Z,trade,-32,-2,0,10007
2026-01-06T14:00:00Z,trade,-40,-2,-1,9964
2026-01-07T10:00:00Z,trade,120,-2,0,10082
2026-01-08T10:00:00Z,trade,45,-2,0,10125
2026-01-08T14:00:00Z,trade,-10,-2,0,10113
2026-01-09T14:00:00Z,trade,88,-2,0,10199
2026-01-09T15:00:00Z,withdrawal,-250,0,0,9949
2026-01-12T10:00:00Z,trade,-20,-2,0,9927
2026-01-12T14:00:00Z,trade,170,-2,0,10095
2026-01-13T10:00:00Z,trade,-66,-2,0,10027
2026-01-14T14:00:00Z,trade,40,-2,0,10065`]);

  function requireValue(condition, reason = "invalid") {
    if (!condition) throw new Error(reason);
  }

  function decode(input) {
    if (typeof input === "string") {
      requireValue(input.length <= MAX_BYTES && new TextEncoder().encode(input).length <= MAX_BYTES, "too_large");
      return input.replace(/^\uFEFF/, "");
    }
    requireValue(input instanceof ArrayBuffer || input instanceof Uint8Array, "format");
    requireValue(input.byteLength <= MAX_BYTES, "too_large");
    const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
    let encoding = "utf-8";
    if (bytes[0] === 0xff && bytes[1] === 0xfe) encoding = "utf-16le";
    else if (bytes[0] === 0xfe && bytes[1] === 0xff) encoding = "utf-16be";
    else {
      let zeros = 0;
      for (let i = 1; i < Math.min(400, bytes.length); i += 2) if (!bytes[i]) zeros++;
      if (zeros > 100) encoding = "utf-16le";
    }
    try {
      return new TextDecoder(encoding, { fatal: true }).decode(bytes);
    } catch {
      throw new Error("format");
    }
  }

  function key(value) {
    return value.toLowerCase().replace(/[\s_-]+/g, "");
  }

  function columns(header, html) {
    const result = {};
    for (const [i, label] of header.entries()) {
      const field = aliases.get(key(label));
      if (!field) continue;
      if (field in result) {
        if (html) return null; // The Orders table often has two Time columns.
        throw new Error("format");
      }
      result[field] = i;
    }
    if (!("profit" in result || "net" in result)) return null;
    if (html && !["time", "type", "direction", "balance"].every(k => k in result)) return null;
    return result;
  }

  // Bounded token scanning instead of a DOM. Even imported <img> tags can
  // otherwise trigger external requests. Disallow raw script-bearing elements.
  function htmlRows(text, consume) {
    requireValue(!/<\s*(?:script|iframe|object|embed|svg|math|textarea|template|noscript)\b/i.test(text), "unsupported");
    const tags = /<!--|<[^<>]{1,4096}>/g;
    let match, row = null, cell = null, last = 0, index = null;
    let depth = 0, table = 0, done = false, spans = false;
    while ((match = tags.exec(text))) {
      if (cell !== null) {
        requireValue(cell.length + match.index - last <= MAX_FIELD, "too_large");
        cell += text.slice(last, match.index);
      }
      const token = match[0];
      if (token === "<!--") {
        const end = text.indexOf("-->", tags.lastIndex);
        requireValue(end >= 0, "format");
        last = tags.lastIndex = end + 3;
        continue;
      }
      last = tags.lastIndex;
      const tag = token.match(/^<(\/?[a-z]+)/i)?.[1]?.toLowerCase();
      if (tag === "table") {
        requireValue(!row && !table, "format");
        depth++;
      } else if (tag === "/table") {
        requireValue(depth > 0 && !row, "format");
        if (depth === table) { done = true; table = 0; }
        depth--;
      } else if (tag === "tr" && depth > 0) {
        requireValue(!row, "format");
        row = [];
        spans = false;
      } else if ((tag === "td" || tag === "th") && row) {
        requireValue(cell === null && row.length < MAX_CELLS, "format");
        cell = "";
        if (/\bcolspan\s*=/i.test(token)) spans = true;
      } else if ((tag === "/td" || tag === "/th") && row) {
        requireValue(cell !== null, "format");
        row.push(cell.replace(/&(?:nbsp|#160|#x0*a0);/gi, " ").replace(/&amp;/gi, "&")
          .replace(/&(?:minus|#8722);/gi, "-").trim());
        cell = null;
      } else if (tag === "/tr" && row) {
        requireValue(cell === null, "format");
        if (table) {
          // MT5 appends a merged-cell subtotal and empty spacer rows.
          if (row.some(Boolean) && !(spans && row[0] === "")) consume(index, row);
        } else {
          const head = columns(row, true);
          if (head) {
            requireValue(!done, "unsupported");
            table = depth;
            index = head;
          }
        }
        row = null;
      }
    }
    requireValue(done && !depth && !row, "format");
  }

  function csvRows(text, consume) {
    const first = text.split(/[\r\n]/, 1)[0];
    const delimiter = first.includes("\t") ? "\t" : first.includes(";") ? ";" : ",";
    let index, width, row = [], field = "", quoted = false, closed = false;
    for (let i = 0; i <= text.length; i++) {
      const char = i === text.length ? "\n" : text[i];
      requireValue(field.length <= MAX_FIELD && row.length < MAX_CELLS, "too_large");
      if (quoted) {
        if (char !== '"') field += char;
        else if (text[i + 1] === '"') { field += char; i++; }
        else { quoted = false; closed = true; }
      } else if (char === delimiter || char === "\n" || char === "\r") {
        row.push(field.trim());
        field = "";
        closed = false;
        if (char === delimiter) continue;
        if (row.some(Boolean)) {
          if (!index) {
            width = row.length;
            index = columns(row, false);
            requireValue(index, "format");
          } else {
            requireValue(row.length === width, "format");
            consume(index, row);
          }
        }
        row = [];
      } else if (char === '"') {
        requireValue(!field.trim() && !closed, "format");
        field = "";
        quoted = true;
      } else if (!closed) field += char;
      else requireValue(/\s/.test(char), "format");
    }
    requireValue(index && !quoted, "format");
  }

  // Account amounts are fixed-point integers with up to eight decimals.
  function units(raw, optional = false) {
    if (optional && !raw) return 0n;
    const value = raw.replace(/^−/, "-").replace(/[\u00a0\u2009\u202f]/g, " ");
    requireValue(/^[+-]?(?:\d+|\d{1,3}(?: \d{3})+)(?:[.,]\d{1,8})?$/.test(value)
      || /^[+-]?\d{1,3}(?:,\d{3})+\.\d{1,8}$/.test(value));
    requireValue(value.length <= 32 && !/,\d{3}$/.test(value));
    const normalized = value.includes(".") ? value.replaceAll(",", "") : value.replace(",", ".");
    const [whole, fraction = ""] = normalized.replace(/[ +\-]/g, "").split(".");
    const amount = BigInt(whole + fraction.padEnd(8, "0"));
    requireValue(amount <= 100000000000000000000n);
    return value.startsWith("-") ? -amount : amount;
  }

  function cash(value) {
    requireValue(value >= -100000000000000000000n && value <= 100000000000000000000n);
    return Number(value) / 1e8;
  }

  function timestamp(raw) {
    const m = /^(\d{4})[-./](\d\d?)[-./](\d\d?)(?:[T ](\d\d?):(\d\d)(?::(\d\d)(\.\d{1,3})?)?(Z|[+-]\d\d:\d\d)?)?$/.exec(raw);
    requireValue(m, "invalid");
    const day = m[1] + "-" + m[2].padStart(2, "0") + "-" + m[3].padStart(2, "0");
    const d = Date.parse(day);
    requireValue(Number.isFinite(d) && new Date(d).toISOString().slice(0, 10) === day);
    if (!m[4]) return day;
    requireValue(+m[4] <= 23 && +m[5] <= 59 && +(m[6] || 0) <= 59);
    const result = day + "T" + m[4].padStart(2, "0") + ":" + m[5] + ":" + (m[6] || "00") + (m[7] || "") + (m[8] || "");
    requireValue(Number.isFinite(Date.parse(result)));
    return result;
  }

  function drawdown(path) {
    if (!path || path.length < 2) return null;
    let peak = path[0], worst = 0;
    if (peak <= 0) return null;
    for (const value of path) {
      peak = Math.max(peak, value);
      worst = Math.max(worst, (peak - value) / peak);
    }
    return worst;
  }

  function parse(input) {
    const text = decode(input).trim();
    requireValue(text && !text.includes("\0"), "format");
    const html = text.startsWith("<");
    const warnings = new Set();
    const trades = [];
    let balancePath = null, equityPath = null, expected = null, opening = null;
    let flows = 0n, deposits = 0n, withdrawals = 0n;
    let net = 0n, commission = 0n, swap = 0n, fees = 0n;
    let gains = 0n, lossesCash = 0n, largest = 0n;
    let count = 0, wins = 0, losses = 0, streak = 0, longestLossRun = 0;
    let previous = null, zone = null;
    function consume(index, row) {
      requireValue(++count <= MAX_ROWS, "too_large");
      const field = name => row[index[name]] || "";
      const time = "time" in index ? timestamp(field("time")) : null;
      if (!time) warnings.add("no_time");
      else {
        const kind = time.length === 10 ? "date" : /(?:Z|[+-]\d\d:\d\d)$/.test(time) ? "absolute" : "local";
        if (kind === "date") warnings.add("date_only");
        requireValue(zone === null || zone === kind, "inconsistent");
        zone = kind;
      }

      const type = key(field("type")), direction = key(field("direction"));
      const deposit = ["deposit", "入金", "存款"].includes(type);
      const withdrawal = ["withdrawal", "withdraw", "出金", "取款"].includes(type);
      const flow = deposit || withdrawal || ["balance", "余额", "结余"].includes(type);
      const entry = ["in", "entry", "开仓", "入场", "进场", "进入"].includes(direction);
      if (!flow) {
        requireValue(["", "trade", "buy", "sell", "close", "买", "卖", "买入", "卖出", "交易", "平仓"].includes(type), "unsupported");
        requireValue(entry || ["out", "outby", "close", "exit", "平仓", "出场", "退出", "离场"].includes(direction)
          || (!html && !direction), "unsupported");
      } else requireValue(!direction, "unsupported");

      const c = units(field("commission"), true), s = units(field("swap"), true), f = units(field("fees"), true);
      const costs = c + s + f;
      const provided = "net" in index;
      const profit = "profit" in index ? units(field("profit")) : null;
      let change = provided ? units(field("net")) : profit + costs;
      if (provided && profit !== null) requireValue(change === profit + costs, "inconsistent");
      if (provided && profit === null) warnings.add("net_only");
      // Some MT5 reports group a position's opening row with its close.
      // Zero-cash entries may consequently be out of order. Never reorder or
      // excuse a cash movement or a closing trade, even a flat one.
      if (time && !(entry && !change)) {
        const instant = Date.parse(zone === "local" ? time + "Z" : time);
        requireValue(previous === null || instant >= previous, "inconsistent");
        previous = instant;
      }
      if (flow) {
        requireValue(!c && !s && !f, "unsupported");
        if (withdrawal && change > 0n) change = -change;
        requireValue(!deposit || change >= 0n, "inconsistent");
        if (change >= 0n) deposits += change;
        else withdrawals -= change;
        if (count > 1 || change <= 0n) {
          flows += change;
          warnings.add("cash_flows");
        }
      } else {
        commission += c;
        swap += s;
        fees += f;
        net += change;
        if (entry) {
          requireValue((profit === null || profit === 0n) && change === costs, "unsupported");
          if (change) warnings.add("entry_fees");
        } else {
          trades.push({ time, net: cash(change) });
          if (change < 0n) {
            losses++;
            lossesCash -= change;
            longestLossRun = Math.max(++streak, longestLossRun);
          } else {
            streak = 0;
            if (change > 0n) {
              wins++;
              gains += change;
              if (change > largest) largest = change;
            }
          }
        }
      }
      const balance = "balance" in index ? units(field("balance")) : null;
      const initialDeposit = count === 1 && flow && change > 0n;
      if (count === 1) {
        if (initialDeposit) opening = balance ?? change;
        else if (balance !== null) opening = balance - change;
        if (opening !== null) balancePath = [cash(opening)];
        if ("equity" in index) equityPath = [];
        if (balance !== null && initialDeposit) requireValue(balance === change, "inconsistent");
      }
      if (opening !== null) {
        expected = opening + net + flows;
        if (balance !== null) requireValue(balance === expected, "inconsistent");
        if (!flow) balancePath.push(cash(expected - flows));
      }
      if (equityPath) equityPath.push(cash(units(field("equity")) - flows));
    }

    if (html) htmlRows(text, consume);
    else csvRows(text, consume);
    requireValue(trades.length > 0, "no_trades");
    const balanceDrawdown = drawdown(balancePath);
    const equityDrawdown = drawdown(equityPath);
    if (balanceDrawdown === null) warnings.add("no_balance");
    if (equityDrawdown === null) warnings.add("no_equity");
    return {
      format: html ? "mt5" : "csv", trades, count: trades.length, wins, losses,
      flat: trades.length - wins - losses, net: cash(net), closedNet: cash(gains - lossesCash),
      grossProfit: cash(gains), grossLoss: cash(lossesCash),
      profitFactor: lossesCash ? Number(gains) / Number(lossesCash) : null,
      largestWinShare: gains ? Number(largest) / Number(gains) : null,
      longestLossRun, commission: cash(commission), swap: cash(swap), fees: cash(fees),
      deposits: cash(deposits), withdrawals: cash(withdrawals),
      opening: opening === null ? null : cash(opening), ending: expected === null ? null : cash(expected),
      balancePath, equityPath, balanceDrawdown, equityDrawdown, warnings: Array.from(warnings)
    };
  }

  async function read(file) {
    requireValue(file && typeof file.arrayBuffer === "function" && /\.(csv|html?)$/i.test(file.name), "format");
    requireValue(file.size <= MAX_BYTES, "too_large");
    return parse(await file.arrayBuffer());
  }

  return { parse, decode, read, samples, MAX_BYTES };
});
