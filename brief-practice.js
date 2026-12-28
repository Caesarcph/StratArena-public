// Fixed synthetic choices only. No prices, account access, URLs, events or remote data.
(() => {
  "use strict";

  const ISSUE = "2025-01-30";
  const VERSION = 1;
  const KEY = "qa:brief-practice:" + ISSUE + ":v" + VERSION;
  const CASES = ["mixed", "up", "down"];
  const DIRECTIONS = ["", "up", "flat", "down", "missing"];
  const MOVES = ["open-sp", "open-nd", "close-sp", "close-nd", "vix"];

  function classify(a, b) {
    if (!DIRECTIONS.includes(a) || !DIRECTIONS.includes(b)) throw new TypeError("Unknown direction");
    if (!a || !b) return "pending";
    if (a === "missing" || b === "missing") return "missing";
    return a === b && a !== "flat" ? a : "mixed";
  }

  function evaluate(pick, sp, nd, finalSp, finalNd) {
    if (!CASES.includes(pick)) throw new TypeError("Unknown hypothesis");
    const open = classify(sp, nd);
    const close = classify(finalSp, finalNd);
    let outcome;
    if (open === "pending" || close === "pending") outcome = "pending";
    else if (open === "missing" || close === "missing") outcome = "missing";
    else if (open !== pick) outcome = "untriggered";
    else outcome = close === pick ? "held" : "failed";
    return { open, close, outcome };
  }

  function decode(raw) {
    if (typeof raw !== "string" || raw.length > 256) return null;
    let value;
    try { value = JSON.parse(raw); } catch { return null; }
    if (!value || value.version !== VERSION || value.issue !== ISSUE || !CASES.includes(value.pick)
        || !Array.isArray(value.moves) || value.moves.length !== MOVES.length
        || !value.moves.every(move => DIRECTIONS.includes(move))) return null;
    if ((!value.moves[0] || !value.moves[1]) && value.moves.slice(2).some(Boolean)) return null;
    // Require our exact encoding, excluding additional keys or duplicate values.
    const checked = { version: VERSION, issue: ISSUE, pick: value.pick, moves: value.moves };
    return JSON.stringify(checked) === raw ? checked : null;
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { KEY, classify, evaluate, decode };
    return;
  }

  const date = document.querySelector(".static-hero time");
  if (!date || date.dateTime !== ISSUE + "T08:45:00-05:00") return;
  const blocks = ["open", "close"].map(stage => document.querySelector('[data-brief-practice="' + stage + '"]'));
  if (!blocks.every(node => node && node.hasAttribute("data-private-local") && node.dataset.bpIssue === ISSUE
      && node.dataset.bpVersion === String(VERSION))) return;

  const [start, end] = blocks;
  const cn = document.documentElement.lang.startsWith("zh");
  const t = (en, zh) => cn ? zh : en;
  const field = id => document.getElementById("bp-" + id);
  const pick = field("pick");
  const moves = MOVES.map(field);
  const lock = start.querySelector('[data-bp-action="lock"]');
  const next = start.querySelector('[data-bp-action="next"]');
  const notices = blocks.map(block => block.querySelector("[data-bp-notice]"));
  const notify = text => { for (const notice of notices) notice.textContent = text; };
  const memoryOnly = t("Storage unavailable. Practice in this tab only.", "无法使用本机存储，可在当前页面练习。");
  const names = {
    mixed: t("Mixed or flat", "分化或持平"),
    up: t("Both higher", "两者同涨"),
    down: t("Both lower", "两者同跌"),
    missing: t("Missing data", "缺数据"),
    pending: t("Not entered", "待填写")
  };
  const rules = {
    mixed: t("Opposite moves or either index flat count as mixed.", "一涨一跌或任一持平，都符合分化情景。"),
    up: t("Both indices must be above their own previous closes.", "两项指数都须高于各自前收。"),
    down: t("Both indices must be below their own previous closes.", "两项指数都须低于各自前收。")
  };
  const explanations = {
    held: [t("Case held", "情景维持"), t("Both checks matched the case you locked.", "两次观察均符合你固定的情景。")],
    failed: [t("Case invalidated", "情景失效"), t("The open matched, but the close no longer met the rule.",
      "盘初已触发，收盘时不再满足同一条件。")],
    untriggered: [t("Case never triggered", "情景未触发"), t("The open did not match. The close cannot change that first check.",
      "盘初未触发。即使收盘符合假设，也不能补记盘初触发。")],
    missing: [t("Cannot verify", "无法核验"), t("At least one index reading is missing. Do not score this exercise.",
      "至少一项指数读数缺失，本次不判定情景成败。")],
    pending: [t("Waiting for the close", "等待收盘复核"), t("Choose a move for each index at 16:00 ET.",
      "请选择两项指数在美东 16:00 的涨跌。")]
  };
  let locked = "";
  let storageBlocked = false;

  function result(block, label, detail) {
    block.querySelector("[data-bp-heading]").textContent = label;
    block.querySelector("[data-bp-detail]").textContent = detail;
  }

  function render() {
    const reading = locked ? evaluate(locked, ...moves.slice(0, 4).map(node => node.value)) : null;
    const ready = reading && reading.open !== "pending";
    pick.disabled = Boolean(locked);
    lock.disabled = Boolean(locked) || !pick.value;
    lock.textContent = locked ? t("Locked", "已固定") : t("Lock case", "固定假设");
    start.querySelector("fieldset").disabled = !locked;
    end.querySelector("fieldset").disabled = !ready;
    next.disabled = !ready;
    for (const block of blocks) block.querySelector('[data-bp-action="save"]').disabled = !locked;

    const prompt = t("Lock your case first, then fill in both 10:30 ET moves.",
      "先固定盘前假设，再选择美东 10:30 两项指数的涨跌。");
    if (!ready) {
      result(start, locked ? t("Waiting for the open", "等待盘初观察") : t("Before the open", "盘前"),
        locked ? t("Choose both moves. Use Missing only when a reading is unavailable.",
          "请选择两项涨跌。只有缺少读数时才选「缺数据」。") : prompt);
      end.querySelector("[data-bp-recap]").textContent = "";
      result(end, t("Complete the opening check", "先完成盘初观察"), prompt);
      return;
    }
    const morning = reading.open === "missing" ? t("Cannot verify", "无法核验")
      : reading.open === locked ? t("Case triggered", "情景已触发") : t("Case not triggered", "情景未触发");
    result(start, "10:30 ET · " + names[reading.open], morning + t(". ", "。") + rules[locked]);
    end.querySelector("[data-bp-recap]").textContent =
      "08:45 ET · " + names[locked] + " / 10:30 ET · " + names[reading.open] + " · " + morning;
    const [heading, detail] = explanations[reading.outcome];
    const summary = reading.close === "pending" ? "" : "16:00 ET · " + names[reading.close] + t(". ", "。");
    result(end, heading, summary + detail);
  }

  function focusBlock(block) {
    const heading = block.querySelector("h3");
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "start" });
  }

  function save() {
    const raw = JSON.stringify({ version: VERSION, issue: ISSUE, pick: locked, moves: moves.map(node => node.value) });
    if (!decode(raw)) return;
    try {
      localStorage.setItem(KEY, raw);
      storageBlocked = false;
      notify(t("Saved in this browser. Reopen this sample to continue. Save again after changes.",
        "已保存在当前浏览器。下次打开本样刊可继续，修改后请再次保存。"));
    } catch {
      storageBlocked = true;
      notify(t("Save unavailable. Keep practicing in this tab. A previous save may remain.",
        "本机保存失败，可在当前页面继续练习。上次保存的副本可能仍在。"));
    }
  }

  function clear() {
    if (!window.confirm(t("Clear this exercise and its saved choices on this device?",
      "清除本次练习和这台设备上保存的练习选项？"))) return;
    let message = t("Cleared. Choose another case.", "已清除，可以换一种情景。");
    try {
      localStorage.removeItem(KEY);
      storageBlocked = false;
    } catch {
      storageBlocked = true;
      message = t("Cleared this tab. The browser could not remove a saved copy.",
        "已清空当前页面。浏览器不允许删除本机副本。");
    }
    locked = pick.value = "";
    for (const move of moves) move.value = "";
    render();
    notify(message);
    pick.focus();
  }

  function changed() {
    render();
    notify(storageBlocked ? memoryOnly : t("Changes are only in this tab. Save to resume later.",
      "修改仅在当前页面有效，保存后下次可继续。"));
  }

  pick.addEventListener("change", render);
  lock.addEventListener("click", () => {
    if (locked || !CASES.includes(pick.value)) return;
    locked = pick.value;
    changed();
    moves[0].focus();
  });
  moves.forEach((move, i) => move.addEventListener("change", () => {
    if (i < 2 && (!moves[0].value || !moves[1].value)) {
      for (const later of moves.slice(2)) later.value = "";
    }
    changed();
  }));
  next.addEventListener("click", () => focusBlock(end));
  end.querySelector('[data-bp-action="back"]').addEventListener("click", () => focusBlock(start));
  for (const block of blocks) {
    block.querySelector('[data-bp-action="save"]').addEventListener("click", save);
    block.querySelector('[data-bp-action="clear"]').addEventListener("click", clear);
  }

  try {
    const previous = localStorage.getItem(KEY);
    const restored = decode(previous);
    if (restored) {
      locked = pick.value = restored.pick;
      moves.forEach((node, i) => { node.value = restored.moves[i]; });
      notify(t("Resumed in this browser. Save again after changes.", "已恢复本机练习。修改后请再次保存。"));
    } else if (previous !== null) {
      notify(t("Saved choices were incompatible and were ignored.", "本机记录与本练习不兼容，已忽略。"));
    }
  } catch {
    storageBlocked = true;
    notify(memoryOnly);
  }
  render();
  for (const block of blocks) block.hidden = false;
})();

