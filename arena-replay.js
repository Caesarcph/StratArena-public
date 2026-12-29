(() => {
  "use strict";
  const box = document.querySelector("#model-match");
  if (!box) return;
  const zh = document.documentElement.lang.startsWith("zh");
  const t = (en, cn) => zh ? cn : en;
  const pct = n => (n > 0 ? "+" : "") + (n * 100).toFixed(2) + "%";
  const colors = ["#62e4be", "#ffb767", "#83afff", "#d4a2ff", "#ff8096", "#a5b4c7"];
  const get = sel => box.querySelector(sel);
  const json = async url => {
    const r = await fetch(url);
    if (!r.ok) throw new Error("Unavailable");
    return r.json();
  };
  const market = get(".am-market"), fee = get(".am-fee"), panel = get(".am-panel");
  const msg = get(".am-status"), range = get("input");
  const threshold = get(".am-threshold");
  let history, match, serial = 0, season, a = 0, b = 1;
  const names = () => [...match.frozen.map(x => x.name), "QA Neural", "QA Analog", t("QA Council", "QA 四方投票"), t("Buy & hold", "买入持有")];
  const signal = x => x ? t("Long", "持有") : t("Cash", "空仓");
  const dot = i => '<i style="background:' + colors[i] + '"></i>';
  function draw() {
    const end = Number(range.value);
    const paths = match.accounts(Number(fee.value)).map(x => x.slice(0, end + 1));
    const labels = names();
    const diff = paths[a][end] - paths[b][end];
    get("output").textContent = match.dates[end];
    get(".am-days span:first-child").textContent = match.dates[0];
    get(".am-days span:last-child").textContent = match.dates[end];
    get(".am-diff").textContent = (diff > 0 ? "+" : "") + (diff * 100).toFixed(2) + t(" pp", " 个百分点");
    const lines = [a, b, 5].filter((v, i, all) => all.indexOf(v) === i);
    const values = lines.flatMap(i => paths[i]);
    const high = Math.max(1.002, ...values), low = Math.min(.998, ...values);
    const y = n => 12 + 176 * (high - n) / (high - low);
    const x = i => 8 + 784 * i / Math.max(end, 1);
    get("svg").innerHTML = '<path stroke="#94a3b8" stroke-dasharray="3 6" d="M8 ' + y(1) + 'H792"/>' +
      lines.reverse().map(i => {
        const points = paths[i].map((v, j) => x(j) + "," + y(v)).join(" ");
        return '<polyline fill="none" stroke="' + colors[i] + '" stroke-width="' + (i === 5 ? 1.5 : 3) +
          '" vector-effect="non-scaling-stroke" points="' + points + '"/><circle fill="' + colors[i] +
          '" cx="' + x(end) + '" cy="' + y(paths[i][end]) + '" r="4"/>';
      }).join("");
    get(".am-hi").textContent = pct(high - 1);
    get(".am-lo").textContent = pct(low - 1);
    const decisions = [...match.frozen.map(r => r.votes[end] + "/6"),
      signal(match.net[end]) + " · " + match.scores[end].toFixed(3),
      signal(match.memory[end]) + " · " + match.matches[end] + "/12",
      signal(match.council[end]) + " · " + match.votes[end] + "/4", "—"];
    get("tbody").replaceChildren();
    paths.forEach((p, i) => {
      let peak = 1, dd = 0;
      for (const v of p) { peak = Math.max(peak, v); dd = Math.min(dd, v / peak - 1); }
      const row = get("tbody").insertRow();
      if (i === a || i === b) row.className = "am-active";
      const title = row.insertCell();
      title.innerHTML = dot(i);
      title.append(labels[i]);
      for (const v of [pct(p[end] - 1), pct(dd), decisions[i]]) row.insertCell().textContent = v;
    });
    const invested = match.council.slice(0, end).reduce((sum, target) => sum + target, 0);
    get(".am-exposure").textContent = t("QA Council · ", "四方投票 · ") + threshold.value + t(" votes required · ", " 票门槛 · ") +
      (invested ? invested + t(" closes invested", " 个收盘日持有仓位") : t("No position opened through this date", "截至当日尚未建仓"));
    const audit = get(".am-audit");
    audit.replaceChildren();
    for (const r of match.frozen) {
      const div = document.createElement("div");
      const head = document.createElement("strong");
      head.textContent = r.name + " · " + r.model;
      div.append(head);
      for (const rule of r.rules) {
        const line = document.createElement("span");
        line.textContent = (rule.targets[end] ? "● " : "○ ") + rule.name;
        div.append(line);
      }
      audit.append(div);
    }
    const split = match.frozen[0].votes[end] - match.frozen[1].votes[end];
    get(".am-note").textContent = split === 0 ? t("Both teams have the same long count.", "两队看多规则数量相同。") :
      match.frozen[split > 0 ? 0 : 1].name + t(" has more long votes. Gap: ", " 看多票更多，相差 ") + Math.abs(split) + t(" of 6.", " 票（每队六票）。");
  }
  function failed() {
    panel.hidden = true;
    msg.textContent = t("Aligned data unavailable. Try another market or see the receipts below.", "行情和赛季数据暂时无法对齐，请切换市场或查看下方回执。");
  }
  async function load() {
    const seq = ++serial;
    panel.hidden = true;
    msg.textContent = t("Matching market dates…", "正在对齐行情日期…");
    try {
      const symbol = market.value;
      const d = await json("/data/equity/" + encodeURIComponent(symbol.replace("=", "_")) + ".json");
      if (seq !== serial) return;
      if (d.symbol !== symbol) throw new Error("Market mismatch");
      history = d;
      match = arenaMatch.prepare(season, d, Number(threshold.value));
      range.max = match.dates.length - 1;
      range.value = range.max;
      msg.textContent = match.dates[0] + " → " + match.dates.at(-1) + " · " + match.dates.length + t(" closes", " 个收盘日");
      for (const [index, select] of [...box.querySelectorAll(".am-pick")].entries()) {
        select.replaceChildren(...names().map((n, i) => new Option(n, i)));
        select.value = index ? b : a;
        select.onchange = () => {
          const v = Number(select.value);
          if (index) { if (v === a) a = b; b = v; }
          else { if (v === b) b = a; a = v; }
          box.querySelectorAll(".am-pick").forEach((el, j) => el.value = j ? b : a);
          draw();
        };
      }
      draw();
      panel.hidden = false;
    } catch { if (seq === serial) failed(); }
  }
  threshold.onchange = () => {
    if (panel.hidden) return;
    match = arenaMatch.prepare(season, history, Number(threshold.value));
    draw();
  };
  range.oninput = draw;
  fee.onchange = () => { if (!panel.hidden) draw(); };
  get("button").onclick = () => {
    const n = match.dates.length, at = Number(range.value);
    for (let i = 1; i <= n; i++) {
      const j = (at + i) % n;
      if (match.frozen[0].votes[j] !== match.frozen[1].votes[j]) {
        range.value = j; draw(); return;
      }
    }
    get(".am-note").textContent = t("Long counts agree throughout.", "本期两队每日看多票数都相同。");
  };
  function start() {
    json("/data/ai_seasons.json").then(d => {
      season = d;
      market.replaceChildren(...d.markets.map(s => new Option(s, s)));
      market.onchange = load;
      return load();
    }).catch(failed);
  }
  // The price history is about 1 MB. Fetch it only when the reader gets near this section.
  if (typeof IntersectionObserver !== "function") return start();
  const near = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting)) return;
    near.disconnect();
    start();
  }, {rootMargin: "800px 0px"});
  // Until the daily league above is drawn, this section sits just below the first screen.
  const league = document.querySelector("#daily-league");
  if (!league || league.childElementCount) near.observe(box);
  else {
    const drawn = new MutationObserver(watch);
    const limit = setTimeout(watch, 6000);
    function watch() {
      drawn.disconnect();
      clearTimeout(limit);
      requestAnimationFrame(() => near.observe(box));
    }
    drawn.observe(league, {childList:true});
  }
})();
