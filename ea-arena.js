const EA_CATEGORIES = [
  { value: "Trend Following", key: "category.trend_following" },
  { value: "Momentum", key: "category.momentum" },
  { value: "Mean Reversion", key: "category.mean_reversion" },
  { value: "Breakout", key: "category.breakout" },
  { value: "Scalping", key: "category.scalping" },
  { value: "Grid", key: "category.grid" },
  { value: "Martingale", key: "category.martingale" },
  { value: "Hedging", key: "category.hedging" },
  { value: "Multi-Timeframe", key: "category.multi_timeframe" },
  { value: "Pivot Point", key: "category.pivot_point" },
  { value: "Candlestick Pattern", key: "category.candlestick_pattern" },
  { value: "Machine Learning", key: "category.machine_learning" },
  { value: "Statistical Arbitrage", key: "category.statistical_arbitrage" },
  { value: "News Trading", key: "category.news_trading" },
  { value: "Session Trading", key: "category.session_trading" },
  { value: "Utility", key: "category.utility" },
  { value: "Unclassified", key: "category.unclassified" }
];

const EA_RISK_LEVELS = ["safe", "low", "medium", "caution", "high", "dangerous"];

const EA_RISK_COLORS = {
safe: "#22c55e",
low: "#4ade80",
medium: "#eab308",
caution: "#f97316",
high: "#ef4444",
dangerous: "#dc2626",
na: "#6b7280"
};

const EA_CATEGORY_COLORS = {
  "Trend Following": "#3b82f6",
  Momentum: "#8b5cf6",
  "Mean Reversion": "#ec4899",
  Breakout: "#f59e0b",
  Scalping: "#ef4444",
  Grid: "#f97316",
  Martingale: "#dc2626",
  Hedging: "#14b8a6",
  "Multi-Timeframe": "#6366f1",
  "Pivot Point": "#84cc16",
  "Candlestick Pattern": "#a855f7",
  "Machine Learning": "#06b6d4",
  "Statistical Arbitrage": "#10b981",
  "News Trading": "#f43f5e",
  "Session Trading": "#0ea5e9",
  Utility: "#64748b",
  Unclassified: "#475569"
};

const EA_EVIDENCE_FILTERS = ["h1", "case", "study", "no-h1"];
// Only reviewed public studies get links. Code ratings never select access or ranking.
const EA_STUDY_LINKS = new Map([
  ["EA-1075", ["Free preview · Full study pending", "免费试读 · 全文待发布"]],
  ["EA-1161", ["Free case + CSV", "免费案例与 CSV"]]
]);

function eaStudyLink(id, zh) {
  const labels = EA_STUDY_LINKS.get(id);
  if (!labels) return "";
  const label = labels[zh ? 1 : 0];
  return `<a class="ea-study-link" data-study="${id}" href="/${zh ? "zh/" : ""}pro/${id.toLowerCase()}/" aria-label="${id} · ${label}">${label} <span aria-hidden="true">→</span></a>`;
}

function eaRangeLabLink(zh) {
  const title = zh ? "两套原创 MT5 EA 的合成路径实验" : "Two original MT5 EAs on synthetic paths";
  const scope = zh ? "仅限策略测试器，不参与排名。" : "Strategy Tester only. Unranked.";
  return `<p><a class="link" href="/${zh ? "zh/" : ""}pro/range-lab/">Range Lab · ${title} →</a> <span class="small-note">${scope}</span></p>`;
}

const EA_SCREEN_KEY = "quant-arena:ea-screens:v1";
const EA_SCREEN_FIELDS = ["q", "cat", "risk", "blowup", "rating", "sort", "analyzed", "view", "evidence",
  "run", "market", "trades", "dd", "pf"];
let eaScreenOpen = false;

function eaScreenParams(params) {
  return Object.fromEntries(EA_SCREEN_FIELDS.map(key => [key, params.get(key)]).filter(([, value]) => value));
}

function readEAScreens() {
  try {
    const rows = JSON.parse(localStorage.getItem(EA_SCREEN_KEY));
    if (!Array.isArray(rows)) return [];
    return rows.filter(row => typeof row?.name === "string" && row.name.trim() && row.filters && typeof row.filters === "object")
      .map(row => ({ name: row.name, filters: eaScreenParams(new URLSearchParams(row.filters)) }));
  } catch { return []; }
}

function writeEAScreens(rows) {
  try {
    localStorage.setItem(EA_SCREEN_KEY, JSON.stringify(rows));
    return true;
  } catch { return false; }
}

function eaScreenState(params) {
  const value = key => {
    const raw = params.get(key);
    return raw && /^\d+(?:\.\d+)?$/.test(raw) && Number.isFinite(Number(raw)) ? Number(raw) : null;
  };
  const market = EA_MARKETS.includes(params.get("market")) ? params.get("market") : "";
  const trades = value("trades"), dd = value("dd"), pf = value("pf");
  const run = params.get("run") === "mt5" ? "mt5"
    : params.get("run") === "h1" || market || [trades, dd, pf].some(n => n !== null) ? "h1" : "";
  return { run, market, trades, dd, pf };
}

// Match every constraint on one completed run. Never combine engines or markets.
function eaScreenMatches(ea, screen) {
  const { run, market, trades, dd, pf } = screen;
  const stats = run === "mt5" ? ea.mt5Stats : ea.h1Stats;
  const matches = [];
  for (const symbol of market ? [market] : EA_MARKETS) {
    const result = stats?.[symbol];
    if (!Number.isInteger(result?.trades) || result.trades <= 0 || !Number.isFinite(result.dd) || result.dd < 0) continue;
    if (trades !== null && result.trades < trades) continue;
    if (dd !== null && result.dd > dd) continue;
    if (pf !== null && (!Number.isFinite(result.pf) || result.pf < pf)) continue;
    matches.push({ symbol, ...result });
  }
  return matches;
}

function renderEAScreen(screen = {}, zh) {
  const { run, market, trades, dd, pf } = screen;
  const saved = readEAScreens();
  const text = (cn, en) => zh ? cn : en;
  const option = (id, label, selected) => `<option value="${id}"${id === selected ? " selected" : ""}>${label}</option>`;
  const title = text("H1 回测筛选与保存", "H1 filters & saved searches");
  const name = text("给这组条件起名", "Name these filters");
  return `<details class="ea-screen" ${run || eaScreenOpen ? "open" : ""}>
    <summary>${title} <span>${run ? (run === "mt5" ? "MT5" : "Python") + (market ? " · " + market : "") : text("品种、交易笔数、回撤、盈利因子", "Market, trades, drawdown, profit factor")}</span></summary>
    <form data-screen-form>
      <div class="ea-screen-fields">
        <label>${text("数据来源", "Source")}<select name="run">
          ${option("", text("不限来源", "All sources"), run)}
          ${option("h1", text("Python 模拟", "Python simulation"), run)}
          ${option("mt5", text("原生 MT5", "Native MT5"), run)}
        </select></label>
        <label>${text("品种", "Market")}<select name="market">
          ${option("", text("任一品种", "Any market"), market)}
          ${EA_MARKETS.map(symbol => option(symbol, symbol, market)).join("")}
        </select></label>
        <label>${text("最少交易笔数", "Min trades")}<input type="number" name="trades" min="0" step="1" inputmode="numeric" placeholder="—" value="${trades ?? ""}"></label>
        <label>${text("回撤上限 (%)", "Drawdown limit (%)")}<input type="number" name="dd" aria-describedby="ea-screen-method" min="0" step="any" inputmode="decimal" placeholder="—" value="${dd ?? ""}"></label>
        <label>${text("最低盈利因子", "Min profit factor")}<input type="number" name="pf" min="0" step="any" inputmode="decimal" placeholder="MT5" value="${pf ?? ""}" ${run !== "mt5" ? "disabled" : ""}></label>
        <button class="ea-apply" data-screen-apply type="submit">${text("应用筛选", "Apply")}</button>
        <button type="button" data-screen-reset>${text("清空全部", "Reset all")}</button>
      </div>
      <p id="ea-screen-method">${text("每个品种单独核对全部条件，缺少所选指标的记录不参与筛选。盈利因子仅限原生 MT5。MT5 回撤取净值回撤金额最大时的百分比，可能与最大百分比回撤不同。", "All limits apply to one market. Missing values cannot meet a limit. Profit factor is available only for native MT5. MT5 shows the percentage at the largest cash drop in equity, which may differ from the largest percentage drop.")}</p>
      <div class="ea-screen-save">
        <input data-screen-name maxlength="48" placeholder="${name}" aria-label="${name}">
        <button type="submit" data-screen-save>${text("保存并应用", "Save & apply")}</button>
        <span role="status">${text("保存在此浏览器，打开时重新筛选。", "Saved in this browser. Reopens with current data.")}</span>
      </div>
    </form>
    ${saved.length ? `<div class="ea-screen-saved">${saved.map(({ name }, i) => `<span>
      <button type="button" data-screen-load="${i}">${escapeHtml(name)}</button>
      <button type="button" data-screen-remove="${i}" aria-label="${text("删除", "Remove")} ${escapeHtml(name)}">×</button>
    </span>`).join("")}</div>` : ""}
  </details>`;
}

function bindEAScreen() {
  const form = document.querySelector("[data-screen-form]");
  if (!form) return;
  const panel = form.closest("details");
  const zh = getLang() === "zh";
  const { run, pf, trades, dd, market } = form.elements;
  const name = form.querySelector("[data-screen-name]");
  const status = form.querySelector('[role="status"]');
  const saved = readEAScreens();
  panel.ontoggle = () => { if (panel.isConnected) eaScreenOpen = panel.open; };
  const apply = filters => {
    eaScreenOpen = true;
    eaNavigate(Object.fromEntries(EA_SCREEN_FIELDS.map(key => [key, filters[key] || ""])));
  };
  const save = rows => {
    if (writeEAScreens(rows)) return true;
    status.textContent = zh ? "浏览器未允许保存，请检查存储设置。" : "Could not save. Check browser storage settings.";
    return false;
  };
  form.oninput = e => {
    if ([market, trades, dd].includes(e.target) && !run.value && e.target.value) run.value = "h1";
    if (e.target === run) {
      pf.disabled = run.value !== "mt5";
      if (pf.disabled) pf.value = "";
      if (!run.value) market.value = trades.value = dd.value = "";
    }
  };
  form.onsubmit = event => {
    event.preventDefault();
    const params = new URLSearchParams(window.location.search);
    for (const field of [run, market, trades, dd, pf]) {
      const value = field.type === "number" && field.value ? String(field.valueAsNumber) : field.value;
      params.set(field.name, field.disabled ? "" : value);
    }
    params.set("q", document.querySelector("[data-ea-search]").value.trim());
    const filters = eaScreenParams(params);
    if (event.submitter?.hasAttribute("data-screen-save")) {
      const label = name.value.trim();
      if (!label || saved.some(row => row.name === label)) {
        status.textContent = zh ? "请输入尚未使用的名称。" : "Enter a new name for these filters.";
        name.focus();
        return;
      }
      if (!save([...saved, { name: label, filters }])) return;
    }
    apply(filters);
  };
  form.querySelector("[data-screen-reset]").onclick = () => apply({});
  panel.querySelectorAll("[data-screen-load]").forEach(button => {
    button.onclick = () => apply(saved[button.dataset.screenLoad].filters);
  });
  panel.querySelectorAll("[data-screen-remove]").forEach(button => {
    button.onclick = () => {
      if (save(saved.filter((_, i) => i !== Number(button.dataset.screenRemove)))) {
        eaScreenOpen = true;
        render();
      }
    };
  });
}

function renderEAMatches(ea, screen, zh) {
  if (!screen.run) return "";
  const source = screen.run === "mt5" ? "MT5" : "Python";
  return `<div class="ea-matches"><strong>${source} · H1</strong>${eaScreenMatches(ea, screen).map(row =>
    `<div><b>${row.symbol}</b> · ${row.trades} ${zh ? "笔" : "trades"} · ${zh ? "回撤" : "DD"} ${row.dd}%${source === "MT5" ? " · PF&nbsp;" + (Number.isFinite(row.pf) ? row.pf : "—") : ""}</div>`
  ).join("")}</div>`;
}

function eaArenaState(route) {
  const evidence = route.params.get("evidence");
  return {
    screen: eaScreenState(route.params),
    search: route.params.get("q") || "",
    category: route.params.get("cat") || "",
    risk: route.params.get("risk") || "",
    blowup: route.params.get("blowup") || "",
    rating: route.params.get("rating") || "",
    sort: route.params.get("sort") || "name",
    analyzed: route.params.get("analyzed") === "1",
    view: route.params.get("view") === "list" ? "list" : "grid",
    evidence: EA_EVIDENCE_FILTERS.includes(evidence) ? evidence : ""
  };
}

function eaNavigate(updates) {
  const params = new URLSearchParams(window.location.search);
  Object.entries(updates).forEach(([k, v]) => {
    if (v === "" || v === undefined || v === null) params.delete(k);
    else params.set(k, v);
  });
  params.set("page", "ea-arena");
  window.history.pushState({}, "", "?" + params.toString());
  render();
}

function getEACategoryLabel(value) {
  const item = EA_CATEGORIES.find((entry) => entry.value === value) || EA_CATEGORIES.find((entry) => entry.value === "Unclassified");
  return item ? t(item.key) : value;
}

function eaCodeRiskLabel(risk) {
  if (risk === "safe") return getLang() === "zh" ? "代码风险提示较少" : "Few code flags";
  if (risk === "low") return getLang() === "zh" ? "代码风险较低" : "Low code risk";
  return t(`risk.${risk}`);
}

// The EA was backtested but no market gave a comparable result (see the quality
// labels in scripts/update_backtest_index.py). Shown on the card so a high
// code-review score is not read as a good backtest.
function eaNoBacktestBadge() {
  const zh = getLang() === "zh";
  const title = zh ? "暂无可比较的模拟结果，状态详见 EA 页面" : "No comparable simulation is recorded. Open the EA page for its evidence status.";
  return `<span class="ea-nobt-badge" title="${title}">${zh ? "无可比较回测" : "No comparable backtest"}</span>`;
}

function eaStars(rating) {
  if (!rating || rating <= 0) return `<span class="ea-rating-na">${t("common.na")}</span>`;
  const r = Math.min(5, Math.max(1, Math.round(rating)));
  const title = getLang() === "zh" ? `AI 代码分析评分 ${r}/5，不是回测成绩` : `AI code review score ${r}/5, not a backtest result`;
  return `<span class="ea-rating-stars" title="${title}" aria-label="${title}">${"★".repeat(r)}${"☆".repeat(5 - r)}</span>`;
}

// What the source shows, from data/ea_index.json (scripts/ea_risk.py CODE_FACTS).
const EA_CODE_FACTS = {
  en: { adds: "Adds after losses", grid: "Opens a grid", nostop: "No stop loss", review: "See risk notes", unchecked: "Source not checked yet" },
  zh: { adds: "亏损后加仓", grid: "铺网格", nostop: "没有止损", review: "见风险说明", unchecked: "源码还没核对" },
};

function eaRiskBadge(risk, facts) {
  // The filter has its own name for the top level; a single item without facts reads "High risk".
  const riskKey = risk === "dangerous" && !facts?.length ? "high" : risk || "na";
  if (riskKey === "dangerous") {
    const zh = getLang() === "zh";
    const labels = facts.map((fact, i) => {
      const label = EA_CODE_FACTS[zh ? "zh" : "en"][fact];
      return i ? label[0].toLowerCase() + label.slice(1) : label;
    });
    const level = facts[0] === "unchecked" ? "na" : facts[0] === "review" ? "caution" : "high";
    return `<span class="ea-risk-badge" style="--risk-color:${EA_RISK_COLORS[level]}">${labels.join(zh ? "，" : ", ")}</span>`;
  }
  const color = EA_RISK_COLORS[riskKey] || EA_RISK_COLORS.na;
  return `<span class="ea-risk-badge" style="--risk-color:${color}">${eaCodeRiskLabel(riskKey)}</span>`;
}

