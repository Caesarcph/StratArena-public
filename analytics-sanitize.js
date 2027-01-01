// Early classic script: privacy guards and DOM-ready public handlers; no app storage access.
// Umami's documented data-before-send hook must exist before its tracker loads:
// https://docs.umami.is/docs/tracker-configuration#data-before-send
// Tools that read the visitor's own numbers or files, and pages reached from an email form.
// Only the opening of the page is counted.
const QA_TOOL_PAGES = ["risk-lab", "rule-lab", "series", "trade-review", "ea-compare", "research-checks", "research-desk", "sponsor",
  "subscribe-check", "subscribe-confirmed"];

function qaAnalyticsPage(value) {
  const pages = ["home", "arena", "strategies", "strategy", "compare", "portfolio", "favorites",
    "research", "methodology", "changelog", "ea-arena", "ea-ranking", "ea-detail", "ea-pages",
    "lab", "about", "privacy-policy", "terms", "faq", "glossary", "frameworks", "ai-arena",
    "signals", "evidence", "heatmap", "reports", "costs", "backtest-strategies",
    "code", "tools", "market", "claims", "events", "famous", "versus", "github", ...QA_TOOL_PAGES];
  return typeof value === "string" && pages.includes(value) ? value : "other";
}

// Only these public preview paths are measurable. In particular, a new tool
// or unpublished slug never becomes an analytics surface by URL convention.
function qaStudyPath(url) {
  const m = /^\/(zh\/)?(daily|pro(?:\/(?:range-lab|open-gap-audit|ea-1161|ea-1075|qp-turnover|mt5-trade-gap))?)\/$/.exec(url.pathname);
  if (!m) return null;
  const lang = m[1] ? "zh" : "en";
  return { page: m[2].split("/")[0], lang, content: m[2] };
}

function qaStudyAnchor(hash) {
  return ["#case-team", "#case-splits", "#case-diagnosis", "#case-weights", "#case-alerts", "#case-matrix", "#case-floors", "#demo", "#ea-demo", "#desk-preview", "#pro-cases", "#portfolio-preview", "#plans", "#terms", "#sample-files", "#report-example", "#interest", "#member-tools", "#studies"].includes(hash);
}

function qaAnalyticsContext(value) {
  try {
    const url = new URL(value || location.href, location.origin);
    if (url.origin !== location.origin) return { page: "other", lang: "en", url: "/?page=other&lang=en" };
    const study = qaStudyPath(url);
    if (study) return { page: study.page, lang: study.lang, url: `/${study.content}/?lang=${study.lang}` };
    const parts = url.pathname.split("/").filter(Boolean);
    const pathLang = parts[0] === "zh" ? parts.shift() : "en";
    const page = qaAnalyticsPage(url.searchParams.get("page") || parts[0] || "home");
    const lang = url.searchParams.get("lang") === "zh" || pathLang === "zh"
      || (parts[0] === "ea-pages" && parts[1] === "zh") ? "zh" : "en";
    return { page, lang, url: `/?page=${page}&lang=${lang}` };
  } catch (_) {
    return { page: "other", lang: "en", url: "/?page=other&lang=en" };
  }
}

const QA_CASE_TARGETS = Object.freeze({team:"team", splits:"watch", diagnosis:"doctor", weights:"range", alerts:"range", matrix:"matrix", floors:"doctor"});
const QA_CASE_STEPS = Object.freeze(["pro_case_seen", "pro_case_open", "pro_case_member", "pro_case_try", "pro_case_plans", "pro_case_account"]);
const QA_DESK_STEPS = Object.freeze(["pro_desk_seen","pro_desk_open","pro_desk_try","pro_desk_report","pro_desk_login","pro_desk_plans","pro_desk_account"]);
const QA_EA_STEPS = Object.freeze(["pro_ea_seen", "pro_ea_try", "pro_ea_plans", "pro_ea_member"]);

const QA_PORTFOLIO_STEPS = Object.freeze(["pro_portfolio_seen", "pro_portfolio_try", "pro_portfolio_plans", "pro_portfolio_member"]);
const QA_PORTFOLIO_CONTROLS = "#portfolio-preview #pt-asset, #portfolio-preview #pt-move";

// Only the public short replay. Never inspect choices, opponents, saved picks or results.
const QA_REPLAY_STEPS = Object.freeze(["pro_replay_seen","pro_replay_start","pro_replay_finish","pro_replay_member"]);
function qaReplayContext() {
  const url = new URL(location.href);
  const lang = url.pathname === "/zh/ai-arena/seasons/" ? "zh" : "en";
  const path = (lang === "zh" ? "/zh" : "") + "/ai-arena/seasons/";
  const meta = document.querySelector('meta[name="qa-public-content"]');
  const trial = document.querySelector("#daily-league #my-challenge > .play-replay");
  if (document.hidden || url.origin !== "https://quantarenas.com" || url.pathname !== path ||
      url.search || url.username || url.password || (url.hash && url.hash !== "#my-challenge") ||
      document.querySelector('link[rel="canonical"]')?.href !== url.origin + path ||
      !document.querySelector('meta[name="qa-analytics-surface"][content="static"]') ||
      meta?.content !== "ai-arena/seasons" || meta.dataset.lang !== lang || meta.dataset.page !== "ai-arena" ||
      !trial || qaPrivateAnalyticsTarget(trial)) return null;
  return {page:"ai-arena",content:"ai-arena/seasons",lang};
}

