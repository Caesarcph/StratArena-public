// The caller verifies the complete index. This view only reads the supplied records.
(function () {
  "use strict";

  const PAGE_SIZE = 15;
  const MISSING = "__missing__";
  const COMMON = "Recorded common-history values, archived source, or the declared execution model changed";
  const WALK_FORWARD = "WFO returns now use the previous published target; skipped folds preserve default targets. Current-UTC-date bars are excluded.";

  function reasonText(value, zh) {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      value = (zh && typeof value.zh === "string" && value.zh) || value.en;
    }
    if (typeof value !== "string") return "";
    const reason = value.trim();
    // Keep the original wording in the raw record only. The retention note
    // above the list explains what is actually available on the site today.
    if (reason.startsWith(COMMON + ";") || reason === COMMON) {
      return zh ? "共同历史区间内的数值、归档源码或声明的执行模型发生变化。" :
        "Values in the shared history, archived code or the stated execution model changed.";
    }
    if (reason === WALK_FORWARD && zh) {
      return "滚动前推收益改用上次发布的目标仓位。跳过的区段保留默认仓位，并排除 UTC 当日的行情。";
    }
    return reason.replace(/prior immutable run remains available\.?/gi,
      zh ? "旧版运行的保留范围见上方说明。" : "See the retention note above for older runs.");
  }

  function displayDate(value) {
    if (typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}(?:T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,9})?(?:Z|[+-](?:(?:0\d|1[0-3]):[0-5]\d|14:00)))?$/.test(value)) {
      return "";
    }
    const day = value.slice(0,10);
    if (!Number.isFinite(Date.parse(day)) || new Date(day).toISOString().slice(0,10) !== day) return "";
    if (day === value) return day;
    const instant = Date.parse(value);
    return Number.isFinite(instant) ? new Date(instant).toISOString().slice(0,19).replace("T"," ") + " UTC" : "";
  }

  function label(value) {
    return typeof value === "string" && /^[A-Za-z0-9^][A-Za-z0-9._^=+/-]{0,63}$/.test(value) ? value : "";
  }

  function runCodes(entry) {
    const ids = [entry.previousRunId,entry.replacementRunId].map(value =>
      typeof value === "string" && /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}$/.test(value) ? value : "");
    const [before,after] = ids;
    const samePrefix = before !== after && before.slice(0,10) === after.slice(0,10);
    return ids.map(id => {
      if (!samePrefix) return id.slice(0,10);
      const at = [...id].findIndex((c,i) => c !== (id === before ? after : before)[i]);
      return at < 0 ? id.slice(-10) : "…" + id.slice(Math.max(0,at-6),at+4);
    });
  }

  function records(corrections) {
    const rows = [];
    if (!Array.isArray(corrections)) return rows;
    // Archive order is authoritative. Preserve duplicates and original ordinals,
    // including early unnumbered records, without sorting by optional dates.
    for (let i = corrections.length - 1; i >= 0; i--) {
      const entry = corrections[i];
      if (entry && typeof entry === "object" && !Array.isArray(entry)) {
        rows.push({entry, ordinal:i+1, when:displayDate(entry.generatedAt),
          strategy:label(entry.strategyId) || MISSING, symbol:label(entry.symbol) || MISSING});
      }
    }
    return rows;
  }

  function filterRows(rows, strategy, symbol, undated) {
    return rows.filter(row => (!strategy || row.strategy === strategy) &&
      (!symbol || row.symbol === symbol) && (!undated || !row.when));
  }

  function filterOptions(rows, strategy, symbol) {
    const strategies = new Set(filterRows(rows,"",symbol,false).map(r => r.strategy));
    const symbols = new Set(filterRows(rows,strategy,"",false).map(r => r.symbol));
    // The directory can include a currently published pair that never had a
    // correction. Keep both selected values until the visitor changes them.
    if (strategy) strategies.add(strategy);
    if (symbol) symbols.add(symbol);
    return {strategies,symbols};
  }

  function pageOf(rows, requested) {
    const pages = Math.ceil(rows.length / PAGE_SIZE);
    const page = Math.max(1, Math.min(pages,Number.isSafeInteger(requested) ? requested : 1));
    const start = (page-1)*PAGE_SIZE;
    return {page,pages,start,items:rows.slice(start,start+PAGE_SIZE)};
  }

  function render(root, corrections, zh, preset = null) {
    const t = (en,cn) => zh ? cn : en;
    const format = value => value.toLocaleString(zh ? "zh-CN" : "en-US");
    const rows = records(corrections);
    const doc = root.ownerDocument;
    const add = (parent,tag,text,cls) => {
      const el = doc.createElement(tag);
      if (cls) el.className = cls;
      if (text !== undefined) el.textContent = text;
      parent.appendChild(el);
      return el;
    };
    const button = (parent,text,id) => {
      const el = add(parent,"button",text);
      el.type = "button";
      if (id) el.id = id;
      return el;
    };
    const field = (name,id) => {
      const wrapper = add(filters,"label",name);
      const select = add(wrapper,"select");
      select.id = id;
      return select;
    };

    root.replaceChildren();
    const filters = add(root,"div",undefined,"er-filters");
    const strategy = field(t("Strategy ID","策略编号"),"er-strategy");
    const symbol = field(t("Symbol","品种"),"er-symbol");
    const dateLabel = add(filters,"label",undefined,"er-check");
    const undated = add(dateLabel,"input");
    undated.type = "checkbox";
    undated.id = "er-undated";
    add(dateLabel,"span",t("Undated only","仅看无日期记录"));
    const reset = button(filters,t("Reset","重置"),"er-reset");
    add(root,"p",t("Reverse archive order, including entries without dates. The site publishes the current and previous runs. Older runs and correction snapshots are kept in the source repository history. Paths in the original JSON may no longer work.",
      "按原档顺序倒序排列，含未标日期的记录。本站发布当前与上一版运行，更早的运行及修正快照保存在源代码仓库历史中。原始 JSON 中的路径可能已失效。"),"er-note");

    const header = add(root,"div",undefined,"er-header");
    const status = add(header,"p");
    status.id = "er-status";
    status.setAttribute("role","status");
    status.setAttribute("aria-atomic","true");
    status.tabIndex = -1;
    const nav = add(header,"nav",undefined,"er-pager");
    nav.setAttribute("aria-label",t("Correction pages","修正记录分页"));
    const prev = button(nav,t("Previous","上一页"),"er-prev");
    const jump = add(nav,"div",undefined,"er-jump");
    const page = add(jump,"input");
    page.type = "number";
    page.min = "1";
    page.step = "1";
    page.inputMode = "numeric";
    page.id = "er-page";
    page.setAttribute("aria-label",t("Page number","页码"));
    const pageCount = add(jump,"span");
    const go = button(jump,t("Go","跳转"),"er-go");
    const next = button(nav,t("Next","下一页"),"er-next");
    const list = add(root,"ol");
    list.id = "er-list";
    list.setAttribute("aria-label",t("Correction records","修正记录"));
    const footer = add(root,"div",undefined,"er-footer");
    const back = button(footer,t("Previous","上一页"));
    const top = button(footer,t("Back to filters","返回筛选"));
    const forward = button(footer,t("Next","下一页"));
    top.onclick = () => strategy.focus();

    function options(select,values,current,all,missing) {
      select.replaceChildren();
      add(select,"option",all).value = "";
      if (values.delete(MISSING)) add(select,"option",missing).value = MISSING;
      for (const key of [...values].sort()) add(select,"option",key).value = key;
      select.value = current;
      if (select.selectedIndex < 0) select.value = "";
    }

    function entryView(row) {
      const item = add(list,"li",undefined,"er-entry");
      const meta = add(item,"div",undefined,"er-meta");
      const title = [row.strategy,row.symbol].filter(key => key !== MISSING).join(" / ");
      if (title) add(meta,"strong",title);
      add(meta,"span","#" + row.ordinal);
      add(meta,"span",row.when || t("No date","无日期"),"er-date");
      const [before,after] = runCodes(row.entry);
      if (before || after) {
        const runs = add(item,"div",undefined,"er-runs");
        const prefix = before && after ? t("Run","运行") : before ? t("Previous run","旧版运行") : t("New run","新版运行");
        add(runs,"span",prefix);
        if (before) add(runs,"code",before);
        if (before && after) add(runs,"span","→").setAttribute("aria-label",t("replaced by","替换为"));
        if (after) add(runs,"code",after);
      }
      add(item,"p",reasonText(row.entry.reason,zh) || "—","er-reason");
      const details = add(item,"details");
      add(details,"summary",t("Original JSON","原始 JSON"));
      details.ontoggle = () => {
        if (!details.open || details.querySelector("pre")) return;
        const raw = add(details,"pre");
        raw.tabIndex = 0;
        try {
          raw.textContent = JSON.stringify(row.entry,null,2);
        } catch (_) {
          raw.textContent = t("Record unavailable.","无法显示原始记录。");
        }
      };
    }

    let matches = [], current = 1;
    function show(requested) {
      const result = pageOf(matches,requested);
      current = result.page;
      const total = format(matches.length);
      const range = format(result.start+1) + "–" + format(result.start+result.items.length);
      status.textContent = matches.length === 1 ? t("1 record","共 1 条记录") :
        matches.length ? t(range + " of " + total + " records", "第 " + range + " 条，共 " + total + " 条") :
        strategy.value && symbol.value && !undated.checked ?
          t("No revisions for this pair. Reset to view all records.","这组策略与品种没有修订记录。重置可查看全部记录。") :
        rows.length ? t("No matches. Try resetting the filters.","没有匹配的记录，请尝试重置筛选。") :
        t("No correction records in this archive.","此档案没有修正记录。");
      nav.hidden = footer.hidden = result.pages <= 1;
      prev.disabled = back.disabled = current === 1;
      next.disabled = forward.disabled = current >= result.pages;
      page.value = String(current);
      page.max = String(result.pages);
      pageCount.textContent = "/ " + format(result.pages);
      list.replaceChildren();
      for (const row of result.items) entryView(row);
    }

    function refresh(strategyId = strategy.value, market = symbol.value) {
      const {strategies,symbols} = filterOptions(rows,strategyId,market);
      options(strategy,strategies,strategyId,t("All strategies","全部策略"),t("No strategy ID","无策略编号"));
      options(symbol,symbols,market,t("All symbols","全部品种"),t("No symbol","无品种标识"));
      matches = filterRows(rows,strategy.value,symbol.value,undated.checked);
      show(1);
    }

    function selectPair(pair) {
      undated.checked = false;
      refresh(label(pair?.strategy),label(pair?.symbol));
    }

    strategy.onchange = symbol.onchange = undated.onchange = () => refresh();
    reset.onclick = () => selectPair(null);
    prev.onclick = next.onclick = event => {
      const control = event.currentTarget;
      show(current + (control === prev ? -1 : 1));
      if (control.disabled) page.focus();
    };
    back.onclick = forward.onclick = event => {
      show(current + (event.currentTarget === back ? -1 : 1));
      status.focus();
    };
    go.onclick = () => {
      const n = page.valueAsNumber;
      if (Number.isInteger(n) && n >= 1 && n <= Number(page.max)) show(n);
      else {
        status.textContent = t("Enter a page from 1 to " + page.max + ".","请输入 1 至 " + page.max + " 之间的页码。");
        page.focus();
        page.select();
      }
    };
    page.onkeydown = event => {
      if (event.key === "Enter") { event.preventDefault(); go.click(); }
      if (event.key === "Escape") show(current);
    };
    selectPair(preset);
    return selectPair;
  }

  if (typeof module === "object" && module.exports) {
    module.exports = {render,reasonText,displayDate,records,filterRows,filterOptions,pageOf,runCodes};
  } else {
    globalThis.QAEvidenceHistory = {render};
  }
})();