// Blow-up risk from data/ea_index.json (scripts/ea_risk.py): blowup = level,
// bf = flags, bm = markets stopped out in our backtest, bp = max positions.
const EA_BLOWUP_LEVELS = ["high", "elevated", "low"];
const EA_BLOWUP_TEXT = {
  en: {
    title: "Blow-up risk",
    levels: { high: "High", elevated: "Elevated", low: "No blow-up pattern found" },
    short: { high: "High", elevated: "Elevated", low: "Low" },
    flags: {
      martingale: "Increases the position size after losses (martingale)",
      grid: "Opens a grid of orders at fixed price steps",
      no_stop_loss: "Has no stop loss or trailing stop",
      stacking: "Can hold up to {n} positions at once",
      stopped_out: "Hit a stop-out in our backtest (equity below 10%) on {markets}"
    },
    low_note: "No stop-out was recorded in the comparable Python simulations. The result depends on the tested markets and assumptions.",
    method: "High: stopped out in our backtest, or martingale/grid sizing without a stop loss. Elevated: martingale or grid sizing with a stop loss, or several positions at once without a stop loss.",
    more: "What the label means and what we found →"
  },
  zh: {
    title: "爆仓风险",
    levels: { high: "高", elevated: "偏高", low: "未发现爆仓模式" },
    short: { high: "高", elevated: "偏高", low: "低" },
    flags: {
      martingale: "亏损后加大仓位（马丁格尔）",
      grid: "按固定价格间距挂一串网格单",
      no_stop_loss: "没有止损，也没有移动止损",
      stacking: "最多可同时持有 {n} 个仓位",
      stopped_out: "在我们的回测中爆仓（净值跌破 10%）：{markets}"
    },
    low_note: "可比较的 Python 模拟未记录强平。结论限于所测品种和模拟假设。",
    method: "高：回测中爆仓，或使用马丁/网格加仓且不设止损。偏高：马丁或网格加仓但有止损，或不设止损且可同时持有多个仓位。",
    more: "标签的含义和我们的发现 →"
  }
};
const EA_BLOWUP_COLORS = { high: "#dc2626", elevated: "#f97316", low: "#22c55e" };

function eaBlowupText() {
  return EA_BLOWUP_TEXT[getLang() === "zh" ? "zh" : "en"];
}

// mode: "card" (with the title), "cell" (level only) or "full" (long level label).
function eaBlowupBadge(level, mode = "card") {
  if (!level) return "";
  const text = eaBlowupText();
  const label = mode === "full" ? text.levels[level] : mode === "cell" ? text.short[level] : `${text.title}: ${text.short[level]}`;
  return `<span class="ea-risk-badge ea-blowup-badge" style="--risk-color:${EA_BLOWUP_COLORS[level]}">${label}</span>`;
}

function eaBlowupEvidence(ea, verifiedMarkets) {
  if (!ea?.blowup || ea.is_trading === false || ea.category === "Utility") return null;
  const blown = (ea.bm || []).filter(market => verifiedMarkets.includes(market));
  const flags = (ea.bf || []).filter(flag => flag !== "stopped_out" || blown.length);
  const addsToLosses = flags.includes("martingale") || flags.includes("grid");
  const noStop = flags.includes("no_stop_loss");
  const level = blown.length || (addsToLosses && noStop) ? "high"
    : addsToLosses || (noStop && flags.includes("stacking")) ? "elevated" : "low";
  return level === "low" && !verifiedMarkets.length ? null : { level, flags, blown };
}

function renderEABlowup(ea, verifiedMarkets) {
  const risk = eaBlowupEvidence(ea, verifiedMarkets);
  if (!risk) return "";
  const text = eaBlowupText();
  const reasons = risk.flags.filter(flag => text.flags[flag]).map(flag =>
    text.flags[flag]
      .replace("{n}", ea.bp || "")
      .replace("{markets}", risk.blown.join(", "))
  );
  const note = risk.level === "low" ? `<p>${text.low_note}</p>` : "";
  return `
    <div class="ea-section ea-blowup" id="blow-up-risk">
      <h2>${text.title} ${eaBlowupBadge(risk.level, "full")}</h2>
      ${reasons.length ? `<ul class="ea-risk-points">${reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul>` : ""}
      ${note}
      <p class="muted small-note">${text.method} <a href="/${getLang() === "zh" ? "zh/" : ""}glossary/blow-up-risk/">${text.more}</a></p>
    </div>`;
}

function eaCategoryBadge(cat) {
  const value = cat || "Unclassified";
  const color = EA_CATEGORY_COLORS[value] || EA_CATEGORY_COLORS.Unclassified;
  return `<span class="ea-category-badge" style="--cat-color:${color}">${getEACategoryLabel(value)}</span>`;
}

// The slim EA index (data/ea_index.json) flags analysed EAs; the full
// analysis is only loaded on detail pages.
function isEAAnalyzed(ea) {
  return Boolean(ea && (ea.analyzed || store.eaAnalysis[ea.id]));
}

// These two EA-specific investigations are linked in the static catalog.
const EA_ORIGINAL_CASES = new Map([
  ["EA-1016", {
    en: ["/ea-pages/EA-1016.html", "Read the original demo-account walkthrough"],
    zh: ["/ea-pages/zh/EA-1016.html", "查看模拟账户操作案例"]
  }],
  ["EA-17774", {
    en: ["/research/ea-17774-trailing-stop-tick-replay/", "Read the original tick replay study"],
    zh: ["/zh/research/ea-17774-trailing-stop-tick-replay/", "查看逐笔重放研究"]
  }]
]);

function eaCatalogH1Count(ea) {
  return Number.isInteger(ea.h1) && ea.h1 >= 0 && ea.h1 <= EA_MARKETS.length ? ea.h1 : null;
}

function hasEAPublishedCase(ea) {
  return ea.mt5 === true || EA_ORIGINAL_CASES.has(ea.id);
}

function matchesEACatalogEvidence(ea, evidence) {
  const h1 = eaCatalogH1Count(ea);
  if (evidence === "h1") return h1 > 0;
  if (evidence === "case") return hasEAPublishedCase(ea);
  if (evidence === "study") return EA_STUDY_LINKS.has(ea.id);
  if (evidence === "no-h1") return h1 === 0;
  return true;
}

function renderEAEvidenceFilters(all, selected, isZh) {
  const labels = isZh ? {
    "": "全部",
    h1: "有可比 H1 模拟",
    case: "原创案例或原生 MT5 对照",
    study: "专题试读",
    "no-h1": "暂无可比 H1 结果"
  } : {
    "": "All",
    h1: "Comparable H1 simulations",
    case: "Original case or MT5 comparison",
    study: "Study previews",
    "no-h1": "No comparable H1 results"
  };
  const heading = isZh ? "证据" : "Evidence";
  const chips = ["", ...EA_EVIDENCE_FILTERS].map(key => {
    const count = all.filter(ea => matchesEACatalogEvidence(ea, key)).length;
    return `<button type="button" class="ea-chip${key === selected ? " active" : ""}" data-ea-evidence="${key}" aria-pressed="${key === selected}">${labels[key]} <span class="ea-chip-count">${count}</span></button>`;
  }).join("");
  const incomplete = all.some(ea => eaCatalogH1Count(ea) === null);
  return `<div class="ea-filter-row">
    <span class="ea-filter-label">${heading}</span>
    <div class="ea-chips" role="group" aria-label="${heading}">${chips}</div>
  </div>
  ${incomplete ? `<p class="small-note">${isZh ? "部分条目缺少证据索引，可在详情页查看记录。" : "The evidence index is incomplete. Open individual EA pages to see their records."}</p>` : ""}`;
}

// Dollars with thousands separators; whole amounts have no cents.
function eaCash(value) {
  if (!Number.isFinite(value)) return "—";
  const digits = Number.isInteger(value) ? 0 : 2;
  const amount = Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return (value < 0 ? "−$" : "$") + amount;
}

function renderEAPublishedLinks(ea, isZh) {
  const links = [];
  if (ea.category !== "Utility" && ea.is_trading !== false && /^EA-\d+$/.test(ea.id)) {
    links.push([`/${isZh ? "zh/" : ""}ea-compare/#left=${ea.id}`, isZh ? "对比这套 EA" : "Compare this EA"]);
  }
  const study = EA_ORIGINAL_CASES.get(ea.id)?.[isZh ? "zh" : "en"];
  if (study) links.push(study);
  if (ea.mt5 === true) {
    links.push([`/${isZh ? "zh/" : ""}mt5-comparison/`,
      isZh ? "查看含该 EA 的历史 MT5 对照" : "Read the historical MT5 comparison for this EA"]);
  }
  return links.length ? `<p class="small-note">${links.map(([url, label]) =>
    `<a class="link" href="${url}">${label}</a>`).join(" · ")}</p>` : "";
}

function renderEAArena(route) {
  const s = eaArenaState(route);
  const all = store.eaCatalog || [];
  let items = [...all];

  if (s.search) {
    const q = s.search.toLowerCase();
    items = items.filter(
      (ea) =>
        (ea.name || "").toLowerCase().includes(q) ||
        (ea.id || "").toLowerCase().includes(q) ||
        (ea.author || "").toLowerCase().includes(q)
    );
  }
  if (s.category) items = items.filter((ea) => ea.category === s.category);
  if (s.risk) items = items.filter((ea) => ea.overall_risk === s.risk);
  if (s.blowup) items = items.filter((ea) => (ea.blowup || "unknown") === s.blowup);
  if (s.screen.run) items = items.filter(ea => eaScreenMatches(ea, s.screen).length);
  if (s.rating) items = items.filter((ea) => String(ea.rating) === s.rating);
  if (s.analyzed) items = items.filter(isEAAnalyzed);
  if (s.evidence) items = items.filter((ea) => matchesEACatalogEvidence(ea, s.evidence));

  items.sort((a, b) => {
    switch (s.sort) {
      case "name": {
        // Unnamed EAs go to the end instead of the top.
        if (!a.name !== !b.name) return a.name ? -1 : 1;
        return (a.name || "").localeCompare(b.name || "");
      }
      case "category":
        return (a.category || "").localeCompare(b.category || "");
      case "risk":
        return EA_RISK_LEVELS.indexOf(a.overall_risk) - EA_RISK_LEVELS.indexOf(b.overall_risk);
      case "rating":
        // Equal ratings: EAs with more markets of reliable backtests first.
        return (b.rating || 0) - (a.rating || 0) || (b.bt || 0) - (a.bt || 0);
      default:
        return 0;
    }
  });

  const catCounts = {};
  all.forEach((ea) => {
    const value = ea.category || "Unclassified";
    catCounts[value] = (catCounts[value] || 0) + 1;
  });
  const riskCounts = {};
  all.forEach((ea) => {
    const value = ea.overall_risk || "na";
    riskCounts[value] = (riskCounts[value] || 0) + 1;
  });
  const blowupCounts = {};
  all.forEach((ea) => {
    const level = ea.blowup || "unknown";
    blowupCounts[level] = (blowupCounts[level] || 0) + 1;
  });
  const blowupChips = [...EA_BLOWUP_LEVELS, "unknown"].filter((level) => blowupCounts[level])
    .map(
      (level) => `<button class="ea-chip ${s.blowup === level ? "active" : ""}" data-ea-blowup="${level}">${level === "unknown" ? (getLang() === "zh" ? "未评估" : "Unrated") : eaBlowupText().short[level]} <span class="ea-chip-count">${blowupCounts[level]}</span></button>`
    )
    .join("");
  const ratingCounts = {};
  all.forEach((ea) => {
    const value = ea.rating || 0;
    ratingCounts[value] = (ratingCounts[value] || 0) + 1;
  });
  const analyzedCount = all.filter(isEAAnalyzed).length;

  const catChips = EA_CATEGORIES.filter((c) => catCounts[c.value])
    .map(
      (c) => `<button class="ea-chip ${s.category === c.value ? "active" : ""}" data-ea-cat="${c.value}">${t(c.key)} <span class="ea-chip-count">${catCounts[c.value]}</span></button>`
    )
    .join("");
  const riskChips = EA_RISK_LEVELS.filter((risk) => riskCounts[risk])
    .map(
      (risk) => `<button class="ea-chip ${s.risk === risk ? "active" : ""}" data-ea-risk="${risk}">${eaCodeRiskLabel(risk)} <span class="ea-chip-count">${riskCounts[risk]}</span></button>`
    )
    .join("");
  const ratingChips = [1, 2, 3, 4, 5]
    .filter((rating) => ratingCounts[rating])
    .map(
      (rating) => `<button class="ea-chip ${s.rating === String(rating) ? "active" : ""}" data-ea-rating="${rating}">${"★".repeat(rating)} <span class="ea-chip-count">${ratingCounts[rating]}</span></button>`
    )
    .join("");

  const filterKey = JSON.stringify([s.search, s.category, s.risk, s.blowup, s.rating, s.analyzed, s.sort, s.evidence, s.screen]);
  if (filterKey !== eaListFilterKey) {
    eaListFilterKey = filterKey;
    eaVisibleCount = EA_PAGE_SIZE;
  }
  eaCurrentItems = items;
  const visibleItems = items.slice(0, eaVisibleCount);
  const cards = visibleItems.map(ea => renderEACard(ea, s.screen)).join("");
  const remaining = items.length - visibleItems.length;
  const moreButton = remaining > 0
    ? `<div class="ea-load-more"><button class="button ghost" type="button" data-ea-more>${getLang() === "zh" ? `加载更多（剩余 ${remaining} 个）` : `Show more (${remaining} left)`}</button></div>`
    : "";

  return renderEAArenaPage(s, all, items, analyzedCount, catChips, riskChips, ratingChips, cards, moreButton, blowupChips);
}

const EA_PAGE_SIZE = 60;
let eaVisibleCount = EA_PAGE_SIZE;
let eaListFilterKey = "";
let eaCurrentItems = [];
let eaRefocusSearch = false;
let eaRefocusEvidence = false;

function renderEACard(ea, screen = {}) {
      const analysis = isEAAnalyzed(ea);
      const h1 = eaCatalogH1Count(ea);
      const isZh = getLang() === "zh";
      const caseLabel = ea.mt5 === true ? (isZh ? "历史 MT5 对照" : "Historical MT5 comparison")
        : isZh ? "原创案例" : "Original case";
      const note = eaStudyLink(ea.id, isZh);
      const card = `
      <a class="ea-card" href="?page=ea-detail&id=${ea.id}" data-ea-id="${ea.id}">
        <div class="ea-card-header">
          <span class="ea-card-id">${ea.id}</span>
          ${analysis ? `<span class="ea-analyzed-badge">${t("common.analyzed")}</span>` : ""}
          ${ea.absorbed_by ? `<span class="ea-absorbed-badge">${t("common.absorbed")}</span>` : ""}
        </div>
        <h3 class="ea-card-name">${ea.name || t("common.unknown")}</h3>
        <div class="ea-card-meta">
          ${eaCategoryBadge(ea.category || "Unclassified")}
          ${eaRiskBadge(ea.overall_risk, ea.facts)}
          ${ea.blowup && ea.blowup !== "low" ? eaBlowupBadge(ea.blowup) : ""}
          ${h1 > 0 ? `<span class="ea-nobt-badge">${isZh ? `H1 模拟 · ${h1} 个品种` : `H1 simulations · ${h1} markets`}</span>`
            : screen.run === "mt5" ? `<span class="ea-nobt-badge">${isZh ? "缺少可比 Python 模拟" : "No comparable Python run"}</span>`
            : h1 === 0 || ea.bt === 0 ? eaNoBacktestBadge() : ""}
          ${hasEAPublishedCase(ea) ? `<span class="ea-nobt-badge">${caseLabel}</span>` : ""}
        </div>
        ${renderEAMatches(ea, screen, isZh)}
        <div class="ea-card-footer">
          <span class="ea-card-author">${ea.author || t("common.unknown")}</span>
          <span class="ea-card-rating">${eaStars(ea.rating)}</span>
        </div>
      </a>`;
      return note ? `<article class="ea-study-card">${card}${note}</article>` : card;
}

function renderEAArenaPage(s, all, items, analyzedCount, catChips, riskChips, ratingChips, cards, moreButton, blowupChips = "") {
  return `
  <section class="ea-arena-page section">
    <div class="section-header">
      <div>
        <div class="eyebrow">${getLang() === "zh" ? "MQL5 智能交易系统" : "MQL5 Expert Advisors"}</div>
        <h1>${getLang() === "zh" ? "EA 竞技场" : "EA Arena"}</h1>
        <p>${getLang() === "zh" ? `浏览、评估并比较 ${all.length} 个 MQL5 智能交易系统，其中 ${analyzedCount} 个附带详细分析。` : `Browse, evaluate, and compare ${all.length} MQL5 Expert Advisors. ${analyzedCount} with detailed analysis.`}
          <a href="/ea-pages/${getLang() === "zh" ? "zh/" : ""}category/">${getLang() === "zh" ? "按类别浏览 →" : "Browse by category →"}</a>
          · <a href="/${getLang() === "zh" ? "zh/" : ""}ea-compare/">${getLang() === "zh" ? "双 EA 对比 →" : "Compare two EAs →"}</a>
          · <a href="/${getLang() === "zh" ? "zh/" : ""}mt5-comparison/">${getLang() === "zh" ? "15 个 EA 的原生 MT5 历史对照 →" : "Native MT5 comparison: 15 EAs →"}</a></p>
        ${eaRangeLabLink(getLang() === "zh")}
      </div>
      <div class="ea-toolbar">
        <input type="search" class="ea-search" aria-label="${getLang() === "zh" ? "搜索 EA" : "Search EAs"}" placeholder="${getLang() === "zh" ? "按名称、ID 或作者搜索 EA…" : "Search EAs by name, ID, or author…"}" value="${escapeHtml(s.search)}" data-ea-search />
        <select class="ea-sort" data-ea-sort aria-label="${getLang() === "zh" ? "排序方式" : "Sort by"}">
          <option value="name" ${s.sort === "name" ? "selected" : ""}>${getLang() === "zh" ? "名称 A-Z" : "Name A-Z"}</option>
          <option value="category" ${s.sort === "category" ? "selected" : ""}>${getLang() === "zh" ? "分类" : "Category"}</option>
          <option value="risk" ${s.sort === "risk" ? "selected" : ""}>${getLang() === "zh" ? "风险等级" : "Risk Level"}</option>
          <option value="rating" ${s.sort === "rating" ? "selected" : ""}>${getLang() === "zh" ? "代码评分 ↓" : "Code rating ↓"}</option>
        </select>
        <button class="ea-view-toggle" data-ea-view="${s.view === "grid" ? "list" : "grid"}" title="${getLang() === "zh" ? "切换视图" : "Toggle view"}">
          ${s.view === "grid" ? "☰" : "⊞"}
        </button>
        <label class="ea-analyzed-toggle">
          <input type="checkbox" ${s.analyzed ? "checked" : ""} data-ea-analyzed /> ${getLang() === "zh" ? "仅看已分析" : "Analyzed only"}
        </label>
      </div>
    </div>

    <div class="ea-filters">
      ${renderEAEvidenceFilters(all, s.evidence, getLang() === "zh")}
      <div class="ea-filter-row">
        <span class="ea-filter-label">${getLang() === "zh" ? "分类" : "Category"}</span>
        <div class="ea-chips">${catChips}</div>
      </div>
      <div class="ea-filter-row">
        <span class="ea-filter-label">${getLang() === "zh" ? "风险" : "Risk"}</span>
        <div class="ea-chips">${riskChips}</div>
      </div>
      ${blowupChips ? `<div class="ea-filter-row"><span class="ea-filter-label">${eaBlowupText().title}</span><div class="ea-chips">${blowupChips}</div></div>` : ""}
      ${ratingChips ? `<div class="ea-filter-row"><span class="ea-filter-label">${getLang() === "zh" ? "代码评分" : "Code rating"}</span><div class="ea-chips">${ratingChips}</div></div>` : ""}
      ${renderEAScreen(s.screen, getLang() === "zh")}
    </div>

    <p class="ea-results-count" aria-live="polite">${getLang() === "zh" ? `显示 ${items.length} / ${all.length} 个 EA` : `${items.length} of ${all.length} EAs`}</p>

    <div class="ea-${s.view} ${items.length === 0 ? "ea-empty" : ""}" data-ea-list>
      ${cards || `<p class="ea-no-results">${getLang() === "zh" ? "没有 EA 符合当前筛选条件。" : "No EAs match your filters."}</p>`}
    </div>
    ${moreButton}
  </section>`;
}

function bindEAArena(route) {
  bindEAScreen();
  const s = eaArenaState(route);
  document.querySelectorAll("[data-ea-evidence]").forEach((button) => {
    if (eaRefocusEvidence && button.dataset.eaEvidence === s.evidence) {
      eaRefocusEvidence = false;
      button.focus();
    }
    button.addEventListener("click", () => {
      eaRefocusEvidence = true;
      eaNavigate({ evidence: button.dataset.eaEvidence === s.evidence ? "" : button.dataset.eaEvidence });
    });
  });
  let searchTimer;
  const searchInput = document.querySelector("[data-ea-search]");
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        if (!searchInput.isConnected) return;
        eaRefocusSearch = true;
        eaNavigate({ q: searchInput.value.trim(), page: "ea-arena" });
      }, 300);
    });
    if (eaRefocusSearch) {
      eaRefocusSearch = false;
      searchInput.focus();
      const end = searchInput.value.length;
      searchInput.setSelectionRange(end, end);
    }
  }

  const moreBtn = document.querySelector("[data-ea-more]");
  if (moreBtn) {
    moreBtn.addEventListener("click", () => {
      const list = document.querySelector("[data-ea-list]");
      if (!list) return;
      const next = eaCurrentItems.slice(eaVisibleCount, eaVisibleCount + EA_PAGE_SIZE);
      eaVisibleCount += next.length;
      list.insertAdjacentHTML("beforeend", next.map(ea => renderEACard(ea, s.screen)).join(""));
      const remaining = eaCurrentItems.length - eaVisibleCount;
      if (remaining <= 0) {
        moreBtn.parentElement.remove();
      } else {
        moreBtn.textContent = getLang() === "zh" ? `加载更多（剩余 ${remaining} 个）` : `Show more (${remaining} left)`;
      }
    });
  }

  document.querySelectorAll("[data-ea-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.eaCat;
      eaNavigate({ cat: s.category === cat ? "" : cat });
    });
  });

  document.querySelectorAll("[data-ea-risk]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const risk = btn.dataset.eaRisk;
      eaNavigate({ risk: s.risk === risk ? "" : risk });
    });
  });

  document.querySelectorAll("[data-ea-blowup]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const level = btn.dataset.eaBlowup;
      eaNavigate({ blowup: s.blowup === level ? "" : level });
    });
  });

  document.querySelectorAll("[data-ea-rating]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const rating = btn.dataset.eaRating;
      eaNavigate({ rating: s.rating === rating ? "" : rating });
    });
  });

  const sortSelect = document.querySelector("[data-ea-sort]");
  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      eaNavigate({ sort: sortSelect.value });
    });
  }

  const viewBtn = document.querySelector("[data-ea-view]");
  if (viewBtn) {
    viewBtn.addEventListener("click", () => {
      eaNavigate({ view: viewBtn.dataset.eaView });
    });
  }

  const analyzedCheck = document.querySelector("[data-ea-analyzed]");
  if (analyzedCheck) {
    analyzedCheck.addEventListener("change", () => {
      eaNavigate({ analyzed: analyzedCheck.checked ? "1" : "" });
    });
  }
}