const qaBindArenaReplay = (() => {
  let stage = 0, observer, dispose;
  return (trial, link) => {
    dispose?.();
    if (!trial.querySelector(".play-buttons button")) return;
    const eligible = () => trial.isConnected && !qaPrivateAnalyticsTarget(trial) && qaReplayContext();
    function step(index) {
      if (stage === index && eligible() && qaTrackAnalyticsEvent(QA_REPLAY_STEPS[index])) stage++;
    }
    let clean = true;
    function choose(event) {
      if (!event.target.closest(".play-buttons button")) return;
      if (!event.isTrusted || !eligible() || qaPrivateAnalyticsTarget(event.target)) {
        clean = false;
        return;
      }
      step(0);
      step(1);
      // The answer handler replaces its buttons before the click bubbles.
      trial.addEventListener("click", completed => {
        if (clean && completed === event && trial.querySelector(".play-score")) step(2);
      }, {once:true});
    }
    function visit(event) {
      if (stage !== 3 || !event.isTrusted || !link.isConnected || qaPrivateAnalyticsTarget(link) ||
          link !== trial.nextElementSibling || !link.matches("a.play-pro") ||
          link.href !== "https://members.quantarenas.com/#tool=challenge&lang="+eligible()?.lang) return;
      step(3);
    }
    trial.addEventListener("click",choose,true);
    link.addEventListener("click",visit);
    dispose = () => {
      observer?.disconnect();
      trial.removeEventListener("click",choose,true);
      link.removeEventListener("click",visit);
    };
    if (!stage && typeof IntersectionObserver === "function") {
      observer = new IntersectionObserver(entries => {
        if (entries.some(e => e.target === trial && e.isIntersecting && e.intersectionRatio >= .5)) step(0);
        if (stage) observer.disconnect();
      }, {threshold:.5});
      observer.observe(trial);
    }
  };
})();

// The developer guide uses the site's manual-only tracker. No embed, query,
// copied HTML, contact details, source website or link parameters are measured.
const QA_DEV_EVENTS = Object.freeze(["dev_sample_csv", "dev_sample_json", "dev_widget_copy",
  "dev_license_inquiry", "dev_widget_inquiry", "dev_scores_csv", "dev_scores_json", "dev_scores_inquiry",
  "dev_ea_csv", "dev_ea_json", "dev_ea_inquiry", "dev_draft_email", "dev_draft_copy"]);

function qaDeveloperContext() {
  const path = location.pathname;
  if (window.self !== window.top || !["/developers/", "/zh/developers/"].includes(path) ||
      !["", "#partners", "#mcp", "#scores", "#ea", "#ea-EURUSD", "#ea-GBPUSD", "#ea-USDJPY", "#ea-XAUUSD", "#votes", "#licensing"].includes(location.hash) ||
      location.href !== "https://quantarenas.com" + path + location.hash ||
      document.querySelector('link[rel="canonical"]')?.href !== location.origin + path ||
      !document.querySelector('meta[name="qa-analytics-surface"][content="static"]') ||
      !document.querySelector(".dev-catalog[data-private-local] #partners")) return null;
  return { page: "developers", lang: path === "/developers/" ? "en" : "zh" };
}

function qaBindDeveloperAnalytics() {
  if (!qaDeveloperContext()) return;
  const panel = document.querySelector(".dev-catalog[data-private-local] #partners");
  const sent = new Set();
  let copyButton;
  function record(control) {
    const action = control?.dataset.qaDev;
    const name = "dev_" + action;
    if (!QA_DEV_EVENTS.includes(name) || sent.has(name) || document.hidden || !qaDeveloperContext() ||
        !panel.contains(control) || control.closest("[hidden], [data-analytics-private], [data-watch-id], [data-saved-portfolio-id]") ||
        control.closest("[data-private-local]") !== panel.closest(".dev-catalog")) return;
    if (action === "widget_copy" || action === "draft_copy") {
      if (!control.matches(action === "widget_copy" ? "button#copy-widget" : "button#request-copy")) return;
    } else if (!control.matches("a[href]")) {
      return;
    } else if (/^(sample|scores|ea)_(csv|json)$/.test(action)) {
      const [kind, format] = action.split("_");
      const dataset = kind === "sample" ? "consensus" : kind;
      if (control.href !== location.origin + "/developers/v1/" + dataset + "-sample." + format) return;
    } else if (action === "draft_email") {
      if (control.id !== "request-open" || !control.href.startsWith("mailto:chenpeihao1997@gmail.com?")) return;
    } else if (control.getAttribute("href") !== "#licensing" && !control.href.startsWith("mailto:chenpeihao1997@gmail.com?")) return;
    if (qaTrackAnalyticsEvent(name)) sent.add(name);
  }
  panel.addEventListener("click", event => {
    if (!event.isTrusted) return;
    const button = event.target.closest?.('button#copy-widget[data-qa-dev="widget_copy"],button#request-copy[data-qa-dev="draft_copy"]');
    if (button) copyButton = button;
    else record(event.target.closest?.("a[data-qa-dev]"));
  }, true);
  // Sent by the guide only after the clipboard promise resolves.
  for (const [name,id] of [["qa-widget-copied","copy-widget"], ["qa-draft-copied","request-copy"]]) {
    panel.addEventListener(name, event => {
      if (event.target !== copyButton || event.target.id !== id) return;
      copyButton = null;
      record(event.target);
    });
  }
}

