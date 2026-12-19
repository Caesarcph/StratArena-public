// This page receives only validated public identities from the static generator.
// Storage is opt-in. Network requests, accounts and file contents have no role in this list.
(() => {
  "use strict";
  const root = document.getElementById("research-desk");
  if (!root) return;
  const $ = id => document.getElementById("rd-" + id);
  const S = globalThis.QADeskState;
  const zh = document.documentElement.lang.startsWith("zh");
  const t = (en, cn) => zh ? cn : en;
  const prefix = zh ? "/zh/" : "/";
  const catalog = new Map(), strategies = new Map();
  const note = (text = "") => { $("feedback").textContent = text; };
  const problem = (text = "") => {
    $("problem").textContent = text;
    $("problem").hidden = !text;
  };
  const day = stamp => stamp.slice(0,16).replace("T"," ") + " UTC";
  const pairName = item => item.strategy + " · " + item.symbol;
  const link = (parent, title, url) => {
    const a = put(parent, "a", title);
    a.href = url;
    return a;
  };
  function put(parent, tag, label, cls) {
    const el = document.createElement(tag);
    if (label) el.textContent = label;
    if (cls) el.className = cls;
    parent.append(el);
    return el;
  }
  function button(parent, title, fn, cls) {
    const el = put(parent, "button", title, cls);
    el.type = "button";
    el.onclick = fn;
    return el;
  }
  function readCatalog() {
    const {publication,rows} = JSON.parse($("catalog").textContent);
    if (!Array.isArray(rows) || !publication || !rows.length) throw new Error("empty");
    for (const source of rows) {
      const {strategy,symbol,run,through,series,name,url} = source;
      if (typeof name !== "string" || !name || typeof url !== "string" || !url.startsWith(prefix+"evidence/") ||
          !/^\/(?:zh\/)?evidence\/[a-z0-9-]+\/[a-z0-9-]+\/$/.test(url) || through > publication.slice(0,10)) {
        throw new Error("catalog");
      }
      const entry = {strategy,symbol,run,through,publication,series};
      S.encode([entry]);
      const id = S.key(entry);
      if (catalog.has(id)) throw new Error("duplicate");
      const row = {...entry,name,url};
      catalog.set(id,row);
      if (!strategies.has(strategy)) strategies.set(strategy,[]);
      strategies.get(strategy).push(row);
    }
    $("date").textContent = day(publication);
    $("size").textContent = t(catalog.size+" available",catalog.size+" 份可选");
    for (const id of [...strategies.keys()].sort()) {
      const group = strategies.get(id);
      $("strategy").add(new Option(id + " · " + group[0].name,id));
    }
  }

  let items = [], raw = null, mode = "disk", changesOnly = false;
  let pending = [], requestId = 0;
  const memoryWarning = t("Temporary list. This browser cannot save changes. Export your selection before leaving.",
    "当前为临时清单。此浏览器不能保存更改，请在离开前导出选择。");
  const otherTab = t("The list changed in another tab. The latest saved version is shown. Please review it first.",
    "其他标签页改动了清单，已显示最新存档。请先核对。");

  function cancelPreview(msg = "") {
    requestId++;
    pending = [];
    $("file").value = "";
    $("pending").hidden = true;
    $("additions").replaceChildren();
    $("import-status").textContent = msg;
  }

  function readSaved() {
    try {
      raw = localStorage.getItem(S.KEY);
    } catch {
      mode = "memory";
      problem(memoryWarning);
      return;
    }
    try {
      items = S.decode(raw);
      mode = "disk";
      problem();
    } catch {
      items = [];
      mode = "corrupt";
      problem(t("This list has an unknown version or format. It has been left untouched.",
        "存档格式或版本无法识别，原内容已保留。"));
      button($("problem"),t("Delete unreadable list","删除无法读取的存档"),() => {
        if (!confirm(t("Permanently remove only this unreadable research list?", "只删除这份无法读取的研究清单？"))) return;
        if (!fresh()) return;
        try { localStorage.removeItem(S.KEY); }
        catch { return note(t("Could not delete the list.", "无法删除存档。")); }
        readSaved();
        draw();
      });
    }
  }

  function fresh() {
    if (mode === "memory") return true;
    let changed;
    try { changed = raw !== localStorage.getItem(S.KEY); }
    catch {
      note(t("Storage changed. Reload to check the saved version.", "存储不可用，请重新加载以核对存档。"));
      return false;
    }
    if (!changed) return true;
    readSaved();
    cancelPreview();
    draw();
    note(otherTab);
    return false;
  }

  function commit(next, message) {
    if (mode === "corrupt" || !fresh()) return false;
    const encoded = S.encode(next);
    if (mode === "disk") {
      try {
        if (next.length) localStorage.setItem(S.KEY,encoded);
        else localStorage.removeItem(S.KEY);
        raw = next.length ? encoded : null;
      } catch {
        mode = "memory";
        problem(memoryWarning);
      }
    }
    items = next;
    cancelPreview();
    draw();
    note(mode === "disk" ? message : memoryWarning);
    return true;
  }

  const current = () => catalog.get($("strategy").value + "/" + $("market").value);
  function selectStrategy(symbol) {
    $("market").replaceChildren();
    const group = strategies.get($("strategy").value) || [];
    for (const row of group) $("market").add(new Option(row.symbol, row.symbol));
    if (symbol && group.some(row => row.symbol === symbol)) $("market").value = symbol;
    showPick();
  }
  function showPick() {
    const row = current();
    const has = items.some(item => S.key(item) === S.key(row));
    const full = items.length >= S.LIMIT;
    $("save").disabled = has || full || mode === "corrupt";
    $("save").textContent = has ? t("Already added","已加入") : full ? t("List full","清单已满") :
      mode === "memory" ? t("Add for this visit","本次添加") : t("Save report","保存报告");
    $("asof").replaceChildren();
    put($("asof"),"strong", row.name, "rd-selected-name");
    put($("asof"),"span",t("Last observation ","最后观测日 ")+row.through);
    $("read").href = row.url;
    $("read").target = "_blank";
    $("read").rel = "noopener noreferrer";
    const alt = document.querySelector("[data-static-lang]");
    if (alt) alt.hash = new URLSearchParams({strategy:row.strategy,market:row.symbol,run:row.run}).toString();
  }

  function arrive() {
    const warn = message => {
      $("arrival").hidden = false;
      $("arrival").textContent = message;
    };
    $("arrival").hidden = true;
    let pick = catalog.get("MOM-01/SPY") || catalog.values().next().value;
    if (location.hash) {
      const link = new URLSearchParams(location.hash.slice(1));
      const target = catalog.get(link.get("strategy")+"/"+link.get("market"));
      if (link.size !== 3 || !target || !/^[0-9a-f]{64}$/.test(link.get("run") || "")) {
        warn(t("That report could not be selected. No items were added. Choose another from this directory.",
          "链接中的报告不可用，未保存任何条目。可在当前目录重新选择。"));
      } else {
        pick = target;
        if (target.run !== link.get("run")) warn(t("The linked version differs. Check the current evidence before saving.",
          "链接版本与当前版本不同，保存前请先核对当前证据。"));
      }
    }
    $("strategy").value = pick.strategy;
    selectStrategy(pick.symbol);
  }

  const labels = {
    same: t("No change", "未变"),
    updated: t("New dates", "有新日期"),
    revised: t("Daily records changed", "逐日记录修订"),
    metadata: t("New ID · same records", "编号更新 · 逐日记录相同"),
    older: t("Older snapshot", "当前快照较早"),
    inconsistent: t("Version mismatch", "版本异常"),
    missing: t("Unavailable", "当前不可用")
  };
  const reviewable = value => !["metadata","same"].includes(value);

  function versionPanel(parent, saved, latest) {
    const details = put(parent, "details", "", "rd-version");
    put(details,"summary", t("Compare versions", "核对版本"));
    for (const [label,row] of [[t("Saved","上次保存"),saved],[t("Current","本次发布"),latest]]) {
      if (!row) continue;
      const block = put(details,"div");
      put(block,"b",label+" · "+day(row.publication));
      put(block,"span",t("Run ID","运行编号"));
      put(block,"code",row.run);
      put(block,"span",t("Daily records","逐日记录摘要"));
      put(block,"code",row.series);
    }
  }

  function savedRow({row,latest,status,id}) {
    const el = put($("list"),"article","","rd-card");
    el.dataset.status = status;
    const info = put(el,"div","","rd-saved-info");
    const title = put(info,"div","","rd-id");
    put(title,"h3",pairName(row));
    put(title,"span",labels[status],"rd-status");
    if (latest) put(info,"p",latest.name);
    const dates = put(info,"p","","rd-dates");
    put(dates,"span", t("Saved through ","上次截至 ")+row.through);
    if (latest && latest.through !== row.through) put(dates,"strong",t("Now through ","当前截至 ")+latest.through);
    if (status === "revised") put(info,"small", t("Same end date. Review the revised records before replacing your reference.",
      "截止日相同，逐日记录有变化。核对后再替换上次保存的版本。"));
    if (status === "older" || status === "inconsistent") put(info,"small", t(
      "The saved version is protected. Reload the directory before reviewing it.", "已保留上次版本。请重新加载目录，再核对当前数据。"));
    if (status === "missing") put(info,"small", t(
      "This pair is absent from this publication. The saved reference is still here.", "本次发布没有这组可用记录，原来的版本信息仍保留。"));
    if (latest && ["updated","revised","metadata"].includes(status)) {
      const filters = new URLSearchParams({strategy:row.strategy,market:row.symbol});
      const history = link(info,t("Check this pair’s revisions ↗","查这组修订记录 ↗"),prefix+"evidence/#revisions?"+filters);
      history.className = "rd-revisions";
      history.target = "_blank";
      history.rel = "noopener noreferrer";
    }
    versionPanel(info,row,latest);
    const actions = put(el,"div","","rd-actions");
    if (latest) {
      const a = link(actions,t("Open report ↗","查看报告 ↗"),latest.url);
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    if (["updated","revised","metadata"].includes(status)) {
      const reviewed = t("Mark reviewed", "标记已核对");
      button(actions,reviewed, () => {
        if (!confirm(zh ? "将 " + pairName(row) + " 的当前日期和版本设为下次对比基准？" :
          "Use this date and run ID as the new reference for " + pairName(row) + "?")) return;
        if (commit(S.upsert(items,latest),t("Reference updated for ","已更新对照基准 · ")+pairName(row))) $("list-head").focus();
      },"rd-confirm");
    }
    button(actions,t("Remove","移除"), () => {
      if (!confirm(t("Remove this report? ","移除这份报告？ ")+pairName(row))) return;
      const remaining = items.filter(item=>S.key(item)!==id);
      if (commit(remaining, t("Removed ","已移除 ")+pairName(row))) $("list-head").focus();
    },"rd-remove");
  }

  function draw() {
    const all = [...items].reverse().map(row=>{
      const id = S.key(row);
      const latest = catalog.get(id);
      return {id,row,latest,status:S.status(row,latest)};
    });
    const changed = all.filter(item=>reviewable(item.status));
    $("all").querySelector("span").textContent = all.length;
    $("changed").querySelector("span").textContent = changed.length;
    $("changed").setAttribute("aria-pressed", String(changesOnly));
    $("all").setAttribute("aria-pressed", String(!changesOnly));
    $("list").replaceChildren();
    const visible = changesOnly ? changed : all;
    if (visible.length) {
      visible.sort((a,b)=>Number(reviewable(b.status))-Number(reviewable(a.status))).forEach(savedRow);
    } else {
      const empty = put($("list"),"div","","rd-empty");
      if (mode === "corrupt") {
        put(empty,"strong",t("No saved items can be shown safely.", "无法可靠读取已存报告。"));
      } else if (!items.length) {
        put(empty,"strong",t("Start with one report", "从保存第一份报告开始"));
        put(empty,"p",t("Choose a strategy and market above. Saving keeps its last observation and version here, ready for your next visit.",
          "在上方选择策略和品种。保存后，下次访问即可对照当时的观测日期和版本。"));
      } else {
        put(empty,"strong",t("No changed daily records to review.", "没有待核对的逐日记录变化。"));
        button(empty,t("View all reports","查看全部"),()=>{changesOnly=false;draw();});
      }
    }
    $("clear").disabled = $("export").disabled = !items.length;
    $("file").disabled = mode === "corrupt";
    $("transfer").hidden = mode === "corrupt";
    showPick();
  }

  function exportList() {
    if (!items.length || !fresh()) return;
    const file = new Blob([S.exportList(items)], { type:"application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = "quant-arena-research-list.json";
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }

  async function preview(file) {
    cancelPreview();
    if (!file || mode === "corrupt") return;
    const token = requestId;
    try {
      if (!file.size || file.size > S.LIST_BYTES || !/\.json$/i.test(file.name)) throw new Error("invalid");
      const bytes = await file.arrayBuffer();
      if (token !== requestId) return;
      if (bytes.byteLength !== file.size) throw new Error("invalid");
      const pairs = S.readList(new TextDecoder("utf-8", {fatal:true}).decode(bytes));
      const existing = new Set(items.map(S.key));
      let kept = 0, absent = 0;
      for (const pair of pairs) {
        const id = S.key(pair);
        if (existing.has(id)) kept++;
        else if (!catalog.has(id)) absent++;
        else pending.push(catalog.get(id));
      }
      if (pending.length + items.length > S.LIMIT) {
        cancelPreview(t("The list would exceed 50 reports. Remove some items first.", "合并后会超过 50 份报告，请先移除部分条目。"));
        return;
      }
      $("import-status").textContent = zh ? `新增 ${pending.length} 份，已有 ${kept} 份，当前不可用 ${absent} 份。尚未写入。` :
        `${pending.length} to add, ${kept} already saved, ${absent} unavailable. Nothing added yet.`;
      for (const row of pending) put($("additions"),"li",pairName(row)+" · "+row.through);
      $("pending").hidden = !pending.length;
    } catch {
      if (token === requestId) cancelPreview(t("Choose a valid JSON list exported from this desk, up to 8 KiB.",
        "请选择从研究台导出的有效 JSON 清单，文件上限为 8 KiB。"));
    }
  }

  try {
    readCatalog();
  } catch {
    problem(t("No verified directory is available. Your saved list was not changed.", "当前没有可核验的目录。已存清单未更改。"));
    return;
  }
  readSaved();
  arrive();
  draw();
  $("ready").hidden = false;
  function changed() { $("arrival").hidden = true; note(); }
  $("strategy").onchange = () => { changed(); selectStrategy(); };
  $("market").onchange = () => { changed(); showPick(); };
  $("save").onclick = () => {
    const row = current();
    if (!row || items.length >= S.LIMIT || items.some(item=>S.key(item)===S.key(row))) return;
    changesOnly = false;
    commit(S.upsert(items,row), t("Saved ","已保存 ")+pairName(row));
  };
  $("all").onclick = () => { changesOnly = false; draw(); };
  $("changed").onclick = () => { changesOnly = true; draw(); };
  $("export").onclick = exportList;
  $("file").onchange = () => preview($("file").files[0]);
  $("cancel").onclick = () => cancelPreview(t("Import cancelled.", "已取消导入。"));
  $("apply").onclick = () => {
    if (!pending.length || !fresh()) return;
    const next = pending.reduce((rows,item)=>S.upsert(rows,item),items);
    changesOnly = false;
    commit(next,t("Reports added. Existing versions were retained.", "已导入新报告，旧的对照基准保持不变。"));
  };
  $("clear").onclick = () => {
    if (!items.length || !confirm(t("Clear all reports saved on this desk?", "清除本研究台的全部已存报告？"))) return;
    changesOnly = false;
    commit([],t("List cleared.", "清单已清空。"));
  };
  window.addEventListener("hashchange",()=>{ cancelPreview(); note(); arrive(); });
  function sync() {
    if (mode !== "memory") fresh();
  }
  window.addEventListener("storage",event=>{ if (event.key === S.KEY || event.key === null) sync(); });
  window.addEventListener("pageshow",event=>{ if (event.persisted) sync(); });
})();