// Entry-file review, 2026-12-14. Symmetric links are editorial annotations only.
// No rating, rights, simulation or risk field is inherited by another record.
const eaSourcePairs = [
  [1099, 1100, "same"], [48137, 48139, "same"], [56107, 56126, "title"],
  [27440, 33625, "credit"], [45590, 45591, "book"],
  [22834, 22854, "version"], [20149, 20397, "version"], [23589, 23632, "version"],
  [21983, 22145, "version"], [17909, 17910, "scope"], [1935, 1954, "indicator"],
];

function renderEASourcePair(ea, zh) {
  const pair = eaSourcePairs.find(([a,b]) => ea.id === "EA-" + a || ea.id === "EA-" + b);
  if (!pair) return "";
  const [a,b,kind] = pair;
  const otherId = "EA-" + (ea.id === "EA-" + a ? b : a);
  const other = store.eaCatalog.find(row => row.id === otherId);
  if (!other) return "";
  const why = {
    same: ["The archived entry files match byte for byte.", "归档入口文件逐字节相同。"],
    title: ["The archived entry files match, but the source page titles differ. Check the file identity.", "归档入口文件相同，来源页标题不同。请先核对文件身份。"],
    credit: ["The ordered code tokens match after excluding comments and metadata. The publisher and copyright notices differ.", "去除注释与文件属性后，代码标记顺序一致。发布账号和版权声明不同。"],
    book: ["These book bundles share a library file. The bundles differ and the library alone does not establish a trading strategy.", "两卷教材包含相同的库文件，但文件包不同。单凭此库无法确认交易策略。"],
    version: ["Related versions have code differences. Check the rules and parameters separately.", "关联版本存在代码差异，请分别核对规则和参数。"],
    scope: ["These timed closing tools differ in scope. Check which positions each one affects.", "两款定时平仓工具的作用范围不同，请核对各自处理哪些持仓。"],
    indicator: ["These related templates use different indicators.", "这两个关联模板使用不同的指标。"],
  }[kind][Number(zh)];
  const notes = [why];
  if (ea.rating && other.rating && ea.rating !== other.rating) {
    notes.push(zh ? "两条记录分别评分。星级差异不能说明收益差异。" :
      "The entries were scored separately. Different stars do not establish different returns.");
  }
  if (ea.overall_risk !== other.overall_risk) {
    notes.push(zh ? "风险标签不一致，请核对各自的风险说明。" : "Risk labels differ. Review the risk notes for each entry.");
  }
  const rating = value => Number.isInteger(value) && value >= 1 && value <= 5 ?
    value + "/5" : (zh ? "未评分" : "Unrated");
  return `<aside class="eq-figure" data-source-pair="${otherId}">
    <strong>${zh ? "来源对照" : "Source comparison"} · 2026-12-14</strong>
    <p>${notes.join(zh ? "" : " ")}</p>
    <p>${ea.id} (${rating(ea.rating)}) · <a href="?page=ea-detail&amp;id=${otherId}&amp;lang=${zh ? "zh" : "en"}">${zh ? "对照" : "Compare"} ${otherId} (${rating(other.rating)})</a></p>
    <small>${zh ? "原始发布页" : "Source pages"} · ${[a,b].map(n =>
      `<a href="https://www.mql5.com/en/code/${n}" rel="noreferrer">#${n}</a>`).join(" · ")}</small>
  </aside>`;
}

function renderEADetail(route) {
  const id = route.params.get("id");
  const ea = (store.eaCatalog || []).find((e) => e.id === id);
  if (!ea) {
    return `<section class="section"><h1 class="page-title">${getLang() === "zh" ? "未找到 EA" : "EA Not Found"}</h1><p>${getLang() === "zh" ? `不存在 ID 为 \"${escapeHtml(id || "")}\" 的智能交易系统。` : `No Expert Advisor with ID "${escapeHtml(id || "")}".`}</p><a class="button ghost" href="?page=ea-arena">${getLang() === "zh" ? "返回 EA 竞技场" : "Back to EA Arena"}</a></section>`;
  }

  const analysis = store.eaAnalysis[id];
  const evidence = eaEvidence(ea, analysis, store.eaBacktestIndex?.[id]);
  const isZh = getLang() === "zh";
  const category = evidence.state === "utility" ? "Utility" : ea.category || "Unclassified";
  const mql5Url = `https://www.mql5.com/en/code/${id.replace(/^EA-/, "")}`;

  function scoreBar(label, value, max) {
    const pct = Math.min(100, Math.max(0, (value / max) * 100));
    return `<div class="ea-score-row"><span class="ea-score-label">${label}</span><div class="ea-score-bar"><div class="ea-score-fill" style="width:${pct}%"></div></div><span class="ea-score-value">${value}/${max}</span></div>`;
  }

  const infoItems = [
    [getLang() === "zh" ? "类别" : "Category", getEACategoryLabel(category)],
    [getLang() === "zh" ? "子分类" : "Sub-category", ea.sub_category || "—"],
    [getLang() === "zh" ? "时间框架" : "Timeframes", (ea.timeframes || []).join(", ") || "—"],
    [getLang() === "zh" ? "指标" : "Indicators", (ea.indicators || []).join(", ") || "—"],
    [getLang() === "zh" ? "作者" : "Author", ea.author || (getLang() === "zh" ? "未知" : "Unknown")],
    [getLang() === "zh" ? "来源" : "Source", `<a href="${mql5Url}" target="_blank" rel="noopener">${getLang() === "zh" ? "MQL5 代码" : "MQL5 Code"}</a>`],
    ...(["EA-1075", "EA-1161"].includes(id) ? [[
      isZh ? "研究笔记" : "Case study",
      `<a href="/${isZh ? "zh/" : ""}pro/${id.toLowerCase()}/">${id === "EA-1075"
        ? (isZh ? "Pro 试读 · 移植时遗漏的交易条件" : "Pro preview · Rules missing in translation")
        : (isZh ? "免费阅读 · 对照 MT5 和 Python" : "Free study · MT5 and Python compared")}</a>`
    ]] : []),
    [getLang() === "zh" ? "分享页" : "Shareable page", `<a href="/ea-pages/${getLang() === "zh" ? "zh/" : ""}${id}.html">${getLang() === "zh" ? "静态版（适合分享、打印）" : "Static version (share / print)"}</a>`]
  ]
    .map(
      ([k, v]) => `<div class="ea-info-item"><span class="ea-info-key">${k}</span><span class="ea-info-val">${v}</span></div>`
    )
    .join("");

  let paramsHtml = "";
  if (analysis && analysis.parameters && analysis.parameters.length) {
    const rows = analysis.parameters
      .map(
        (p) => `<tr><td>${p.name_en || p.name || "—"}</td><td>${p.default_value_en || p.default_value || "—"}</td><td>${p.description_en || p.description || "—"}</td></tr>`
      )
      .join("");
    paramsHtml = `
    <div class="ea-section">
      <h2>${getLang() === "zh" ? "参数" : "Parameters"}</h2>
      <table class="ea-params-table">
        <thead><tr><th>${getLang() === "zh" ? "参数" : "Parameter"}</th><th>${getLang() === "zh" ? "默认值" : "Default"}</th><th>${getLang() === "zh" ? "说明" : "Description"}</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
  }

  let analysisHtml = "";
  if (analysis) {
    const isEn = getLang() === "en";
    const prosList = isEn ? (analysis.pros_en || analysis.pros || []) : (analysis.pros || []);
    const consList = isEn ? (analysis.cons_en || analysis.cons || []) : (analysis.cons || []);
    const impsList = isEn ? (analysis.improvements_en || analysis.improvements || []) : (analysis.improvements || []);
    const prosHtml = prosList.map((p) => `<li>${p}</li>`).join("");
    const consHtml = consList.map((c) => `<li>${c}</li>`).join("");
    const impsHtml = impsList.map((i) => `<li>${i}</li>`).join("");

    let riskHtml = "";
    if (analysis.risk_assessment) {
      const ra = analysis.risk_assessment;
      const riskPointsList = isEn ? (ra.risk_points_en || ra.risk_points || []) : (ra.risk_points || []);
      const riskPoints = riskPointsList.map((rp) => `<li>${rp}</li>`).join("");
      riskHtml = `
      <div class="ea-section">
        <h2>${getLang() === "zh" ? "源码风险分析" : "Code Risk Assessment"}</h2>
        <div class="ea-risk-summary">
          <div class="ea-risk-item"><span class="ea-risk-key">${getLang() === "zh" ? "总体" : "Overall"}</span>${eaRiskBadge(ra.overall || ea.overall_risk, ea.facts)}</div>
          ${ra.martingale ? `<div class="ea-risk-item"><span class="ea-risk-key">${getLang() === "zh" ? "马丁格尔" : "Martingale"}</span>${eaRiskBadge(ra.martingale)}</div>` : ""}
          ${ra.stop_loss ? `<div class="ea-risk-item"><span class="ea-risk-key">${getLang() === "zh" ? "止损" : "Stop Loss"}</span>${eaRiskBadge(ra.stop_loss)}</div>` : ""}
        </div>
        ${riskPoints ? `<ul class="ea-risk-points">${riskPoints}</ul>` : ""}
      </div>`;
    }

    let scoresHtml = "";
    if (analysis.scores) {
      const sc = analysis.scores;
      scoresHtml = `
      <div class="ea-section">
        <h2>${getLang() === "zh" ? "AI 辅助代码分析评分" : "AI-assisted Code Review Scores"}</h2>
        ${scoreBar(getLang() === "zh" ? "代码质量" : "Code Quality", sc.code_quality || 0, 5)}
        ${scoreBar(getLang() === "zh" ? "策略逻辑" : "Strategy Logic", sc.strategy_logic || 0, 5)}
        ${scoreBar(getLang() === "zh" ? "风险管理" : "Risk Management", sc.risk_management || 0, 5)}
        ${scoreBar(getLang() === "zh" ? "稳健性" : "Robustness", sc.robustness || 0, 5)}
        ${sc.innovation ? scoreBar(getLang() === "zh" ? "创新性" : "Innovation", sc.innovation, 5) : ""}
        ${sc.documentation ? scoreBar(getLang() === "zh" ? "文档" : "Documentation", sc.documentation, 5) : ""}
        ${scoreBar(getLang() === "zh" ? "总体" : "Overall", sc.overall || 0, 5)}
      </div>`;
    }

    const strategyText = isEn ? (analysis.strategy_analysis_en || analysis.summary_en || analysis.strategy_analysis || analysis.summary || "") : (analysis.strategy_analysis || analysis.summary || "");
    analysisHtml = `
    <div class="ea-section"><h2>${getLang() === "zh" ? "策略分析" : "Strategy Analysis"}</h2><div class="ea-analysis-text">${strategyText}</div></div>
    ${paramsHtml}
    <div class="ea-section ea-pros-cons">
      <div class="ea-pros"><h3>${getLang() === "zh" ? "优势" : "Strengths"}</h3><ul>${prosHtml || `<li>${getLang() === "zh" ? "未评估" : "Not evaluated"}</li>`}</ul></div>
      <div class="ea-cons"><h3>${getLang() === "zh" ? "劣势" : "Weaknesses"}</h3><ul>${consHtml || `<li>${getLang() === "zh" ? "未评估" : "Not evaluated"}</li>`}</ul></div>
      <div class="ea-improvements"><h3>${getLang() === "zh" ? "改进建议" : "Improvements"}</h3><ul>${impsHtml || `<li>${getLang() === "zh" ? "未评估" : "Not evaluated"}</li>`}</ul></div>
    </div>
    ${riskHtml}
    ${scoresHtml}
    ${ea.absorbed_by ? `<div class="ea-section ea-absorption"><h2>${getLang() === "zh" ? "吸收状态" : "Absorption Status"}</h2><p>${getLang() === "zh" ? `该 EA 已被吸收到 <strong>${ea.absorbed_by}</strong> 中。` : `This EA has been absorbed into <strong>${ea.absorbed_by}</strong>.`}</p></div>` : ""}`;
  } else {
    analysisHtml = `
    <div class="ea-section ea-pending"><h2>${getLang() === "zh" ? "分析待定" : "Analysis Pending"}</h2><p>${getLang() === "zh" ? "该 EA 尚未完成分析。下方摘要根据源码头部自动生成。" : "This EA has not been analyzed yet. The summary below is auto-generated from the source code header."}</p></div>
    ${paramsHtml}`;
  }

  return `
    <section class="ea-detail-page section">
      <a class="ea-back-link" href="?page=ea-arena">← ${getLang() === "zh" ? "返回 EA 竞技场" : "Back to EA Arena"}</a>
      <div class="ea-detail-header">
        <div class="ea-detail-badges">
          <span class="ea-detail-id">${ea.id}</span>
          ${eaCategoryBadge(category)}
          ${eaRiskBadge(ea.overall_risk, ea.facts)}
          ${eaStars(ea.rating)}
          ${store.eaAnalysis[id] ? `<span class="ea-analyzed-badge">${getLang() === "zh" ? "已分析" : "Analyzed"}</span>` : `<span class="ea-pending-badge">${getLang() === "zh" ? "待定" : "Pending"}</span>`}
          ${ea.absorbed_by ? `<span class="ea-absorbed-badge">${getLang() === "zh" ? "已吸收" : "Absorbed"}</span>` : ""}
        </div>
        <h1>${ea.name || (getLang() === "zh" ? "未知 EA" : "Unknown EA")}</h1>
        ${renderEAEvidenceStatus(evidence, isZh, ea.mt5 === true)}
        ${ea.unread ? `<p class="data-notice warn"><strong>${isZh ? "源码没有读到" : "Source not read"}</strong> <span>${isZh
          ? "这个 EA 的源码文件我们没能打开，下面的文字是根据名称写的，只是推测。参考之前，请先去 MQL5 看它的源码。"
          : "We could not open this EA's source file. The text below was written from its name and is a guess. Read the code on MQL5 before you rely on it."}</span></p>` : ""}
        ${renderEAPublishedLinks(ea, isZh)}
        ${renderEASourcePair(ea, isZh)}
        <p class="ea-detail-desc">${ea.description || (getLang() === "zh" ? "暂无描述。" : "No description available.")}</p>
      </div>

      <div class="ea-info-grid">${infoItems}</div>

      ${renderEASimulation(evidence, isZh)}

      ${evidence.state === "utility" ? "" : renderEABlowup(ea, evidence.markets)}

      ${analysis && analysis.summary ? `<div class="ea-section"><h2>${getLang() === "zh" ? "摘要" : "Summary"}</h2><p>${analysis.summary}</p></div>` : ""}

      ${analysisHtml}
    </section>`;
}

const EA_MARKETS = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"];
const EA_H1_CLOCK = "h1-raw-timestamps-v1";

function eaEvidence(ea, analysis, raw) {
  if ((analysis?.is_trading ?? ea.is_trading) === false || (analysis?.category || ea.category) === "Utility") {
    return { state: "utility", records: {}, markets: [] };
  }
  const records = Object.fromEntries(EA_MARKETS.filter(symbol => raw?.[symbol] && typeof raw[symbol] === "object")
    .map(symbol => [symbol, raw[symbol]]));
  const markets = Object.keys(records).filter(symbol => isReliableBacktest(records[symbol]));
  const attempts = Object.values(records);
  const state = markets.length ? "tested" : attempts.some(result => result.quality === "unconfirmed") ? "unconfirmed"
    : attempts.some(result => result.status === "error" || EA_FAILED_CONVERSION.has(result.quality))
    ? "failed" : attempts.length || raw?.status ? "limited" : "source";
  return { state, records, markets };
}

function renderEAEvidenceStatus(evidence, isZh, hasHistoricalMT5) {
  const markets = evidence.markets.join(", ");
  const copy = isZh ? {
    tested: ["已有 Python 小时线模拟", `可比较的品种为 ${markets}。${hasHistoricalMT5 ? "历史 MT5 对照使用单独的批次和执行假设。" : "原生 MT5 执行仍待核验。"}`],
    source: ["仅有源码分析", "本 EA 暂无可参考的回测记录。"],
    failed: ["转换或运行失败", "自动运行没有得到可比较的模拟结果。"],
    unconfirmed: ["回测已撤下", "我们没法确认回测用的就是这个 EA 自己的规则，所以不再展示它的数字。"],
    limited: ["模拟证据不足", "已记录的模拟结果无法用于比较策略表现。"],
    utility: ["辅助工具", "此工具用于辅助交易或管理仓位，因此不报告独立策略收益。"]
  } : {
    tested: ["Python H1 simulation available", `Comparable markets: ${markets}. ${hasHistoricalMT5 ? "The historical MT5 comparison uses a separate batch and execution assumptions." : "Native MT5 execution remains unverified."}`],
    source: ["Source notes only", "No usable backtest is recorded for this EA."],
    failed: ["Conversion or run failed", "The automated run produced no comparable simulation."],
    unconfirmed: ["Backtest withdrawn", "We could not confirm that our backtest used this EA's own rules, so its numbers are no longer shown."],
    limited: ["Simulation inconclusive", "The recorded runs provide no comparable performance result."],
    utility: ["Utility", "This tool assists trading or manages positions. A standalone strategy return is not reported."]
  };
  const [title, description] = copy[evidence.state];
  return `<p class="data-notice ea-evidence-status" data-evidence="${evidence.state}"><strong>${title}</strong> ${description}</p>`;
}

// Fixed, additional account-currency cost per recorded trade. Keep simulation
// records and ranking order untouched. No re-sizing or fill reconstruction.
function eaCostScenario(result, fee) {
  if (!Number.isFinite(result?.pnl) ||
      !Number.isFinite(result.start_value) || result.start_value <= 0 ||
      !Number.isSafeInteger(result.total_trades) || result.total_trades<=0 || !Number.isFinite(fee) ||
      fee < 0 || fee > 10000 || Math.abs(Math.round(fee*100)-fee*100)>1e-7) return null;
  const original = Math.round(result.pnl*100);
  const charge = Math.round(fee*100)*result.total_trades;
  const net = original-charge;
  if (![original,charge,net].every(Number.isSafeInteger)) return null;
  return {cost:charge/100, net:net/100, pct:net/result.start_value,
    limit:original>0 ? original/100/result.total_trades : null};
}

function eaCostComparison(rows, fee) {
  const items=[];
  for(const {id,result} of rows){
    const scenario=eaCostScenario(result,fee);
    if(!scenario||!/^EA-[0-9]+$/.test(id))continue;
    const state=scenario.limit===null?"nonpositive":scenario.net>0?"profitable":scenario.net===0?"flat":"loss";
    items.push({id,fee,trades:result.total_trades,start:result.start_value,original:result.pnl,
      ...scenario,state});
  }
  return items;
}

function eaCostComparisonCsv(symbol, items) {
  if(!EA_MARKETS.includes(symbol)||!items.length)throw Error("Invalid cost comparison");
  const lines=["symbol,ea_id,trades,starting_value,original_pnl,extra_cost_per_trade,total_extra_cost,adjusted_pnl,adjusted_return_pct,break_even_cost_per_trade,status"];
  for(const item of items){
    if(!/^EA-[0-9]+$/.test(item.id))throw Error("Invalid EA");
    lines.push([symbol,item.id,item.trades,item.start,item.original,item.fee,item.cost.toFixed(2),
      item.net.toFixed(2),item.pct.toFixed(6),item.limit?.toFixed(6),item.state].join(","));
  }
  return lines.join("\r\n")+"\r\n";
}

function bindEAComparison(host, rows, t, cash) {
  const pins=new Set();
  let selection="all", items=[];
  function add(parent,tag,text,cls){
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    node.textContent=text;
    parent.append(node);
    return node;
  }
  const title=add(host,"strong","","ea-fee-title");
  const totals=add(host,"div","","ea-fee-totals");
  totals.setAttribute("role","status");
  const tools=add(host,"div","","ea-fee-tools");
  const labels={
    all:t("All","全部"),profitable:t("Still profitable","仍盈利"),loss:t("Turned negative","由盈转亏"),
    flat:t("Profit erased exactly","恰好归零"),nonpositive:t("No initial profit","原本未盈利"),pins:t("Shortlist","已选")
  };
  const filters=Object.entries(labels).map(([key,label])=>{
    const b=add(tools,"button",label);
    b.type="button";
    b.dataset.feeFilter=key;
    b.onclick=()=>{selection=key;list.scrollTop=0;render();};
    return b;
  });
  add(host,"small",t("Click up to four EA IDs, then choose Shortlist. Changing markets, sorting or reloading clears your selection.",
    "点击最多 4 个 EA 编号，再选「已选」对比。切换市场、排序或刷新后清空。"));
  const list=add(host,"div","","ea-fee-list");
  list.tabIndex=0;
  list.setAttribute("role","region");
  list.setAttribute("aria-label",t("Cost scenarios by EA","各 EA 成本试算"));
  const download=add(host,"button","","ea-fee-export");
  download.type="button";
  function render(){
    const symbol=host.dataset.costMarket;
    const visible=items.filter(i=>selection==="all"||(selection==="pins"?pins.has(i.id):i.state===selection));
    const original=items.filter(i=>i.limit!==null).length;
    const positive=items.filter(i=>i.state==="profitable").length;
    list.classList.toggle("ea-fee-pinned",selection==="pins");
    title.textContent=symbol+t(" · Extra cost per trade "," · 每笔额外成本 ")+(items.length?cash(items[0].fee):"—");
    totals.textContent=t(`${items.length} tested · Profitable before ${original} → after ${positive}`,
      `试算 ${items.length} 个 · 盈利数量 ${original} → ${positive}`);
    for(const b of filters){
      const key=b.dataset.feeFilter;
      const count=key==="all"?items.length:key==="pins"?pins.size:items.filter(i=>i.state===key).length;
      b.textContent=labels[key]+" "+count;
      b.setAttribute("aria-pressed",String(key===selection));
    }
    list.replaceChildren();
    if(!visible.length)add(list,"p",selection==="pins"?t("Select EAs in another view first.","请先在其他筛选下选择 EA。"):t("No matching records.","无匹配记录。"));
    for(const item of visible){
      const card=add(list,"div","","ea-fee-row");
      const pin=add(card,"button",item.id);
      pin.type="button";
      pin.dataset.feeId=item.id;
      pin.setAttribute("aria-pressed",String(pins.has(item.id)));
      pin.disabled=pins.size>=4&&!pins.has(item.id);
      pin.onclick=()=>{
        const offset=list.scrollTop;
        if(pins.has(item.id))pins.delete(item.id);
        else if(pins.size<4)pins.add(item.id);
        render();
        list.scrollTop=offset;
        (list.querySelector('[data-fee-id="'+item.id+'"]')||list).focus({preventScroll:true});
      };
      const info=add(card,"div","");
      add(info,"b",labels[item.state]);
      add(info,"small",item.trades+t(" trades"," 笔交易"));
      const pnl=add(card,"div","");
      add(pnl,"small",t("P&L before → after","原始盈亏 → 调整后"));
      add(pnl,"strong",cash(item.original)+" → "+cash(item.net));
      const result=add(card,"div","");
      add(result,"small",t("Adjusted return","调整后收益率"));
      add(result,"b",item.pct.toFixed(2)+"%");
      const threshold=add(card,"div","");
      add(threshold,"small",t("Break-even per trade","每笔盈亏平衡点"));
      add(threshold,"b",item.limit===null?"—":item.limit.toFixed(4));
    }
    download.disabled=!visible.length;
    download.textContent=t("Export filtered CSV","导出筛选结果 CSV")+" · "+visible.length;
    download.onclick=()=>{
      if(download.disabled||!download.isConnected)return;
      const a=document.createElement("a");
      a.download="QA-EA-costs-"+symbol+".csv";
      a.href=URL.createObjectURL(new Blob([eaCostComparisonCsv(symbol,visible)],{type:"text/csv;charset=utf-8"}));
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    };
  }
  return fee=>{
    items=eaCostComparison(rows,fee);
    host.hidden=!items.length;
    render();
  };
}

// Each market earns one pass only if all three explicit conditions hold.
// Partial coverage is never scaled to a four-market score.
function eaCrossMarket(records, fee, minTrades, maxDD) {
  if (![1,10,30,50,100].includes(minTrades)||![10,20,30,50,100].includes(maxDD))
    throw new RangeError("Invalid screening limits");
  const rows=EA_MARKETS.map(symbol=>{
    const r=records?.[symbol];
    const adjusted=isReliableBacktest(r)&&r.max_drawdown_pct>=0&&eaCostScenario(r,fee);
    if(!adjusted)return {symbol,status:"unavailable"};
    const reasons=[];
    if(adjusted.net<=0)reasons.push("net");
    if(r.total_trades<minTrades)reasons.push("count");
    if(r.max_drawdown_pct>maxDD)reasons.push("drawdown");
    return {symbol,status:reasons.length?"failed":"passed",reasons,trades:r.total_trades,
      drawdown:r.max_drawdown_pct,original:r.pnl,...adjusted};
  });
  const available=rows.filter(r=>r.status!=="unavailable").length;
  const passed=rows.filter(r=>r.status==="passed").length;
  return {rows,available,passed,score:available===EA_MARKETS.length?passed:null,fee,minTrades,maxDD};
}

function eaCrossMarketCsv(id, review) {
  if(!/^EA-[0-9]+$/.test(id)||!review.available)throw Error("Invalid cross-market export");
  const lines=["ea_id,symbol,extra_cost_per_trade,min_trades,max_reported_dd_pct,trades,original_pnl,adjusted_pnl,adjusted_return_pct,reported_dd_pct,status,failed_checks"];
  for(const r of review.rows)lines.push([id,r.symbol,review.fee,review.minTrades,review.maxDD,r.trades,r.original,
    r.net?.toFixed(2),r.pct?.toFixed(6),r.drawdown,r.status,r.reasons?.join("|")].join(","));
  return lines.join("\r\n")+"\r\n";
}

function eaAllMarkets(index,catalog,{fee,minTrades,maxDD,minimum,required,includePartial}){
  if(!Number.isFinite(fee)||fee<0||fee>10000||Math.abs(Math.round(fee*100)-fee*100)>1e-7||
     !Number.isInteger(minimum)||minimum<0||minimum>4||typeof includePartial!=="boolean"||
     (required!=="any"&&!EA_MARKETS.includes(required)))throw new RangeError("Invalid market screen");
  const descriptions=new Map(catalog.map(e=>[e.id,e]));
  const matches=[], assessments=new Map();
  let latest="";
  let full=0,partial=0;
  for(const [id,data] of Object.entries(index)){
    if(!/^EA-[0-9]+$/.test(id))continue;
    const ea=descriptions.get(id)||{};
    if(eaEvidence(ea,null,data).state!=="tested")continue;
    const review=eaCrossMarket(data,fee,minTrades,maxDD);
    if(!review.available)continue;
    assessments.set(id,review);
    for(const row of review.rows){
      if(row.status==="unavailable")continue;
      const stamp=data[row.symbol].timestamp;
      if(typeof stamp==="string"&&/^\d{4}-\d{2}-\d{2}T/.test(stamp)&&stamp.slice(0,10)>latest)
        latest=stamp.slice(0,10);
    }
    if(review.score===null)partial++;
    else full++;
    if(!includePartial&&review.score===null)continue;
    const passing=review.rows.filter(r=>r.status==="passed").map(r=>r.symbol);
    if(passing.length<minimum||required!=="any"&&!passing.includes(required))continue;
    matches.push({id,name:ea.name||"",review,passing});
  }
  matches.sort((a,b)=>Number(a.review.score===null)-Number(b.review.score===null)||
    b.review.passed-a.review.passed||Number(a.id.slice(3))-Number(b.id.slice(3)));
  return {full,partial,minimum,required,includePartial,matches,assessments,latest};
}

const EA_WATCH_KEY="qa:ea-market-watch:v1";

// Store only membership and four market states, not imported files or balances.
function eaWatchSnapshot(name,days,criteria,screen,now){
  const baseline=screen.matches.map(({id,review})=>[id,review.rows.map(r=>
    r.status==="passed"?"P":r.status==="failed"?"F":"?").join("")]);
  return {name,days,criteria,baseline,saved:now,checked:now,latest:screen.latest};
}

function parseEAWatchList(raw){
  if(raw===null)return [];
  if(typeof raw!=="string"||raw.length>300000)throw Error("Invalid watch data");
  const list=JSON.parse(raw);
  if(!Array.isArray(list)||list.length>5)throw Error("Invalid watch list");
  const seen=new Set();
  for(const item of list){
    const {name,days,criteria:c,baseline,saved,checked}=item;
    if(typeof name!=="string"||!name.trim()||name.length>40||seen.has(name)||![7,30].includes(days)||
       !Number.isSafeInteger(saved)||saved<0||!Number.isSafeInteger(checked)||checked<saved||checked>8640000000000000||
       !Array.isArray(baseline)||baseline.length>2000)throw Error("Invalid watch");
    seen.add(name);
    eaAllMarkets({},[],c);
    eaCrossMarket({},c.fee,c.minTrades,c.maxDD);
    const ids=new Set();
    for(const pair of baseline){
      if(!Array.isArray(pair)||pair.length!==2||typeof pair[0]!=="string"||!/^EA-[0-9]{1,12}$/.test(pair[0])||
         ids.has(pair[0])||typeof pair[1]!=="string"||!/^[PF?]{4}$/.test(pair[1]))throw Error("Invalid candidate");
      ids.add(pair[0]);
    }
  }
  return list;
}

function reviewEAWatch(item,index,catalog,now){
  const current=eaAllMarkets(index,catalog,item.criteria);
  const previous=new Map(item.baseline);
  const matched=new Set(current.matches.map(m=>m.id));
  const changes=[];
  const states=review=>review?review.rows.map(r=>r.status==="passed"?"P":r.status==="failed"?"F":"?").join(""):"????";
  for(const [id,was] of previous){
    const next=states(current.assessments.get(id));
    if(!matched.has(id)){
      const lostData=Array.from(was).some((code,i)=>code!=="?"&&next[i]==="?");
      changes.push({id,was,next,kind:lostData||next==="????"?"missing":"left"});
    }else if(was!==next)changes.push({id,was,next,kind:"changed"});
  }
  for(const {id,review} of current.matches)if(!previous.has(id))
    changes.push({id,was:null,next:states(review),kind:"new"});
  return {count:matched.size,changes,due:now>=item.checked+item.days*86400000,latest:current.latest};
}

function eaScreenCsv(screen){
  if(!screen.matches.length)throw Error("No matching EAs");
  const lines=[];
  for(const {id,review} of screen.matches){
    const [header,...rows]=eaCrossMarketCsv(id,review).trimEnd().split("\r\n");
    if(!lines.length)lines.push("min_passes,required_market,include_partial,coverage,passed,score,"+header);
    for(const row of rows)lines.push([screen.minimum,screen.required,Number(screen.includePartial),
      review.available,review.passed,review.score,row].join(","));
  }
  return lines.join("\r\n")+"\r\n";
}

function renderAllMarketScreen(zh){
  const t=(en,cn)=>zh?cn:en;
  function limits(key,label,values,initial){
    return `<label>${label}<select data-screen-field="${key}">${values.map(n=>`<option value="${n}"${n===initial?" selected":""}>${n}</option>`).join("")}</select></label>`;
  }
  return `<details class="ea-all-screen" id="ea-screener" data-private-local>
    <summary>${t("Find EAs across all four markets","全市场 EA 自动筛选器")}</summary>
    <p class="small-note">${t("Screens the whole eligible H1 catalog, independent of the ranking below. Each market must remain profitable after extra costs and meet both limits. Drawdown is the original reported figure.",
      "筛选全部合格的 H1 记录，不受下方品种和排名影响。每个市场须在扣除额外成本后仍盈利，并同时满足交易数及原始回撤要求。")}</p>
    <div class="ea-cost-inputs">
      <label>${t("Extra cost per trade","每笔额外成本")}<input type="number" data-screen-field="fee" min="0" max="10000" step="0.01" required value="1" autocomplete="off"></label>
      ${limits("trades",t("Min trades","最少交易笔数"),[1,10,30,50,100],30)}
      ${limits("drawdown",t("Max reported DD (%)","原回撤上限 (%)"),[10,20,30,50,100],20)}
      ${limits("passes",t("Min markets passing","至少达标市场数"),[0,1,2,3,4],2)}
      <label>${t("Must pass","指定达标市场")}<select data-screen-field="required"><option value="any">${t("Any market","不指定")}</option>${EA_MARKETS.map(s=>`<option>${s}</option>`).join("")}</select></label>
    </div>
    <label class="ea-screen-partial"><input type="checkbox" data-screen-field="partial"> ${t("Include incomplete coverage (unscored)","包含覆盖不全的 EA（不评分）")}</label>
    <details class="ea-watch">
      <summary>${t("Save & review","保存与复查")}</summary>
      <small>${t("Only on this browser. Rechecks when opened using published H1 data. Reminders appear here only. Save under a new name to start a new baseline.",
        "仅存本浏览器。打开时按已发布的 H1 数据复查，提醒仅在此显示。使用新名称保存可建立新的对照名单。")}</small>
      <div class="ea-cost-inputs">
        <label>${t("New screen name","新筛选名称")}<input maxlength="40" autocomplete="off" type="text"></label>
        <label>${t("New review interval","新筛选复查间隔")}<select><option value="7">${t("7 days","7 天")}</option><option value="30">${t("30 days","30 天")}</option></select></label>
        <button type="button" class="ea-watch-save" disabled>${t("Save this screen","保存当前筛选")}</button>
      </div>
      <p role="status"></p>
      <div class="ea-watch-list"></div>
    </details>
    <div role="status" class="ea-fee-totals"></div>
    <div class="ea-screen-list"></div>
    <button type="button" class="ea-screen-export">${t("Export matches · CSV","导出匹配结果 CSV")}</button>
    <small>${t("Historical screening only. Extra cost uses account currency and fixed trade counts. No position sizing or fill changes. No published rankings are changed.",
      "仅作历史筛选。每笔额外成本按账户货币计，交易笔数不变，不重算仓位或成交，不改动原榜。")}</small>
  </details>`;
}

function bindEAWatch(box,t,restore){
  const panel=box.querySelector(".ea-watch");
  const title=panel.querySelector("summary"),list=panel.querySelector(".ea-watch-list");
  const name=panel.querySelector("input"),period=panel.querySelector("select");
  const save=panel.querySelector(".ea-watch-save"),status=panel.querySelector("[role=status]");
  let raw,items,current;
  const add=(target,tag,text)=>{
    const el=document.createElement(tag);
    el.textContent=text;
    target.append(el);
    return el;
  };
  function action(target,text,callback){
    const b=add(target,"button",text);
    b.type="button";
    b.onclick=callback;
    return b;
  }
  function write(next){
    try{
      if(localStorage.getItem(EA_WATCH_KEY)!==raw){
        refresh();
        status.textContent=t("Saved screens changed in another tab. Review and retry.","其他标签页已更改保存记录，请核对后重试。");
        return false;
      }
      const text=JSON.stringify(next);
      parseEAWatchList(text);
      if(next.length)localStorage.setItem(EA_WATCH_KEY,text);
      else localStorage.removeItem(EA_WATCH_KEY);
      refresh();
      return true;
    }catch{
      status.textContent=t("Could not save changes. Check browser storage.","无法保存更改，请检查浏览器存储。");
      return false;
    }
  }
  function refresh(){
    list.replaceChildren();
    status.textContent="";
    try{
      raw=localStorage.getItem(EA_WATCH_KEY);
      items=parseEAWatchList(raw);
    }catch{
      items=null;
      title.textContent=t("Saved screens unavailable","本机筛选记录不可用");
      status.textContent=t("Storage blocked or unreadable. No records overwritten.","本机存储被禁用或记录无法读取，未覆盖任何记录。");
      save.disabled=true;
      return;
    }
    save.disabled=!current||items.length>=5;
    const now=Date.now();
    let due=0,updated=0;
    const labels={new:t("New match","新达标"),left:t("No longer meets limits","不再达标"),
      missing:t("Coverage lost","数据缺失"),changed:t("Market status changed","市场状态变化")};
    const describe=code=>code==="P"?t("pass","达标"):code==="F"?t("fail","未达标"):t("no data","无数据");
    items.forEach((item,i)=>{
      const report=reviewEAWatch(item,store.eaBacktestIndex||{},store.eaCatalog||[],now);
      if(report.due)due++;
      if(report.changes.length)updated++;
      const card=add(list,"details","");
      const heading=add(card,"summary",item.name);
      add(heading,"span",t(`Matches ${item.baseline.length} → ${report.count} · Changes ${report.changes.length}`,
        `匹配 ${item.baseline.length} → ${report.count} · 变化 ${report.changes.length}`)+(report.due?t(" · Due"," · 到期复查"):""));
      const c=item.criteria;
      const market=c.required==="any"?t("Any","不限"):c.required;
      add(card,"p",t(`Cost ${c.fee} · Min trades ${c.minTrades} · Max DD ${c.maxDD}% · Pass ≥ ${c.minimum} · Required: ${market}`,
        `每笔成本 ${c.fee} · 最少 ${c.minTrades} 笔 · 回撤上限 ${c.maxDD}% · 至少 ${c.minimum} 个市场达标 · 指定市场 ${market}`)+
        (c.includePartial?t(" · Partial included"," · 含部分覆盖"):t(" · Full only"," · 仅全覆盖")));
      const date=stamp=>new Date(stamp).toLocaleDateString(getLang()==="zh"?"zh-CN":"en-US");
      add(card,"small",t("Saved ","保存于 ")+date(item.saved)+t(" · Review due "," · 下次复查 ")+date(item.checked+item.days*86400000));
      if(report.latest)add(card,"small",t("Latest H1 run ","最新 H1 回测日期 ")+report.latest+
        (item.latest===report.latest?t(" · Same run date as saved"," · 与保存时回测日期相同"):""));
      const actions=add(card,"div","");
      actions.className="ea-watch-actions";
      action(actions,t("Apply filters","恢复条件"),()=>{
        restore(c);
        status.textContent=t("Applied · ","已恢复 · ")+item.name;
      });
      action(actions,t("Mark reviewed","标记已复查"),()=>{
        const next=items.slice();
        next[i]={...item,checked:Date.now()};
        if(write(next))status.textContent=t("Review date updated. Original baseline retained.","已更新复查日期，保留原始名单。");
      });
      const remove=action(actions,t("Remove","移除"),()=>{
        if(remove.dataset.confirm!=="yes"){
          remove.dataset.confirm="yes";
          remove.textContent=t("Confirm removal","确认移除");
          return;
        }
        write(items.filter((_,n)=>n!==i));
      });
      if(!report.changes.length)add(card,"p",t("Same membership and market statuses.","匹配名单与各市场达标状态未变。"));
      for(const change of report.changes){
        const row=add(card,"div","");
        add(row,"b",change.id+" · "+labels[change.kind]);
        add(row,"small",EA_MARKETS.map((symbol,j)=>{
          const from=change.was?.[j],to=change.next[j];
          return from===to?"":symbol+" "+(from?describe(from)+" → ":"")+describe(to);
        }).filter(Boolean).join(" · "));
      }
      if(item.baseline.length){
        const original=add(card,"details","");
        add(original,"summary",t("Original candidates","原始候选名单"));
        add(original,"p",item.baseline.map(([id])=>id).join(", "));
      }
    });
    title.textContent=t(`Save & review · ${items.length}/5 · ${updated} changed · ${due} due`,
      `保存与复查 · ${items.length}/5 · ${updated} 组有变化 · ${due} 组到期`);
  }
  save.onclick=()=>{
    if(!items||!current||save.disabled)return;
    const label=name.value.trim();
    if(!label||items.some(s=>s.name===label)){
      status.textContent=t("Choose a new, nonempty name.","请填写未使用的名称。");
      return;
    }
    if(write([...items,eaWatchSnapshot(label,Number(period.value),current.criteria,current.result,Date.now())])){
      name.value="";
      status.textContent=t("Saved in this browser.","已保存在本浏览器。");
    }
  };
  panel.ontoggle=()=>{if(panel.open)refresh();};
  return {refresh,update(value){current=value;save.disabled=!items||!value||items.length>=5;}};
}

function bindAllMarketScreen(){
  const box=document.getElementById("ea-screener");
  if(!box)return;
  const zh=getLang()==="zh";
  const t=(en,cn)=>zh?cn:en;
  const field=key=>box.querySelector('[data-screen-field="'+key+'"]');
  const list=box.querySelector(".ea-screen-list"),status=box.querySelector(".ea-fee-totals"),save=box.querySelector(".ea-screen-export");
  const watch=bindEAWatch(box,t,c=>{
    field("fee").value=c.fee;
    field("trades").value=c.minTrades;
    field("drawdown").value=c.maxDD;
    field("passes").value=c.minimum;
    field("required").value=c.required;
    field("partial").checked=c.includePartial;
    draw();
  });
  function draw(){
    if(!box.open)return;
    list.replaceChildren();
    list.scrollTop=0;
    save.disabled=true;
    save.onclick=null;
    watch.update(null);
    if(!field("fee").validity.valid){
      status.textContent=t("Enter a cost from 0 to 10,000 with up to two decimals.","成本请输入 0 至 10,000，最多两位小数。");
      return;
    }
    const criteria={
      fee:field("fee").valueAsNumber,minTrades:Number(field("trades").value),maxDD:Number(field("drawdown").value),
      minimum:Number(field("passes").value),required:field("required").value,includePartial:field("partial").checked
    };
    const result=eaAllMarkets(store.eaBacktestIndex||{},store.eaCatalog||[],criteria);
    watch.update({criteria,result});
    const {matches,full,partial}=result;
    const pool=full+(result.includePartial?partial:0);
    status.textContent=t(`${matches.length} of ${pool} match · ${partial} partial records ${result.includePartial?"included":"excluded"}`,
      `匹配 ${matches.length}/${pool} 个 · ${result.includePartial?"包含":"排除"} ${partial} 个覆盖不全的 EA`);
    if(!matches.length){
      list.textContent=t("No matches under these limits. No filters were relaxed.","当前条件下没有匹配记录，筛选条件未自动放宽。");
      return;
    }
    for(const {id,name,review,passing} of matches){
      const row=document.createElement("details");
      row.dataset.screenId=id;
      const title=document.createElement("summary");
      title.textContent=id+(name&&name!==id?" · "+name:"");
      const sub=document.createElement("span");
      sub.textContent=(review.score===null?
        t(`Unscored · ${review.available}/4 available · ${review.passed} passed`,`不评分 · 覆盖 ${review.available}/4 · 达标 ${review.passed}`):
        t(`${review.passed}/4 passed`,`${review.passed}/4 达标`))+(passing.length?" · "+passing.join(" / "):"");
      title.append(sub);
      row.append(title);
      row.ontoggle=()=>{
        if(!row.open||row.childElementCount>1)return;
        const grid=document.createElement("div");
        grid.className="ea-cross-grid";
        drawEACrossGrid(grid,review,t);
        const link=document.createElement("a");
        link.href="/?page=ea-detail&id="+id+"&lang="+(zh?"zh":"en");
        link.target="_blank";
        link.rel="noopener noreferrer";
        link.textContent=t("Open original EA review ↗","打开原始 EA 详情 ↗");
        row.append(grid,link);
      };
      list.append(row);
    }
    save.disabled=false;
    save.onclick=()=>{
      if(!save.isConnected||save.disabled)return;
      const a=document.createElement("a");
      a.download="QA-four-market-screen.csv";
      a.href=URL.createObjectURL(new Blob([eaScreenCsv(result)],{type:"text/csv;charset=utf-8"}));
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    };
  }
  box.ontoggle=()=>{if(box.open){draw();watch.refresh();}};
  for(const input of box.querySelectorAll("[data-screen-field]"))input.oninput=draw;
  if(location.hash==="#ea-screener"){
    box.open=true;
    requestAnimationFrame(()=>{if(box.isConnected)box.scrollIntoView({block:"start"});});
  }
}

function drawEACrossGrid(grid,review,t){
  const labels={net:t("Nonpositive P&L","扣费后未盈利"),count:t("Too few trades","交易笔数不足"),drawdown:t("Drawdown above limit","回撤超限")};
  function add(card,tag,text){
    const node=document.createElement(tag);
    node.textContent=text;
    card.append(node);
  }
  for(const r of review.rows){
    const card=document.createElement("div");
    card.dataset.crossStatus=r.status;
    grid.append(card);
    add(card,"strong",r.symbol);
    if(r.status==="unavailable"){
      add(card,"small",t("No comparable cost record","暂无可比较的成本记录"));
      continue;
    }
    add(card,"b",t("Adjusted ","调整后 ")+r.pct.toFixed(2)+"%");
    add(card,"span",r.trades+t(" trades"," 笔交易"));
    add(card,"span",t("Reported DD ","原回撤 ")+r.drawdown.toFixed(2)+"%");
    add(card,"small",r.reasons.length?r.reasons.map(k=>labels[k]).join(" · "):t("All checks passed","全部达标"));
  }
}

function bindEACrossMarket(box,previous,t) {
  const panel=box.querySelector(".ea-cross-check");
  const thresholds=panel.querySelector(".ea-cost-inputs");
  function field(label,key,values,initial){
    const wrap=document.createElement("label");
    wrap.textContent=label;
    const select=document.createElement("select");
    select.className=key;
    for(const n of values)select.add(new Option(String(n),String(n)));
    select.value=previous?.querySelector("."+key)?.value||String(initial);
    wrap.append(select);
    thresholds.append(wrap);
    return select;
  }
  const minimum=field(t("Min trades","最少交易笔数"),"ea-min-trades",[1,10,30,50,100],30);
  const cap=field(t("Max reported drawdown (%)","原始最大回撤上限 (%)"),"ea-dd-cap",[10,20,30,50,100],20);
  const headline=panel.querySelector("summary");
  const grid=panel.querySelector(".ea-cross-grid");
  const save=panel.querySelector("button");
  if(previous)panel.open=!!previous.querySelector(".ea-cross-check")?.open;
  let currentId,fee;
  function refresh(){
    grid.replaceChildren();
    save.disabled=true;
    save.onclick=null;
    panel.hidden=!Number.isFinite(fee)||!/^EA-[0-9]+$/.test(currentId);
    if(panel.hidden)return;
    const review=eaCrossMarket(store.eaBacktestIndex[currentId],fee,Number(minimum.value),Number(cap.value));
    const id=currentId;
    panel.querySelector(".ea-cross-fee").textContent=t("Extra cost per trade ","每笔额外成本 ")+fee.toFixed(2);
    headline.textContent=id+t(" · Cross-market check · "," · 跨市场检验 · ")+(review.score===null?
      t(`${review.available}/4 available · Not scored`,`覆盖 ${review.available}/4 · 不评分`):
      t(`${review.score}/4 passed`,`${review.score}/4 达标`));
    drawEACrossGrid(grid,review,t);
    save.disabled=!review.available;
    save.onclick=()=>{
      if(save.disabled||!save.isConnected)return;
      const link=document.createElement("a");
      link.download="QA-cross-"+id+".csv";
      link.href=URL.createObjectURL(new Blob([eaCrossMarketCsv(id,review)],{type:"text/csv;charset=utf-8"}));
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),2000);
    };
  }
  minimum.onchange=cap.onchange=refresh;
  return (id,cost)=>{currentId=id;fee=cost;refresh();};
}

function renderEACost(rows, isZh, ranking=false, symbol="") {
  const valid=rows.filter(r=>isReliableBacktest(r.result)&&eaCostScenario(r.result,0));
  if (!valid.length) return "";
  const t=(en,zh)=>isZh?zh:en;
  const prefix=isZh?"/zh/":"/";
  const options=valid.map(({id,result:r})=>`<option data-net="${r.pnl}" data-n="${r.total_trades}" data-start="${r.start_value}">${escapeHtml(id)}</option>`).join("");
  return `<details class="ea-cost-check" id="ea-cost" data-private-local>
    <summary>${ranking?t("Compare EA costs across this market","同一市场 · 多策略成本对比"):t("How much extra cost would erase the profit?","每笔多花多少，利润会归零？")}</summary>
    <div class="ea-cost-inputs">
      <label ${ranking?"":"hidden"}>${t("Ranked EA","榜单 EA")}<select>${options}</select></label>
      <label>${t("Extra cost per trade","每笔额外成本")}<input type="number" min="0" max="10000" step="0.01" value="1" required autocomplete="off"></label>
    </div>
    <div class="ea-cost-output" role="status"></div>
    <p class="small-note">${t("Account currency. Subtract the same extra cost from every recorded trade. No changes to sizing, fills, drawdown or published ranks.",
      "按账户货币计，每笔交易额外扣除同一金额。未重算仓位、成交或回撤，不改变原始排名。")}</p>
    <details class="ea-cross-check" hidden>
      <summary></summary>
      <p class="small-note">${t("One point per market with positive adjusted P&L, enough trades and reported drawdown at or below the limit. All four markets are required for a score. Historical screen only.",
        "扣费后仍盈利、交易笔数达标且原回撤不超过上限，每个满足全部条件的市场得 1 分。四市场齐全才给总分。仅为历史筛选。")}</p>
      <strong class="ea-cross-fee"></strong>
      <div class="ea-cost-inputs"></div>
      <div class="ea-cross-grid" aria-live="polite"></div>
      <button type="button">${t("Export four markets · CSV","导出四市场 CSV")}</button>
    </details>
    ${ranking&&EA_MARKETS.includes(symbol)?`<section class="ea-fee-compare" data-cost-market="${symbol}"></section>`:""}
    <p class="ea-cost-links"><a href="${prefix}pro/#ea-demo" target="_blank" rel="noopener noreferrer">${t("Try costs on synthetic EA rules ↗","免费试算合成 EA 的成本影响 ↗")}</a>
    <a href="${prefix}trade-review/#report" target="_blank" rel="noopener noreferrer">${t("Check my own trades ↗","体检自己的交易记录 ↗")}</a>
    <a href="${prefix}pro/#case-alerts" target="_blank" rel="noopener noreferrer">${t("Pro · See a retest alert ↗","Pro · 查看复查预警示例 ↗")}</a></p>
  </details>`;
}

function bindEACost(container, previous, detailId) {
  const box=container.querySelector(".ea-cost-check");
  if (!box) return;
  const menu=box.querySelector("select"),input=box.querySelector("input"),output=box.querySelector(".ea-cost-output");
  const t=(en,zh)=>getLang()==="zh"?zh:en;
  if (previous) {
    box.open=previous.open;
    input.value=previous.querySelector("input").value;
  }
  const cash=n=>n.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
  const records=Array.from(menu.options,o=>({id:o.textContent,result:{
    total_trades:Number(o.dataset.n),pnl:Number(o.dataset.net),start_value:Number(o.dataset.start)
  }}));
  const updateCross=bindEACrossMarket(box,previous,t);
  const comparison=box.querySelector(".ea-fee-compare");
  const updateComparison=comparison?bindEAComparison(comparison,records,t,cash):null;
  function draw() {
    const {result:record}=records[menu.selectedIndex];
    const trades=record.total_trades,net=record.pnl;
    const fee=input.validity.valid?input.valueAsNumber:NaN;
    const result=eaCostScenario(record,fee);
    updateComparison?.(fee);
    updateCross(detailId||records[menu.selectedIndex].id,result?fee:NaN);
    output.replaceChildren();
    if (!result) {
      output.textContent=t("Enter 0 to 10,000 with up to two decimals.","请输入 0 至 10,000，最多两位小数。");
      return;
    }
    const line=(text,tag="span")=>{
      const el=document.createElement(tag);
      el.textContent=text;
      output.append(el);
    };
    line(t("Reported P&L ","原始盈亏 ")+cash(net)+t(" · Trades "," · 交易数 ")+trades);
    line(t("Extra cost ","额外成本合计 ")+cash(result.cost));
    line(t("Adjusted P&L ","调整后盈亏 ")+cash(result.net)+" ("+result.pct.toFixed(2)+"%)","strong");
    line(result.limit===null?t("No positive profit to absorb extra costs.","原始结果没有正利润可抵扣额外成本。"):
      t("Break-even extra cost per trade ≈ ","每笔额外成本盈亏平衡点约 ")+result.limit.toFixed(4));
  }
  input.oninput=menu.onchange=draw;
  draw();
  return box;
}

function renderEAMarket(result, isZh) {
  const note = renderBacktestQualityNote(result, isZh) + renderEAMarketCurveNote(result, isZh);
  if (!isReliableBacktest(result)) {
    return note || `<p class="small-note">${isZh ? "缺少当前小时线批次的可比较证据。" : "Comparable evidence from the current hourly batch is unavailable."}</p>`;
  }
  const signedClass = value => value > 0 ? "ea-bt-profit" : value < 0 ? "ea-bt-loss" : "";
  const percent = (value, decimals = 2) => Number.isFinite(value) ? value.toFixed(decimals) + "%" : "—";
  const tile = (label, value, cls = "") => `<div class="ea-bt-metric ${cls}"><span class="ea-bt-label">${label}</span><span class="ea-bt-value">${value}</span></div>`;
  let timestamp = "";
  if (result.timestamp) {
    const date = new Date(result.timestamp);
    if (Number.isFinite(date.valueOf())) timestamp = tile(isZh ? "运行日期" : "Run date", date.toISOString().slice(0, 10));
  }
  return `${note}${renderEAHourlyClockNote(result, isZh)}
    <div class="ea-bt-summary" id="ea-bt-summary">
      <div class="ea-bt-metric ea-bt-metric-main ${signedClass(result.pnl_pct)}">
        <span class="ea-bt-label">${isZh ? "总盈亏" : "Total P&amp;L"}</span>
        <span class="ea-bt-value">${result.pnl_pct > 0 ? "+" : ""}${percent(result.pnl_pct)}</span>
        <span class="ea-bt-sub">${eaCash(result.pnl)}</span>
      </div>
      ${tile(isZh ? "初始资金" : "Start value", eaCash(result.start_value))}
      ${tile(isZh ? "最终资金" : "End value", eaCash(result.end_value))}
    </div>
    <div class="ea-bt-grid" id="ea-bt-grid">
      ${tile(isZh ? "总交易数" : "Trades", result.total_trades)}
      ${tile(isZh ? "胜 / 负" : "Won / lost", Number.isInteger(result.won) && Number.isInteger(result.lost) ? result.won + " / " + result.lost : "—")}
      ${tile(isZh ? "胜率" : "Win rate", percent(result.win_rate, 1), Number.isFinite(result.win_rate) ? signedClass(result.win_rate - 50) : "")}
      ${tile(isZh ? "夏普比率" : "Sharpe ratio", Number.isFinite(result.sharpe_ratio) ? result.sharpe_ratio.toFixed(3) : "—", signedClass(result.sharpe_ratio))}
      ${tile(isZh ? "最大回撤" : "Max drawdown", percent(result.max_drawdown_pct), "ea-bt-loss")}
      ${tile(isZh ? "恢复因子" : "Recovery factor", result.max_drawdown_pct ? eaRecoveryFactor(result).toFixed(2) : "—")}
      ${eaTradeStatTiles(result, isZh)}
      ${tile(isZh ? "年化收益" : "Annual return", percent(result.annual_return), signedClass(result.annual_return))}
      ${tile(isZh ? "档案数据" : "Archived input", escapeHtml(result.data_file || "—"))}
      ${timestamp}
    </div>
    ${renderEACost([{id:"",result}],isZh)}
    ${result.timestamp ? '<div class="ea-bt-chart-wrap"><canvas id="equity-curve-chart" class="ea-bt-chart"></canvas></div>' : ""}
  `;
}

function renderEASimulation(evidence, isZh) {
  const symbols = Object.keys(evidence.records);
  if (!symbols.length) return "";
  const initial = evidence.markets.includes("EURUSD") ? "EURUSD" : evidence.markets[0] || symbols[0];
  const tabs = symbols.map(symbol => {
    const chosen = symbol === initial;
    const result = evidence.records[symbol];
    const profit = isReliableBacktest(result) ? String(result.pnl_pct > 0) : "";
    return `<button class="ea-bt-symbol-btn${chosen ? " active" : ""}" data-bt-symbol="${symbol}" data-profit="${profit}" aria-pressed="${chosen}">${symbol}</button>`;
  }).join("");
  return `<div class="ea-section ea-backtest-section" data-bt-default="${initial}">
    <h2>${evidence.markets.length ? (isZh ? "Python 小时线模拟结果" : "Python H1 simulation results") : (isZh ? "各品种模拟尝试" : "Simulation attempts")}</h2>
    ${symbols.length > 1 ? `<div class="ea-bt-symbols">${tabs}</div>` : ""}
    <div class="ea-bt-market">${renderEAMarket(evidence.records[initial], isZh)}</div>
  </div>`;
}

function bindEADetail(route) {
  const id = route.params.get("id");
  const section = document.querySelector(".ea-backtest-section");
  const market = section?.querySelector(".ea-bt-market");
  const records = store.eaBacktestIndex?.[id];
  if (!market || !records) return;
  let chartRequest = 0;

  function loadSymbol(symbol) {
    const request = ++chartRequest;
    const summary = records[symbol];
    const canvas = market.querySelector("#equity-curve-chart");
    if (!canvas || !EA_MARKETS.includes(symbol) || !isReliableBacktest(summary)) return;
    fetch(`${getBasePath()}data/backtest-results/${symbol}/${id}.json`, { cache: "no-cache" })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (!matchesEACurve(summary, data)) return;
        setTimeout(() => {
          if (request === chartRequest && canvas.isConnected) drawEquityCurve(data.equity_curve, data.start_value);
        }, 100);
      })
      .catch(() => {});
  }

  const buttons = section.querySelectorAll(".ea-bt-symbol-btn");
  buttons.forEach(button => button.addEventListener("click", () => {
    const symbol = button.dataset.btSymbol;
    if (!EA_MARKETS.includes(symbol) || !records[symbol]) return;
    for (const tab of buttons) {
      tab.classList.toggle("active", tab === button);
      tab.setAttribute("aria-pressed", String(tab === button));
    }
    market.innerHTML = renderEAMarket(records[symbol], getLang() === "zh");
    feeCheck=bindEACost(market,feeCheck,id)||feeCheck;
    loadSymbol(symbol);
  }));
  let feeCheck=bindEACost(market,null,id);
  if (feeCheck && location.hash==="#ea-cost") {
    feeCheck.open=true;
    requestAnimationFrame(()=>{if(feeCheck?.isConnected)feeCheck.scrollIntoView({block:"center"});});
  }
  loadSymbol(section.dataset.btDefault);
}

function matchesEACurve(summary, data) {
  return !!summary && !!data && summary.bar_clock === data.bar_clock
    && (!summary.bar_clock || !!summary.timestamp && summary.timestamp === data.timestamp)
    && Array.isArray(data.equity_curve) && data.equity_curve.length > 0;
}

function renderEAHourlyClockNote(result, isZh) {
  if (result?.bar_clock !== EA_H1_CLOCK) return "";
  return `<p class="small-note ea-hourly-clock-note">${isZh
    ? "Python 回测保留了输入小时线的原始时间。"
    : "The Python backtest preserves the timestamps of the input hourly bars."}
    <a href="/data/ea_backtest_cohort.json">${isZh ? "回测批次记录" : "Run record"}</a></p>`;
}

const BACKTEST_QUALITY_TEXT = {
  no_trades: { en: "The translated rules generated no trades in this market during the run.", zh: "转换后的规则在本次模拟的这个品种上没有产生交易。" },
  error: { en: "The backtest stopped with an error, so these numbers are not usable.", zh: "回测运行时报错，这些数字不可用。" },
  unsupported: { en: "This EA could not be converted automatically: its entry logic uses features the MQL5-to-Python converter does not support yet, so there is nothing meaningful to test.", zh: "这个 EA 暂时无法自动转换：它的开仓逻辑用到了 MQL5 转 Python 转换器还不支持的功能，所以没有可以测试的内容。" },
  open_position: { en: "The EA opened one position and held it until the end of the test, so there are no closed trades to evaluate; treat the P&L as a single buy-and-hold-like bet.", zh: "这个 EA 开了一笔仓位并一直持有到测试结束，没有已平仓的交易可以评估；盈亏只相当于一笔类似买入持有的单次押注。" },
  few_trades: { en: `Fewer than ${10} trades — too few to judge the strategy.`, zh: `交易少于 ${10} 笔，样本太少，不足以判断策略好坏。` },
  approximated: { en: "This EA relies on a custom indicator the converter could not translate, so the backtest used a placeholder in its place. Its reported metrics are omitted.", zh: "这个 EA 依赖一个转换器无法翻译的自定义指标，回测里用了占位指标代替，本页不展示该次模拟的表现数据。" },
  unconfirmed: { en: "We could not confirm that the rules in this backtest are the ones in the EA's code, so we no longer show its numbers.", zh: "我们没法确认这次回测用的规则和 EA 源码里的一致，所以不再展示它的数字。" },
  flat: { en: "The equity curve is essentially flat (no real P&L or drawdown); treat these numbers with caution.", zh: "权益曲线几乎是平的（没有实际盈亏和回撤），这些数字请谨慎参考。" }
};

const NO_TRADE_REASON_TEXT = {
  identical_crossover: { en: "the conversion compares two identical indicators (the fast and slow settings were lost), so they can never cross", zh: "转换后比较的是两条完全相同的指标线（快慢参数丢失了），永远不会交叉" },
  impossible_level: { en: "the entry waits for a price-based indicator to cross zero, which never happens", zh: "开仓条件要求一个基于价格的指标穿越 0，这不可能发生" },
  no_entry_rule: { en: "no entry rule survived the conversion", zh: "转换后没有留下任何开仓规则" },
  zero_period: { en: "an indicator ended up with a period of 0", zh: "有指标的周期被转换成了 0" },
  contradictory_filter: { en: "two entry conditions contradict each other", zh: "两个开仓条件互相矛盾" },
  scale_mismatch: { en: "it compares lines on different scales (an oscillator against a price level), so they never cross", zh: "比较的是两条量纲不同的线（比如震荡指标对价格），永远不会交叉" },
  rare_filter: { en: "its entry needs a signal and an extreme oscillator reading on the same bar, which did not happen on one year of hourly data", zh: "开仓要求同一根 K 线上既出现信号、又出现极端的震荡指标读数，一年的小时线里一次都没碰上" }
};

function eaMarketCurveCount(result) {
  const count = result?.same_market_curve_count;
  return Number.isSafeInteger(count) && count > 1 ? count : 0;
}

function renderEAMarketCurveNote(result, isZh) {
  const count = eaMarketCurveCount(result);
  if (!count) return "";
  const text = isZh
    ? `此品种有 ${count} 个 EA 的留存权益曲线和交易笔数完全相同。原生策略行为仍需对照。`
    : `${count} EAs share the same retained equity curve and trade count in this market. Native behavior still needs comparison.`;
  return `<p class="small-note ea-market-curve-note" role="note">${text}</p>`;
}

function renderBacktestQualityNote(result, isZh) {
  const quality = result.status === "error" ? "error" : result.quality;
  if (quality === "conversion_issue") {
    const reason = NO_TRADE_REASON_TEXT[result.reason];
    const detail = reason ? (isZh ? reason.zh : reason.en) : "";
    return `<div class="data-notice warn" role="note"><span class="data-notice-dot" aria-hidden="true"></span><div><strong>${isZh ? "转换有误：" : "Conversion problem:"}</strong> <span>${isZh
      ? `这个 EA 在回测里从未交易，原因是${detail}。问题出在自动转换，不代表 EA 本身。`
      : `This EA never traded in the backtest because ${detail}. That is a flaw in the automatic conversion, not in the EA itself.`}</span></div></div>`;
  }
  if (quality === "duplicate") {
    const twins = (result.same_as || []).slice(0, 8)
      .map((id) => `<a href="?page=ea-detail&id=${encodeURIComponent(id)}">${id}</a>`).join(", ");
    const more = (result.same_as || []).length > 8 ? (isZh ? " 等" : " and others") : "";
    return `<div class="data-notice warn" role="note"><span class="data-notice-dot" aria-hidden="true"></span><div><strong>${isZh ? "回测摘要重复" : "Duplicate backtest summaries"}</strong> <span>${isZh
      ? `在产生交易的品种上，这个 EA 与 ${twins}${more} 的已报告收益率和交易笔数相同。排名按重复结果处理。`
      : `This EA shares the same reported return and trade count with ${twins}${more} across the markets it traded. The rankings treat these as duplicate summaries.`}</span></div></div>`;
  }
  if (isReliableBacktest(result) && result.pnl_pct <= -90) {
    return `<div class="data-notice warn" role="note"><span class="data-notice-dot" aria-hidden="true"></span><div><strong>${isZh ? "账户爆仓：" : "Account stopped out:"}</strong> <span>${isZh
      ? "净值跌破初始资金的 10%，回测按券商强平处理，之后不再交易。"
      : "The model triggered its stop-out rule at a threshold of 10% of starting equity."}</span></div></div>`;
  }
  const text = quality && BACKTEST_QUALITY_TEXT[quality];
  if (!text) return "";
  if (quality === "no_trades" && result.reason === "rare_filter") {
    const reason = NO_TRADE_REASON_TEXT.rare_filter;
    return `<div class="data-notice warn" role="note"><span class="data-notice-dot" aria-hidden="true"></span><div><strong>${isZh ? "没有交易：" : "No trades:"}</strong> <span>${isZh
      ? `这个 EA 在回测里从未交易，因为${reason.zh}。条件可能本身就很苛刻，也可能转换时丢了参数。`
      : `This EA never traded because ${reason.en}. The rules may simply be very strict, or the conversion lost a setting.`}</span></div></div>`;
  }
  return `<div class="data-notice warn" role="note"><span class="data-notice-dot" aria-hidden="true"></span><div><strong>${isZh ? "结果不能用来比较：" : "Not a comparable result:"}</strong> <span>${isZh ? text.zh : text.en}</span></div></div>`;
}

// Runs whose conversion did not reproduce the EA (no trades because the entry
// logic was lost, replaced by a placeholder, or the run failed). Their 0.00%
// figures describe the converter, not the EA, so the metric tiles are hidden.
const EA_FAILED_CONVERSION = new Set(["error", "unsupported", "approximated", "conversion_issue", "unconfirmed"]);
function isReliableBacktest(result) {
  return !!result && result.status === "completed" && result.bar_clock === EA_H1_CLOCK
    && result.quality === "ok" && Number.isInteger(result.total_trades) && result.total_trades > 0
    && Number.isFinite(result.pnl_pct) && Number.isFinite(result.max_drawdown_pct);
}

// Longest losing streak, average holding time and average P&L per trade.
function eaTradeStatTiles(bt, isZh) {
  if (!bt || !bt.total_trades || bt.max_consec_losses === undefined || bt.max_consec_losses === null) return "";
  const hours = Number.isFinite(bt.avg_bars_held) ? bt.avg_bars_held : null;
  const held = hours === null ? "—" : hours >= 48 ? `${(hours / 24).toFixed(1)} ${isZh ? "天" : "days"}` : `${hours.toFixed(0)} ${isZh ? "小时" : "h"}`;
  const exp = Number.isFinite(bt.expectancy) ? bt.expectancy : null;
  const tile = (label, value, cls = "") => `<div class="ea-bt-metric"><span class="ea-bt-label">${label}</span><span class="ea-bt-value ${cls}">${value}</span></div>`;
  return tile(isZh ? "最长连亏" : "Longest losing streak", `${bt.max_consec_losses}${isZh ? " 笔" : ""}`)
    + tile(isZh ? "平均持仓" : "Avg holding time", held)
    + tile(isZh ? "每笔期望" : "Expectancy per trade", exp === null ? "—" : (exp > 0 ? "+" : "") + eaCash(exp), exp > 0 ? "ea-bt-profit" : exp < 0 ? "ea-bt-loss" : "");
}

// Net return divided by the maximum drawdown (both in %).
function eaRecoveryFactor(result) {
  if (!result) return 0;
  if (Number.isFinite(result.recovery_factor)) return result.recovery_factor;
  const dd = Math.abs(result.max_drawdown_pct || 0);
  return dd > 0 ? (result.pnl_pct || 0) / dd : 0;
}

// How many markets with a reliable result made money.
function eaMarketConsistency(entry) {
  let reliable = 0;
  let profitable = 0;
  Object.values(entry || {}).forEach(result => {
    if (!result || typeof result !== "object" || !isReliableBacktest(result)) return;
    reliable += 1;
    if ((result.pnl_pct || 0) > 0) profitable += 1;
  });
  return { reliable, profitable };
}

function renderEARanking(route) {
  const isZh = getLang() === "zh";
  const symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"];
  const activeSymbol = route.params.get("symbol") || "EURUSD";
  const metric = route.params.get("metric") || "pnl_pct";
  const dir = route.params.get("dir") || "desc";
  const page = parseInt(route.params.get("pg") || "1", 10);
  const perPage = 50;

  const METRICS = [
    { key: "pnl_pct", labelEn: "P&L %", labelZh: "盈亏%" },
    { key: "sharpe_ratio", labelEn: "Sharpe", labelZh: "夏普" },
    { key: "win_rate", labelEn: "Win Rate", labelZh: "胜率" },
    { key: "annual_return", labelEn: "Annual Ret", labelZh: "年化" },
    { key: "max_drawdown_pct", labelEn: "Max DD%", labelZh: "最大回撤" },
    { key: "recovery_factor", labelEn: "Recovery factor", labelZh: "恢复因子" },
    { key: "markets_profitable", labelEn: "Profitable markets", labelZh: "盈利品种数" },
    { key: "total_trades", labelEn: "Trades", labelZh: "交易数" }
  ];

  const btIndex = store.eaBacktestIndex || {};
  const catalog = store.eaCatalog || [];
  const catalogMap = {};
  catalog.forEach(ea => { catalogMap[ea.id] = ea; });

  const rows = [];
  let excluded = 0;
  Object.entries(btIndex).forEach(([eaId, data]) => {
    const symData = data[activeSymbol];
    if (!symData || symData.status !== "completed") return;
    if (!isReliableBacktest(symData)) {
      excluded += 1;
      return;
    }
    const ea = catalogMap[eaId] || {};
    const evidence = eaEvidence(ea, null, data);
    if (evidence.state === "utility") return;
    const markets = eaMarketConsistency(data);
    rows.push({
      id: eaId,
      name: ea.name || eaId,
      category: ea.category || "",
      risk: ea.overall_risk || "",
      blowup: eaBlowupEvidence(ea, evidence.markets)?.level || "",
      rating: ea.rating || 0,
      pnl_pct: symData.pnl_pct || 0,
      sharpe_ratio: Number.isFinite(symData.sharpe_ratio) ? symData.sharpe_ratio : 0,
      win_rate: symData.win_rate || 0,
      annual_return: symData.annual_return || 0,
      max_drawdown_pct: symData.max_drawdown_pct || 0,
      total_trades: symData.total_trades || 0,
      sameMarketCurveCount: eaMarketCurveCount(symData),
      bar_clock: symData.bar_clock,
      recovery_factor: eaRecoveryFactor(symData),
      markets_profitable: markets.profitable + markets.reliable / 100,
      markets,
      won: symData.won || 0,
      lost: symData.lost || 0
    });
  });

  rows.sort((a, b) => {
    const av = a[metric] || 0;
    const bv = b[metric] || 0;
    if (metric === "max_drawdown_pct") return dir === "asc" ? bv - av : av - bv;
    return dir === "desc" ? bv - av : av - bv;
  });

  const totalPages = Math.max(1, Math.ceil(rows.length / perPage));
  const safePage = Math.min(page, totalPages);
  const pageRows = rows.slice((safePage - 1) * perPage, safePage * perPage);

  const symbolTabs = symbols.map(s =>
    `<button class="ea-bt-symbol-btn${s === activeSymbol ? " active" : ""}" data-rank-symbol="${s}">${s}</button>`
  ).join("");

  const metricOptions = METRICS.map(m =>
    `<option value="${m.key}"${m.key === metric ? " selected" : ""}>${isZh ? m.labelZh : m.labelEn}</option>`
  ).join("");

  // Phones show risk, return, drawdown and trades first. The sorted column always stays visible.
  const core = ["rank", "id", "pnl_pct", "max_drawdown_pct", "total_trades"];
  const extra = key => core.includes(key) || key === metric ? "" : " ea-rank-extra";
  const th = (key, label) => {
    const arrow = metric === key ? (dir === "desc" ? " ↓" : " ↑") : "";
    return `<th class="ea-rank-th${extra(key)}" data-rank-sort="${key}">${label}${arrow}</th>`;
  };

  const tableRows = pageRows.map((r, i) => {
    const rank = (safePage - 1) * perPage + i + 1;
    const pnlClass = r.pnl_pct > 0 ? "ea-bt-profit" : r.pnl_pct < 0 ? "ea-bt-loss" : "";
    const wrClass = r.win_rate >= 50 ? "ea-bt-profit" : "ea-bt-loss";
    const srClass = r.sharpe_ratio > 0 ? "ea-bt-profit" : r.sharpe_ratio < 0 ? "ea-bt-loss" : "";
    const ddClass = r.max_drawdown_pct > 20 ? "ea-bt-loss" : "";
    const medal = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : rank;
    const match = r.sameMarketCurveCount
      ? `<br><small class="ea-market-curve-label">${isZh
          ? `曲线相同（${r.sameMarketCurveCount} 个 EA）`
          : `Matching curve (${r.sameMarketCurveCount} EAs)`}</small>`
      : "";
    return `<tr class="ea-rank-row">
      <td class="ea-rank-num">${medal}</td>
      <td class="ea-rank-id"><a href="?page=ea-detail&id=${r.id}">${r.id}<span class="ea-rank-short"> ${escapeHtml(r.name)}</span></a>${match}${eaStudyLink(r.id, isZh)}</td>
      <td class="ea-rank-name ea-rank-extra"><a href="?page=ea-detail&id=${r.id}">${escapeHtml(r.name)}</a></td>
      <td class="${extra("category")}">${eaCategoryBadge(r.category)}</td>
      <td>${r.blowup ? `<a href="?page=ea-detail&id=${r.id}#blow-up-risk">${eaBlowupBadge(r.blowup, "cell")}</a>` : "—"}</td>
      <td class="ea-rank-metric ${pnlClass}">${r.pnl_pct > 0 ? "+" : ""}${r.pnl_pct.toFixed(2)}%</td>
      <td class="ea-rank-metric ${srClass}${extra("sharpe_ratio")}">${r.sharpe_ratio.toFixed(2)}</td>
      <td class="ea-rank-metric ${wrClass}${extra("win_rate")}">${r.win_rate.toFixed(1)}%</td>
      <td class="ea-rank-metric${extra("annual_return")}">${r.annual_return.toFixed(2)}%</td>
      <td class="ea-rank-metric ${ddClass}">${r.max_drawdown_pct.toFixed(2)}%</td>
      <td class="ea-rank-metric ${r.recovery_factor > 0 ? "ea-bt-profit" : "ea-bt-loss"}${extra("recovery_factor")}">${r.recovery_factor.toFixed(2)}</td>
      <td class="ea-rank-metric${extra("markets_profitable")}" title="${isZh ? "可比较的 Python 结果中盈利的品种数" : "Profitable markets out of markets with a comparable Python result"}">${r.markets.profitable}/${r.markets.reliable}</td>
      <td class="ea-rank-metric">${r.total_trades}</td>
    </tr>`;
  }).join("");

  const pageInfo = isZh
    ? `第 ${safePage} / ${totalPages} 页，共 ${rows.length} 个策略`
    : `Page ${safePage} of ${totalPages}, ${rows.length} strategies`;

  const pagination = totalPages > 1 ? `<div class="ea-rank-pagination">
    ${safePage > 1 ? `<button class="ea-rank-page-btn" data-rank-pg="${safePage - 1}">‹ ${isZh ? "上一页" : "Prev"}</button>` : ""}
    <span class="ea-rank-page-info">${pageInfo}</span>
    ${safePage < totalPages ? `<button class="ea-rank-page-btn" data-rank-pg="${safePage + 1}">${isZh ? "下一页" : "Next"} ›</button>` : ""}
  </div>` : "";

  return `<section class="ea-arena-page section">
    <div class="section-header">
      <div>
        <div class="eyebrow">${isZh ? "MQL5 EA 回测排名" : "MQL5 EA Backtest Rankings"}</div>
        <h1>${isZh ? "EA 排行榜" : "EA Leaderboard"}</h1>
        <p>${isZh
          ? `基于 H1 回测的 EA 排名。选择品种和指标，比较历史结果。`
          : `Rank EAs by H1 backtest metrics. Select a market and metric to compare results.`}
          <a class="link" href="?page=ea-arena&amp;evidence=study&amp;lang=${isZh ? "zh" : "en"}">${isZh ? "筛选有专题试读的 EA" : "Find EAs with study previews"} →</a></p>
        <a class="link" href="/${isZh ? "zh/" : ""}ea-compare/">${isZh ? "按同一品种对比两套 EA →" : "Compare two EAs on the same market →"}</a>
        <p><a class="link" href="/${isZh ? "zh/" : ""}developers/#ea${symbols.includes(activeSymbol) ? "-" + activeSymbol : ""}">${isZh ? "下载 EA 回测样本 · CSV / JSON" : "Download EA backtest samples · CSV / JSON"} →</a></p>
        ${eaRangeLabLink(isZh)}
      </div>
    </div>
    <div class="data-notice" role="note">
      <span class="data-notice-dot" aria-hidden="true"></span>
      <div>
        <strong>${isZh ? "只排名可比较的 Python 回测。" : "Only comparable Python backtests are ranked."}</strong>
        <span>${isZh
          ? `仅纳入当前 Python H1 批次中通过质量检查、有交易记录和可比较盈亏及回撤的模拟结果。本品种另有 ${excluded} 个结果未参与排名。`
          : `The current Python H1 cohort includes completed simulations that passed quality checks and have trades, comparable P&L and drawdown. ${excluded} other results for this symbol were excluded.`}</span>
      </div>
    </div>
    ${renderEAHourlyClockNote(rows[0], isZh)}

    ${renderAllMarketScreen(isZh)}
    <div class="ea-rank-controls">
      <div class="ea-bt-symbols">${symbolTabs}</div>
      <div class="ea-rank-metric-select">
        <label for="ea-rank-metric">${isZh ? "排序指标" : "Sort by"}</label>
        <select id="ea-rank-metric" data-rank-metric>${metricOptions}</select>
        <button class="ea-rank-dir-btn" data-rank-dir="${dir === "desc" ? "asc" : "desc"}" title="${isZh ? "切换排序方向" : "Toggle sort direction"}">
          ${dir === "desc" ? "↓" : "↑"}
        </button>
      </div>
    </div>

    ${renderEACost(rows.map(r=>({id:r.id,result:btIndex[r.id][activeSymbol]})),isZh,true,activeSymbol)}
    <label class="ea-rank-all"><input type="checkbox"> ${isZh ? "显示全部指标" : "Show every metric"}</label>
    <div class="ea-rank-table-wrap">
      <table class="ea-rank-table">
        <thead><tr>
          ${th("rank", isZh ? "#" : "#")}
          ${th("id", "ID")}
          ${th("name", isZh ? "名称" : "Name")}
          ${th("category", isZh ? "分类" : "Category")}
          <th class="ea-rank-th">${eaBlowupText().title}</th>
          ${th("pnl_pct", isZh ? "盈亏%" : "P&L%")}
          ${th("sharpe_ratio", isZh ? "夏普" : "Sharpe")}
          ${th("win_rate", isZh ? "胜率" : "Win%")}
          ${th("annual_return", isZh ? "年化" : "Annual%")}
          ${th("max_drawdown_pct", isZh ? "回撤%" : "DD%")}
          ${th("recovery_factor", isZh ? "恢复因子" : "Recovery")}
          ${th("markets_profitable", isZh ? "盈利品种" : "Markets")}
          ${th("total_trades", isZh ? "交易数" : "Trades")}
        </tr></thead>
        <tbody>${tableRows || `<tr><td colspan="13" class="ea-rank-empty">${isZh ? "暂无交易策略数据" : "No trading strategies found"}</td></tr>`}</tbody>
      </table>
    </div>

    ${pagination}
  </section>`;
}

function bindEARanking(route) {
  bindAllMarketScreen();
  const costs=bindEACost(document);
  if(costs && location.hash==="#ea-cost"){
    costs.open=true;
    requestAnimationFrame(()=>{if(costs.isConnected)costs.scrollIntoView({block:"start"});});
  }
  const isZh = getLang() === "zh";
  const navigate = (updates) => {
    const params = new URLSearchParams(window.location.search);
    Object.entries(updates).forEach(([k, v]) => {
      if (v === "" || v === undefined || v === null) params.delete(k);
      else params.set(k, v);
    });
    params.set("page", "ea-ranking");
    window.history.pushState({}, "", "?" + params.toString());
    render();
  };

  document.querySelectorAll("[data-rank-symbol]").forEach(btn => {
    btn.addEventListener("click", () => {
      navigate({ symbol: btn.dataset.rankSymbol, pg: "1" });
    });
  });

  const metricSelect = document.querySelector("[data-rank-metric]");
  if (metricSelect) {
    metricSelect.addEventListener("change", () => {
      navigate({ metric: metricSelect.value, pg: "1" });
    });
  }

  const dirBtn = document.querySelector("[data-rank-dir]");
  if (dirBtn) {
    dirBtn.addEventListener("click", () => {
      const cur = route.params.get("dir") || "desc";
      navigate({ dir: cur === "desc" ? "asc" : "desc" });
    });
  }

  document.querySelectorAll("[data-rank-sort]").forEach(th => {
    th.addEventListener("click", () => {
      const key = th.dataset.rankSort;
      if (key === "rank" || key === "id" || key === "name" || key === "category") return;
      const curMetric = route.params.get("metric") || "pnl_pct";
      const curDir = route.params.get("dir") || "desc";
      const newDir = key === curMetric && curDir === "desc" ? "asc" : "desc";
      navigate({ metric: key, dir: newDir, pg: "1" });
    });
  });

  document.querySelectorAll("[data-rank-pg]").forEach(btn => {
    btn.addEventListener("click", () => {
      navigate({ pg: btn.dataset.rankPg });
    });
  });
}

function drawEquityCurve(curve, startValue) {
  const canvas = document.getElementById("equity-curve-chart");
  if (!canvas || !curve.length) return;
  const dpr = window.devicePixelRatio || 1;
  const W = canvas.parentElement.getBoundingClientRect().width || canvas.parentElement.offsetWidth || 800;
  const H = 260;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = W + "px";
  canvas.style.height = H + "px";
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  const pad = { t: 20, r: 16, b: 36, l: 60 };
  const cW = W - pad.l - pad.r;
  const cH = H - pad.t - pad.b;
  const vals = curve.map(p => p.v);
  const minV = Math.min(...vals);
  const maxV = Math.max(...vals);
  const range = maxV - minV || 1;
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const gridColor = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";
  const textColor = isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.4)";
  const startLineY = pad.t + cH * (1 - (startValue - minV) / range);
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + (cH / 4) * i;
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
    const v = maxV - (range / 4) * i;
    ctx.fillStyle = textColor;
    ctx.font = "11px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(v >= 10000 ? "$" + (v / 1000).toFixed(1) + "k" : "$" + v.toFixed(0), pad.l - 8, y + 4);
  }
  if (startValue >= minV && startValue <= maxV) {
    ctx.strokeStyle = isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.15)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(pad.l, startLineY); ctx.lineTo(W - pad.r, startLineY); ctx.stroke();
    ctx.setLineDash([]);
  }
  const n = curve.length;
  const xStep = cW / (n - 1);
  const profit = vals[vals.length - 1] >= startValue;
  const lineColor = profit ? "#1f6f78" : "#c0392b";
  const fillTop = profit ? "rgba(31,111,120,0.25)" : "rgba(192,57,43,0.25)";
  const fillBot = "rgba(0,0,0,0)";
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const x = pad.l + i * xStep;
    const y = pad.t + cH * (1 - (vals[i] - minV) / range);
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.lineTo(pad.l + (n - 1) * xStep, pad.t + cH);
  ctx.lineTo(pad.l, pad.t + cH);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + cH);
  grad.addColorStop(0, fillTop);
  grad.addColorStop(1, fillBot);
  ctx.fillStyle = grad;
  ctx.fill();
  const dateLabels = [0, Math.floor(n / 4), Math.floor(n / 2), Math.floor(3 * n / 4), n - 1];
  ctx.fillStyle = textColor;
  ctx.font = "10px sans-serif";
  ctx.textAlign = "center";
  dateLabels.forEach(i => {
    if (i < n) {
      const x = pad.l + i * xStep;
      ctx.fillText(curve[i].d.slice(5), x, H - 8);
    }
  });
}