function qaAnalyticsEvent(name, props) {
  if (QA_DEV_EVENTS.includes(name)) {
    const context = qaDeveloperContext();
    return context && !document.hidden ? { name, props: context } : null;
  }
  if (QA_REPLAY_STEPS.includes(name)) {
    const context = qaReplayContext();
    return context ? {name, props:context} : null;
  }
  const publicNames = ["public_content_view", "code_download_intent", "partner_click", "support_click", "newsletter_submit_intent"];
  const portfolio = QA_PORTFOLIO_STEPS.includes(name) || name === "pro_portfolio_report";
  const pro = QA_CASE_STEPS.includes(name) || QA_DESK_STEPS.includes(name) || portfolio || QA_EA_STEPS.includes(name) || ["pro_interest", "pro_demo", "pro_engaged", "pro_exposure", "pro_after_demo"].includes(name);
  if (pro || publicNames.includes(name)) {
    const context = pro || name === "public_content_view" ? qaStudyViewContext() : qaPublicMetricContext();
    if (!context) return null;
    const source = props && typeof props === "object" ? props : {};
    const clean = { page: context.page, content: context.content, lang: context.lang };
    if (pro && (location.hostname !== "quantarenas.com" || document.hidden)) return null;
    if (QA_CASE_STEPS.includes(name)) {
      const example = source.example;
      if (context.content !== "pro" || typeof example !== "string" || !Object.hasOwn(QA_CASE_TARGETS, example)) return null;
      const box = document.querySelector('#pro-cases > details[data-qa-case="'+example+'"]');
      if (!box || qaPrivateAnalyticsTarget(box)) return null;
      return {name, props:{...clean, example}};
    }
    if (QA_DESK_STEPS.includes(name)) {
      const panel = document.querySelector("#desk-preview:not([hidden])");
      if (context.content !== "pro" || !panel || qaPrivateAnalyticsTarget(panel) ||
          !panel.querySelector("#desk-result article")) return null;
      return {name,props:clean};
    }
    if (portfolio) {
      if (context.content !== "pro" || !document.querySelector("#portfolio-preview #pt-move:enabled")) return null;
      return {name, props:clean};
    }
    if (QA_EA_STEPS.includes(name)) {
      if (context.content !== "pro" || !document.querySelector("#ea-demo .et-inputs:not([hidden])")) return null;
      return {name, props:clean};
    }
    if (["pro_demo", "pro_after_demo"].includes(name) && context.content !== "pro") return null;
    if (name === "pro_exposure") {
      if (!["home", "ea", "evidence", "research", "demo"].includes(source.placement)) return null;
      clean.placement = source.placement;
    }
    if (name === "pro_interest") {
      if (!["home", "nav", "ea", "evidence", "research", "plans", "checkout", "login", "study", "demo",
           "tool", "pricing", "pricing-footer"].includes(source.placement)
          || !["pricing", "plans", "demo", "preview", "tool", "checkout", "login", "study"].includes(source.step)) return null;
      clean.placement = source.placement;
      clean.step = source.step;
    }
    if (context.pilot) {
      clean.pilot = context.pilot;
      clean.channel = context.channel;
    }
    if (name === "code_download_intent") {
      if (!["python", "pine"].includes(source.format)) return null;
      clean.format = source.format;
      // Target IDs must be declared by generated download links, never supplied by a URL or SDK payload.
      if (typeof source.target === "string" && /^code\/[a-z0-9][a-z0-9-]{0,159}$/.test(source.target)
          && [...document.querySelectorAll("[data-qa-code-content]")].some(link => !qaPrivateAnalyticsTarget(link)
            && link.dataset.qaCodeContent === source.target)) {
        clean.target = source.target;
      }
    }
    if (name === "partner_click") {
      if (!["charting", "vps", "broker", "tax"].includes(source.partner)
          || !["context", "tools", "pine"].includes(source.placement)) return null;
      clean.partner = source.partner;
      clean.placement = source.placement;
    }
    if (name === "support_click") {
      if (!["footer", "article", "download"].includes(source.placement)) return null;
      clean.placement = source.placement;
    }
    return { name, props: clean };
  }
  const names = ["search_open", "search_select", "export_csv", "export_png", "share_compare",
    "share_portfolio", "favorite_toggle", "language_switch", "outbound_mql5"];
  if (!names.includes(name)) return null;
  const clean = {};
  const source = props && typeof props === "object" ? props : {};
  if (Object.prototype.hasOwnProperty.call(source, "page")) clean.page = qaAnalyticsPage(source.page);
  if (name === "language_switch" && ["en", "zh"].includes(source.to)) clean.to = source.to;
  if (name === "share_portfolio" && Number.isInteger(source.n) && source.n >= 0 && source.n <= 1000) clean.n = source.n;
  if (name === "search_select") clean.destination = qaAnalyticsPage(source.destination);
  return { name, props: clean };
}

function qaSanitizeAnalyticsPayload(type, payload) {
  try {
    // No error/session/identify payloads: they can contain raw local state.
    if (type !== "event" || !payload || typeof payload !== "object") return false;
    const tag = document.querySelector('script[data-before-send="qaAnalyticsBeforeSend"][data-website-id]');
    const website = tag && tag.getAttribute("data-website-id");
    if (!website || !/^[a-f0-9-]{36}$/i.test(website)) return false;
    let context;
    if (/^\/(?:zh\/)?developers\//.test(location.pathname)) {
      const dev = qaDeveloperContext();
      if (!dev || (payload.name !== undefined && !QA_DEV_EVENTS.includes(payload.name))) return false;
      context = { ...dev, url: "/?page=developers&lang=" + dev.lang };
    } else {
      context = qaAnalyticsContext(payload.url || location.href);
    }
    const clean = { website, hostname: location.hostname, url: context.url,
      title: `Quant Arena | ${context.page}`, language: context.lang, referrer: "" };
    if (payload.name !== undefined) {
      const event = qaAnalyticsEvent(payload.name, payload.data);
      if (!event) return false;
      if (QA_REPLAY_STEPS.includes(event.name)) {
        clean.language = event.props.lang;
        clean.url = "/?page=ai-arena&lang=" + clean.language;
        clean.title = "Quant Arena | ai-arena";
      }
      clean.name = event.name;
      clean.data = event.props;
    }
    // Reconstruct the payload; never spread unknown provider or private fields.
    return clean;
  } catch (_) { return false; }
}

function qaPrivateAnalyticsTarget(target) {
  return Boolean(target && target.closest && target.closest(
    "[data-private-local], [data-analytics-private], [data-watch-id], [data-saved-portfolio-id]"));
}

