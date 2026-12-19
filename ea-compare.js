// Local EA comparison. Only explicit choices of public catalog IDs enter share links.
(function () {
  "use strict";

  const markets = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"];
  const minimums = [1, 30, 100, 300];
  const idPattern = /^EA-[0-9]{1,9}$/;
  const valid = n => Number.isFinite(n) && n >= 0;

  function readStats(row, engine) {
    const stats = {};
    const python = engine === "h1";
    const source = python ? row.h1Stats : row.mt5Stats;
    if ((!python && engine !== "mt5") || row.category === "Utility" || !source ||
        (!python && row.mt5 !== true) || (python && !Number.isInteger(row.h1))) return stats;
    for (const symbol of markets) {
      const run = source[symbol];
      if (!Number.isSafeInteger(run?.trades) || run.trades <= 0 || !valid(run.dd)) continue;
      const points = Math.round(run.dd * 100);
      if (!Number.isSafeInteger(points)) continue;
      stats[symbol] = { trades: run.trades, points, pf: !python && valid(run.pf) ? run.pf : null };
    }
    if (python && Object.keys(stats).length !== row.h1) return {};
    return stats;
  }

  function catalog(rows) {
    if (!Array.isArray(rows) || rows.length < 2) throw Error("catalog");
    const list = new Map();
    for (const row of rows) {
      if (typeof row?.id !== "string" || !idPattern.test(row.id) || list.has(row.id)) throw Error("catalog");
      const name = typeof row.name === "string" ? row.name.trim() : "";
      list.set(row.id, {
        id: row.id, name, category: row.category,
        h1: readStats(row, "h1"), mt5: readStats(row, "mt5")
      });
    }
    return list;
  }

  function pairs(a, b, engine, min) {
    if (!["mt5", "h1"].includes(engine) || !minimums.includes(min) || a.id === b.id) throw Error("selection");
    return markets.map(symbol => {
      const left = a[engine][symbol], right = b[engine][symbol];
      const present = !!left && !!right;
      const qualifies = present && left.trades >= min && right.trades >= min;
      return { symbol, left, right, present, gap: qualifies ? Math.abs(left.points - right.points) : null };
    });
  }

  function supported(ea, engine, min) {
    return markets.filter(m => ea[engine][m]?.trades >= min);
  }

  // Require overlap if the retained EA has an eligible market. No returns, stars
  // or drawdown values participate in choosing a replacement.
  function candidates(list, keep, replace, engine, min, market = "all") {
    const wanted = supported(keep, engine, min).filter(symbol => selected(market).includes(symbol));
    const category = replace?.category || keep.category;
    const scored = [];
    for (const ea of list.values()) {
      if (ea === keep || ea === replace) continue;
      const coverage = supported(ea, engine, min).filter(symbol => selected(market).includes(symbol));
      const common = wanted.filter(m => coverage.includes(m));
      if (!coverage.length || (wanted.length && !common.length)) continue;
      const same = !!category && category !== "Unclassified" && ea.category === category;
      scored.push({ ea, same, coverage: coverage.length, common: common.length });
    }
    return scored.sort((a, b) => Number(b.same) - Number(a.same) || b.common - a.common ||
      b.coverage - a.coverage || Number(a.ea.id.slice(3)) - Number(b.ea.id.slice(3)));
  }

  function resolve(list, hash) {
    const params = new URLSearchParams(hash.replace(/^#/, ""));
    const engine = params.get("engine") === "mt5" ? "mt5" : "h1";
    const market = markets.includes(params.get("market")) ? params.get("market") : "all";
    const n = Number(params.get("min"));
    const min = minimums.includes(n) ? n : 1;
    let left = list.get(params.get("left")), right = list.get(params.get("right"));
    const invalid = !!((params.has("market") && ![...markets,"all"].includes(params.get("market"))) ||
      (params.has("left") && !left) || (params.has("right") && !right) ||
      (left && left === right) || (params.has("min") && !minimums.includes(n)) ||
      (params.has("engine") && !["mt5", "h1"].includes(params.get("engine"))));
    if (left && left === right) right = null;
    const suggested = !!left !== !!right;
    const defaults = engine === "mt5" ? ["EA-1161", "EA-18222"] : ["EA-1075", "EA-1161"];
    const pool = [...list.values()];
    if (!left && !right) {
      left = list.get(defaults[0]) || pool.find(row => supported(row, engine, min).length) || pool[0];
      right = list.get(defaults[1]);
      if (left === right) right = null;
    }
    const retain = left || right;
    if (!left || !right) {
      const replacement = candidates(list, retain, null, engine, min, market)[0]?.ea ||
        candidates(list, retain, null, engine, 1, market)[0]?.ea || candidates(list, retain, null, engine, 1)[0]?.ea || pool.find(row => row !== retain);
      if (!left) left = replacement;
      else right = replacement;
    }
    return { left, right, engine, min, market, invalid, suggested };
  }

  function fragment({ left, right, engine, min, market = "all" }) {
    const params = new URLSearchParams({ left: left.id, right: right.id, engine, min });
    if (market !== "all") params.set("market", market);
    return "#" + params;
  }

  // The portable format only carries public selections. Never serialize state,
  // a saved record or catalog rows, and never use the link parser's fallbacks.
  const transferLimit = 1024;

  function readTransfer(raw, list) {
    if (typeof raw !== "string" || !raw.length || raw.length > transferLimit) throw Error("format");
    const value = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("format");
    if (value.version !== 1) throw Error("version");
    const keys = ["version","left","right","engine","market","min"];
    // These six fields only use ASCII without spaces or escapes. Compare the
    // compact form to catch duplicate keys that JSON.parse otherwise discards.
    if (Object.keys(value).length !== keys.length || keys.some(k => !Object.hasOwn(value,k)) ||
        raw.replace(/[\x20\t\r\n]/g,"") !== JSON.stringify(value)) throw Error("format");
    const {left,right,engine,market,min} = value;
    if (![left,right].every(id => typeof id === "string" && idPattern.test(id) && list.has(id))) throw Error("unknown");
    if (left === right) throw Error("duplicate");
    if (!["h1","mt5"].includes(engine) || !["all",...markets].includes(market) || !minimums.includes(min)) {
      throw Error("format");
    }
    return {left:list.get(left),right:list.get(right),engine,market,min};
  }

  function writeTransfer({left,right,engine,market,min}, list) {
    const raw = JSON.stringify({version:1,left:left.id,right:right.id,engine,market,min},null,2);
    readTransfer(raw,list);
    return raw;
  }

  async function readTransferFile(file, list) {
    if (!file || !/\.json$/i.test(file.name) || !["","application/json","text/json","text/plain",
      "application/octet-stream"].includes(file.type)) throw Error("format");
    if (!Number.isSafeInteger(file.size) || file.size <= 0 || file.size > transferLimit) throw Error("size");
    const data = await file.arrayBuffer();
    if (data.byteLength !== file.size) throw Error("size");
    const raw = new TextDecoder("utf-8",{fatal:true,ignoreBOM:true}).decode(data);
    return readTransfer(raw,list);
  }

  const storageKey = "quant-arena:ea-compare";
  const digest = /^[a-f0-9]{64}$/;
  const dateOnly = value => typeof value === "string" && /^\d{4}-\d\d-\d\d$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
  const instant = value => typeof value === "string" &&
    /^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,6})?(?:Z|[+]00:00)$/.test(value) &&
    dateOnly(value.slice(0,10)) && Number.isFinite(Date.parse(value));
  const selected = market => market === "all" ? markets : [market];

  // Metadata comes from a fixed public file. Never derive a source URL from the
  // local record, user input or a shared link. Keep run time distinct from price dates.
  function sources(archive, engine) {
    const python = engine === "h1";
    if (archive?.schemaVersion !== 1 || (python
        ? archive.barClock !== "h1-raw-timestamps-v1" || !instant(archive.recordedAt)
        : archive.kind !== "descriptive-native-vs-python-comparison")) throw Error("archive");
    const sourceRows = python ? archive.results : archive.rows;
    if (!Array.isArray(sourceRows) || !sourceRows.length) throw Error("archive");
    const byMarket = new Map();
    for (const row of sourceRows) {
      const id = python ? row?.ea : row?.eaId;
      const market = python ? row?.market : row?.symbol;
      if (!idPattern.test(id) || !markets.includes(market)) continue;
      const key = id + "/" + market;
      byMarket.set(key, byMarket.has(key) ? null : row);
    }
    return (id, market, stats) => {
      const row = byMarket.get(id + "/" + market);
      if (!row) return null;
      if (python) {
        return row.status === "completed" && typeof row.sha256 === "string" && digest.test(row.sha256)
          ? {from:archive.recordedAt, to:null, hash:row.sha256} : null;
      }
      const period = row.nativePeriod, native = row.native;
      const hash = row.snapshotHashes?.nativeReport;
      if (row.nativeStatus !== "completed" || row.comparisonEligible !== true || period?.timeframe !== "H1" ||
          !dateOnly(period.from) || !dateOnly(period.to) || period.from > period.to ||
          typeof hash !== "string" || !digest.test(hash) ||
          native?.totalTrades !== stats.trades || !Number.isFinite(native.maxEquityDrawdownPct) ||
          Math.round(Math.abs(native.maxEquityDrawdownPct) * 100) !== stats.points ||
          (native.profitFactor ?? null) !== stats.pf) return null;
      return {from:period.from, to:period.to, hash};
    };
  }

  function snapshot(pair, lookup) {
    const {left,right,engine,market,min} = pair;
    const entries = [];
    for (const ea of [left,right]) {
      for (const symbol of selected(market)) {
        const row = ea[engine][symbol];
        if (row) entries.push({id:ea.id, symbol, ...row, source:lookup(ea.id,symbol,row)});
      }
    }
    return {version:1, savedAt:new Date().toISOString(), left:left.id, right:right.id, engine, market, min, entries};
  }

  function readSnapshot(raw) {
    if (raw === null) return null;
    function require(ok) { if (!ok) throw Error("invalid"); }
    function fields(obj, names) {
      require(obj && typeof obj === "object" && !Array.isArray(obj) &&
        Object.keys(obj).length === names.length && names.every(k => Object.hasOwn(obj,k)));
    }
    require(typeof raw === "string" && raw.length <= 8192);
    const saved = JSON.parse(raw);
    require(saved && typeof saved === "object");
    if (saved.version !== 1) throw Error("version");
    fields(saved, ["version","savedAt","left","right","engine","market","min","entries"]);
    require(instant(saved.savedAt) && ["left","right"].every(k => typeof saved[k] === "string" && idPattern.test(saved[k])) &&
      saved.left !== saved.right && ["h1","mt5"].includes(saved.engine) && ["all",...markets].includes(saved.market) &&
      minimums.includes(saved.min) && Array.isArray(saved.entries) && saved.entries.length <= markets.length * 2);
    const seen = new Set();
    for (const row of saved.entries) {
      fields(row, ["id","symbol","trades","points","pf","source"]);
      const key = row.id + "/" + row.symbol;
      require([saved.left,saved.right].includes(row.id) && selected(saved.market).includes(row.symbol) &&
        !seen.has(key) && Number.isSafeInteger(row.trades) && row.trades > 0 &&
        Number.isSafeInteger(row.points) && row.points >= 0 &&
        (row.pf === null || (saved.engine === "mt5" && valid(row.pf))));
      seen.add(key);
      if (row.source !== null) {
        fields(row.source, ["from","to","hash"]);
        const {from,to,hash} = row.source;
        require(typeof hash === "string" && digest.test(hash) && (saved.engine === "h1"
          ? instant(from) && to === null : dateOnly(from) && dateOnly(to) && from <= to));
      }
    }
    return saved;
  }

  // A missing result or a different source fingerprint is a change worth
  // surfacing even when the rounded drawdown happens to be identical.
  function changes(saved, list, lookup = null) {
    return compareRows(saved, (id, symbol) => list.get(id)?.[saved.engine][symbol], lookup);
  }

  function compareRows(saved, rowAt, lookup) {
    const rows = [];
    for (const id of [saved.left,saved.right]) {
      for (const symbol of selected(saved.market)) {
        const prior = saved.entries.find(row => row.id === id && row.symbol === symbol);
        const current = rowAt(id,symbol);
        const next = current && lookup ? lookup(id, symbol, current) : null;
        let reason = "";
        if (prior && !current) reason = "lost";
        else if (!prior && current) reason = "added";
        else if (prior && current) {
          if (prior.points !== current.points || prior.trades !== current.trades || prior.pf !== current.pf) reason = "result";
          else if (lookup && !next) reason = "unknown";
          else if (lookup && !prior.source) reason = "verified";
          else if (lookup && (next.hash !== prior.source.hash || next.from !== prior.source.from ||
              next.to !== prior.source.to)) reason = "source";
        }
        if (reason) rows.push({id, symbol, reason, prior, current, next});
      }
    }
    return rows;
  }

  // Keep manual observations separate from the user's original comparison. A
  // change becomes observable here only when the visitor checks the archive.
  const weekKey = storageKey + ":checks";
  const weekSpan = 7 * 24 * 60 * 60 * 1000;
  const maxChanges = 8;
  const scope = saved => [saved.savedAt,saved.left,saved.right,saved.engine,saved.market,saved.min].join("/");

  function compareChecks(saved, previous, latest) {
    const getRow = (id, symbol) => latest.entries.find(row => row.id === id && row.symbol === symbol);
    return compareRows({...saved, entries:previous.entries}, getRow, (_id, _symbol, row) => row.source);
  }

  function readChecks(raw, saved) {
    if (raw === null) return null;
    const check = ok => { if (!ok) throw Error("history"); };
    check(typeof raw === "string" && raw.length <= 32768);
    const book = JSON.parse(raw);
    check(book?.version === 1 && Object.keys(book).sort().join(" ") === "checkedAt samples scope version");
    check(typeof book.scope === "string" && book.scope.length <= 128);
    if (book.scope !== scope(saved)) return null;
    check(instant(book.checkedAt) && Array.isArray(book.samples) && book.samples.length >= 1 &&
      book.samples.length <= maxChanges + 1);
    let last = null;
    for (const sample of book.samples) {
      check(sample && Object.keys(sample).sort().join(" ") === "at entries" && instant(sample.at) &&
        Date.parse(sample.at) >= Date.parse(saved.savedAt) && Date.parse(sample.at) <= Date.parse(book.checkedAt));
      // Reuse the bounded schema and validate each row against this exact pair.
      readSnapshot(JSON.stringify({...saved, entries:sample.entries}));
      if (sample.at === saved.savedAt) {
        check(JSON.stringify(sample.entries) === JSON.stringify(saved.entries));
      } else {
        check(sample.entries.every(row => row.source));
      }
      if (last) {
        check(Date.parse(sample.at) > Date.parse(last.at) &&
          compareChecks(saved,last,sample).length > 0);
      }
      last = sample;
    }
    return book;
  }

  function checkedHistory(saved, history, list, lookup, now = new Date().toISOString()) {
    if (!instant(now) || Date.parse(now) < Date.parse(history?.checkedAt || saved.savedAt)) throw Error("clock");
    if (history && history.scope !== scope(saved)) throw Error("scope");
    const samples = history ? [...history.samples] : [{at:saved.savedAt, entries:saved.entries}];
    const entries = [];
    for (const id of [saved.left,saved.right]) {
      for (const symbol of selected(saved.market)) {
        const stats = list.get(id)?.[saved.engine][symbol];
        if (!stats) continue;
        const source = lookup(id,symbol,stats);
        // An ambiguous or mismatched archive must never look like a confirmed change.
        if (!source) throw Error("unverified");
        entries.push({id,symbol,...stats,source});
      }
    }
    const sample = {at:now,entries};
    const prior = samples.at(-1);
    if (compareChecks(saved,prior,sample).length) {
      if (Date.parse(now) <= Date.parse(prior.at)) throw Error("clock");
      samples.push(sample);
    }
    // One predecessor is retained to explain the oldest visible transition.
    const start = Date.parse(now) - weekSpan;
    while (samples.length > 1 && (samples.length > maxChanges + 1 || Date.parse(samples[1].at) < start)) {
      samples.shift();
    }
    return {version:1,scope:scope(saved),checkedAt:now,samples};
  }

  function recentChanges(saved, book, now = Date.now()) {
    const events = [];
    if (!book || scope(saved) !== book.scope) return events;
    for (let i = book.samples.length - 1; i > 0; i--) {
      const sample = book.samples[i], at = Date.parse(sample.at);
      if (at < now - weekSpan || at > now) continue;
      const rows = compareChecks(saved,book.samples[i-1],sample);
      if (rows.length) events.push({at:sample.at,rows});
    }
    return events;
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { catalog, resolve, pairs, candidates, fragment, storageKey, snapshot, readSnapshot, changes, sources,
      weekKey, readChecks, checkedHistory, recentChanges, readTransfer, writeTransfer, readTransferFile };
    return;
  }

  const zh = document.documentElement.lang.startsWith("zh");
  const t = (en, cn) => zh ? cn : en;
  const get = id => document.getElementById("ec-" + id);
  const text = (id, message) => { get(id).textContent = message; };
  const label = ea => (ea.name ? ea.name + " · " : "") + ea.id;
  const category = ea => categories.get(ea.category) || t("Unclassified", "未分类");
  const categories = new Map(Array.from(get("categories").options, v => [v.value, v.text]));
  const sides = ["left", "right"];
  const number = value => value.toLocaleString(zh ? "zh-CN" : "en-US");
  const pct = value => (value / 100).toFixed(2) + "%";
  const diff = value => (value / 100).toFixed(2) + t(" pp", " 个百分点");
  const sourceName = engine => engine === "h1" ? "Python H1" : t("Native MT5 H1", "原生 MT5 H1");
  const keyName = side => side === "left" ? "A" : "B";
  const other = side => side === "left" ? "right" : "left";
  const add = (parent, tag, content, cls) => {
    const el = document.createElement(tag);
    if (content !== undefined) el.textContent = content;
    if (cls) el.className = cls;
    parent.append(el);
    return el;
  };
  let list, state;
  const inputs = {};

  function renderPicker(side) {
    const row = state[side], meta = get(side + "-meta");
    inputs[side].close();
    meta.replaceChildren();
    const link = add(meta, "a", row.id + " ↗");
    link.href = "/ea-pages/" + (zh ? "zh/" : "") + row.id + ".html";
    add(meta, "span", category(row));
    const n = supported(row, state.engine, 1).length;
    if (n) {
      add(meta, "span", n + t(" / 4 markets", " / 4 个品种"));
    } else {
      const alternative = state.engine === "h1" ? "mt5" : "h1";
      const message = row.category === "Utility" ? t("Utility only", "辅助工具") :
        t("No eligible runs", "无可用回测");
      add(meta, "span", message, "ec-caution");
      if (supported(row, alternative, 1).length) {
        add(meta, "span", t("Available on ", "可切换到 ") + sourceName(alternative));
      }
    }
  }

  function renderSuggestions(lines) {
    const panel = get("suggestions");
    panel.replaceChildren();
    panel.hidden = lines.some(line => line.gap !== null);
    if (panel.hidden) return;
    const { left, right, engine, min } = state;
    const leftValid = lines.some(row => row.left?.trades >= min);
    const rightValid = lines.some(row => row.right?.trades >= min);
    const message = lines.some(row => row.present) ? t("No market meets the minimum on both sides. Try a lower minimum.",
      "没有品种同时达到两侧的最低交易笔数，可降低笔数要求。") :
      t("No shared runs for these filters. Try a different market, EA or engine.",
        "当前条件下没有共同记录。可更换品种、EA 或引擎。");
    add(panel, "strong", message);
    const side = !leftValid && rightValid ? "left" : "right";
    const keep = state[other(side)];
    const suggestions = candidates(list, keep, state[side], engine, min, state.market).slice(0, 3);
    if (!suggestions.length) {
      if (min > 1 || state.market !== "all") {
        const relax = add(panel, "button", t("Check all markets from one trade", "放宽到全部品种、1 笔起"));
        relax.type = "button";
        relax.dataset.resetFilters = "";
        relax.onclick = () => {
          update({min:1, market:"all"});
          get("min").focus();
        };
      }
      return;
    }
    const hint = leftValid || rightValid ?
      t("Alternatives by category and shared coverage", "按类别和共同品种覆盖选择替代项") :
      t("Neither EA has enough data. Replace one, then choose a matching partner.", "两侧数据都不足。先替换一侧，再选有共同品种的另一侧。");
    add(panel, "p", hint);
    const choices = add(panel, "div");
    for (const {ea, common, coverage} of suggestions) {
      const choice = add(choices, "button");
      choice.type = "button";
      add(choice, "strong", t("Replace ", "替换 ") + keyName(side) + " → " + label(ea));
      add(choice, "small", category(ea) + " · " + (common ? common + t(" shared", " 个共同品种") :
        coverage + t(" markets", " 个品种")));
      choice.onclick = () => {
        update({[side]: ea});
        get(side).focus();
      };
    }
  }

  function metric(line, side) {
    const cell = document.createElement("div");
    cell.className = "ec-value ec-" + side;
    const result = line[side];
    add(cell, "span", keyName(side), "ec-letter");
    add(cell, "b", result ? pct(result.points) : "—");
    if (!result) {
      add(cell, "small", t("No record", "无可用记录"));
    } else {
      add(cell, "small", number(result.trades) + t(" trades", " 笔"),
        result.trades < state.min || result.trades < 30 ? "ec-caution" : "");
      if (state.engine === "mt5") add(cell, "small", "PF " + (result.pf === null ? "—" : result.pf.toFixed(2)));
    }
    return cell;
  }

  function renderGrid(lines) {
    const grid = get("grid");
    const top = Math.max(...lines.flatMap(line => [line.left?.points || 0, line.right?.points || 0]));
    const scale = Math.max(100, Math.ceil(top / 100) * 100);
    grid.replaceChildren();
    const head = add(grid, "div", undefined, "ec-row ec-head");
    add(head, "span", t("Market", "品种"));
    add(head, "span", "A · " + state.left.id, "ec-left");
    add(head, "span", t("Drawdown", "回撤") + " · 0 – " + (scale / 100) + "%", "ec-scale");
    add(head, "span", "B · " + state.right.id, "ec-right");
    add(head, "span", t("Absolute gap", "绝对差距"));
    for (const line of lines) {
      const el = add(grid, "section", undefined, "ec-row");
      el.dataset.market = line.symbol;
      const market = add(el, "h3", line.symbol);
      if (line.symbol === "XAUUSD" && state.engine === "h1") add(market, "small", t("GC=F proxy", "GC=F 代理"));
      el.append(metric(line, "left"));
      const chart = add(el, "div", undefined, "ec-track");
      chart.setAttribute("aria-hidden", "true");
      for (const side of sides) {
        const run = line[side];
        if (!run) continue;
        const bar = add(chart, "div", undefined, "ec-barline ec-" + side);
        bar.style.width = (100 * run.points / scale) + "%";
      }
      el.append(metric(line, "right"));
      const gap = line.gap !== null ? diff(line.gap) : (line.present ? t("Below minimum", "笔数不足") : t("No pair", "缺少配对"));
      const mark = add(el, "span", undefined, line.gap !== null ? "ec-gap" : "ec-gap ec-skip");
      if (line.gap !== null) add(mark, "span", t("Gap ", "差 "), "ec-gap-prefix");
      mark.append(gap);
    }
  }

  function renderSummary(lines) {
    const eligible = lines.filter(row => row.gap !== null);
    const summary = get("summary");
    summary.replaceChildren();
    const coverage = state.market === "all" ? eligible.length + t(" of 4 markets qualify", " / 4 个品种可比") :
      state.market + (eligible.length ? t(" · Both meet the minimum"," · 双方均达标") : t(" · No qualifying pair"," · 暂无符合条件的配对"));
    add(summary, "strong", coverage);
    if (eligible.length > 1) {
      const least = Math.min(...eligible.map(row => row.gap));
      const names = eligible.filter(row => row.gap === least).map(row => row.symbol).join(" / ");
      add(summary, "span", t("Smallest drawdown gap", "最小回撤差距") + " · " + names + " · " + diff(least));
    }
    const source = get("source");
    const note = state.engine === "h1" ?
      t("Python H1 uses translated strategies. Gold uses a futures proxy. The chart shows maximum drawdown magnitude.",
        "Python H1 使用移植策略，黄金使用期货代理。图中展示最大回撤幅度。") :
      t("MT5 shows the percentage at the largest cash drop in equity. PF is profit factor. A dash means unavailable.",
        "MT5 展示最大金额净值回撤对应的百分比。PF 为盈利因子，破折号表示缺少数据。");
    source.replaceChildren();
    if (lines.some(row => sides.some(side => row[side]?.trades < 30))) {
      add(source, "p", t("Small sample. At least one result has fewer than 30 trades. Check the counts before comparing.",
        "小样本提示：至少一项结果少于 30 笔，请核对交易笔数。"), "ec-caution");
    }
    add(source, "p", note);
    const record = state.engine === "h1" ? t("Check the Python run record", "核对 Python 批次记录") :
      t("Check MT5 periods and reports", "核对 MT5 时段和报告");
    add(source, "a", record + " →").href = state.engine === "h1" ? "/data/ea_backtest_cohort.json" :
      (zh ? "/zh/" : "/") + "mt5-comparison/";
  }

  function show() {
    resetTransfer();
    const { left, right, engine, min } = state;
    for (const button of document.querySelectorAll("#ea-compare [data-engine]")) {
      button.setAttribute("aria-pressed", String(button.dataset.engine === engine));
    }
    get("min").value = String(min);
    get("market").value = state.market;
    for (const side of sides) renderPicker(side);
    const lines = pairs(left, right, engine, min).filter(row => selected(state.market).includes(row.symbol));
    renderSuggestions(lines);
    renderSummary(lines);
    renderGrid(lines);
    const note = state.invalid ? t("Some link settings were unavailable. Check the selected EAs and filters below.",
      "链接中的部分选项不可用，请核对下方所示的 EA 和筛选条件。") :
      state.suggested ? t("The other EA was prefilled by category and market coverage. You can change either side.",
        "另一套 EA 根据类别和品种覆盖自动填入，双方都可更换。") : "";
    text("state", note);
    get("state").hidden = !note;
    if (!busy) text("storage-status", "");
    text("copy-note", "");
    get("link").hidden = true;
    const toggle = document.querySelector("[data-static-lang]");
    if (toggle) toggle.hash = fragment(state);
  }

  function update(values) {
    state = {...state, ...values, invalid: false, suggested: false};
    show();
    try { history.replaceState(null, "", fragment(state)); } catch (_) { /* The page still works without history. */ }
  }

  function picker(side) {
    const field = get(side), options = get(side + "-list");
    let matches = [], active = -1;
    function close() {
      field.value = label(state[side]);
      field.setAttribute("aria-expanded", "false");
      field.removeAttribute("aria-activedescendant");
      options.hidden = true;
      options.replaceChildren();
      active = -1;
    }
    function choose(ea) {
      update({[side]: ea});
      field.focus();
      close();
    }
    function search(q) {
      active = -1;
      field.removeAttribute("aria-activedescendant");
      const term = q.trim().toLowerCase();
      const matchScore = ea => {
        const name = ea.name.toLowerCase(), id = ea.id.toLowerCase();
        if (name === term || id === term || id.slice(3) === term) return 0;
        if (name.startsWith(term) || id.startsWith(term) || id.slice(3).startsWith(term)) return 1;
        if (name.includes(term) || id.includes(term)) return 2;
        return 3;
      };
      const keep = state[other(side)];
      if (!term) {
        matches = candidates(list, keep, state[side], state.engine, state.min, state.market).slice(0, 6).map(x => x.ea);
        if (!matches.length) matches = [...list.values()].filter(e => e !== keep).slice(0, 6);
      } else {
        matches = [...list.values()].filter(e => e !== keep && matchScore(e) < 3)
          .sort((a, b) => matchScore(a) - matchScore(b) || a.name.localeCompare(b.name)).slice(0, 8);
      }
      options.replaceChildren();
      if (!matches.length) {
        add(options, "div", t("No match. Enter a different name or EA ID.", "未找到匹配，请输入其他名称或 EA 编号。"), "ec-none");
      }
      matches.forEach((ea, index) => {
        const item = add(options, "div");
        item.setAttribute("role", "option");
        item.setAttribute("aria-selected", "false");
        item.id = options.id + "-" + index;
        add(item, "strong", label(ea));
        const n = supported(ea, state.engine, state.min).length;
        add(item, "small", category(ea) + " · " + n + t(" qualifying markets", " 个品种符合条件"));
        item.onmousedown = event => event.preventDefault();
        item.onclick = () => choose(ea);
      });
      field.setAttribute("aria-expanded", "true");
      options.hidden = false;
    }
    field.oninput = () => search(field.value);
    field.onfocus = () => field.select();
    field.onclick = () => {
      if (options.hidden) { field.select(); search(""); }
    };
    field.onblur = close;
    field.onkeydown = event => {
      if (event.isComposing) return;
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "Enter" && !options.hidden) {
        event.preventDefault();
        if (matches.length) choose(matches[Math.max(0, active)]);
      } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (options.hidden) search("");
        if (!matches.length) return;
        if (active >= 0) options.children[active].setAttribute("aria-selected", "false");
        const delta = event.key === "ArrowDown" ? 1 : -1;
        active = active < 0 ? (delta > 0 ? 0 : matches.length - 1) : (active + delta + matches.length) % matches.length;
        const current = options.children[active];
        current.setAttribute("aria-selected", "true");
        field.setAttribute("aria-activedescendant", current.id);
        current.scrollIntoView({block: "nearest"});
      }
    };
    return {close};
  }

  function openLink() {
    if (!list) return;
    state = resolve(list, location.hash);
    show();
  }

  async function copy() {
    const link = location.origin + location.pathname + fragment(state);
    try {
      await navigator.clipboard.writeText(link);
      if (link.endsWith(fragment(state))) text("copy-note", t("Link copied.", "链接已复制。"));
    } catch (_) {
      if (!link.endsWith(fragment(state))) return;
      const input = get("link");
      input.value = link;
      input.hidden = false;
      input.select();
      text("copy-note", t("Copy the selected link.", "请复制选中的链接。"));
    }
  }

  let transferId = 0, preview = null;

  function resetTransfer() {
    transferId++;
    preview = null;
    get("file").value = "";
    get("preview").hidden = true;
    text("preview-values","");
    text("transfer-status","");
  }

  function downloadTransfer() {
    resetTransfer();
    let url;
    try {
      url = URL.createObjectURL(new Blob([writeTransfer(state,list)],{type:"application/json"}));
      const link = add(get("transfer"),"a");
      link.hidden = true;
      link.download = "quant-arena-ea-comparison.json";
      link.href = url;
      try { link.click(); } finally { link.remove(); }
      text("transfer-status",t("Import this file on the other device to preview the selection.",
        "请在另一台设备的对比页导入这份 JSON 文件，预览后即可查看。"));
    } catch (_) {
      text("transfer-status",t("Download unavailable. You can still copy the link.","暂时无法导出，仍可复制链接。"));
    } finally {
      if (url) setTimeout(() => URL.revokeObjectURL(url),1000);
    }
  }

  async function previewTransfer(file) {
    resetTransfer();
    if (!file) return;
    const ticket = transferId;
    const active = () => ticket === transferId && get("transfer").open;
    text("transfer-status",t("Reading selection…","正在读取对比条件…"));
    try {
      const pair = await readTransferFile(file,list);
      if (!active()) return;
      preview = pair;
      const market = pair.market === "all" ? t("All markets","全部品种") : pair.market;
      text("preview-values", [pair.left.id + " / " + pair.right.id,sourceName(pair.engine),market,
        "≥ " + pair.min + t(" trades per EA"," 笔 / EA")].join(" · "));
      get("preview").hidden = false;
      text("transfer-status",t("Review these settings before applying.","请核对以下条件再确认。"));
    } catch (error) {
      if (!active()) return;
      const reason = error.message;
      const message = reason === "version" ? t("Unsupported file version.","文件版本不兼容。") :
        reason === "unknown" ? t("An EA is missing from this catalog.","当前目录中找不到对应的 EA。") :
        reason === "duplicate" ? t("Choose two different EAs.","需要两个不同的 EA 编号。") :
        reason === "size" ? t("Choose a nonempty file up to 1 KB.","请选择不超过 1 KB 的非空文件。") :
        t("Choose a valid JSON file exported from this page.","请选择本页导出的有效 JSON 文件。");
      text("transfer-status",message + t(" Your selection is unchanged.","当前选择未变。"));
    }
  }

  function setupTransfer() {
    const panel = get("transfer"), file = get("file");
    panel.ontoggle = () => { if (!panel.open) resetTransfer(); };
    get("export").onclick = downloadTransfer;
    get("import").onclick = () => { resetTransfer(); file.click(); };
    file.onchange = () => previewTransfer(file.files[0]);
    file.oncancel = resetTransfer;
    get("cancel").onclick = () => {
      resetTransfer();
      get("import").focus({preventScroll:true});
    };
    get("apply").onclick = () => {
      if (!preview || !panel.open) return;
      update(preview);
      text("transfer-status",t("Showing the imported selection. Nothing was saved.",
        "已切换到导入的对比，未写入本机存档。"));
      get("import").focus({preventScroll:true});
    };
  }

  let stored = null, storedRaw = null, busy = false, actionId = 0;
  let weekly = null, weekRaw = null, brokenWeek = false;

  function periods(record, id) {
    const dates = new Set(record.entries.filter(row => row.id === id).map(row => row.source ?
      (row.source.to ? row.source.from + " – " + row.source.to : row.source.from.slice(0,10)) : "—"));
    return [...dates].join(", ") || "—";
  }

  function showChanges(lookup) {
    const box = get("changes");
    box.replaceChildren();
    const differences = changes(stored, list, lookup);
    const missing = !list.has(stored.left) || !list.has(stored.right);
    get("restore").disabled = missing;
    if (missing) add(box,"p",t("An EA is no longer listed. The saved pair cannot be restored.",
      "至少一套 EA 已不在目录中，不能恢复这组选择。"),"ec-caution");
    if (!differences.length) {
      if (!stored.entries.length) {
        add(box,"p",t("No eligible observations on either side.", "双方均没有可用记录。"));
      } else {
        add(box,"p",lookup ? t("The saved evidence and metrics still match.", "已核对，存档证据和指标仍一致。") :
          t("The displayed metrics still match. Check for changes to the underlying records.",
            "当前指标与上次一致。可继续核对证据版本。"));
      }
      return;
    }
    const previous = weekly?.samples.at(-1);
    const repeated = previous && !changes({...stored,entries:previous.entries},list,lookup).length;
    const details = repeated || differences.length > 2 ? add(box, "details") : null;
    const baseline = t("Since you saved", "与原存档相比");
    if (details) add(details, "summary", baseline + " · " + differences.length +
      t(" records changed or need review", " 条记录已变化或需要核对"), repeated ? "" : "ec-caution");
    else add(box,"small",baseline);
    const report = add(details || box, "ul", undefined, repeated ? "" : "ec-caution");
    renderDifferences(report,differences);
  }

  function renderDifferences(report, differences) {
    const notes = {
      lost:t("Record unavailable", "记录已不可用"),
      added:t("New coverage", "新增记录"),
      result:t("Metrics changed", "指标有变化"),
      source:t("Source date or version changed", "证据日期或版本有变化"),
      verified:t("Source now verified", "来源现已核实"),
      unknown:t("Source cannot be verified", "证据暂时无法核对")
    };
    const describe = row => row ? t("Drawdown ", "回撤 ") + pct(row.points) + " · " + number(row.trades) + t(" trades"," 笔") +
      (stored.engine === "mt5" ? " · PF " + (row.pf ?? "—") : "") : "—";
    for (const row of differences) {
      const line = add(report, "li", row.id + " · " + row.symbol + " · " + notes[row.reason]);
      if (["lost","added","result"].includes(row.reason)) {
        add(line, "small", describe(row.prior) + " → " + describe(row.current));
      }
      const period = s => s.to ? s.from + " – " + s.to : s.from.replace("T"," ").replace(/(?:Z|[+]00:00)$/," UTC");
      if (row.next && !row.prior?.source) add(line,"small",period(row.next));
      if (row.reason === "source" || (row.reason === "result" && row.prior.source && row.next)) {
        const before = row.prior.source, after = row.next;
        if (before.from !== after.from || before.to !== after.to) {
          add(line, "small", period(before) + " → " + period(after));
        }
        if (before.hash !== after.hash) {
          const start = Math.max(0, [...before.hash].findIndex((c,i) => c !== after.hash[i]) - 8);
          const excerpt = hash => (start ? "…" : "") + hash.slice(start,start+12);
          add(line, "small", t("Record ", "记录摘要 ") + excerpt(before.hash) + " → " + excerpt(after.hash));
        }
      }
    }
  }

  function showWeek() {
    const pane = get("week");
    const events = recentChanges(stored, weekly);
    const count = events.reduce((n, event) => n + event.rows.length, 0);
    const rows = get("week-list");
    rows.replaceChildren();
    if (!weekly) {
      pane.open = false;
      text("week-label", t("No evidence checks yet", "还没有本机核对记录"));
      return;
    }
    const when = s => s.slice(0,19).replace("T"," ") + " UTC";
    const age = Date.now() - Date.parse(weekly.checkedAt);
    const summary = age < 0 ? t("Check your device clock", "请核对本机时间") :
      count ? t("Changes spotted in the last 7 days", "本机近 7 天发现的变化") + " · " + count :
      age > weekSpan ? t("No checks in the last 7 days", "近 7 天没有核对记录") :
      !weekly.samples.at(-1).entries.length ? t("No eligible observations", "没有可用记录") :
      t("No changes recorded in the last 7 days", "近 7 天未记录变化");
    text("week-label", summary);
    add(rows,"small", t("Last checked here · ", "本机最近核对 · ") + when(weekly.checkedAt));
    if (age < 0) return;
    for (const event of events) {
      const group = add(rows,"div",undefined,"ec-week-event");
      add(group,"strong",t("Spotted ", "发现于 ") + when(event.at));
      const report = add(group,"ul");
      renderDifferences(report, event.rows);
    }
  }

  function readWeek() {
    weekly = weekRaw = null;
    brokenWeek = false;
    text("week-error", "");
    try {
      weekRaw = localStorage.getItem(weekKey);
      weekly = readChecks(weekRaw, stored);
    } catch (_) {
      brokenWeek = true;
      text("week-error",t("Change history unavailable. The saved comparison remains usable.",
        "本机变化记录无法读取，原始对比仍可使用。"));
    }
    get("week").hidden = brokenWeek;
    get("week-reset").hidden = !brokenWeek;
    if (!brokenWeek) showWeek();
  }

  function saveCheck(lookup) {
    const status = message => text("review-status", message);
    try {
      if (brokenWeek) throw Error("history");
      const next = checkedHistory(stored, weekly, list, lookup);
      const raw = JSON.stringify(next);
      readChecks(raw,stored);
      if (!sameStorage()) return;
      if (localStorage.getItem(weekKey) !== weekRaw) {
        readWeek();
        status(t("Another tab updated the checks. Review them and try again.","其他标签页已更新核对记录，请核实后重试。"));
        return;
      }
      if (raw !== weekRaw) localStorage.setItem(weekKey, raw);
      weekRaw = raw;
      weekly = next;
      showWeek();
      status(t("Checked. The saved snapshot is unchanged.","已完成核对，原存档未修改。"));
    } catch (error) {
      if (error.message === "unverified") {
        status(t("Checked. Incomplete evidence. No change was recorded.","已完成核对。证据不完整，本次未记入变化。"));
      } else {
        status(t("Checked. Could not save the check. Review local storage and device time.",
          "已完成核对。未能保存核对记录，请检查本机存储和时间。"));
      }
    }
  }

  function readLocal() {
    actionId++;
    busy = false;
    stored = storedRaw = null;
    get("save").disabled = false;
    get("saved").hidden = true;
    get("saved-info").hidden = false;
    get("review").disabled = false;
    weekly = weekRaw = null;
    get("week").hidden = true;
    get("week").open = false;
    text("week-list", "");
    text("saved-label", "");
    text("storage-status", "");
    text("saved-dates", "");
    text("review-status", "");
    text("changes", "");
    try {
      storedRaw = localStorage.getItem(storageKey);
      stored = readSnapshot(storedRaw);
    } catch (error) {
      get("save").disabled = true;
      if (storedRaw !== null) {
        get("saved").hidden = false;
        get("saved-info").hidden = true;
        text("saved-label", error.message === "version" ?
          t("Unsupported saved version. Clear it to save again.", "存档版本不兼容，清除后可重新保存。") :
          t("Unreadable comparison. Clear it to save again.", "存档内容无法读取，清除后可重新保存。"));
      } else {
        text("storage-status", t("Local storage is unavailable. You can still compare and copy a link.",
          "浏览器不允许本地保存。仍可对比和复制链接。"));
      }
    }
    if (!stored) return;
    get("saved").hidden = false;
    const symbols = stored.market === "all" ? t("All markets","全部品种") : stored.market;
    text("saved-label", [stored.left + " / " + stored.right, sourceName(stored.engine), symbols,
      "≥ " + stored.min + t(" trades"," 笔"), stored.savedAt.slice(0,10) + " UTC"].join(" · "));
    const caption = stored.engine === "h1" ? t("Batch date (UTC)", "批次日期（UTC）") : t("MT5 test period","MT5 测试区间");
    text("saved-dates", caption + " · A " + periods(stored, stored.left) + " · B " + periods(stored, stored.right));
    readWeek();
    showChanges(null);
  }

  function eligibleSelection() {
    return {left:list.get(stored.left),right:list.get(stored.right),market:stored.market,min:stored.min,engine:stored.engine};
  }

  function sameStorage() {
    if (localStorage.getItem(storageKey) === storedRaw) return true;
    readLocal();
    text("storage-status", t("The saved pair changed in another tab. Review it first.",
      "另一标签页已更改存档，请先核对。"));
    return false;
  }

  async function recordAction(saving) {
    if (busy || (!saving && !stored)) return;
    if (saving && stored && !confirm(t("Replace the saved comparison and clear its check history?",
        "替换上次保存的对比并清除核对记录？"))) return;
    const pair = saving ? state : stored;
    const ticket = ++actionId;
    busy = true;
    get("save").disabled = get("review").disabled = true;
    const feedback = saving ? "storage-status" : "review-status";
    text("storage-status","");
    text("review-status","");
    text(feedback,t("Checking public records…","正在核对公开档案…"));
    try {
      const url = pair.engine === "h1" ? "/data/ea_backtest_cohort.json" : "/data/mt5_comparison_public.json";
      const res = await fetch(url, {credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",cache:"no-cache"});
      if (!res.ok) throw Error("archive");
      const lookup = sources(await res.json(), pair.engine);
      if (ticket !== actionId || !sameStorage()) return;
      if (!saving) {
        showChanges(lookup);
        saveCheck(lookup);
        return;
      }
      if (state !== pair) {
        text("storage-status",t("Selection changed. Save again to use it.","对比内容已变，请重新选择保存。"));
        return;
      }
      const record = snapshot(pair,lookup);
      const incomplete = record.entries.some(r => !r.source);
      if (incomplete && !confirm(t("Some evidence dates could not be verified. Save with those dates blank?",
        "部分证据日期无法核实，是否留空并保存？"))) {
        text("storage-status",t("Not saved.","未保存。"));
        return;
      }
      const raw = JSON.stringify(record);
      readSnapshot(raw);
      if (!sameStorage()) return;
      localStorage.setItem(storageKey,raw);
      try {
        localStorage.removeItem(weekKey);
      } catch (_) {
        readLocal();
        text("storage-status",t("Saved, but the previous checks could not be removed. Check local storage.",
          "已保存，旧核对记录未能清除，请检查本机存储。"));
        return;
      }
      readLocal();
      if (storedRaw === raw) text("storage-status", t("Comparison saved on this device.","已在本机保存此对比。"));
    } catch (_) {
      if (ticket === actionId) text(feedback,t("Could not verify records or access local storage. No snapshot was replaced.",
        "未能核对公开档案或读写本地存储，原存档未被替换。"));
    } finally {
      if (ticket === actionId) {
        busy = false;
        get("save").disabled = get("review").disabled = false;
      }
    }
  }

  function setupStorage() {
    readLocal();
    get("save").onclick = () => recordAction(true);
    get("review").onclick = () => recordAction(false);
    get("restore").onclick = () => {
      if (!stored || !list.has(stored.left) || !list.has(stored.right)) return;
      update(eligibleSelection());
      text("storage-status", t("Saved filters restored with current metrics. The snapshot was kept.",
        "已恢复筛选条件。对比显示当前指标，保留原始存档。"));
    };
    get("clear").onclick = () => {
      if (storedRaw === null || !confirm(t("Remove this comparison and its check history from this browser?", "清除这组本机对比和核对记录？"))) return;
      try {
        if (!sameStorage()) return;
        localStorage.removeItem(weekKey);
        localStorage.removeItem(storageKey);
        readLocal();
        text("storage-status", t("Saved comparison removed.","已清除本机存档。"));
      } catch (_) {
        text("storage-status", t("Could not clear this device's storage.","无法清除本机存档。"));
      }
    };
    get("week-reset").onclick = () => {
      try {
        if (!sameStorage() || !brokenWeek || localStorage.getItem(weekKey) !== weekRaw) return;
        if (!confirm(t("Clear unreadable checks but keep your original pair?", "清除损坏的核对记录并保留原始对比？"))) return;
        localStorage.removeItem(weekKey);
        readWeek();
      } catch (_) {
        text("week-error", t("Local storage unavailable.","本机存储不可用。"));
      }
    };
    window.addEventListener("storage", event => {
      if (event.key === weekKey && stored) {
        if (busy) {
          actionId++;
          busy = false;
          get("save").disabled = get("review").disabled = false;
          text("storage-status", "");
          text("review-status", t("Checks changed in another tab. Please retry.", "其他标签页已更新核对记录，请重试。"));
        }
        readWeek();
      }
      if (event.key === storageKey || event.key === null) {
        readLocal();
        text("storage-status",t("Local storage changed in another tab.","其他标签页已修改本机存档。"));
      }
    });
  }

  async function load() {
    get("retry").hidden = true;
    text("state", t("Loading the EA index…", "正在加载 EA 索引…"));
    try {
      const res = await fetch("/data/ea_index.json", { credentials:"omit", referrerPolicy:"no-referrer", redirect:"error" });
      if (!res.ok) throw Error("index");
      list = catalog(await res.json());
    } catch (_) {
      text("state", t("Could not load the public EA index. Check your connection and retry.",
        "无法读取公开 EA 索引，请检查网络后重试。"));
      get("retry").hidden = false;
      return;
    }
    for (const side of sides) inputs[side] = picker(side);
    for (const button of document.querySelectorAll("#ea-compare [data-engine]")) {
      button.onclick = () => update({ engine:button.dataset.engine });
    }
    get("min").onchange = event => update({min:Number(event.target.value)});
    get("market").onchange = event => update({market:event.target.value});
    get("swap").onclick = () => update({left:state.right, right:state.left});
    get("example").onclick = () => update(resolve(list, "#engine=" + state.engine));
    get("copy").onclick = copy;
    setupTransfer();
    openLink();
    setupStorage();
    get("workbench").hidden = false;
    window.addEventListener("hashchange", openLink);
  }

  get("retry").onclick = load;
  load();
})();