// The release calendar is independent of the historical exercise and its local state.
(() => {
  "use strict";
  if (typeof document==="undefined") return;
  const panel=document.getElementById("releases");
  if(!panel?.classList.contains("qa-bls"))return;
  const zh=document.documentElement.lang.startsWith("zh");
  const series=panel.querySelector("#bls-series"),month=panel.querySelector("#bls-month");
  const zone=panel.querySelector("#bls-zone"),save=panel.querySelector("button.button");
  const rows=[...panel.querySelectorAll("li[data-series]")];
  const labels={empsit:"Employment Situation",cpi:"CPI",ppi:"PPI",jolts:"JOLTS"};
  const feed=panel.querySelector("#bls-feed"),copy=panel.querySelector("#bls-copy"),notice=panel.querySelector("#bls-copied");
  let copyTicket=0;
  if(feed&&copy&&notice){
    copy.hidden=false;
    copy.onclick=async()=>{
      const ticket=++copyTicket;
      const address=feed.value;
      try{
        await navigator.clipboard.writeText(address);
        if(ticket===copyTicket)notice.textContent=zh?"已复制":"Copied";
      }catch{
        if(ticket!==copyTicket)return;
        feed.focus();
        feed.select();
        notice.textContent=zh?"已选中地址，请手动复制。":"Address selected. Copy it manually.";
      }
    };
  }
  let shown=[];
  function update(){
    if(feed&&notice&&(series.value==="all"||Object.hasOwn(labels,series.value))){
      const address="https://quantarenas.com/data/bls-calendar/"+series.value+"-2027.ics";
      if(feed.value!==address){
        copyTicket++;
        feed.value=address;
        notice.textContent="";
      }
    }
    const local=zone.value==="local"?Intl.DateTimeFormat().resolvedOptions().timeZone:zone.value;
    const fmt=new Intl.DateTimeFormat("en-CA",{timeZone:local,year:"numeric",month:"2-digit",day:"2-digit",
      hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
    const now=Date.now();
    shown=[];
    for(const row of rows){
      const time=row.querySelector("time"),stamp=Date.parse(time.dateTime);
      const selected=series.value==="all"||row.dataset.series===series.value;
      const dated=month.value==="all"||(month.value==="next"?stamp>=now&&shown.length<6:row.dataset.month===month.value);
      row.hidden=!(selected&&dated);
      if(row.hidden)continue;
      const parts=Object.fromEntries(fmt.formatToParts(stamp).map(p=>[p.type,p.value]));
      time.textContent=parts.year+"-"+parts.month+"-"+parts.day+"  "+parts.hour+":"+parts.minute;
      shown.push(row);
    }
    panel.querySelector(".bls-count").textContent=shown.length?
      (zh?"共 "+shown.length+" 场":shown.length+" scheduled")+" · "+local:
      (zh?"此范围没有排期，请切换月份或查看全年。":"No events in this view. Choose another month or all of 2027.");
    save.disabled=!shown.length;
  }
  for(const control of [series,month,zone])control.onchange=update;
  save.onclick=()=>{
    update();
    if(!shown.length)return;
    const {stamp:updated,sequence}=panel.dataset;
    if(!/^\d{8}T\d{6}Z$/.test(updated)||!/^\d{1,9}$/.test(sequence))return;
    const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Quant Arena//BLS schedules//EN","CALSCALE:GREGORIAN"];
    for(const row of shown){
      const {series:id,period}=row.dataset;
      const stamp=row.querySelector("time").dateTime;
      if(!Object.hasOwn(labels,id)||!/^202[67]-\d\d$/.test(period)||!/^2027-\d\d-\d\dT\d\d:\d\d:00Z$/.test(stamp))return;
      lines.push("BEGIN:VEVENT","UID:bls-"+id+"-"+period+"@quantarenas.com",
        "DTSTAMP:"+updated,"SEQUENCE:"+sequence,"DTSTART:"+stamp.replace(/[-:]/g,""),
        "SUMMARY:US BLS - "+labels[id]+" ("+period+")",
        "URL:https://www.bls.gov/schedule/news_release/"+id+".htm","END:VEVENT");
    }
    lines.push("END:VCALENDAR","");
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([lines.join("\r\n")],{type:"text/calendar;charset=utf-8"}));
    a.download="Quant-Arena-BLS-2027.ics";
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  };
  update();
  panel.querySelector(".bls-controls").hidden=save.hidden=false;
  window.addEventListener("pageshow",update);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)update();});
})();