function qaIsPublicMetricPage(page) {
  return qaAnalyticsPage(page) !== "other" && !["portfolio", "favorites", "compare", "lab", ...QA_TOOL_PAGES].includes(page);
}

// With catalog filters, measure the public section only. Do not make a
// filtered URL eligible for a beacon, SDK bootstrap or any other intent.
function qaStudyViewContext() {
  const context = qaPublicMetricContext();
  if (context || location.hostname !== "quantarenas.com" || location.pathname !== "/" || location.hash) return context;
  const tag = document.querySelector('meta[name="qa-public-content"]');
  const page = tag?.dataset.page;
  const lang = tag?.dataset.lang;
  const filters = {
    "ea-arena": ["cat", "risk", "blowup", "rating", "sort", "analyzed", "view", "evidence", "run", "market", "trades", "dd", "pf"],
    "ea-ranking": ["symbol", "metric", "dir", "pg"],
    "ea-detail": ["id", "symbol"],
    arena: ["category", "instrument", "window", "sort", "dir", "metric"],
    strategies: ["category", "instrument", "window", "sort", "view"],
    strategy: ["id", "instrument", "window", "benchmark", "scale"]
  };
  if (!Object.prototype.hasOwnProperty.call(filters, page) || document.body?.dataset.page !== page
      || !["en", "zh"].includes(lang) || !tag.content ||
      (page === "strategy" ? !tag.content.startsWith("strategy/") : page !== tag.content)) return null;
  const params = new URLSearchParams(location.search);
  const allowed = ["page", "lang", ...filters[page]];
  if (params.get("page") !== page || [...params.keys()].some(k => !allowed.includes(k) || params.getAll(k).length !== 1)) return null;
  return { page, content: page, lang };
}

function qaPilotAttribution(url, context) {
  // Six shared public links, not visitor identifiers. No storage or referrer fallback.
  const tokens = {
    "p1-r-200": { slug: "200-day-moving-average-rule-tested", channel: "reddit", lang: "en" },
    "p1-r-dip": { slug: "buy-the-dip-tested", channel: "reddit", lang: "en" },
    "p1-r-covid": { slug: "covid-crash-2020-strategies-replayed", channel: "reddit", lang: "en" },
    "p1-z-200": { slug: "200-day-moving-average-rule-tested", channel: "zhihu", lang: "zh" },
    "p1-z-dip": { slug: "buy-the-dip-tested", channel: "zhihu", lang: "zh" },
    "p1-z-covid": { slug: "covid-crash-2020-strategies-replayed", channel: "zhihu", lang: "zh" }
  };
  const token = url.searchParams.get("qa_pilot");
  if (!Object.prototype.hasOwnProperty.call(tokens, token)) return null;
  const approved = tokens[token];
  const path = `${approved.lang === "zh" ? "/zh" : ""}/research/${approved.slug}/`;
  const canonical = document.querySelector('link[rel="canonical"]');
  if (context.page !== "research" || context.content !== `research/${approved.slug}` || context.lang !== approved.lang
      || !canonical || canonical.href !== location.origin + path
      || url.href.includes("#") || url.username || url.password
      || document.querySelector("[data-private-local], [data-analytics-private], [data-watch-id], [data-saved-portfolio-id]")) return null;
  // A static landing has only the token. SPA aliases must explicitly match the
  // article and language; both the rendered metadata and canonical must be fresh.
  const expected = url.pathname === path ? { qa_pilot: token }
    : url.pathname === "/" ? { page: "research", slug: approved.slug, lang: approved.lang, qa_pilot: token } : null;
  if (!expected || [...url.searchParams].length !== Object.keys(expected).length
      || ![...url.searchParams].every(([key, value]) => Object.prototype.hasOwnProperty.call(expected, key) && expected[key] === value)
      || Object.keys(expected).some(key => url.searchParams.getAll(key).length !== 1)) return null;
  return { pilot: "articles-v1", channel: approved.channel };
}

function qaPublicMetricContext() {
  try {
    const route = qaAnalyticsContext(location.href);
    const url = new URL(location.href);
    const tag = document.querySelector('meta[name="qa-public-content"]');
    const study = qaStudyPath(url);
    if (study) {
      const canonical = document.querySelector('link[rel="canonical"]');
      if (location.hostname !== "quantarenas.com" || !canonical || canonical.href !== url.origin + url.pathname
          || !document.querySelector('meta[name="qa-analytics-surface"][content="static"]')
          || url.username || url.password || (url.search && url.search !== "?lang=" + study.lang)
          || (url.hash && (study.content !== "pro" || !qaStudyAnchor(url.hash)))
          || (tag && (tag.content !== study.content || tag.dataset.lang !== study.lang || tag.dataset.page !== study.page))) return null;
      return study;
    }
    // Share definitions, arbitrary query fields and fragments never enter conversion metrics.
    if (!qaIsPublicMetricPage(route.page) || url.hash
        || [...url.searchParams.keys()].some(key => !["page", "lang", "id", "slug", "category", "qa_pilot"].includes(key))) return null;
    let content = tag && tag.getAttribute("content");
    let lang = tag && tag.getAttribute("data-lang");
    let page = tag && tag.getAttribute("data-page");
    if (!tag && document.querySelector('meta[name="qa-analytics-surface"][content="static"]')) {
      // Archived HTML already declares a canonical. Its bytes need not be rewritten.
      const canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) return null;
      const fixed = new URL(canonical.href);
      if (fixed.origin !== location.origin || fixed.pathname !== url.pathname || fixed.search || fixed.hash) return null;
      const parts = fixed.pathname.toLowerCase().split("/").filter(Boolean);
      if (parts[0] === "zh") parts.shift();
      if (parts[0] === "ea-pages" && parts[1] === "zh") parts.splice(1, 1);
      page = parts[0] || "home";
      content = parts.join("/") || "home";
      lang = document.documentElement.lang.startsWith("zh") ? "zh" : "en";
    }
    if (page !== route.page || !["en", "zh"].includes(lang)
        || typeof content !== "string" || !/^[a-z0-9][a-z0-9_./-]{0,239}$/.test(content)
        || content.split("/").some(part => ["", ".", ".."].includes(part))
        || !(content === route.page || content.startsWith(route.page + "/"))) return null;
    const context = { page: route.page, content, lang };
    if (url.searchParams.has("qa_pilot")) {
      const pilot = qaPilotAttribution(url, context);
      if (!pilot) return null;
      return { ...context, ...pilot };
    }
    return context;
  } catch (_) { return null; }
}

