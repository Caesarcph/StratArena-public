// Public, synthetic-only replay. No account requests, file APIs, storage or user data.
(() => {
  "use strict";
  const demo = document.getElementById("demo");
  if (!demo || !window.QAReplay) return;
  const zh = document.documentElement.lang.startsWith("zh");
  const find = selector => demo.querySelector(selector);
  const canvas = find("canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const original = [128, -87, -34, -43, 118, 43, -12, 86, -22, 168, -68, 38];
  const config = { method: "bootstrap", capital: 10000, seed: 42, trials: 1000, trades: original };
  const choices = [...demo.querySelectorAll("button[data-floor]")];
  const floors = choices.map(button => Number(button.dataset.floor));
  if (floors.length !== 3) return;
  const runs = floors.map(floor => window.QAReplay.simulate({ ...config, floor }));
  const fmt = n => n.toLocaleString("en-US");
  let current = 0;
  function plot(i) {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(200, canvas.clientWidth);
    const height = canvas.clientHeight;
    if (!height) return;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.scale(ratio, ratio);
    const left = 7, right = width - 58;
    const x = pos => left + (right - left) * pos / original.length;
    const y = amount => 12 + (height - 38) * (10800 - amount) / 1400;
    ctx.font = "11px system-ui";
    ctx.textBaseline = "middle";
    for (const level of [10500,10000,9500]) {
      ctx.fillStyle = "#afceca";
      if (Math.abs(level - floors[i]) > 110) ctx.fillText(fmt(level), right + 8, y(level));
      ctx.fillStyle = "rgba(207,238,233,.16)";
      ctx.fillRect(left, y(level), right - left, 1);
    }
    const floor = floors[i];
    ctx.fillStyle = "rgba(248,164,88,.09)";
    ctx.fillRect(left, y(floor), right - left, y(9400) - y(floor));
    ctx.beginPath();
    ctx.rect(left - 2, 0, right - left + 4, height - 22);
    ctx.save();
    ctx.clip();
    const line = (path, color, thickness) => {
      ctx.lineWidth = thickness;
      ctx.strokeStyle = color;
      ctx.beginPath();
      path.forEach((value, j) => j ? ctx.lineTo(x(j), y(value)) : ctx.moveTo(x(j), y(value)));
      ctx.stroke();
    };
    for (const path of paths) line(path, Math.min(...path) <= floor ? "#ffc18b75" : "#83cace49", 1.2);
    line(balances, "#b4ffda", 2.7);
    ctx.restore();
    ctx.setLineDash([5, 3]);
    line([floor, ...original.map(() => floor)], "#ffb977", 1.7);
    ctx.setLineDash([]);
    ctx.font = "bold 12px system-ui";
    ctx.fillStyle = "#ffc58c";
    ctx.fillText(fmt(floor), right + 8, y(floor));
    ctx.fillStyle = "#b4ffda";
    ctx.beginPath();
    ctx.arc(right, y(balances.at(-1)), 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillText(fmt(balances.at(-1)), right + 8, y(balances.at(-1)));
    ctx.font = "11px system-ui";
    ctx.fillStyle = "#c0d8d4";
    ctx.fillText(zh ? "起点" : "Start", left, height - 7);
    ctx.textAlign = "right";
    ctx.fillText(zh ? "第 12 笔" : "Trade 12", right, height - 7);
  }
  const accumulate = (trades) => {
    const result = [config.capital];
    for (const net of trades) result.push(result.at(-1) + net);
    return result;
  };
  const balances = accumulate(original);
  // First 24 bootstrap draws (base-12 indices into the example). The parity test
  // regenerates these from seed 42. All hit counts use the complete replay above.
  const draws = [
    "75a82637a52a", "83268705a070", "3029602a5935", "006727238a62", "330788b1b5b1", "10457a08b382",
    "691b6a564738", "35a8ba563183", "9a1591b28824", "17427a3941a4", "087aa2752088", "33402b6b1263",
    "455844a35767", "233382283130", "62548a951a6a", "a5179246b5aa", "8002689b97aa", "745a84b73a14",
    "0178ba581310", "356899276555", "533163667510", "1b0a56190428", "61b979696201", "03886b044396"
  ];
  const paths = draws.map(row => accumulate([...row].map(k => original[parseInt(k, 12)])));
  function display(i) {
    current = i;
    const { hits, trials } = runs[i];
    for (const [index, button] of choices.entries()) {
      button.setAttribute("aria-pressed", String(index === i));
    }
    const floor = fmt(floors[i]);
    find("[data-rate]").textContent = (100 * hits / trials).toFixed(1) + "%";
    find("[data-hit-count]").textContent = zh ?
      `${fmt(trials)} 条路径中有 ${hits} 条触及或跌破 ${floor}` :
      `${hits} of ${fmt(trials)} paths touched or fell below ${floor}`;
    canvas.setAttribute("aria-label", zh ?
      `原顺序从 10,000 升至 10,315。虚线为 ${floor}。展示前 24 条抽样路径。` :
      `Original order from 10,000 to 10,315. Dashed floor at ${floor}. First 24 sampled paths shown.`);
    plot(i);
  }
  for (const [index, button] of choices.entries()) {
    button.addEventListener("click", () => display(index));
    button.disabled = false;
  }
  demo.classList.add("is-ready");
  display(0);
  if ("ResizeObserver" in window) new ResizeObserver(() => plot(current)).observe(canvas);
  else window.addEventListener("resize", () => plot(current));
})();

// Only fixed summaries are public. Adjust costs without fitting a different pair.
(() => {
  "use strict";
  const root = document.getElementById("ea-demo");
  if (!root) return;
  const zh = document.documentElement.lang.startsWith("zh");
  const rules = Array.from(root.querySelectorAll("[data-ea-rule]"));
  const costs = Array.from(root.querySelectorAll("[data-ea-cost]"));
  let choice = rules[0], fee = 2;
  function draw() {
    const d = choice.dataset;
    const train = Number(d.trainNet) - (fee - 2) * Number(d.trainCount);
    const test = Number(d.testNet) - (fee - 2) * Number(d.testCount);
    const set = (name,value) => { root.querySelector("[data-ea-"+name+"]").textContent = value; };
    const signed = n => n < 0 ? "−"+Math.abs(n) : (n ? "+" : "")+n;
    for (const button of rules) button.setAttribute("aria-pressed",String(choice===button));
    for (const button of costs) button.setAttribute("aria-pressed",String(fee===Number(button.dataset.eaCost)));
    set("pair",choice.textContent+" · "+(zh ? "回看 "+d.lookback+" 根，持有 "+d.hold+" 根" : d.lookback+" bars back, hold "+d.hold));
    set("nt",d.trainCount+(zh?" 笔":" trades"));
    set("nv",d.testCount+(zh?" 笔":" trades"));
    for (const [part,amount] of [["train",train],["test",test]]) {
      set(part,signed(amount));
      root.querySelector("[data-ea-"+part+"]").classList.toggle("et-loss",amount<0);
    }
    const summary = test < 0 && train > 0 ?
      (zh ? "训练盈利，检验亏损。" : "The training gain turned into a holdout loss.") :
      test > 0 ? (zh ? "检验期仍盈利，样本只包含 "+d.testCount+" 笔交易。" :
        "The holdout stayed positive across just "+d.testCount+" trades.") :
      (zh ? "两段都没有盈利。" : "Neither window was profitable.");
    set("verdict",(zh ? "往返成本 "+fee+" 格。" : "Round-trip cost of "+fee+" ticks. ")+summary);
  }
  for (const button of rules) button.onclick = () => { choice=button; draw(); };
  for (const button of costs) button.onclick = () => { fee=Number(button.dataset.eaCost); draw(); };
  draw();
  root.querySelector(".et-inputs").hidden=false;
})();

// The three four-asset allocations come from the published synthetic report fixture.
(() => {
  "use strict";
  const panel = document.getElementById("portfolio-preview");
  if (!panel) return;
  const asset = panel.querySelector("#pt-asset");
  const move = panel.querySelector("#pt-move");
  const reset = panel.querySelector("button");
  const rows = [...panel.querySelectorAll(".pt-method")];
  if (!asset || !move || !reset || rows.length !== 3) return;
  const targets = [
    [0.25, 0.25, 0.25, 0.25],
    [0.4, 0.3280938731677518, 0.1585692299243752, 0.11333689690787312],
    [0.4, 0.2740906351061838, 0.1797992536110101, 0.1461101112828062]
  ];
  function update() {
    panel.querySelector("output").value = move.value + "%";
    move.setAttribute("aria-valuetext", move.value + "%");
    rows.forEach((row,i) => {
      const weight = targets[i][asset.selectedIndex];
      const loss = 5 + weight * (move.valueAsNumber - 5);
      row.querySelector("strong").textContent = "−" + loss.toFixed(2) + "%";
      row.querySelector("span").textContent = asset.value + " · " + (weight * 100).toFixed(2) + "%";
      row.querySelector("meter").value = loss;
    });
  }
  asset.disabled = move.disabled = reset.disabled = false;
  move.addEventListener("input", update);
  asset.addEventListener("change", update);
  reset.addEventListener("click", () => {
    asset.selectedIndex = 0;
    move.value = "20";
    update();
  });
  update();
})();

// Synthetic 600-bar checkpoint. Each tuple is closed trades, net ticks, realized drawdown.
(() => {
  "use strict";
  const root = document.querySelector("#ea-demo .et-retest");
  if (!root) return;
  const records = {
    "range-release":[20,6,[23,332,104],[10,215,75],[8,166,97],[7,21,99],[15,187,99]],
    "range-reclaim":[10,8,[10,164,35],[4,121,17],[3,19,23],[5,14,61],[8,33,82]],
    "mid-cross":[10,6,[13,421,29],[5,289,0],[5,172,47],[4,77,99],[9,249,99]],
    "impulse":[10,6,[22,103,195],[10,45,96],[8,53,110],[8,-55,107],[16,-2,147]],
    "inside-break":[25,8,[18,400,90],[4,46,5],[6,-7,53],[6,148,66],[12,141,66]],
    "mid-retest":[10,6,[10,163,91],[7,186,66],[4,-58,110],[3,113,9],[7,55,110]],
    "edge-turn":[10,3,[3,17,10],[4,21,27],[5,37,11],[3,-63,66],[8,-26,77]]
  };
  const zh = document.documentElement.lang.startsWith("zh");
  const select = root.querySelector("select"), button = root.querySelector("#et-reveal");
  const results = root.querySelector(".et-results");
  const labels = zh ? ["训练","留出检验","第 601–750 根","第 751–900 根","新增 300 根合计"] :
    ["Training","Holdout","Bars 601–750","Bars 751–900","All 300 new bars"];
  let step = 0;
  function draw() {
    const [look,hold,...windows] = records[select.value];
    root.querySelector(".et-settings").textContent = zh ? "回看 "+look+" 根 · 持有 "+hold+" 根" :
      "Lookback "+look+" · Hold "+hold+" bars";
    button.textContent = (zh ? ["查看前 150 根","查看后 150 根","从头查看"] :
      ["Reveal first 150 bars","Reveal final 150 bars","Start again"])[step];
    results.replaceChildren();
    const count = [2,3,5][step];
    for (const [i,[trades,net,dd]] of windows.slice(0,count).entries()) {
      const row = document.createElement("div");
      row.className = i===4 ? "et-row et-total" : "et-row";
      const name = document.createElement("span"), value = document.createElement("strong"), note = document.createElement("small");
      name.textContent = labels[i];
      value.textContent = (net>0?"+":"")+net+(zh?" 格":" ticks");
      if (net<0) value.className = "et-loss";
      note.textContent = trades+(zh?" 笔 · 最大回撤 ":" trades · Max drawdown ")+dd+(zh?" 格":" ticks");
      row.append(name,value,note);
      results.append(row);
    }
  }
  button.onclick = () => { step=(step+1)%3; draw(); };
  select.onchange = () => { step=0; draw(); };
  draw();
  root.hidden=false;
})();

// One invented vote, matching the member lab's threshold and opening fee.
(() => {
  "use strict";
  const trial=document.querySelector("#pro-cases [data-qa-case=team] .pro-vote");
  if(!trial)return;
  const zh=document.documentElement.lang.startsWith("zh");
  const voters=[["A",2,true],["B",1,false],["C",1,true]];
  let removed="A", change=-2;
  function draw(){
    for(const b of trial.querySelectorAll("[data-drop]"))
      b.setAttribute("aria-pressed",String(b.dataset.drop===removed));
    for(const b of trial.querySelectorAll("[data-move]"))
      b.setAttribute("aria-pressed",String(Number(b.dataset.move)===change));
    trial.querySelector("[data-reduced]").textContent=(zh?"移除 ":"Without ")+removed;
    const explanation={
      A:zh?"移除 A 后，两边各一票，团队空仓。":"Without A, the tied team stays in cash.",
      B:zh?"移除 B 后，剩余三票全部支持持有。":"Without B, all three remaining votes favor going long.",
      C:zh?"移除 C 后，持有票仍占三分之二，超过门槛。":"Without C, two of three votes still clear the threshold."
    };
    trial.closest("details").querySelector("p strong").textContent=explanation[removed];
    const cards=trial.querySelectorAll(".vote-results > div");
    for(const [index,card] of cards.entries()){
      let total=0,long=0;
      for(const [id,weight,hold] of voters){
        if(index && id===removed)continue;
        total+=weight;
        if(hold)long+=weight;
      }
      const held=long/total>=.6;
      const net=held?(.999*(1+change/100)-1)*100:0;
      card.querySelector("strong").textContent=(net>0?"+":"")+net.toFixed(2)+"%";
      card.querySelector("small").textContent=(zh?"持有票 ":"Long votes ")+long+"/"+total+" · "+
        (held?(zh?"持有":"Long"):(zh?"空仓":"Cash"));
    }
  }
  trial.addEventListener("click",event=>{
    const button=event.target.closest("button");
    if(!button)return;
    if(button.dataset.drop)removed=button.dataset.drop;
    else change=Number(button.dataset.move);
    draw();
  });
  draw();
  trial.hidden=false;
})();

// Public examples expose only the three labelled outcomes of each fixed fixture.
for(const trial of document.querySelectorAll("[data-case-trial]")){
  const buttons=trial.querySelectorAll("button[data-pair]");
  const cells=trial.querySelectorAll(".vote-results strong");
  function choose(button){
    const values=button.dataset.pair.split(",");
    trial.closest("details").querySelector("p strong").textContent=button.dataset.explanation;
    buttons.forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
    cells.forEach((cell,i)=>{cell.textContent=values[i];});
  }
  buttons.forEach(button=>button.onclick=()=>choose(button));
  choose(buttons[0]);
  trial.hidden=false;
}

// Only known example IDs can open a trial. Never pass visitor data to the demo.
(() => {
  function reveal(){
    if(!/^#case-(team|splits|diagnosis|weights|alerts|matrix|floors)$/.test(location.hash))return;
    const panel=document.getElementById(location.hash.slice(1));
    if(!panel?.matches("#pro-cases > details[data-qa-case]"))return;
    panel.open=true;
    requestAnimationFrame(()=>{
      if(!panel.open || location.hash!=="#"+panel.id)return;
      panel.querySelector("summary").focus({preventScroll:true});
      panel.scrollIntoView({block:"start",behavior:"instant"});
    });
  }
  window.addEventListener("hashchange",reveal);
  window.addEventListener("pageshow",reveal);
  reveal();
})();
// Filter static, verified links in place. Search terms never enter URLs or analytics.
(() => {
  const directory=document.getElementById("pro-directory");
  if(!directory)return;
  const zh=document.documentElement.lang.startsWith("zh");
  const search=directory.querySelector("input");
  const groups=Array.from(directory.querySelectorAll("[data-group]"));
  const links=Array.from(directory.querySelectorAll("[data-kind]"));
  const status=directory.querySelector(".pd-count");
  let category="start";
  function show(){
    const terms=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let n=0;
    links.forEach((link,i)=>{
      const inGroup=category==="all"||(category==="start"?i<4:link.dataset.kind===category);
      link.hidden=!inGroup||!terms.every(term=>link.dataset.terms.toLowerCase().includes(term));
      if(!link.hidden)n++;
    });
    for(const button of groups)button.setAttribute("aria-pressed",String(button.dataset.group===category));
    status.textContent=n?(zh?"显示 "+n+" / "+links.length+" 个入口":n+" of "+links.length+" shortcuts"):
      (zh?"没有匹配的入口，试试其他关键词或重置。":"No matches. Try another term or reset.");
  }
  for(const button of groups)button.onclick=()=>{
    category=button.dataset.group;search.value="";show();
  };
  search.oninput=()=>{category=search.value.trim()?"all":"start";show();};
  directory.querySelector(".pd-clear").onclick=()=>{category="start";search.value="";show();search.focus();};
  show();
  directory.querySelector(".pd-search").hidden=false;
  directory.querySelector(".pd-filters").hidden=false;
})();