(function(){
  "use strict";
  if(typeof document==="undefined")return;
  const box=document.querySelector("#release-history");
  if(!box)return;
  const history=JSON.parse(box.dataset.history),zh=box.lang==="zh";
  const series=box.querySelector("#history-series"),market=box.querySelector("#history-market");
  const pct=x=>x===null?"—":x.toFixed(x!==0&&Math.abs(x)<.005?3:2)+"%";
  function draw(){
    const group=history[series.value],{rows,base,n}=group[market.value];
    const days=rows.map(row=>row[1]).filter(Number.isFinite);
    const moves=days.map(Math.abs).sort((a,b)=>a-b);
    const count=moves.length,mid=Math.floor(count/2);
    const typical=count?(moves[mid]+moves[Math.floor((count-1)/2)])/2:null;
    const up=days.filter(x=>x>0).length;
    const summary=box.querySelector(".history-summary");
    summary.replaceChildren();
    for(const [title,value] of [
      [zh?"发布日":"Release days",pct(typical)],
      [zh?"其他日期":"Other days",pct(base)]
    ]){
      const item=document.createElement("div"),strong=document.createElement("strong");
      strong.textContent=value;
      item.append(title,strong);
      summary.append(item);
    }
    const note=document.createElement("small");
    note.textContent=zh?`发布日有效样本 ${count}/${rows.length}，其中 ${up} 天上涨。其他日期共 ${n} 天。`:
      `${count} of ${rows.length} releases matched, ${up} positive. Other days covered ${n} sessions.`;
    summary.append(note);
    const body=box.querySelector("tbody");
    body.replaceChildren();
    for(let i=rows.length-1;i>=0;i--){
      const row=body.insertRow();
      row.insertCell().textContent=group.dates[i];
      for(const x of rows[i])row.insertCell().textContent=pct(x);
    }
  }
  series.onchange=market.onchange=draw;
  window.addEventListener("pageshow",draw);
  draw();
  box.querySelector(".history-body").hidden=false;
})();