// Callers supply generated static identifiers or entries resolved from the public SPA catalog.
// Do not call this with raw query parameters, saved names, portfolio IDs or arbitrary URLs.
function qaSetPublicMetricContext(page, content, lang) {
  let tag = document.querySelector('meta[name="qa-public-content"]');
  if (!qaIsPublicMetricPage(page) || !content) {
    if (tag) tag.remove();
    window.__qaPublicViewKey = "";
    document.__qaStartPublicVisit?.("");
    return;
  }
  if (!tag) {
    tag = document.createElement("meta");
    tag.name = "qa-public-content";
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
  tag.setAttribute("data-page", page);
  tag.setAttribute("data-lang", lang);
}

function qaTrackAnalyticsEvent(name, props = {}) {
  try {
    const event = qaAnalyticsEvent(name, props);
    if (!event || typeof qaAnalyticsBeforeSend !== "function") return false;
    const allowed = qaAnalyticsBeforeSend("event", { name: event.name, data: event.props, url: location.href });
    if (!allowed || allowed.name !== event.name) return false;
    window.__qaEvents = window.__qaEvents || [];
    window.__qaEvents.push({ name: allowed.name, props: allowed.data, at: Date.now() });
    if (window.__qaEvents.length > 100) window.__qaEvents.shift();
    if (window.umami && typeof window.umami.track === "function"
        && document.querySelector('script[data-before-send="qaAnalyticsBeforeSend"]')) {
      const pending = window.umami.track(allowed.name, allowed.data);
      if (pending && typeof pending.catch === "function") pending.catch(() => {});
      return true;
    }
  } catch (_) { /* Analytics must never change the user's action. */ }
  return false;
}

function qaPublicViewKey(context) {
  return context ? `${context.page}|${context.content}|${context.lang}|${context.pilot || ""}|${context.channel || ""}` : "";
}

function qaPublicContentViewed() {
  if (!window.umami || typeof window.umami.track !== "function") return;
  const key = qaPublicViewKey(qaStudyViewContext());
  if (key && window.__qaPublicViewKey !== key && qaTrackAnalyticsEvent("public_content_view")) {
    window.__qaPublicViewKey = key;
    document.__qaStartPublicVisit?.(key);
  }
}

function qaStudyLinkStep(link) {
  const target = new URL(link.href, location.href);
  if (target.username || target.password || target.search) return null;
  if (target.origin === "https://members.quantarenas.com" && target.pathname === "/") {
    if (link.hasAttribute("data-pair-example")) {
      const context = qaStudyViewContext();
      const locationKey = context?.content === "home" ? "home" : context?.content === "ai-arena/seasons" ? "demo" : null;
      return locationKey && link.dataset.qaPro === locationKey && target.hash === "#lang=" + context.lang ? "preview" : null;
    }
    if (!/^#(?:account=1&lang=(?:en|zh)|item=(?:range-lab|open-gap-audit)&lang=(?:en|zh)&account=1)$/.test(target.hash)) return null;
    if (link.hasAttribute("data-member-login") || link.dataset.qaPro === "login") return "login";
    return target.hash.startsWith("#item=") ? "study" : "checkout";
  }
  if (target.origin !== location.origin) return null;
  if (/^\/ea-pages\/(?:zh\/)?category\/$/.test(target.pathname) && !target.hash) return "tool";
  if (/^\/(?:zh\/)?(?:trade-review|risk-lab|series|rule-lab|ea-compare|tools\/grid-martingale-calculator)\/$/.test(target.pathname)) {
    return !target.hash || ["#grid", "#costs", "#sizing", "#kelly", "#recovery", "#simulation", "#report", "#challenge"].includes(target.hash) ? "tool" : null;
  }
  const study = qaStudyPath(target);
  if (study?.page !== "pro") return null;
  if (study.content !== "pro") return target.hash ? null : "preview";
  if (!target.hash) return "pricing";
  if (!qaStudyAnchor(target.hash)) return null;
  return target.hash === "#plans" ? "plans" : ["#demo", "#ea-demo"].includes(target.hash) ? "demo" : "pricing";
}

function qaStudyInterest(link, record) {
  const placement = link.dataset.qaPro || (link.matches(".pro-launch-link") ? "home"
    : link.matches("[data-start-subscription]") ? "checkout"
    : link.matches("[data-member-login]") ? "login"
    : link.matches(".study-release a.button.primary") ? "study"
    : link.matches('nav a[href="/pro/"], nav a[href="/zh/pro/"]') ? "nav" : "");
  if (!placement) return;
  try {
    const step = qaStudyLinkStep(link);
    if (step) record(placement, step);
  } catch (_) { /* Ignore malformed destinations without delaying navigation. */ }
}

// One in-memory measurement per rendered public view. Hidden time never qualifies.
function qaBindStudyJourney() {
  if (location.hostname !== "quantarenas.com") return;
  let key, start, elapsed, timer, interacted, engaged, demo, observer;
  const exposed = new Set(), interests = new Set();
  const current = () => key && !document.hidden && key === qaPublicViewKey(qaStudyViewContext());
  // Public synthetic EA trial only. The stage resets on a new rendered view.
  // Never read input values, chosen rule, cost, account state or destination fragments into analytics.
  let trialStage = 0, portfolioStage = 0, reportClicked = false;
  const caseStages = new Map(), caseTrials = new Map();
  const deskSteps = new Set();
  let deskPlans = false;
  function deskStep(step, prerequisite) {
    if (!current() || deskSteps.has(step) || (prerequisite && !deskSteps.has(prerequisite))) return;
    if (qaTrackAnalyticsEvent("pro_desk_" + step)) deskSteps.add(step);
  }
  function deskOpen() {
    if (!document.querySelector("#desk-preview[open]:not([hidden])")) return;
    deskStep("seen");
    deskStep("open","seen");
  }
  let planSource = null;
  function trialStep(box, step) {
    const example = box.dataset.qaCase;
    if (!current() || !box.isConnected || qaPrivateAnalyticsTarget(box) ||
        !(caseStages.get(example) >= 2) || (caseTrials.get(example) || 0) !== step) return;
    if (qaTrackAnalyticsEvent(QA_CASE_STEPS[3+step], {example})) caseTrials.set(example, step+1);
  }
  const caseSummary = "#pro-cases > details[data-qa-case] > summary";
  function advanceCase(box, stage) {
    const example = box.dataset.qaCase;
    if (!current() || !box.isConnected || qaPrivateAnalyticsTarget(box) ||
        (caseStages.get(example) || 0) !== stage) return;
    if (qaTrackAnalyticsEvent(QA_CASE_STEPS[stage], {example})) caseStages.set(example, stage+1);
  }
  function advancePortfolio(stage) {
    if (portfolioStage === stage && current() && qaTrackAnalyticsEvent(QA_PORTFOLIO_STEPS[stage])) portfolioStage++;
  }
  const trialControls = "#ea-demo .et-inputs:not([hidden]) button:is([data-ea-rule],[data-ea-cost])";
  function advanceTrial(stage) {
    if (trialStage === stage && current() && qaTrackAnalyticsEvent(QA_EA_STEPS[stage])) trialStage++;
  }
  function exposure(placement) {
    if (!current() || exposed.has(placement)) return;
    if (qaTrackAnalyticsEvent("pro_exposure", { placement })) exposed.add(placement);
  }
  function observeEntries() {
    observer?.disconnect();
    if (!current() || typeof IntersectionObserver !== "function") return;
    const observed = key;
    observer = new IntersectionObserver(entries => {
      if (key !== observed || !current()) return;
      for (const {target, isIntersecting, intersectionRatio} of entries) {
        if (!isIntersecting || intersectionRatio < 0.5 || !target.isConnected || qaPrivateAnalyticsTarget(target)) continue;
        if (target.matches("#desk-preview > summary")) {
          deskStep("seen");
          if (location.hash === "#desk-preview") deskOpen();
          continue;
        }
        if (target.matches(caseSummary)) {
          advanceCase(target.parentElement, 0);
          continue;
        }
        if (target.matches(QA_PORTFOLIO_CONTROLS)) {
          if (!target.disabled) advancePortfolio(0);
          continue;
        }
        if (target.matches(trialControls)) {
          if (!target.disabled) advanceTrial(0);
          continue;
        }
        if (target.matches("button[data-floor]") && target.disabled) continue;
        exposure(target.dataset.qaPro);
      }
    }, {threshold: [0.5]});
    for (const element of document.querySelectorAll('#desk-preview > summary, a[data-qa-pro], button[data-qa-pro="demo"][data-floor], '+trialControls+', '+QA_PORTFOLIO_CONTROLS+', '+caseSummary)) {
      if (element.matches("a") && qaStudyLinkStep(element) !== "tool") continue;
      observer.observe(element);
    }
  }
  function recordInterest(placement, step) {
    if (step === "plans") advanceTrial(2);
    const identity = placement + "|" + step;
    if (step === "tool") exposure(placement);
    if (!interests.has(identity) && qaTrackAnalyticsEvent("pro_interest", { placement, step })) interests.add(identity);
    if (demo && step === "plans" && !interests.has("after")) {
      if (qaTrackAnalyticsEvent("pro_after_demo")) interests.add("after");
    }
  }
  document.__qaStartPublicVisit = next => {
    clearTimeout(timer);
    timer = null;
    key = next;
    start = document.hidden ? null : performance.now();
    elapsed = 0;
    interacted = engaged = demo = false;
    deskSteps.clear();
    deskPlans = false;
    trialStage = portfolioStage = 0;
    reportClicked = false;
    caseStages.clear();
    caseTrials.clear();
    planSource = null;
    exposed.clear();
    interests.clear();
    observeEntries();
  };
  document.__qaStartPublicVisit(window.__qaPublicViewKey || "");
  function qualify() {
    timer = null;
    if (!interacted || engaged || start === null || !current()) return;
    const remaining = 15000 - elapsed - (performance.now() - start);
    if (remaining > 0) timer = setTimeout(qualify, remaining);
    else engaged = qaTrackAnalyticsEvent("pro_engaged");
  }
  function active(event) {
    if (!event.isTrusted || !key || engaged || timer !== null || qaPrivateAnalyticsTarget(event.target) || !current()) return;
    interacted = true;
    qualify();
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearTimeout(timer);
      timer = null;
      if (start !== null) elapsed += performance.now() - start;
      start = null;
    } else if (start === null) {
      start = performance.now();
      observeEntries();
      qualify();
    }
  });
  document.addEventListener("wheel", active, { passive: true });
  document.addEventListener("touchmove", active, { passive: true });
  function action(event) {
    if (!event.isTrusted || qaPrivateAnalyticsTarget(event.target) || !current()) return;
    const control = event.target.closest?.('a[href], button, summary, select, input[type="range"], input[type="radio"], input[type="checkbox"]');
    if (!control) return;
    active(event);
    const desk = control.closest("#desk-preview:not([hidden])");
    if (desk && event.type === "click" && control.matches("#desk-preview > summary, #desk-note > summary")) {
      const section = control.parentElement;
      const visit = key;
      if (!section.open) setTimeout(() => {
        if (event.defaultPrevented || !section.open || !section.isConnected || key !== visit ||
            !desk.open || qaPrivateAnalyticsTarget(control)) return;
        deskOpen();
        if (section.id === "desk-note") deskStep("report","open");
      },0);
    }
    if (desk?.open && event.type === "change" && control.matches(".desk-controls select:is(#desk-id,#desk-pp,#desk-rank):enabled")) {
      deskOpen();
      deskStep("try","open");
    }
    if (event.type === "click" && control.matches("a[href]")) {
      const lang = qaStudyPath(location)?.lang;
      if (deskPlans && location.hash === "#plans" && control.matches("#plans [data-start-subscription]") &&
          control.href === "https://members.quantarenas.com/#account=1&lang="+lang) deskStep("account","plans");
      deskPlans = false;
      if (desk?.open && control.matches(".desk-body .hero-actions a")) {
        deskOpen();
        if (control.getAttribute("href") === "#plans" && control.href === location.origin+location.pathname+location.search+"#plans") {
          deskStep("plans","try");
          deskPlans = deskSteps.has("plans");
        }
        if (control.href === "https://members.quantarenas.com/#tool=research&lang="+lang) deskStep("login","open");
      }
    }
    if (event.type === "click" && control.matches(caseSummary) && !control.parentElement.open) {
      const box = control.parentElement;
      advanceCase(box, 0);
      // Let native summary activation finish. Cancelled clicks and script-only toggles do not qualify.
      setTimeout(() => {
        if (box.open && !event.defaultPrevented && !qaPrivateAnalyticsTarget(control)) advanceCase(box, 1);
      }, 0);
    }
    if (event.type === "click" && control.matches("#pro-cases > details[open][data-qa-case] .pro-vote:not([hidden]) button:is([data-drop],[data-move],[data-pair])[aria-pressed=false]:enabled")) {
      const box = control.closest("details");
      planSource = null;
      setTimeout(() => {
        if (control.getAttribute("aria-pressed") !== "true" || qaPrivateAnalyticsTarget(control)) return;
        // A deep link may expand a case automatically. Only a real interaction qualifies.
        if (box.open && location.hash === "#case-"+box.dataset.qaCase) {
          advanceCase(box,0);
          advanceCase(box,1);
        }
        trialStep(box,0);
      });
    }
    if (event.type === "click" && control.matches("#pro-cases > details[open][data-qa-case] > div > a[href]")) {
      const box = control.closest("details");
      const target = QA_CASE_TARGETS[box.dataset.qaCase];
      if (target && control.href === "https://members.quantarenas.com/#tool="+target+"&lang="+qaStudyPath(location)?.lang)
        advanceCase(box, 2);
    }
    if (event.type === "click" && control.matches(trialControls) && !control.disabled &&
        control.getAttribute("aria-pressed") === "false") {
      // A real click can precede the first intersection callback.
      advanceTrial(0);
      advanceTrial(1);
    }
    if (event.type === "change" && control.matches(QA_PORTFOLIO_CONTROLS) && !control.disabled) {
      advancePortfolio(0);
      advancePortfolio(1);
    }
    if (event.type === "click" && control.matches("a[href]")) {
      if (control.matches('#pro-cases > details[open][data-qa-case] > div > a[data-case-plans][href="#plans"]')) {
        const box = control.closest("details");
        trialStep(box,1);
        planSource = caseTrials.get(box.dataset.qaCase) === 2 ? box : null;
      } else if (!control.hasAttribute("data-start-subscription")) {
        planSource = null;
      }
      if (control.closest("#portfolio-preview")) {
        const href = control.getAttribute("href");
        if (href === "#plans") advancePortfolio(2);
        if (href === location.pathname + "portfolio-sample.html" && !reportClicked) {
          advancePortfolio(0);
          if (portfolioStage) reportClicked = qaTrackAnalyticsEvent("pro_portfolio_report");
        }
      }
      qaStudyInterest(control, (placement, step) => {
        recordInterest(placement, step);
        if (control.hasAttribute("data-start-subscription") && placement === "checkout" && step === "checkout") {
          if (planSource && location.hash === "#plans" && control.href ===
              "https://members.quantarenas.com/#account=1&lang="+qaStudyPath(location)?.lang) trialStep(planSource,2);
          planSource = null;
          advanceTrial(3);
          advancePortfolio(3);
        }
      });
    }
    if (demo || control.dataset.qaPro !== "demo") return;
    const changed = event.type === "change" && control.matches('select, input[type="range"], input[type="radio"], input[type="checkbox"]');
    if (changed || (event.type === "click" && control.matches("button, summary"))) {
      if (control.hasAttribute("data-floor")) {
        if (control.getAttribute("aria-pressed") === "true") return;
        exposure("demo");
      }
      demo = qaTrackAnalyticsEvent("pro_demo");
    }
  }
  // Read the previously selected floor before the demonstration changes it.
  document.addEventListener("click", action, true);
  document.addEventListener("change", action);
}

function qaBindPublicAnalytics() {
  if (document.__qaPublicAnalyticsBound) return;
  document.__qaPublicAnalyticsBound = true;
  qaBindDeveloperAnalytics();
  qaBindStudyJourney();
  document.addEventListener("click", event => {
    const target = event.target.closest && event.target.closest("a");
    if (!target || qaPrivateAnalyticsTarget(target) || !qaPublicMetricContext()) return;
    if (target.matches("[data-qa-code-format][download]")) {
      qaTrackAnalyticsEvent("code_download_intent", { format: target.dataset.qaCodeFormat, target: target.dataset.qaCodeContent });
    } else if (target.matches("[data-partner]")) {
      const placement = target.closest("[data-partner-card]") ? "tools" : target.closest(".code-partner") ? "pine" : "context";
      qaTrackAnalyticsEvent("partner_click", { partner: target.dataset.partner, placement });
    } else if (target.matches(".qa-support-link")) {
      qaTrackAnalyticsEvent("support_click", { placement: target.closest("[data-support-card]")?.dataset.supportCard });
    }
  });
  document.addEventListener("submit", event => {
    if (!qaPrivateAnalyticsTarget(event.target) && event.target.matches(".newsletter-form") && event.target.checkValidity()) {
      qaTrackAnalyticsEvent("newsletter_submit_intent");
    }
  });
}

function qaCanBootstrapPublicAnalytics() {
  try {
    const context = qaPublicMetricContext();
    if (!context || qaStudyPath(location) || typeof qaAnalyticsBeforeSend !== "function"
        || !document.querySelector('meta[name="qa-analytics-surface"][content="static"]')
        || document.querySelector("[data-private-local], [data-analytics-private], [data-watch-id], [data-saved-portfolio-id]")) return false;
    const current = new URL(location.href);
    const canonical = document.querySelector('link[rel="canonical"]');
    const fixed = canonical && new URL(canonical.href);
    return fixed && fixed.origin === current.origin && fixed.pathname === current.pathname && !fixed.search && !fixed.hash
      && !current.hash && (context.pilot === "articles-v1"
        || [...current.searchParams].every(([key, value]) => key === "lang" && ["en", "zh"].includes(value)));
  } catch (_) { return false; }
}

async function qaLoadPublicAnalytics() {
  if (!qaCanBootstrapPublicAnalytics() || document.__qaPublicAnalyticsLoading
      || document.querySelector('script[src="https://cloud.umami.is/script.js"]')) return;
  document.__qaPublicAnalyticsLoading = true;
  try {
    // Older frozen pages predate analytics configuration. Reuse the public site
    // configuration without rewriting their HTML or forwarding cookies/referrers.
    const response = await fetch("/data/site_config.json", { credentials: "omit", referrerPolicy: "no-referrer" });
    if (!response.ok) return;
    const config = (await response.json()).analytics;
    const website = config?.attributes?.["data-website-id"];
    if (config?.script_src !== "https://cloud.umami.is/script.js"
        || typeof website !== "string" || !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(website)
        || !qaCanBootstrapPublicAnalytics() || document.querySelector('script[src="https://cloud.umami.is/script.js"]')) return;
    const script = document.createElement("script");
    script.src = config.script_src;
    script.setAttribute("data-website-id", website);
    script.setAttribute("data-before-send", "qaAnalyticsBeforeSend");
    script.setAttribute("data-exclude-hash", "true");
    script.referrerPolicy = "no-referrer";
    script.onload = qaPublicContentViewed;
    document.head.appendChild(script);
  } catch (_) { /* Missing/invalid public configuration leaves archived analytics off. */ }
}

// Works for historical static templates too; their canonical remains the public-ID source.
document.addEventListener("DOMContentLoaded", () => {
  if (document.querySelector('meta[name="qa-analytics-surface"][content="static"]')) {
    qaBindPublicAnalytics();
    qaPublicContentViewed();
    qaLoadPublicAnalytics();
  }
});

function qaPublicAnalyticsDestination(href) {
  try {
    const url = new URL(href, location.origin);
    const context = qaAnalyticsContext(url.href);
    if (url.origin !== location.origin || ["other", "favorites", "portfolio", "compare", "lab"].includes(context.page)) return null;
    if ([...url.searchParams.keys()].some(key => !["page", "lang", "id", "slug", "category"].includes(key))) return null;
    return context.page;
  } catch (_) { return null; }
}

function qaLoadPublicBeacon() {
  // Cloudflare has no configured before-send sanitizer. Keep it off SPA shells,
  // where a later share/route can introduce private context, and off dirty static
  // URLs/referrers. Umami still supplies sanitized generic analytics there.
  function cleanStatic(value) {
    const url = new URL(value, location.origin);
    const context = qaAnalyticsContext(url.href);
    return url.origin === location.origin && url.pathname !== "/" && url.pathname !== "/404.html"
      && !["other", "favorites", "portfolio", "compare", "lab"].includes(context.page)
      // Adding Umami section names must not expand this unsanitized beacon's scope.
      && !["code", "tools", "market", "claims", "events", "famous", "versus", "github", "pro", "daily"].includes(context.page)
      && !url.hash && [...url.searchParams].every(([key, val]) => key === "lang" && ["en", "zh"].includes(val));
  }
  try {
    if (!document.querySelector('meta[name="qa-analytics-surface"][content="static"]') || !cleanStatic(location.href)) return false;
    const canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical || new URL(canonical.href).pathname !== location.pathname) return false;
    if (document.referrer) {
      const ref = new URL(document.referrer);
      // Only origin-only referrals qualify; legacy/full private referrals do not.
      if (ref.pathname !== "/" || ref.search || ref.hash) return false;
    }
    if (document.querySelector("script[data-cf-beacon]")) return false;
    const script = document.createElement("script");
    script.src = "https://static.cloudflareinsights.com/beacon.min.js";
    script.referrerPolicy = "origin";
    script.setAttribute("data-cf-beacon", JSON.stringify({ token: "7b612188c2a449909f50da3aa16e2263" }));
    document.head.appendChild(script);
    return true;
  } catch (_) { return false; }
}
