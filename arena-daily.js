(() => {
  "use strict";
  const root = document.getElementById("daily-league");
  if (!root) return;
  const zh = document.documentElement.lang.startsWith("zh");
  const t = (en, cn) => zh ? cn : en;
  const labels = {desk: t("QA Desk · Team", "QA Desk · 团队"), kronos: "Kronos", openai: "OpenAI", anthropic: "Claude", qwen: "Qwen", google: "Gemini", deepseek: "DeepSeek R1 · Distill", chronos: "Chronos", smol: "SmolLM2", grok: "Grok"};
  const pct = x => x !== 0 && Math.abs(x) < .00005 ? (x > 0 ? "0% < Δ < 0.005%" : "−0.005% < Δ < 0%") : (100 * x).toFixed(2) + "%";
  const el = (parent, tag, text, cls) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    parent.append(node);
    return node;
  };
  const markets = {
    "BTC-USD": [t("Crypto", "加密货币"), "BTC/USD", t("Coinbase Exchange · Daily candles, UTC.", "Coinbase Exchange · UTC 自然日。")],
    SPY: [t("US equities", "美股"), "SPY", t("S&P 500 ETF · US sessions, price return only.", "标普 500 ETF · 按美股交易日计算价格收益，不含分红。")],
    GLD: [t("Gold ETF", "黄金 ETF"), "GLD", t("Gold ETF · US sessions, not spot gold.", "SPDR 黄金 ETF · 按美股交易日计算，与现货金价有差异。")],
    "EURUSD=X": [t("Forex", "外汇"), "EUR/USD", t("Indicative FX closes · No volume. High/low include opening and closing quotes. Yahoo prices a currency date at its start, so a move shown up to 22 December took place on 21 December. This is the same for every model.", "外汇参考收盘价 · 无成交量，高低价范围包含开盘及收盘报价。雅虎的外汇价格是当天开始时的，所以标到 12 月 22 日的涨跌，其实发生在 12 月 21 日。所有模型都一样。")]
  };
  function deskView(parent, data, row) {
    const box = el(parent, "section", null, "dl-desk");
    box.id = "daily-team";
    const head = el(box, "div", null, "dl-head");
    const entry = row.entries.desk;
    const team = entry?.team;
    el(head, "h3", t("Team vs solo", "团队对战单模型"));
    const picker = el(head, "label", t("Opponent ", "选择对手 "));
    const rival = el(picker, "select");
    for (const [id, name] of Object.entries(labels)) {
      if (id !== "desk") rival.add(new Option(name, id));
    }
    rival.value = "openai";
    const stats = el(box, "div", null, "dt-stats");
    const summary = el(box, "p");
    function compare() {
      const match = globalThis.arenaPaired(data, rival.value);
      stats.replaceChildren();
      for (const [name, values] of [["QA Desk", match.desk], [labels[rival.value].split(" ·")[0], match.rival]]) {
        const card = el(stats, "div");
        el(card, "b", name);
        el(card, "strong", match.count ? pct(values.net) : "—");
        el(card, "span", match.count ? t("Max DD ", "最大回撤 ") + pct(values.drawdown) +
          " · " + t("Hits ", "命中 ") + values.correct + "/" + match.count : t("No shared results yet", "尚无共同结算"));
      }
      summary.textContent = match.count
        ? t("Shared results: ", "共同结算 ") + match.count + t(" · Different calls: ", " 场 · 分歧 ") +
          match.disagree + t(" · Team edge ", " 场 · 团队收益差 ") +
          ((match.desk.net - match.rival.net) * 100).toFixed(2) + t(" pp", " 个百分点")
        : t("Only completed rounds with both decisions count. No return is assigned before settlement.",
            "双方均有有效决策并完成结算后才计分。等待期间不显示收益。");
    }
    rival.onchange = compare;
    compare();
    const note = el(box, "details");
    el(note, "summary", t("How matched returns work", "同场成绩怎么算"));
    el(note, "p", t("All settled calls through ", "统计截至 ") + data.date +
      t(". The date picker changes the decision below, not this comparison. Both start in cash. A missing paired round resets both to cash. Each switch costs 0.10%. No forced exit at the end. The desk uses more inference calls.",
        " 的全部共同结算场次。上方日期仅切换下方决策。双方从空仓开始，遇到缺场一起退回现金，每次换仓扣 0.10%，最后不强制平仓。团队使用更多推理次数。"));
    const line = el(box, "div", null, "dl-head");
    el(line, "b", t("Team decision · ", "团队决策 · ") + row.date);
    el(line, "strong", team ? position(entry.action) : entry ? t("Absent", "缺席") : t("Before entry", "尚未参赛"),
      team ? "dl-" + entry.action : "");
    const roles = el(box, "div", null, "dt-roles");
    function position(action) {
      return action === "long" ? t("Long", "持有") : t("Cash", "空仓");
    }
    function stage(title, detail, verdict, reason) {
      const step = el(roles, "div");
      el(step, "small", title);
      el(step, "b", detail);
      if (verdict) el(step, "strong", verdict);
      if (reason) el(step, "p", reason);
    }
    stage(t("01  Research", "01  研究"), "Kronos · Chronos · DeepSeek",
      team ? ["kronos", "chronos", "deepseek"].map(k => position(team.signals[k].action)).join(" / ") : "",
      t("Path median, return forecast and directional signal.", "分别给出路径中位数、预期收益与方向信号。"));
    stage(t("02  Risk", "02  风控"), "Claude",
      team ? (team.risk.action === "long" ? t("Permitted", "放行") : t("Veto", "否决")) : "",
      team?.risk.reason || t("A veto forces cash.", "检查波动和回撤，否决时必须空仓。"));
    stage(t("03  Manager", "03  投资经理"), "OpenAI",
      team ? position(team.manager.action) : "",
      team?.manager.reason || t("Evaluates research, risk and fees.", "综合研究、风控与交易成本决定仓位。"));
    if (!entry) el(box, "p", t("The team starts with the Dec 20 BTC signal and Dec 21 ETF and FX signals. Earlier calls stay locked.",
      "团队从 12 月 20 日的 BTC 信号、12 月 21 日的 ETF 和外汇信号起参赛。更早的轮次已锁定。"));
    if (entry && !team) el(box, "p", absence(entry.status, "desk") + t(" No score for this round.", "本场不计分。"));
    const demo = el(box, "details", null, "dt-trial");
    el(demo, "summary", t("SPY rehearsal · outside standings", "SPY 试跑记录 · 不计分"));
    el(demo, "p", t("Using the Dec 18 candle, Kronos projected +0.126%, Chronos −0.103% and DeepSeek leaned long. Claude allowed discretion. The manager chose cash because fees and the negative mean outweighed the bullish evidence. Tested after the round was locked. No performance is attributed.",
      "使用 12 月 18 日收盘数据。Kronos 预测 +0.126%，Chronos 预测 −0.103%，DeepSeek 偏多。Claude 放行，经理认为负向预测和换仓成本抵消了看多依据，最终空仓。试跑在封盘后进行，不计入成绩。"));
  }

  function absence(status, key) {
    if (status === "not_entered") return t("Not yet in the league.", "本轮尚未加入联赛。");
    if (status === "unconfirmed") return t("Attempt recorded, but no reply was confirmed.", "有尝试记录，未确认收到回复。");
    if (status === "not_submitted") return t("No submission recorded before the deadline.", "截止前没有提交记录。");
    if (status === "late") return t("The reply arrived after the deadline.", "回复到达时已截止。");
    if (key === "grok") return t("No free provider connected.", "未接入免费通道。");
    return t("No eligible reply recorded.", "没有符合条件的回执。");
  }

  function replaceMatch(fragment){
    if(location.protocol==="file:")return;
    try{window.history.replaceState(window.history.state,"",fragment);}catch{ /* Embedded readers may deny navigation. */ }
  }

  function clearMatch(){
    if(location.hash.startsWith("#match/"))replaceMatch("#attendance");
  }

  function marketDuelsView(parent,snapshot,market,signal,state){
    const math=globalThis.arenaInsights;
    if(!math?.marketDuels)return;
    const box=el(parent,"details",null,"dx-market");
    box.id="market-duels";
    box.open=state.open;
    box.ontoggle=()=>{if(box.isConnected)state.open=box.open;};
    const summary=el(box,"summary",t("Two models across four markets","两款模型 · 四市场对照")+" · ");
    el(summary,"span",signal);
    const controls=el(box,"div",null,"dx-picks");
    const picks=["left","right"].map((side,i)=>{
      const field=el(controls,"label",i?t("Second model","模型乙"):t("First model","模型甲"));
      const pick=el(field,"select");
      for(const [key,label] of Object.entries(labels))pick.add(new Option(label,key));
      pick.value=state[side];
      pick.onchange=()=>{
        const other=i?"left":"right";
        if(pick.value===state[other])state[other]=state[side];
        state[side]=pick.value;
        draw();
        if(globalThis.arenaPaired?.watchlist)updateWatch();
      };
      return pick;
    });
    const link=el(box,"a",t("Link to this comparison","本次对照链接"));
    let report;
    const list=el(box,"div",null,"dx-grid");
    list.setAttribute("aria-live","polite");
    list.onclick=event=>{
      if(event.target.closest("a")&&!event.defaultPrevented&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey)
        replaceMatch(link.hash);
    };
    function draw(){
      const {left,right}=state;
      picks[0].value=left;picks[1].value=right;
      link.href="#duels/"+market+"/"+signal+"/"+left+"/"+right;
      if(location.hash.startsWith("#duels/"))replaceMatch(link.hash);
      list.replaceChildren();
      report=globalThis.arenaPaired?.duelReport?.(snapshot,signal,left,right,math);
      for(const m of report?.rows || math.marketDuels(snapshot,signal,left,right)){
        const card=el(list,"div",null,"dx-card");
        const top=el(card,"div",null,"dl-head");
        el(top,"strong",markets[m.symbol][1]);
        el(top,"small",m.asOf||"—");
        if(!m.shared){
          el(card,"p",m.asOf?t("No shared settlement","暂无共同结算"):t("No snapshot by this date","截至当日没有快照"));
          continue;
        }
        el(card,"p",t("Shared ","共同结算 ")+m.shared+t(" · Disagreed "," 场 · 分歧 ")+m.split+t(""," 场"));
        for(const [key,hits,wins] of [[left,m.firstHits,m.firstWins],[right,m.secondHits,m.secondWins]]){
          const line=el(card,"div",null,"dx-line");
          el(line,"span",labels[key]);
          el(line,"b",t("Hits ","命中 ")+hits+"/"+m.shared);
          el(line,"small",t("When split ","分歧时命中 ")+(m.split?wins+"/"+m.split:"—"));
          if(m.score){
            const book=key===left?m.score.first:m.score.second;
            el(line,"strong",t("Net ","净收益 ")+pct(book.net),"dx-net");
            el(line,"small",t("Max drawdown ","最大回撤 ")+pct(book.drawdown)+
              t(" · Switches "," · 换仓 ")+book.switches);
          }
        }
        el(card,"p",m.score?t("Matched long benchmark ","同场持有基准 ")+pct(m.score.benchmark.net):
          t("Matched returns unavailable","暂无同场收益"),"dx-benchmark");
        const split=m.score?.largest;
        if(split){
          const driver=el(card,"section",null,"dx-driver");
          el(driver,"strong",t("Largest split before costs","扣费前影响最大的分歧"));
          el(driver,"small",split.signal+" → "+split.settlement);
          const position=a=>a==="long"?t("Long","持有"):t("Cash","空仓");
          el(driver,"span",labels[left]+" · "+position(split.first)+" / "+labels[right]+" · "+position(split.second));
          el(driver,"b",t("Market ","标的 ")+pct(split.move)+" · "+labels[left]+" − "+labels[right]+" "+
            (split.difference>0?"+":"")+(split.difference*10000).toFixed(2)+t(" bp"," 基点"));
        }
        const href="#match/"+m.symbol+"/"+m.asOf+"/"+left+"/"+right+"/";
        const actions=el(card,"div",null,"dl-head");
        el(actions,"a",t("All rounds","全部同场")).href=href+"all";
        if(m.split)el(actions,"a",t("Disagreements","查看分歧")).href=href+"split";
      }
    }
    draw();
    el(box,"p",t("Each market stops at its last published signal on or before the selected date. Hits use shared settled calls only. Different calendars and small samples limit comparisons.",
      "各市场取所选日期及之前最后一个已公布信号日，只比较双方有效且已结算的方向判断。交易日历不同，小样本结果可能不稳定。"));
    el(box,"p",t("Largest split compares a single equal-size interval. Cash earns zero. 100 bp is one percentage point. Net account results above also reflect switching fees and compounding.",
      "最大分歧按单个等额区间计算，空仓收益为零，100 基点为 1 个百分点。上方账户净收益还计入换仓费用和复利。"));
    const method=el(box,"details");
    el(method,"summary",t("How matched returns work","同场模拟收益怎么算"));
    el(method,"p",t("Each account starts in cash. Only jointly settled calls earn market returns. The benchmark holds every shared interval. Gaps return all three to cash. Each switch costs 0.10%, including gap exits. No forced final sale. CSV returns and drawdowns are decimals. This replay does not change the official standings.",
      "三方均从现金开始，仅双方有效且已结算的区间计收益。基准在每个共同区间持有，缺场时三方回到现金。每次换仓扣 0.10%，缺场退出也扣费，末尾不强制平仓。CSV 收益和回撤使用小数。本回放不改变正式排名。"));
    const download=el(box,"button",t("Download comparison CSV","下载四市场对照 CSV"));
    download.type="button";
    download.className="dx-export";
    download.onclick=()=>{
      const csv=report?.csv || math.duelsCsv(snapshot,signal,state.left,state.right);
      const a=document.createElement("a");
      a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
      a.download="QA-markets-"+state.left+"-"+state.right+"-"+signal+".csv";
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    };
    if(!globalThis.arenaPaired?.watchlist)return;
    const watch=el(box,"section",null,"dx-watch");
    el(watch,"h4",t("Follow this pair in Pro","用 Pro 跟踪这组模型"));
    el(watch,"p",t("Save a free watchlist file. Import it in Pro to see new signals, reversals and newly settled calls since each market’s starting date.",
      "免费保存观察列表。在 Pro 导入后，按各市场的起始日期查看新增信号、方向变化和新结算的判断。"));
    const field=el(watch,"label",t("Start tracking","跟踪起点"));
    const depth=el(field,"select");
    depth.add(new Option(t("Selected cutoff","从所选截止日开始"),"0"));
    depth.add(new Option(t("Last 3 signals","包含最近最多 3 场信号"),"3"));
    const info=el(watch,"div",null,"dx-since");
    info.setAttribute("aria-live","polite");
    const actions=el(watch,"div",null,"dl-head");
    const save=el(actions,"button",t("Save watchlist JSON","保存观察列表 JSON"));
    save.type="button";
    const go=el(actions,"a",t("Pro sign-in · Watchlist →","Pro 登录 · 观察列表 →"));
    go.href="https://members.quantarenas.com/#tool=watch&lang="+(zh?"zh":"en");
    go.rel="noreferrer nofollow";
    const attribution=el(actions,"a",t("Pro · Explain the return gap →","Pro · 拆解收益差 →"));
    attribution.href="https://members.quantarenas.com/#tool=attribution&lang="+(zh?"zh":"en");
    attribution.rel="noreferrer nofollow";
    el(watch,"p",t("In Model return attribution, import this watchlist to compare the pair by trend and volatility. It uses the Pro cutoff date, independent of the watch start dates.",
      "在「模型收益归因」导入这份观察列表，可按趋势和波动率对比这组模型。采用 Pro 页所选截止日，不受观察起始日期限制。"));
    const status=el(watch,"small");
    status.setAttribute("role","status");
    el(watch,"p",t("Short histories use the earliest available date. Only model IDs, market IDs and start dates are saved. Import replaces matching pairs in your current list. Export the updated list in Pro before closing.",
      "历史不足时取最早可用日期。文件仅含模型、市场编号和起始日期。导入会更新列表中相同的对照。关闭前请在 Pro 导出最新列表。"));
    const preview=el(watch,"p");
    el(preview,"a",t("Try a split decision with synthetic votes →","试算两位模型意见相反时如何计分 →")).href=(zh?"/zh":"")+"/pro/#case-splits";
    el(watch,"a",t("See Pro plans →","查看 Pro 方案 →")).href=(zh?"/zh":"")+"/pro/#plans";
    let setup;
    function updateWatch(){
      status.textContent="";
      setup=globalThis.arenaPaired.watchlist(snapshot,signal,state.left,state.right,Number(depth.value),math);
      save.disabled=!setup.items.length;
      info.replaceChildren();
      el(info,"p",labels[state.left]+" × "+labels[state.right]);
      if(!setup.items.length)el(info,"p",t("No available dates","没有可用日期"));
      for(const item of setup.items){
        const row=el(info,"div",null,"dl-head");
        el(row,"span",markets[item.market][1]);
        el(row,"time",item.since);
      }
    }
    depth.onchange=updateWatch;
    save.onclick=()=>{
      if(!setup?.items.length)return;
      const a=document.createElement("a");
      a.href=URL.createObjectURL(new Blob([JSON.stringify(setup)],{type:"application/json"}));
      a.download="QA-model-watchlist-"+signal+".json";
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),5000);
      status.textContent=t("In Pro, open Model watchlist and choose Restore list.","在 Pro 打开「模型观察列表」，选择「导入列表」。");
    };
    updateWatch();
  }

  function attendanceView(parent,data,index,state){
    const math=globalThis.arenaInsights;
    if(!math?.attendance)return;
    const date=data.rounds[index].date;
    const list=math.attendance(data,index,null);
    if(!list.length)return;
    const panel=el(parent,"details",null,"dl-attendance");
    panel.id="attendance";
    panel.open=state.open;
    panel.ontoggle=()=>{if(panel.isConnected)state.open=panel.open;};
    el(panel,"summary",t("Model attendance & head-to-head","模型出勤与同场对照")+" · "+date);
    const label=el(panel,"label",t("Compare against ","参照模型 "));
    const select=el(label,"select");
    const name=key=>Object.hasOwn(labels,key)?labels[key]:key;
    for(const r of list)select.add(new Option(name(r.key),r.key));
    if(list.some(r=>r.key===state.reference))select.value=state.reference;
    else if(list.some(r=>r.key==="kronos"))select.value="kronos";
    const report=el(panel,"div");
    report.setAttribute("aria-live","polite");
    const reasons={unavailable:t("Unavailable","不可用"),unconfirmed:t("Unconfirmed","未确认"),
      not_submitted:t("No submission","未提交"),late:t("Late","迟交"),invalid:t("Invalid","无效")};
    function matchup(line,r,ref){
      if(!r.shared){
        el(line,"div",t("No shared settlement yet","暂无共同结算"));
        return;
      }
      const box=el(line,"details",null,"da-match");
      box.dataset.model=r.key;
      el(box,"summary",t("Shared rounds ","同场 ")+r.shared+t(" · Hits "," 场 · 命中 ")+r.sharedHits+
        " vs "+r.referenceHits+" ("+name(ref.key)+")");
      const rounds=r.matches.slice().reverse();
      const split=rounds.filter(x=>x.action!==x.rival);
      const wins=split.filter(x=>x.correct).length;
      const counts=t("Agreed ","判断一致 ")+(r.shared-split.length)+t(" · Disagreed "," 场 · 分歧 ")+split.length+t(""," 场");
      el(box,"p",counts);
      if(split.length){
        const score=el(box,"div",null,"dl-head");
        el(score,"span",t("Hits when split","分歧时命中"));
        el(score,"strong",name(r.key)+" "+wins+" vs "+name(ref.key)+" "+(split.length-wins));
      }
      const filter=el(box,"label");
      const different=el(filter,"input");
      different.type="checkbox";
      filter.append(document.createTextNode(t(" Disagreements only"," 只看分歧场次")));
      const share=el(box,"div",null,"da-share");
      const permalink=el(share,"a",t("Open matchup link","打开对照链接"));
      const copy=el(share,"button",t("Copy link","复制链接"));
      copy.type="button";
      const notice=el(share,"small");
      notice.setAttribute("role","status");
      const fragment=()=>["#match",data.symbol,date,r.key,ref.key,different.checked?"split":"all"].join("/");
      const address=()=> "https://quantarenas.com/"+(zh?"zh/":"")+"ai-arena/seasons/"+fragment();
      function syncLink(){
        notice.textContent="";
        permalink.href=location.protocol==="file:"?address():fragment();
      }
      copy.onclick=async()=>{
        const url=address();
        try{
          await navigator.clipboard.writeText(url);
          if(address()===url)notice.textContent=t("Link copied","链接已复制");
        }catch{
          if(address()===url)notice.textContent=url;
        }
      };
      function remember(event){
        if(event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
           event.defaultPrevented || location.protocol==="file:")return;
        // The next navigation opens the signal. Back should return to this exact pair.
        replaceMatch(fragment());
      }
      const log=el(box,"div");
      const more=el(box,"button",t("Earlier rounds","更早的场次"));
      more.type="button";
      let limit=5;
      function renderLog(){
        const visible=different.checked?split:rounds;
        log.replaceChildren();
        if(!visible.length)el(log,"p",t("Both made the same call on every shared date.","全部同场判断一致。"));
        for(const x of visible.slice(0,limit)){
          const entry=el(log,"div",null,"da-match-entry");
          const head=el(entry,"div",null,"dl-head");
          el(head,"strong",t("Signal ","信号 ")+x.date);
          el(head,"span",t("Market ","市场 ")+pct(x.move));
          const dates=el(entry,"small");
          el(dates,"span",t("Executed ","执行 ")+x.execution);
          el(dates,"span",t("Settled ","结算 ")+x.settlement);
          for(const [key,action,hit] of [[r.key,x.action,x.correct],[ref.key,x.rival,x.rivalCorrect]]){
            const result=el(entry,"div",null,"dl-head");
            const text=name(key)+" · "+(action==="long"?t("Long","持有"):t("Cash","空仓"));
            if(Object.hasOwn(labels,key)){
              const link=el(result,"a",text+" ↗");
              link.href="#daily-results/"+data.symbol+"/"+x.date+"/"+key;
              link.onclick=remember;
              link.setAttribute("aria-label",t("Review signal ","回看信号 ")+x.date+" · "+text);
            }else el(result,"span",text);
            el(result,"span",hit?t("Hit","命中"):t("Miss","未命中"),hit?"dl-long":"dl-cash");
          }
        }
        more.hidden=visible.length<=limit;
      }
      more.onclick=()=>{limit+=5;renderLog();};
      different.onchange=()=>{
        if(location.hash.startsWith("#match/")&&permalink.hash===location.hash)replaceMatch(fragment());
        limit=5;syncLink();renderLog();
      };
      if(state.model===r.key){
        different.checked=state.split;
        box.open=true;
        state.model=null;
      }
      syncLink();
      box.ontoggle=()=>{if(box.open)renderLog();};
      el(box,"small",t("Select a model to review its signal. Flat moves count as cash hits. Scores measure direction, before trading costs.",
        "点击模型回看原始信号。市场持平算空仓命中。这里只比较方向，不计交易成本。"));
    }
    function draw(){
      const stats=math.attendance(data,index,select.value);
      report.replaceChildren();
      const ref=stats.find(r=>r.key===select.value);
      if(!ref)return;
      el(report,"p",t("Attendance counts valid calls in published rounds where the model was listed. Absences do not count as losses. Each pair compares direction hits only on shared settled dates.",
        "出勤只统计已公布且列入名单的场次，缺席不计为亏损。同场只比较双方均有效且已结算的方向命中数，各组日期可能不同。"));
      for(const r of [ref,...stats.filter(x=>x!==ref)]){
        const line=el(report,"div",null,"da-row");
        const heading=el(line,"div",null,"dl-head");
        el(heading,"b",name(r.key)+(r===ref?t(" · Reference"," · 参照"):""));
        el(heading,"span",t("Attendance ","出勤 ")+r.accepted+"/"+r.listed+" · "+(100*r.accepted/r.listed).toFixed(0)+"%");
        const bar=el(line,"meter");
        bar.max=r.listed;bar.value=r.accepted;bar.setAttribute("aria-hidden","true");
        const detail=[r.settled?t("Hits ","命中 ")+r.hits+"/"+r.settled:r.accepted?t("No settled calls","无已结算判断"):t("No valid submissions","无有效提交")];
        if(r.pending)detail.push(t("Pending ","待结 ")+r.pending);
        if(r.missingResult)detail.push(t("Result missing ","缺少结算 ")+r.missingResult);
        for(const key of Object.keys(reasons))if(r[key])detail.push(reasons[key]+" "+r[key]);
        if(r.last)detail.push(t("Last call ","最近出场 ")+r.last);
        el(line,"small",detail.join(" · "));
        if(r!==ref)matchup(line,r,ref);
      }
    }
    select.onchange=()=>{clearMatch();state.reference=select.value;draw();};
    draw();
  }

  function historyView(parent, data, select, focus) {
    const math = globalThis.arenaInsights;
    if (!math?.roundResults) return null;
    const panel = el(parent, "section", null, "dl-history");
    panel.id = "daily-results";
    const head = el(panel, "div", null, "dl-head");
    el(head, "h3", t("Round history", "逐场回看"));
    const pick = el(head, "select");
    pick.setAttribute("aria-label", t("Review a participant", "选择回看对象"));
    pick.add(new Option(t("Independent models", "全部独立模型"), ""));
    for (const [key, name] of Object.entries(labels)) pick.add(new Option(name, key));
    pick.value = focus;
    const legend = el(panel, "p", null, "dr-legend");
    const strip = el(panel, "div", null, "dr-strip");
    strip.setAttribute("role", "group");
    strip.setAttribute("aria-label", t("Signal dates and direction hits", "信号日与方向命中情况"));
    const controls = el(panel, "div", null, "dr-controls");
    const detail = el(panel, "div", null, "dr-detail");
    detail.setAttribute("aria-live", "polite");
    const gap = el(panel, "p", null, "dr-gap");
    const pageSize = 5;
    const slots = Array.from({length: Math.min(pageSize, data.rounds.length)}, () => {
      const button = el(strip, "button");
      button.type = "button";
      const date = el(button, "span");
      const bar = el(button, "i");
      bar.setAttribute("aria-hidden", "true");
      const fill = el(bar, "i");
      return {button, date, fill, value: el(button, "strong")};
    });
    let results, first = Math.max(0, data.rounds.length - pageSize);
    function go(index) {
      select.value = results[index].date;
      select.onchange();
    }
    function control(text, label, fn) {
      const button = el(controls, "button", text);
      button.type = "button";
      button.setAttribute("aria-label", label);
      button.onclick = fn;
      return button;
    }
    const older = control("‹", t("Earlier rounds", "更早的场次"), () => go(first - 1));
    const last = control(t("Last settled", "最近结算"), t("Last settled round", "最近已结算场次"),
      () => go(results.findLastIndex(r => r.move !== null)));
    const latest = control(t("Latest", "最新信号"), t("Latest signal", "最新信号"), () => go(results.length - 1));
    const newer = control("›", t("Later rounds", "更晚的场次"), () => go(Math.min(results.length - 1, first + 2 * pageSize - 1)));
    const foot = el(panel, "div", null, "dr-foot");
    const note = el(foot, "details");
    el(note, "summary", t("How to read the results · CSV", "如何看赛果 · 导出 CSV"));
    const link = el(foot, "a", t("Link to this round", "本场链接"));
    el(note, "p", t("A flat close counts as cash. Missing calls earn no hit. Results use settlements through ",
      "持平算空仓命中，缺席不计入分母。赛果统计截至 ") + data.date +
      t(". Select QA Desk separately. The CSV includes all participants in this market. A blank hit means no scored decision.",
        "。团队单独查看。CSV 包含本市场所有参赛者，命中栏留空表示未计分。"));
    const save = el(note, "button", t("Download market results (CSV)", "下载本市场全部赛果（CSV）"));
    save.type = "button";
    save.onclick = () => {
      const a = document.createElement("a");
      a.download = "QA-rounds-" + data.symbol.replace("=", "_") + "-" + data.date + ".csv";
      a.href = URL.createObjectURL(new Blob([math.resultsCsv(data)], {type: "text/csv;charset=utf-8"}));
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    function score(r) {
      if (r.correct !== null) return pick.value ? (r.correct ? t("Hit", "命中") : t("Miss", "未中")) : r.correct + "/" + r.total;
      if (r.status === "not_entered") return "—";
      return r.total ? t("Pending", "待结") : t("Absent", "缺席");
    }
    function update() {
      const index = results.findIndex(r => r.date === select.value);
      if (index < 0 || results.length !== data.rounds.length) {
        panel.hidden = true;
        return;
      }
      panel.hidden = false;
      if (index < first) first = Math.max(0, index - pageSize + 1);
      if (index >= first + pageSize) first = index - pageSize + 1;
      for (const [i, slot] of slots.entries()) {
        const r = results[first + i];
        slot.button.onclick = () => go(first + i);
        slot.button.setAttribute("aria-pressed", String(first + i === index));
        slot.button.setAttribute("aria-label", r.date + " · " + (r.status === "not_entered" ? absence(r.status) : score(r)));
        slot.date.textContent = r.date.slice(5).replace("-", "/");
        slot.value.textContent = score(r);
        slot.fill.style.width = r.correct === null ? "0%" : 100 * r.correct / r.total + "%";
        slot.button.classList.toggle("dr-open", r.correct === null);
      }
      older.disabled = first === 0;
      newer.disabled = first + pageSize >= results.length;
      last.disabled = !results.some(r => r.move !== null);
      latest.disabled = index === results.length - 1;
      const r = results[index];
      link.href = "#daily-results/" + data.symbol + "/" + r.date + (pick.value ? "/" + pick.value : "");
      detail.replaceChildren();
      el(detail, "b", r.date);
      if (pick.value && !r.action) {
        el(detail, "span", absence(r.status, pick.value) + t(" No score.", "本场不计分。"));
      } else {
        el(detail, "span", r.action ? (r.action === "long" ? t("Long", "持有") : t("Cash", "空仓")) :
          r.total + t(" calls", " 份有效判断") + " · " + r.absent + t(" absent", " 个缺席"));
        el(detail, "span", r.move === null ? t("Awaiting close on ", "等待收盘结算 ") + r.settlement :
          t("Settled ", "结算日 ") + r.settlement + " · " + t("Market ", "标的 ") + pct(r.move));
      }
      gap.hidden = !r.gap;
      gap.textContent = r.gap ? t("No signal round was recorded for ", "该交易日没有信号记录，未补录判断 ") + r.gap : "";
    }
    pick.onchange = () => {
      results = math.roundResults(data, pick.value || null);
      legend.textContent = pick.value ? t("Direction by signal day. Select a date to see the call.", "按信号日查看方向命中情况。点日期看当时的判断。") :
        t("Direction hits / valid calls. Select a signal day to review.", "方向命中数 / 有效判断数。点信号日看当时的判断。");
      update();
    };
    pick.onchange();
    return {pick, update};
  }

  function marketPulse(button, m, asOf) {
    if (!globalThis.arenaInsights) return;
    const c = globalThis.arenaInsights.consensus(m);
    el(button, "strong", !c.total ? t("No calls", "暂无判断") : c.direction === "tie" ? t("Tie", "平票") :
      (c.direction === "long" ? t("Long ", "持有 ") : t("Cash ", "空仓 ")) + (100 * c.share).toFixed(1) + "%",
      c.direction === "tie" || !c.total ? "" : "dl-" + c.direction);
    el(button, "span", c.long + t(" long · ", " 持有 · ") + c.cash + t(" cash", " 空仓"));
    el(button, "small", c.flips.length ? c.flips.map(f => (labels[f.key] || f.key).split(" ·")[0] +
      (f.to === "long" ? t(" → long", " → 持有") : t(" → cash", " → 空仓"))).join(" · ") :
      t("No confirmed switches", "无可确认的转向"));
    const next = m.rounds.at(-1).execution;
    if (next <= asOf) el(button, "small", next.slice(5) + t(" missing", " 缺报"), "dl-cash");
  }

  function rollingView(parent, account, rival, names, state) {
    if (!globalThis.arenaInsights?.persistence) return;
    const panel = el(parent, "section", null, "df-rolling");
    const head = el(panel, "div", null, "dl-counts");
    el(head, "strong", t("Rolling performance", "滚动表现"));
    const pick = el(head, "select");
    pick.setAttribute("aria-label", t("Window length", "滚动窗口长度"));
    for (const n of [5,20,60]) pick.add(new Option(n + t(" intervals", " 个收盘区间"), n));
    pick.value = String(state.span || 5);
    const body = el(panel, "div");
    body.setAttribute("aria-live", "polite");
    function update() {
      body.replaceChildren();
      state.span = Number(pick.value);
      const r = globalThis.arenaInsights.persistence(account, rival, state.span);
      if (!r) return void el(body,"p",t("Unmatched closing records.", "两组收盘记录无法匹配。"));
      if (r.needed) return void el(body, "p", t("More closing intervals needed · ", "还需收盘区间数 · ") + r.needed);
      el(body, "small", r.from + " → " + r.to + " · " + names[account.key] + " " + pct(r.recent) +
        " / " + names[rival.key] + " " + pct(r.benchmark));
      el(body, "p", r.date ? t("With the strongest daily net return set to zero", "最佳单日净收益按零计算") +
        " (" + r.date + ") → " + pct(r.withoutBest) : t("No positive day in this window.", "本窗口没有正收益日。"));
      el(body, "small", t("Windows ahead ", "领先窗口 ") + r.wins + "/" + r.count +
        t(" · Tied ", " · 持平 ") + r.ties + t(" · Worst to best ", " · 本账户最差至最佳 ") +
        pct(r.worst) + " – " + pct(r.best));
      el(body, "p", t("Latest window above. Counts use all overlapping windows after fees. Each step is one close, including cash days.",
        "上方为最近窗口。统计覆盖本段全部重叠窗口，按扣费后净值逐个收盘日滚动，含空仓日。"));
    }
    pick.onchange = update;
    update();
  }

  function fundView(parent, data, index, state) {
    if (!globalThis.arenaInsights?.fundWindow) return;
    const {start, accounts: funds} = globalThis.arenaInsights.fundWindow(data, index);
    const end = index - start;
    const box = el(parent, "section", null, "dl-funds");
    box.id = "paper-funds";
    const head = el(box, "div", null, "dl-head");
    el(head, "h3", t("Virtual funds", "虚拟基金") + " · " + markets[data.symbol][1]);
    if (!funds.length) {
      el(box, "p", t("Incomplete session history. Replay paused.", "交易日记录不连续，暂停回放。"));
      return;
    }
    if (start) el(box, "p", t("Missing session. This separate $100,000 simulation starts on ",
      "此前有缺报，本段从 10 万美元重新模拟，起始日为 ") + data.rounds[start].date + t(". Earlier results are excluded.", "，不衔接此前净值。"));
    const names = {...labels, two:t("2 of 3","两票通过"), three:t("3 of 3","全票通过"), majority: t("Majority", "跟随多数票"), inverse: t("Contrarian", "反向多数票"), passive: t("Buy & hold", "买入持有")};
    const pick = el(el(head, "label", t("Fund ", "账户 ")), "select");
    for (const f of funds) {
      if ((Object.hasOwn(names, f.key) && f.history.some(r => r.action)) || ["majority", "inverse"].includes(f.key))
        pick.add(new Option(names[f.key], f.key));
    }
    const canTry = typeof globalThis.arenaPaired?.trio === "function";
    if (canTry) pick.add(new Option(t("My three models", "我的三模型组合"), "trio"));
    if (Array.from(pick.options).some(o => o.value === state.key)) pick.value = state.key;
    const trial = el(box, "div", null, "df-trial");
    trial.id = "team-trial";
    trial.hidden = !canTry;
    const launch = el(trial, "button", t("Try a three-model team", "试组一支三模型队伍"), "df-launch");
    launch.type = "button";
    const editor = el(trial, "div", null, "df-editor");
    const choices = el(editor, "div", null, "df-choices");
    const selectors = state.keys.map((key, i) => {
      const label = el(choices, "label", t("Model ", "模型 ") + (i+1));
      const select = el(label, "select");
      for (const [id,name] of Object.entries(labels)) {
        if (id !== "desk" && id !== "grok") select.add(new Option(name.split(" ·")[0],id));
      }
      select.value = key;
      const vote = el(label, "span");
      select.onchange = () => {
        if (!state.keys.includes(select.value)) state.keys[i] = select.value;
        select.value = state.keys[i];
        draw();
      };
      return {select,vote};
    });
    const thresholds = el(editor,"div",null,"df-thresholds");
    const switches = ["two","three"].map(key => {
      const btn = el(thresholds,"button",key === "two" ? t("2 of 3", "两票通过") : t("3 of 3", "全票通过"));
      btn.type = "button";
      btn.onclick = () => { state.threshold = key; draw(); };
      return btn;
    });
    const coverage = el(editor,"p");
    const decision = el(editor,"p",null,"df-decision");
    decision.setAttribute("role","status");
    el(editor,"small",t("Equal votes. Missing a vote means cash at the next close, with no hit scored. All results are simulated.",
      "三人等权。缺一票则下次收盘空仓，不计命中。仅作模拟，不参加排名。"));
    function showTeam() {
      pick.value = state.key = "trio";
      draw();
      selectors[0].select.focus({preventScroll:true});
    }
    launch.onclick = showTeam;
    const content = el(box, "div");
    content.setAttribute("aria-live", "polite");
    const upgrade = el(box,"div",null,"df-upgrade");
    if (typeof globalThis.arenaPaired?.teamSetup === "function") {
      const transfer = el(upgrade,"div",null,"df-transfer");
      const save = el(transfer,"button",t("Download team setup","下载组队方案"));
      save.type = "button";
      const instructions = el(transfer,"details");
      el(instructions,"summary",t("How to import in Pro","如何导入 Pro"));
      el(instructions,"p",t("In Pro, open the model desk → Build your AI team → Import. Choose the JSON file. It carries your market, three equal weights and the vote rule. Full participation is required. Two votes use 60%, unanimity 100%.",
        "在 Pro 模型研究看板打开「自定义 AI 团队」→「导入」，选择 JSON 文件。方案包含市场、三个等权模型和投票门槛。覆盖率为 100%，两票通过对应 60%，全票通过对应 100%。"));
      el(instructions,"p",t("Starts at $100,000 with no veto or drawdown stop. Pro replays the available history, not a saved date or balance. Results can differ after gaps or new sessions.",
        "初始模拟资金 10 万美元，默认关闭否决与回撤限制。文件不含回看日期和净值。Pro 按当前可用历史重算，缺报或新增场次可能导致差异。"));
      const notice = el(upgrade,"small");
      notice.setAttribute("role","status");
      save.onclick = () => {
        if (pick.value !== "trio" || !box.isConnected) return;
        const file = globalThis.arenaPaired.teamSetup(data.symbol,state.keys,state.threshold);
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([JSON.stringify(file,null,2)],{type:"application/json"}));
        link.download = "QA-team-"+data.symbol.replace("=","_")+"-"+state.threshold+".json";
        link.click();
        setTimeout(()=>URL.revokeObjectURL(link.href),5000);
        notice.textContent = t("Setup only · Import the JSON in Pro to replay.","仅含方案 · 在 Pro 导入 JSON 后重新回放。");
      };
    }
    el(upgrade,"p",t("Want one model to veto a trade? Pro lets you adjust weights, coverage and drawdown limits.",
      "想让某个模型拥有否决权？Pro 可以设置模型权重、最低投票覆盖率和回撤限制。"));
    el(upgrade,"a",t("Try removing a voter · Free example →","免费试算 · 移除一位成员后会怎样？→")).href = zh ? "/zh/pro/#case-team" : "/pro/#case-team";
    const next=el(upgrade,"div",null,"dl-head df-next");
    for(const [tool,title] of [["team",t("Pro · Import this team →","Pro · 导入这支团队 →")],
      ["basket",t("Pro · Compare market allocations →","Pro · 对比跨市场配置 →")]]){
      const link=el(next,"a",title);
      link.href="https://members.quantarenas.com/#tool="+tool+"&lang="+(zh?"zh":"en");
      link.rel="noreferrer nofollow";
    }
    const usd = x => "$" + x.toLocaleString("en-US", {minimumFractionDigits: 2, maximumFractionDigits: 2});
    function draw() {
      content.replaceChildren();
      const custom = pick.value === "trio";
      launch.hidden = custom;
      editor.hidden = !custom;
      upgrade.hidden = !custom;
      const notice = upgrade.querySelector("[role=status]");
      if (notice) notice.textContent = "";
      let f, base;
      if (custom) {
        const run = globalThis.arenaPaired.trio(data,index,state.keys,globalThis.arenaInsights);
        if (!run) {
          el(content,"p",t("Incomplete series. Team comparison unavailable.", "记录不完整，暂时无法对照。"));
          return;
        }
        f = run[state.threshold];
        base = state.threshold === "two" ? run.three : run.two;
        selectors.forEach(({select,vote},i) => {
          for (const option of select.options) option.disabled = option.value !== state.keys[i] && state.keys.includes(option.value);
          vote.textContent = run.actions[i] === "long" ? t("Long","持有") :
            run.actions[i] === "cash" ? t("Cash","空仓") : t("Absent","缺席");
          vote.className = run.actions[i] ? "dl-"+run.actions[i] : "";
        });
        switches.forEach((b,i)=>b.setAttribute("aria-pressed",String(state.threshold === (i ? "three" : "two"))));
        const long = run.actions.filter(a=>a==="long").length;
        const action = f.history.at(-1).action;
        decision.textContent = data.rounds[index].date + " · " + (!action ?
          t("Incomplete vote → cash", "投票不全 → 空仓") :
          long + t(" long votes → ", " 票持有 → ") + (action === "long" ? t("Long","持有") : t("Cash","空仓")));
        coverage.textContent = t("Signals to date: ", "共 ") + f.history.length +
          t(" · Incomplete: ", " 场 · 缺票 ") + run.missed + t(" · Different decisions: ", " 场 · 分歧 ") + run.disagreements + t(""," 场");
      } else {
        f = funds.find(a => a.key === pick.value);
        base = funds.find(a => a.key === (f.key === "passive" ? "majority" : "passive"));
      }
      const last = f.history.at(-1);
      const position = a => a === "long" ? t("Long", "持有") : t("Cash", "空仓");
      const stats = el(content, "div", null, "df-stats");
      for (const [name, value] of [
        [t("Balance · USD", "模拟余额 · 美元"), usd(f.nav.at(-1))], [t("Net return", "净收益"), pct(f.net)],
        [t("Max drawdown", "最大回撤"), pct(f.drawdown)], [t("Position changes", "换仓次数"), f.changes]
      ]) {
        const cell = el(stats, "div");
        el(cell, "small", name);
        el(cell, "b", value);
      }
      const legend = el(content, "div", null, "df-legend");
      el(legend, "span", "━ " + names[f.key] + " " + pct(f.net), "dl-long");
      el(legend, "span", "┄ " + names[base.key] + " " + pct(base.net), "dl-cash");
      if (end) {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 600 116");
        svg.setAttribute("preserveAspectRatio", "none");
        svg.setAttribute("aria-hidden", "true");
        const low = Math.min(...f.nav, ...base.nav), high = Math.max(...f.nav, ...base.nav);
        const y = n => high === low ? 58 : 108 - (n - low) * 100 / (high - low);
        for (const [line, color, dash] of [[[100000, 100000], "#637794", "2 5"], [f.nav, "#61e6b6", ""], [base.nav, "#ffc478", "6 5"]]) {
          const path = document.createElementNS(svg.namespaceURI, "polyline");
          path.setAttribute("points", line.map((n, j) => (600 * j / (line.length - 1)) + "," + y(n)).join(" "));
          path.setAttribute("stroke", color);
          path.setAttribute("stroke-width", dash === "2 5" ? 1 : 2);
          path.setAttribute("vector-effect", "non-scaling-stroke");
          if (dash) path.setAttribute("stroke-dasharray", dash);
          path.setAttribute("fill", "none");
          svg.append(path);
        }
        content.append(svg);
      }
      if (custom && end && f.nav.every((v,i)=>v === base.nav[i])) {
        el(content,"small",t("Both balances match so far. Pending signals can still differ.",
          "截至所选日，两条净值曲线重合。待执行的判断仍可能不同。"));
      }
      const dates = el(content, "div", null, "dl-head");
      el(dates, "small", f.history[0].date + " · $100,000");
      el(dates, "small", last.date + " · " + position(f.history.at(-2)?.action));
      el(content, "p", t("Execution ", "换仓日 ") + last.execution + " · " + position(last.action) +
        (!last.action ? t(" (no signal)", "（无有效信号）") : "") +
        (f.key === "passive" ? "" : t(" · Hits ", " · 命中 ") + f.hits + "/" + f.settled));
      rollingView(content, f, base, names, state);
      const log = el(content, "details");
      el(log, "summary", t("Closing balances and rules", "逐日余额与计算规则"));
      el(log, "p", t("Signal at close, switch at the next close, then earn the following interval. Each change costs 0.10%. Absences, ties and empty votes default to cash without scoring. Contrarian reverses a majority, never shorts.",
        "信号发出后在下一次收盘换仓，从随后一个区间开始计收益。每次换仓扣 0.10%。缺席、平票或无人投票时按空仓处理，不计命中。反向只在持有和空仓之间切换，不做空。"));
      for (let j = end; j >= 0; j--) {
        const line = el(log, "div", null, "dl-head");
        el(line, "small", f.history[j].date);
        el(line, "span", position(f.history[j - 1]?.action));
        el(line, "b", usd(f.nav[j]));
      }
    }
    pick.onchange = () => { state.key = pick.value; draw(); };
    draw();
    el(box, "small", t("Historical simulation through the selected signal day. Voting rules are retrospective and excluded from rankings.",
      "模拟截至所选信号日。投票策略为事后设计的历史回放，不计入正式排名。"));
  }

  function drawProgress(panel, report) {
    const {streak,best,weeks,days,goal} = report;
    const active = weeks[0].active;
    const heading = panel.querySelector("summary");
    heading.textContent = (active>=goal ? t("Weekly goal met","本周目标达成") :
      t(`Weekly goal · ${active}/${goal} days`,`本周目标 · ${active}/${goal} 天`))+
      t(` · Streak ${streak}d`,` · 连续参与 ${streak} 天`);
    const body = panel.querySelector(".dp-progress-body");
    body.replaceChildren();
    const labels = t(["M","T","W","T","F","S","S"],["一","二","三","四","五","六","日"]);
    const strip = el(body,"div",null,"dp-week");
    days.forEach((d,i)=>{
      const cell = el(strip,"span",labels[i]);
      if (d.today) cell.setAttribute("aria-current","date");
      cell.dataset.active = String(d.active);
      el(cell,"b",d.date.slice(-2));
      el(cell,"span",d.active?"✓":"·","dp-mark");
      cell.setAttribute("aria-label",d.date+(d.active?t(" · Played"," · 已参加"):t(" · No pick"," · 未参加")));
    });
    el(body,"small",t(`Best streak · ${best}d. Lock a pick on three different days each week (UTC). Playing multiple markets on one day counts once.`,
      `最长连续参与 ${best} 天。每周任选 3 天锁定判断，同一 UTC 日参加多个市场只算一天。`));
    el(body,"b",t("Last four weeks · Hits / settled","近四周 · 命中 / 已结算"));
    for (const w of weeks) {
      const row = el(body,"div",null,"dp-trend");
      el(row,"span",w.start+" · "+t(`${w.active}d`,`${w.active} 天`));
      const bar = el(row,"meter");
      bar.min=0;
      bar.max=w.graded||1;
      bar.value=w.hits;
      bar.hidden=!w.graded;
      bar.setAttribute("aria-label",w.start+t(" hit rate"," 命中率"));
      const score=w.graded ? w.hits+"/"+w.graded+" · "+Math.round(100*w.hits/w.graded)+"%" : "—";
      el(row,"strong",score);
      if (w.pending) el(row,"small",t(`${w.pending} pending`,`待结算 ${w.pending} 场`));
    }
    el(body,"small",t("Weeks start Monday by pick time. Only settled calls count toward accuracy. Quick replay is excluded.",
      "按锁定时间归入周一开始的当周。命中率仅计已结算判断，即时练习不计入。"));
    const game = globalThis.arenaChallenge;
    if (game?.weeklyCards && game.scoreCard) game.scoreCard(body,game.weeklyCards(report,t),t,el);
  }

  let stopPractice;
  function practiceHub(snapshot, visit) {
    if (!globalThis.arenaChallenge?.practiceStatus) return null;
    const hub = el(root,"section",null,"dl-practice");
    hub.id="practice-markets";
    hub.setAttribute("data-private-local","");
    const panelTitle = t("My daily challenges","我的每日挑战");
    hub.setAttribute("aria-label",panelTitle);
    const heading = el(hub,"div",null,"dl-head");
    el(heading,"b",panelTitle);
    if(globalThis.arenaChallenge?.personalSeason)el(heading,"a",t("My season →","我的赛季 →"),"dp-season-link").href="#my-season";
    const count = el(heading,"span");
    count.setAttribute("role","status");
    const progress = el(hub,"details",null,"dp-progress");
    el(progress,"summary");
    el(progress,"div",null,"dp-progress-body");
    const grid = el(hub,"div",null,"dp-grid");
    const note = el(hub,"small");
    let timer, refreshPick;
    function update(refresh = false) {
      clearTimeout(timer);
      if (!hub.isConnected) return;
      const focus = grid.contains(document.activeElement) ? document.activeElement.dataset.jump : null;
      const now = Date.now();
      const cards = [];
      grid.replaceChildren();
      progress.hidden=true;
      try {
        for (const id of Object.keys(markets)) {
          const data = id === "BTC-USD" ? snapshot : snapshot.markets?.[id];
          if (data?.rounds.length) cards.push(globalThis.arenaChallenge.practiceStatus(localStorage,data,now));
        }
      } catch {
        count.textContent = "";
        progress.querySelector("summary").textContent = "";
        progress.querySelector(".dp-progress-body").replaceChildren();
        note.textContent = t("Local history unavailable. Quick replay still works below.","无法读取本机记录，仍可使用下方即时练习。");
        return;
      }
      const available = cards.filter(c=>c.state==="open").length;
      const pending = cards.reduce((n,c)=>n+c.pending.length,0);
      const graded = cards.reduce((n,c)=>n+c.graded,0);
      const hits = cards.reduce((n,c)=>n+c.hits,0);
      count.textContent = t(`${available} open · ${pending} pending`,`可参加 ${available} · 待结算 ${pending}`)+
        (graded ? t(` · ${hits}/${graded} hits`,` · 命中 ${hits}/${graded}`) : "");
      const states = {open:t("Pick now","去判断"),closed:t("Closed","已截止"),
        saved:t("Locked","已锁定"),mismatch:t("Check saved pick","记录不匹配")};
      for (const card of cards) {
        const tile = el(grid,"div");
        const ticker = markets[card.id][1];
        function jump(label, signal, kind) {
          const b = el(tile,"button",label.replace(/(\d{4})-(\d{2})-(\d{2})/g,"$1‑$2‑$3"));
          b.type = "button";
          b.dataset.jump = card.id+"/"+kind;
          b.setAttribute("aria-label",(kind==="current"?"":ticker+" · ")+label+" · "+signal);
          b.onclick = () => visit(card.id,signal);
          return b;
        }
        const current = jump(ticker+" · "+states[card.state],card.signal,"current");
        current.dataset.state = card.state;
        if (card.state==="open") {
          const close = new Date(card.closes).toLocaleString(zh?"zh-CN":"en-US",
            {month:"short",day:"numeric",hour:"2-digit",minute:"2-digit",timeZoneName:"short"});
          el(tile,"small",t("Closes ","截止 ")+close.replace("GMT-","GMT‑"));
        } else el(tile,"small",t("Signal ","信号日 ")+card.signal);
        card.pending.forEach((item,i)=>jump(
          (item.waiting?t("Awaiting data ","等待数据 "):t("Due ","待结算 "))+item.due,
          item.signal,i ? "pending-"+item.signal : "pending"));
        if (card.latest) jump((card.latest.hit?t("Last hit · ","上场命中 · "):t("Last miss · ","上场未中 · "))+card.latest.settlement,
          card.latest.signal,"latest");
      }
      note.textContent = t("This browser only. Choose a market or result to review its signal. Reload for new settlements.",
        "仅本浏览器。点击市场或结果查看对应信号，刷新页面获取新结算。");
      if (focus) Array.from(grid.querySelectorAll("button")).find(b=>b.dataset.jump===focus)?.focus({preventScroll:true});
      let next = Math.min(...cards.map(c=>c.next));
      if (globalThis.arenaChallenge.weeklyProgress) {
        const report = globalThis.arenaChallenge.weeklyProgress(cards,now);
        drawProgress(progress,report);
        progress.hidden=false;
        next=Math.min(next,report.next);
      }
      if (Number.isFinite(next)) timer = setTimeout(()=>update(true),Math.min(2147483647,next-now+20));
      if (refresh) refreshPick?.();
    }
    const onStorage = e => { if (e.key===null || e.key.startsWith("qa:practice:v1:")) update(true); };
    const onVisible = () => { if (!document.hidden) update(true); };
    window.addEventListener("storage",onStorage);
    document.addEventListener("visibilitychange",onVisible);
    stopPractice = () => {
      clearTimeout(timer);
      window.removeEventListener("storage",onStorage);
      document.removeEventListener("visibilitychange",onVisible);
    };
    update();
    return {update, bind(fn){ refreshPick=fn; }};
  }

  function render(snapshot, symbol = "BTC-USD", focus = "", signal = "", previousFund = null, match = null, duels = null) {
    const data = symbol === "BTC-USD" ? snapshot : snapshot.markets[symbol];
    if (data.schema !== 1 || data.symbol !== symbol || data.feeBps !== 10 || !data.rounds.length)
      throw new Error("Bad daily snapshot");
    stopPractice?.();
    root.replaceChildren();
    const head = el(root, "div", null, "dl-head");
    const title = el(head, "div");
    el(title, "small", markets[symbol][1] + "   /   " + t("PAPER LEAGUE", "模拟赛"));
    el(title, "h2", t("Daily model decisions", "每日模型决策"));
    const label = el(head, "label", t("Signal day ", "信号日 "));
    const select = el(label, "select");
    for (const row of data.rounds.slice().reverse()) select.add(new Option(row.date, row.date));
    if (signal) select.value = signal;
    const fundState = previousFund || {key: location.hash === "#team-trial" ? "trio" : "majority",
      keys:["openai","anthropic","kronos"], threshold:"two"};
    const intro = el(root, "div", null, "dl-head");
    intro.id = "decision-center";
    if(duels)fundState.duels=duels;
    const attendanceState=fundState.attendance ||= match || {reference:"kronos",open:location.hash==="#attendance"};
    el(intro, "small", t("Decision center · Latest independent votes by market", "每日决策中心 · 各市场最新独立投票"));
    if(globalThis.arenaChallenge?.featuredReplay?.(snapshot,labels,Date.now())){
      el(intro,"a",t("Daily challenge →","每日精选挑战 →"),"dl-featured").href="#daily-pick";
    }
    if(globalThis.arenaChallenge?.resolveFriend)el(intro,"a",t("Challenge a friend →","好友对战 →")).href="#friends";
    if(globalThis.arenaPaired?.leagueHome)el(intro,"a",t("League hub →","赛事中心 →"),"dh-enter").href="#league";
    el(intro, "a", t("Play against AI ↓","挑战 AI ↓")).href="#my-challenge";
    if(globalThis.arenaPaired?.returnBoard)el(intro,"a",t("Model returns →","模拟收益榜 →"),"dv-enter").href="#returns/"+symbol+"/latest/1";
    if(globalThis.arenaPaired?.standings)el(intro,"a",t("Direction rankings →","方向命中榜 →"),"ds-enter").href="#standings";
    if(globalThis.arenaPaired?.pulse)el(intro,"a",t("Daily recap →","赛事日报 →"),"dq-enter").href="#pulse";
    if(globalThis.arenaPaired?.weekReview)el(intro,"a",t("Weekly recap →","每周回顾 →"),"dw-enter").href="#weekly";
    if(globalThis.arenaPaired?.modelArchive)el(intro,"a",t("Model profiles →","模型主页 →"),"dm-enter").href="#model/kronos";
    const compareCalls=el(intro,"a",t("Attendance ↓","出勤对照 ↓"));
    compareCalls.href="#attendance";
    compareCalls.onclick=()=>{
      const panel=root.querySelector("#attendance");
      if(panel)panel.open=true;
    };
    el(intro, "a", t("Virtual funds ↓", "虚拟基金 ↓")).href = "#paper-funds";
    const nav = el(root, "div", null, "dl-markets");
    nav.setAttribute("role", "group");
    nav.setAttribute("aria-label", t("Markets", "切换市场"));
    for (const [id, [caption, ticker]] of Object.entries(markets)) {
      if (id !== "BTC-USD" && !snapshot.markets?.[id]) continue;
      const btn = el(nav, "button");
      btn.type = "button";
      btn.dataset.market = id;
      btn.setAttribute("aria-pressed", String(id === symbol));
      el(btn, "span", caption);
      el(btn, "b", ticker);
      el(btn, "span", (id === "BTC-USD" ? snapshot : snapshot.markets[id]).date, "dl-stamp");
      marketPulse(btn, id === "BTC-USD" ? snapshot : snapshot.markets[id], snapshot.date);
      btn.onclick = () => {
        const wasOpen = root.querySelector(".dl-comparison").open;
        clearMatch();
        render(snapshot, id, history?.pick.value, "", fundState);
        root.querySelector(".dl-comparison").open = wasOpen;
        root.querySelector('.dl-markets [aria-pressed="true"]').focus({preventScroll: true});
      };
    }
    const practice = practiceHub(snapshot,(id,day)=>{
      const wasOpen = root.querySelector(".dl-comparison").open;
      clearMatch();
      if (id !== symbol) render(snapshot,id,history?.pick.value,day,fundState);
      else if (select.value !== day) {
        select.value=day;
        select.onchange();
      }
      root.querySelector(".dl-comparison").open = wasOpen;
      const target = root.querySelector("#my-challenge");
      target?.querySelector("select")?.focus({preventScroll:true});
      target?.scrollIntoView({block:"start"});
    });
    el(root, "p", markets[symbol][2] + (symbol === "BTC-USD" ? "" :
      t(" Yahoo Finance · closed days skipped.", " Yahoo Finance · 休市日跳过。")));
    el(root, "a", t("Market radar · Breakouts and volatility across 10 markets →", "市场雷达 · 查看 10 个市场的突破和异常波动 →")).href =
      (zh ? "/zh" : "") + "/market/#market-radar";
    const compare = el(root, "details", null, "dl-comparison");
    el(compare, "summary", t("Compare latest decisions across markets", "对照各市场最新决策"));
    el(compare, "p", t("L = long · C = cash · — = no call. Columns may have different signal dates.",
      "持 = 持有 · 空 = 空仓 · — = 无预测。各列信号日可能不同。"));
    const matrix = el(compare, "div", null, "dl-matrix");
    const all = [snapshot, ...Object.keys(markets).map(k => snapshot.markets?.[k]).filter(Boolean)];
    const grid = el(matrix, "table");
    const titles = grid.createTHead().insertRow();
    el(titles, "th", t("Model", "模型"));
    for (const m of all) {
      const cell = el(titles, "th", m.symbol === "EURUSD=X" ? "EUR/USD" : markets[m.symbol][1].replace("/USD", ""));
      el(cell, "small", m.date.slice(5));
    }
    const matrixBody = grid.createTBody();
    for (const [key, name] of Object.entries(labels)) {
      const row = matrixBody.insertRow();
      el(row, "th", name.split(" ·")[0]);
      for (const m of all) {
        const slot = m.rounds.at(-1).entries[key];
        const decision = slot?.status === "accepted" ? slot.action : null;
        const cell = row.insertCell();
        cell.textContent = decision ? (decision === "long" ? t("L", "持") : t("C", "空")) : "—";
        if (decision) cell.className = "dl-" + decision;
      }
    }
    const history = historyView(root, data, select, focus);
    const area = el(root, "div");
    function showConsensus(row) {
      const math = globalThis.arenaInsights;
      if (!math) return;
      const index = data.rounds.indexOf(row);
      const c = math.consensus(data, index);
      const card = el(area, "section", null, "dl-consensus");
      card.id = "consensus";
      const top = el(card, "div", null, "dl-head");
      el(top, "h3", t("Model consensus", "模型共识"));
      const side = {long: t("Long majority", "多数选择持有"), cash: t("Cash majority", "多数选择空仓"),
        tie: t("Even split", "双方持平"), none: t("No valid calls", "暂无有效判断")};
      el(top, "strong", side[c.direction] + (c.total ? " · " + (c.share * 100).toFixed(1) + "%" : ""));
      if (c.total) {
        const split = el(card, "div", null, "dc-split");
        split.setAttribute("aria-hidden", "true");
        for (let i = 0; i < c.total; i++) el(split, "i", null, i < c.long ? "dc-long" : "dc-cash");
      }
      const counts = el(card, "div", null, "dl-counts");
      el(counts, "strong", c.long + t(" long", " 持有"), "dl-long");
      el(counts, "strong", c.cash + t(" cash", " 空仓"), "dl-cash");
      el(counts, "span", c.missing.length + t(" absent", " 缺席"));
      el(card, "p", t("One vote per independent model. QA Desk is excluded. This is a vote share, not a probability.",
        "每个独立模型一票，团队不重复计票。比例表示多数方的票数占比，不代表上涨概率。"));
      const flips = c.flips.map(x => labels[x.key] || x.key);
      if (flips.length) el(card, "p", t("Changed since the prior session: ", "较上个交易日转向的模型为 ") + flips.join(" · "));
      const details = el(card, "details");
      el(details, "summary", t("Model profiles · through ", "模型档案 · 截至 ") + row.date);
      const control = el(details, "label", t("Choose a model ", "选择模型 "));
      const pick = el(control, "select");
      for (const [key, name] of Object.entries(labels)) if (row.entries[key]) pick.add(new Option(name, key));
      const results = el(details, "div");
      function display() {
        results.replaceChildren();
        if (!pick.value) return;
        const record = math.profile(data, pick.value, index);
        const r = row.entries[pick.value];
        el(results, "b", r?.model || labels[pick.value]);
        if(globalThis.arenaPaired?.modelArchive)el(results,"a",t(" · Four-market profile →"," · 查看四市场档案 →")).href="#model/"+pick.value+"/"+row.date;
        el(results, "p", t("Calls ", "有效判断 ") + record.calls + t(" · Long ", " · 持有 ") + record.long +
          t(" · Cash ", " · 空仓 ") + record.cash + t(" · Flips ", " · 转向 ") + record.flips);
        el(results, "p", record.settled ? t("Direction hits ", "方向命中 ") + record.hits + "/" + record.settled :
          t("No settled calls yet. Pending calls are not losses.", "暂无已结算判断，待结算不计为失败。"));
      }
      pick.onchange = display;
      display();
      const exportLink = el(details, "a", t("Download the latest four-market snapshot (JSON)", "下载最新四市场快照（JSON）"));
      exportLink.href = "/data/ai_daily.json";
      exportLink.download = "ai_daily.json";
      exportLink.hidden = location.protocol === "file:";
      attendanceView(card,data,index,attendanceState);
    }
    function decisions() {
      const row = data.rounds.find(x => x.date === select.value);
      const settled = Number.isFinite(row.marketReturn);
      area.replaceChildren();
      const duelState=fundState.duels ||= {left:"kronos",right:"openai",open:location.hash==="#market-duels"};
      marketDuelsView(area,snapshot,symbol,row.date,duelState);
      showConsensus(row);
      fundView(area, data, data.rounds.indexOf(row), fundState);
      if (symbol !== "BTC-USD" && row.date === "2026-12-18")
      el(area, "p", t("Opening round · Submitted over the weekend before Monday’s session.", "首轮 · 使用周五收盘行情，周末提交，周一执行。"));
      const timeline = el(area, "div", null, "dl-time");
      for (const [key, value] of [[t("Signal candle", "信号日线"), row.date],
        [t("Execute at close", "收盘换仓"), row.execution], [t("Evaluate at close", "收盘结算"), row.settlement]]) {
        const step = el(timeline, "div");
        el(step, "span", key);
        el(step, "b", value);
      }
      el(area, "p", settled ? t("Underlying move: ", "标的涨跌幅 ") + pct(row.marketReturn) :
        t("Awaiting the evaluation close. Calls are locked.", "等待结算日收盘，已提交的决策锁定。"));
      const redrawPick = globalThis.arenaChallenge?.mount(area, data, row, labels, t, el, pct, ()=>practice?.update());
      practice?.bind(redrawPick);
      deskView(area, data, row);
      const grid = el(area, "div", null, "dl-grid");
      for (const [key, name] of Object.entries(labels).sort(([x], [y]) => Number(!row.entries[x]) - Number(!row.entries[y]))) {
        if (key === "desk") continue;
        const r = row.entries[key];
        const card = el(grid, "article");
        const line = el(card, "div", null, "dl-head");
        el(line, "b", name);
        if (!r) {
          el(line, "strong", t("Not entered", "本轮未参赛"));
          el(card, "p", t("Added after this round closed.", "本轮锁定时尚未加入。"));
          continue;
        }
        if (r.status !== "accepted") {
          el(line, "strong", t("Absent", "缺席"));
          el(card, "p", absence(r.status, key));
          continue;
        }
        const up = r.action === "long";
        el(line, "strong", up ? t("Long", "持有") : t("Cash", "空仓"), up ? "dl-long" : "dl-cash");
        el(card, "span", (key === "openai" ? t("Requested: ", "请求型号 ") : "") + r.model);
        if (key === "chronos") el(card, "p", t("Forecast return ", "预测收益 ") + pct(r.score));
        else if (key === "kronos") el(card, "p", r.samples + t(" paths · median move ", " 条路径 · 预测涨跌中位数 ") + pct(r.score));
        else if (["qwen", "deepseek", "smol"].includes(key)) el(card, "p", t("Two-order logit margin ", "交换选项顺序后的分差 ") + r.score.toFixed(3));
        else el(card, "p", t("Self-rated confidence ", "模型自报信心 ") + r.confidence + "%");
        if (r.reason) el(card, "p", r.reason);
        if (settled) el(card, "b", up === (row.marketReturn > 0) ? t("Direction correct", "方向正确") : t("Direction missed", "方向错误"));
        el(card, "time", r.receivedAt.slice(0, 19).replace("T", " ") + " UTC");
      }
      const audit = el(area, "details");
      el(audit, "summary", t("Decision receipts & input fingerprints", "查看决策回执与输入指纹"));
      el(audit, "p", t("Operator records, not provider signatures. Timestamps in UTC.", "运营方记录，未经供应商签名。时间为 UTC。"));
      el(audit, "pre", JSON.stringify(row, null, 2));
    }
    select.onchange = () => {
      clearMatch();
      history?.update();
      decisions();
    };
    decisions();
    el(root, "h3", t("Account snapshot · ", "账户快照 · ") + data.date);
    el(root, "p", t("Latest completed candle for every account. Changing the round above only changes the decision cards.",
      "按最新已完成日线计算全部账户。上方日期仅切换当期决策。"));
    const table = el(el(root, "div", null, "dl-scroll"), "table");
    const header = table.createTHead().insertRow();
    for (const s of [t("Account", "账户"), t("Position", "仓位"), t("Net", "净收益"), t("Max DD", "最大回撤"),
      t("Correct / settled", "命中 / 结算"), t("Calls / sessions", "提交 / 交易日")]) el(header, "th", s);
    const body = table.createTBody();
    for (const [key, name] of Object.entries({...labels, passive: t("Buy & hold", "买入持有")})) {
      const m = data.board[key];
      if (!m) continue;
      const comparable = m.nav.length > 1 && (m.accepted || key === "passive");
      const line = body.insertRow();
      for (const value of [name.split(" ·")[0], comparable ? (m.invested ? t("Long", "持有") : t("Cash", "空仓")) : "—",
        comparable ? pct(m.nav.at(-1) - 1) : "—", comparable ? pct(m.maxDrawdown) : "—",
        m.settled ? m.correct + "/" + m.settled : "—", key === "passive" ? "—" : m.accepted + "/" + m.nav.length]) {
        const cell = line.insertCell();
        cell.dataset.heading = header.cells[cell.cellIndex].textContent;
        cell.textContent = value;
      }
    }
    const method = el(root, "details");
    el(method, "summary", t("Timing, fees and missing calls", "赛制、成本与缺席规则"));
    for (const p of [
      t("120 completed bars per market. Solo decisions are independent, received 00:05–05:00 UTC after the signal day. The opening ETF and FX round used Friday’s data on the weekend before Monday’s session. Only trading sessions count. Missing calls target cash. No backfills.",
        "每个市场采用 120 根已收盘日线，单模型先独立作答，团队随后协作。通常在信号日后的 UTC 00:05 至 05:00 收取预测。美股、黄金和外汇首轮使用周五数据，在周末开赛，周一才执行。仅交易日计入，缺席按空仓，不补录。"),
      t("At the next close, exposure changes cost 10 bp (0.10%). A long then earns the following close-to-close return. Cash earns zero. Flat or negative moves count as cash hits. Only actual calls count toward accuracy. The passive account enters at the first execution close.",
        "次日收盘换仓，每次仓位变化扣除 0.10%。持有者获得此后两个收盘价之间的收益，现金不计息。持平或下跌算空仓判断正确，缺席不计命中率。被动基准也在首个执行日收盘建仓。"),
      t("Chronos-T5-Tiny uses a two-step forecast of close returns. SmolLM2 uses close returns and two answer orders. Gemini Web receives the independent market tasks in one batch without other models’ answers. Kronos uses the median return across 17 paths. Qwen and DeepSeek-R1-Distill-Qwen-1.5B compare token scores in two answer orders. Positive means long. Other LLMs give a direct choice. These scores and self-reported confidence are not comparable probabilities. No real orders or investment advice.",
        "Chronos-T5-Tiny 用收盘收益预测第二期回报，SmolLM2 根据收盘收益判断方向。Gemini 网页版一次接收多场独立赛题，不提供其他选手答案。Kronos 取 17 条路径的收益中位数，Qwen 与 DeepSeek-R1 蒸馏版各自交换两次选项顺序比较词元分数，各自分数为正时选择持有。其余大模型直接二选一。分数与自报信心不能当作可比较的概率。仅供研究，不真实下单。")
    ]) el(method, "p", p);
  }
  function openMatch(snapshot) {
    const [target,symbol,signal,model,reference,filter,...other]=location.hash.split("/");
    if(target!=="#match")return false;
    const data=symbol==="BTC-USD"?snapshot:snapshot.markets?.[symbol];
    const index=Object.hasOwn(markets,symbol)?data?.rounds?.findIndex(r=>r.date===signal):-1;
    const valid=index>=0 && !other.length && ["all","split"].includes(filter) &&
      Object.hasOwn(labels,model) && Object.hasOwn(labels,reference) && model!==reference &&
      globalThis.arenaInsights?.attendance?.(data,index,reference).some(r=>r.key===model&&r.shared);
    if(valid){
      render(snapshot,symbol,"",signal,null,{model,reference,split:filter==="split",open:true});
      const box=root.querySelector(".da-match[open]");
      if(box){
        box.scrollIntoView({block:"start"});
        return true;
      }
    }
    render(snapshot);
    const panel=root.querySelector("#attendance") || root;
    if(panel.tagName==="DETAILS")panel.open=true;
    const warning=el(panel,"p",t("This matchup is unavailable or has no shared settlements. Showing the latest BTC roster.",
      "对照链接无效，或该日尚无共同结算。下方显示最新 BTC 名单。"),"dr-gap");
    const summary=panel.querySelector("summary");
    if(summary)summary.after(warning);
    warning.scrollIntoView({block:"center"});
    return true;
  }

  // The set contains public signal IDs only. It is discarded on page reload.
  const playedSignals=new Set();
  let suggestedHash="";
  function nextReplay(stage,snapshot,invite) {
    for(const r of invite.rounds) playedSignals.add(invite.data.symbol+"/"+r.signal);
    const game=globalThis.arenaChallenge;
    const now=Date.now();
    const today=game.featuredReplay(snapshot,labels,now);
    const fresh=today && today.rounds.every(r=>!playedSignals.has(today.data.symbol+"/"+r.signal));
    const next=fresh?today:game.featuredReplay(snapshot,labels,now,playedSignals);
    const panel=el(stage,"div",null,"dl-next-round");
    if(!next){
      el(panel,"b",t("All available rounds played","当前可用场次已完成"));
      el(panel,"small",t("Check back after the next settlement.","下次结算后再来看看。"));
      return;
    }
    suggestedHash=next.hash;
    el(panel,"small",t("New rounds · ","不同场次 · ")+markets[next.data.symbol][1]+" · "+labels[next.rival]);
    el(panel,"a",fresh?t("Play today’s pick →","挑战今日精选 →"):t("Try another matchup →","换组题再挑战 →")).href=next.hash;
  }

  function riskView(board,book,penalty,route){
    const api=globalThis.arenaPaired;
    const report=api.riskBoard(book,penalty);
    const end=book.dates.at(-1);
    const links=el(board,"div",null,"dm-links");
    el(links,"a",t("Net returns and curves →","净收益与曲线 →")).href="#returns/"+book.symbol+"/"+end+"/"+book.minimum;
    el(links,"a",t("Dated link","固定日期链接")).href=route(end);
    const exportRanks=el(links,"button",t("Daily ranks CSV","导出逐日名次 CSV"));
    exportRanks.type="button";
    exportRanks.disabled=!report.periods.length;
    exportRanks.onclick=()=>{
      const link=document.createElement("a");
      link.href=URL.createObjectURL(new Blob([api.riskCsv(report)],{type:"text/csv;charset=utf-8"}));
      link.download="QA-risk-"+book.symbol.replace("=","_")+"-"+end+".csv";
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);
    };
    el(board,"p",t("Score = net return − "+penalty+" × maximum drawdown magnitude. Zero weight matches the net return ranks. Each close counts only after a model qualifies. Tied leaders share first place.",
      "得分 = 净收益率 − "+penalty+" × 最大回撤幅度。权重为 0 时按净收益排名。各模型从达到结算门槛的收盘日起计数，并列第一均计入领先。"));
    const latest=report.periods.at(-1);
    const names=keys=>keys.map(k=>labels[k]).join(" + ");
    const closes=n=>n+t(n===1?" close":" closes"," 个收盘日");
    if(latest){
      const highlight=el(board,"div",null,"dv-leaders");
      el(highlight,"small",t("LEADING NOW","当前领先"));
      el(highlight,"strong",names(latest.leaders));
      el(highlight,"span",t("Same leader group for ","当前领先名单连续 ")+closes(latest.count)+" · "+
        (report.periods.length-1)+t(report.periods.length===2?" change since first ranking":" changes since first ranking"," 次名单变动"));
      const history=el(board,"details",null,"dv-periods");
      el(history,"summary",t("Leader history · ","领先记录 · ")+report.periods.length+t(report.periods.length===1?" period":" periods"," 段"));
      for(const segment of report.periods.slice().reverse()){
        const row=el(history,"div",null,"dl-head");
        el(row,"a",segment.from+(segment.end===segment.from?"":" → "+segment.end)).href=route(segment.end);
        el(row,"span",names(segment.leaders)+" · "+closes(segment.count));
      }
    }else el(board,"p",t("Nobody has enough settled calls yet. Lower the minimum or choose a later date.",
      "暂无模型达到最低结算场次，可调低门槛或选择更晚的日期。"),"dr-gap");
    el(board,"h3",t("Score and consistency","得分与持续表现"));
    el(board,"p",t("Lead and above-hold counts use eligible closes. Above hold compares cumulative balances at each close, not daily returns. A streak ends on a tie with hold.",
      "领先与跑赢基准均按有资格排名的收盘日统计。跑赢指当日账户累计余额高于持有基准，打平会中断连续跑赢。"));
    const points=x=>(x*100).toFixed(2)+t(" pts"," 分");
    for(const r of report.rows){
      const line=el(board,"article");
      line.dataset.model=r.key;
      const who=el(line,"div");
      el(who,"strong",r.rank?"#"+r.rank:"—");
      el(who,"a",labels[r.key]).href="#model/"+r.key+"/"+end;
      function cell(label,value){
        const block=el(line,"div");
        el(block,"small",label);el(block,"b",value);
      }
      cell(t("Score","得分"),r.rank?points(r.score):"—");
      cell(t("Net return","净收益"),pct(r.net));
      cell(t("Max DD","最大回撤"),pct(r.drawdown));
      cell(t("Led / eligible","领先 / 上榜"),r.rank?r.leads+"/"+r.eligible:"—");
      cell(t("Beat hold","跑赢基准"),r.rank?r.above+"/"+r.eligible:"—");
      el(line,"span",r.rank?t("Settled ","已结算 ")+r.settled+t(" · Current lead streak "," · 当前连续领先 ")+r.streak+
        t(" · Current above-hold streak "," · 当前连续跑赢基准 ")+r.ahead:
        t("Below minimum · Settled ","未达门槛 · 已结算 ")+r.settled+"/"+book.minimum,"dv-streak");
    }
  }
  function returnHome(snapshot,risk=false){
    const api=globalThis.arenaPaired;
    const days=api.signalDates(snapshot);
    const parts=location.hash.split("/");
    const [,symbol="BTC-USD",stamp="latest",minimum="1",weight="1"]=parts;
    const cutoff=stamp==="latest"?days[0]:stamp;
    if(!(risk?[1,5]:[1,4]).includes(parts.length)||!["0","0.5","1","2"].includes(weight)||!Object.hasOwn(markets,symbol)||!days.includes(cutoff)||!["1","3","5","10","20"].includes(minimum)){
      render(snapshot);
      el(root,"p",t("Invalid return board link.","收益榜链接无效。"),"dr-gap");
      root.scrollIntoView();
      return;
    }
    stopPractice?.();root.replaceChildren();
    const board=el(root,"section",null,"dm-home dv-board");
    const head=el(board,"div",null,"dl-head");
    el(head,"small",t("PAPER LEAGUE · ","模拟赛 · ")+markets[symbol][1]);
    el(head,"a",t("← All decisions","← 返回每日决策")).href="#decision-center";
    el(board,"h2",risk?t("Drawdown-adjusted rankings","回撤调整收益榜"):t("Model returns and drawdowns","模型模拟收益与回撤"));
    function select(parent,title,options,value){
      const field=el(el(parent,"label",title),"select");
      for(const [id,label] of options)field.add(new Option(label,id));
      field.value=value;
      return field;
    }
    const filters=el(board,"div",null,"dm-fields");
    const market=select(filters,t("Market","市场"),Object.entries(markets).map(([k,v])=>[k,v[1]]),symbol);
    const date=select(filters,t("Through signal day","截至信号日"),[["latest",t("Latest","最新")],...days.map(d=>[d,d])],stamp);
    const floor=select(filters,t("Min. settled calls","最少结算场次"),[1,3,5,10,20].map(n=>[n,n]),minimum);
    const penalty=risk?select(filters,t("Drawdown weight","回撤权重"),[0,.5,1,2].map(n=>[n,n+"×"]),weight):null;
    if(risk)filters.classList.add("dv-risk-fields");
    const route=d=>risk?"#risk/"+market.value+"/"+d+"/"+floor.value+"/"+penalty.value:
      "#returns/"+market.value+"/"+d+"/"+floor.value;
    filters.onchange=()=>{location.hash=route(date.value);};
    const book=api.returnBoard(snapshot,symbol,cutoff,Number(minimum),globalThis.arenaInsights);
    if(!book){
      el(board,"p",t("No complete replay by this date. Try a different date or market.","截至该日没有完整回放，请更换日期或市场。"),"dr-gap");
      root.scrollIntoView();return;
    }
    const {rows,dates,base}=book;
    const active=rows.filter(r=>r.settled);
    const title=r=>r===base?t("Hold","持有基准"):labels[r.key];
    const usd=v=>"$"+v.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
    const subtitle=el(board,"div",null,"ds-status");
    el(subtitle,"strong",dates[0]+" → "+dates.at(-1));
    el(subtitle,"span",t("Hold benchmark ","持有基准 ")+pct(base.net));
    if(book.start)el(board,"p",t("Replay restarted after a gap. Results cover only the continuous window above.","信号中断后重新起算，仅覆盖上方连续区间。"),"dr-gap");
    el(board,"p",t("Each account starts with $100,000. Signals execute at the next close. Each position change costs 0.10%. Missing decisions target cash. Results include fees but no forced final sale. Short samples can distort ranks.",
      "每个账户从 10 万美元起步，下一收盘执行，每次换仓扣 0.10%。缺席时目标为空仓。收益已扣费，期末不强制平仓。短期排名容易波动。"));
    if(risk){
      riskView(board,book,Number(weight),route);
      root.scrollIntoView({block:"start"});return;
    }
    if(active.length&&dates.length>1){
      const inputs=el(board,"div",null,"dm-fields");
      const options=active.map(r=>[r.key,title(r)]);
      const left=select(inputs,t("First model","模型甲"),options,active[0].key);
      const right=select(inputs,t("Second model","模型乙"),[["",t("None","不对比")],...options],active[1]?.key||"");
      const metric=select(inputs,t("Chart","图表"),[["nav",t("Balance · USD","余额 · 美元")],["underwater",t("Drawdown","回撤")]],"nav");
      const chart=el(board,"div",null,"dv-chart");
      const overlap=el(board,"p",null,"dv-overlap");
      const cursor=el(board,"input",null,"dv-cursor");
      cursor.type="range";cursor.min="0";cursor.max=String(dates.length-1);cursor.value=cursor.max;
      cursor.setAttribute("aria-label",t("Inspect closing date","查看收盘日期"));
      const readout=el(board,"div",null,"dv-readout");
      readout.setAttribute("aria-live","polite");
      let selected=left.value;
      function draw(){
        if(right.value===left.value)right.value=selected!==left.value?selected:"";
        selected=left.value;
        chart.replaceChildren();
        const series=[active.find(r=>r.key===left.value),active.find(r=>r.key===right.value),base].filter(Boolean);
        const isNav=metric.value==="nav";
        const format=isNav?usd:pct;
        const values=series.map(r=>r[metric.value]);
        const identical=values.some((a,i)=>values.slice(i+1).some(b=>a.every((v,k)=>v===b[k])));
        overlap.hidden=!identical;
        overlap.textContent=identical?t("Some curves coincide. Use the slider to compare exact values.","部分曲线重合，可拖动滑块核对各账户数值。"):"";
        const low=Math.min(...values.map(a=>Math.min(...a))),high=Math.max(...values.map(a=>Math.max(...a)));
        const x=i=>10+580*i/(dates.length-1);
        const y=v=>high===low?85:156-142*(v-low)/(high-low);
        function shape(tag,attrs){
          const item=document.createElementNS("http://www.w3.org/2000/svg",tag);
          for(const [k,v] of Object.entries(attrs))item.setAttribute(k,v);
          return item;
        }
        const svg=shape("svg",{viewBox:"0 0 600 170",preserveAspectRatio:"none","aria-hidden":true});
        const colors=["#89ebcf","#ffcf87","#91bafe"];
        const lines=series.map((r,i)=>{
          const path=shape("polyline",{fill:"none",stroke:colors[r===base?2:i],"stroke-width":r===base?2:3,
            "stroke-dasharray":r===base?"4 5":i?"10 4":"none","vector-effect":"non-scaling-stroke",
            points:values[i].map((v,j)=>x(j)+","+y(v)).join(" ")});
          svg.append(path);
          return path;
        });
        const marker=shape("line",{y1:0,y2:170,stroke:"#fff","stroke-opacity":.65,"stroke-width":2});
        svg.append(marker);
        const bounds=el(chart,"div");
        el(bounds,"span",format(high));el(bounds,"span",format(low));
        chart.append(svg,cursor);
        function inspect(){
          const i=Number(cursor.value);
          marker.setAttribute("x1",x(i));marker.setAttribute("x2",x(i));
          cursor.setAttribute("aria-valuetext",dates[i]);
          readout.replaceChildren();el(readout,"b",dates[i]);
          series.forEach((r,j)=>el(readout,"span",(r===base?"┄ ":j?"╍ ":"━ ")+title(r)+" "+format(values[j][i])).style.color=lines[j].getAttribute("stroke"));
        }
        cursor.oninput=inspect;inspect();
      }
      inputs.onchange=draw;draw();
    }
    const tools=el(board,"div",null,"dm-links");
    const save=el(tools,"button",t("Export all curves · CSV","导出全部曲线 CSV"));
    save.type="button";
    save.onclick=()=>{
      const a=document.createElement("a");
      a.download="QA-returns-"+symbol.replace("=","_")+"-"+dates.at(-1)+".csv";
      a.href=URL.createObjectURL(new Blob([api.returnCsv(book)],{type:"text/csv;charset=utf-8"}));
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    };
    el(tools,"a",t("Direction rankings →","方向命中榜 →")).href="#standings/"+symbol+"/"+minimum+"/own/"+dates.at(-1);
    el(tools,"a",t("Risk ranks and leaders →","回撤调整榜与领先记录 →")).href="#risk/"+symbol+"/"+stamp+"/"+minimum+"/1";
    el(tools,"a",t("Dated link","固定日期链接")).href="#returns/"+symbol+"/"+dates.at(-1)+"/"+minimum;
    el(board,"h3",t("Ranked by net return","按扣费后收益排名"));
    if(!rows.some(r=>r.rank))el(board,"p",t("No participant meets the settlement minimum.","目前无人达到最低结算场次。"));
    for(const r of rows){
      const row=el(board,"article");
      row.dataset.model=r.key;
      const who=el(row,"div");
      el(who,"strong",r.rank?"#"+r.rank:"—");
      el(who,"a",title(r)).href="#model/"+r.key+"/"+dates.at(-1);
      const cell=(label,value)=>{const item=el(row,"div");el(item,"small",label);el(item,"b",value);};
      cell(t("Net return","净收益"),pct(r.net));
      cell(t("Max DD","最大回撤"),pct(r.drawdown));
      cell(t("Balance","模拟余额"),usd(r.nav.at(-1)));
      cell(t("Settled / calls","结算 / 判断"),r.settled+" / "+r.calls);
      cell(t("Changes","换仓"),r.changes);
    }
    root.scrollIntoView({block:"start"});
  }
  function standingsHome(snapshot){
    const api=globalThis.arenaPaired;
    const dates=api.signalDates(snapshot);
    const parts=location.hash.split("/");
    const [,symbol="all",min="5",scope="own",asOf="latest",steps="1"]=parts;
    const cutoff=asOf==="latest"?dates[0]:asOf;
    if(![1,5,6].includes(parts.length)||!["1","3","5"].includes(steps)||!dates.includes(cutoff)||!["all",...Object.keys(markets)].includes(symbol)||
       !["1","3","5","10","20"].includes(min)||!["own","shared"].includes(scope)){
      render(snapshot);
      el(root,"p",t("No standings for that link. Check the date or filter.","无法显示此榜单，请核对日期或筛选条件。"),"dr-gap");
      root.scrollIntoView();
      return;
    }
    const book=api.standings(snapshot,cutoff,symbol,Number(min),scope==="shared",globalThis.arenaInsights,Number(steps));
    stopPractice?.();root.replaceChildren();
    const home=el(root,"section",null,"dm-home ds-board");
    const head=el(home,"div",null,"dl-head");
    el(head,"small",t("PAPER LEAGUE · ","模拟赛 · ")+cutoff);
    el(head,"a",t("← All decisions","← 返回每日决策")).href="#decision-center";
    el(home,"h2",t("Model direction rankings","模型方向命中榜"));
    const controls=el(home,"div",null,"ds-controls");
    function field(title,options,value){
      const input=el(el(controls,"label",title),"select");
      for(const [id,label] of options)input.add(new Option(label,id));
      input.value=value;
      return input;
    }
    const market=field(t("Market","市场"),[["all",t("All markets","全部市场")],...Object.entries(markets).map(([k,v])=>[k,v[1]])],symbol);
    const minimum=field(t("Min. settlements","最少结算场次"),[1,3,5,10,20].map(n=>[n,n]),min);
    const mode=field(t("Sample","统计口径"),[["own",t("Each model","各自场次")],["shared",t("Shared only","仅共同场次")]],scope);
    const date=field(t("Through signal day","截至信号日"),[["latest",t("Latest","最新")],...dates.map(d=>[d,d])],asOf);
    const span=field(t("Compare with","对比基准"),[1,3,5].map(n=>[n,t(n===1?"Prior signal":n+" signals ago","前 "+n+" 个信号日")]),steps);
    const url=day=>"#standings/"+market.value+"/"+minimum.value+"/"+mode.value+"/"+day+(span.value==="1"?"":"/"+span.value);
    controls.onchange=()=>{location.hash=url(date.value);};
    const ranked=book.lines.filter(r=>r.rank);
    const status=el(home,"div",null,"ds-status");
    el(status,"strong",ranked.length+t(" ranked · "," 个参赛方上榜 · ")+
      (book.shared?ranked.length?ranked[0].count+t(" shared calls"," 场共同结算"):t("Insufficient overlap","共同样本不足"):t("Individual samples","各自已结算样本")));
    el(status,"span",book.comparable?t("Change since ","对比信号日 ")+book.previous:
      book.previous?t("Eligible group changed. Rank shifts hidden.","入围名单有变，暂停名次比较。"):t("Not enough earlier signals","此前信号日不足"));
    el(home,"p",book.shared?t("First apply the minimum per participant. Then score only market and date pairs shared by all qualifiers. At least two participants and the same minimum of shared calls are required.",
      "先按各自结算数筛选，再只统计所有入围者都完成判断的同市场同日场次。至少两人入围，共同场次也须达到门槛。"):
      t("Each market and signal counts once. Samples differ by model. Switch to Shared only for a like-for-like comparison.",
      "每个市场的每次信号算一场，各模型样本可能不同。切换到「仅共同场次」可按同一批记录对比。"));
    const actions=el(home,"div",null,"dm-links");
    el(actions,"a",t("Link to this date","固定日期链接")).href=url(cutoff);
    el(actions,"a",t("Model returns →","模拟收益榜 →")).href="#returns/"+(symbol==="all"?"BTC-USD":symbol)+"/"+cutoff+"/"+min;
    if(book.previous)el(actions,"a",t("Open earlier table","查看对照日榜单")).href=url(book.previous);
    const save=el(actions,"button",t("Export CSV","导出 CSV"));
    save.type="button";
    save.onclick=()=>{
      const link=document.createElement("a");
      link.href=URL.createObjectURL(new Blob([api.standingsCsv(book)],{type:"text/csv;charset=utf-8"}));
      link.download="QA-standings-"+cutoff+".csv";link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),2000);
    };
    el(home,"p",t("Hits / scored calls · Ties share rank. Small samples can move sharply. This measures direction, not returns.",
      "各市场显示命中数 / 计分场次，同率并列。小样本排名波动大，本榜只衡量方向命中情况。"));
    const table=el(home,"div",null,"ds-lines");
    for(const r of book.lines){
      const row=el(table,"article");
      row.dataset.model=r.key;
      row.dataset.ranked=String(!!r.rank);
      const who=el(row,"div",null,"ds-who");
      el(who,"b",r.rank?"#"+r.rank:"—");
      el(who,"a",labels[r.key]).href="#model/"+r.key+"/"+cutoff;
      const score=el(row,"div",null,"ds-score");
      el(score,"strong",r.count?(100*r.hits/r.count).toFixed(1)+"% · "+r.hits+"/"+r.count:t("No score","未计分"));
      const shift=r.newRank?t("New to rank","新上榜"):r.change===null?t("No comparison","暂无对比"):
        (r.change>0?"↑ "+r.change:r.change<0?"↓ "+(-r.change):t("Unchanged","名次不变"))+
        " · "+(r.delta>0?"+":"")+r.delta.toFixed(1)+t(" pp"," 个百分点");
      el(score,"span",r.rank?shift:r.available<book.minimum?t("Below minimum","未达门槛"):t("Too few shared","共同场次不足"));
      if(symbol==="all"){
        const values=el(row,"div",null,"ds-values");
        for(const b of r.breakdown){
          const cell=el(values,"div");
          el(cell,"small",markets[b.symbol][1]);
          el(cell,"b",b.count?b.hits+"/"+b.count:"—");
        }
      }
      el(row,"small",t("Settled ","已结算 ")+r.available+t(" · Pending "," · 待结算 ")+r.pending+
        t(" · Absent "," · 缺席 ")+r.absent+t(" · Not entered "," · 未参赛 ")+r.notEntered+
        (r.unresolved?t(" · Missing result "," · 缺结算 ")+r.unresolved:""),"ds-sample");
    }
    root.scrollIntoView({block:"start"});
  }
  function playerCard(parent,key,stamp,from,score,details,fragment){
    const panel=el(parent,"details",null,"dw-card");
    el(panel,"summary",t("Player card · Save or share","选手卡 · 下载或分享"));
    const url="https://quantarenas.com/"+(zh?"zh/":"")+"ai-arena/seasons/"+fragment;
    const ratio=r=>r.graded?r.hits+"/"+r.graded:"—";
    const period=from?from+" → "+stamp:t("Through ","截至 ")+stamp;
    const title=from?t("WEEKLY REVIEW","本周战绩"):t("MODEL PROFILE","模型战绩");
    const summary=labels[key]+" · "+period+" · "+t("Direction hits ","方向命中 ")+ratio(score);
    const note=t("Paper decisions · Small samples · Not investment returns","模拟决策 · 样本有限 · 方向命中不代表投资收益");
    const canvas=el(panel,"canvas");
    canvas.width=1200;canvas.height=760;
    canvas.setAttribute("role","img");
    canvas.setAttribute("aria-label",summary+" · "+details.map(m=>markets[m.symbol][1]+" "+ratio(m)).join(" · "));
    const actions=el(panel,"div",null,"dm-links");
    const png=el(actions,"button",t("Download PNG","下载 PNG"));
    const copy=el(actions,"button",t("Copy results and link","复制战绩和链接"));
    png.type=copy.type="button";
    el(actions,"a",t("Dated link","固定日期链接")).href=fragment;
    const status=el(panel,"p");status.setAttribute("role","status");
    let ready=false;
    panel.ontoggle=()=>{
      if(!panel.open||ready)return;
      const c=canvas.getContext("2d");
      if(!c){png.disabled=true;return;}
      const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
      function line(text,x,y,size,color="#ecf5ff",max=1080){
        c.font="650 "+size+"px system-ui, Microsoft YaHei, sans-serif";
        c.fillStyle=color;c.fillText(text,x,y,max);
      }
      const mint="#90eed5",ice="#accaf2";
      rect(0,0,1200,760,"#101928");rect(0,0,1200,10,mint);
      line("QUANT ARENA   /   "+title,56,78,30,mint);
      line(labels[key],56,179,66);
      line(period,56,242,31,ice);
      line(t("Hits / settled","命中 / 结算"),56,337,29,ice);
      line(ratio(score),56,425,75,mint,400);
      line(t("Absent","缺席")+"  "+score.absent+"    "+t("Awaiting results","待出结果")+"  "+score.unresolved,56,490,25,ice,458);
      for(const [i,r] of details.entries()){
        const x=556+(i%2)*298,y=277+Math.floor(i/2)*133;
        rect(x,y,280,116,"#1c324d");
        line(markets[r.symbol][1],x+20,y+39,24,ice);
        line(ratio(r),x+20,y+94,43,"#fff",240);
      }
      rect(56,576,1088,2,"#39516a");
      line(note,56,637,28,ice);
      line(url.slice(8),56,704,25,mint);
      ready=true;
    };
    png.onclick=()=>{
      if(!ready||!panel.isConnected)return;
      canvas.toBlob(blob=>{
        if(!blob||!panel.isConnected)return;
        const a=document.createElement("a");
        a.href=URL.createObjectURL(blob);a.download="QA-"+(from?"week-":"profile-")+key+"-"+stamp+".png";
        a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
      },"image/png");
    };
    copy.onclick=async()=>{
      const text=summary+"\n"+note+"\n"+url;
      try{await navigator.clipboard.writeText(text);status.textContent=t("Copied","已复制");}
      catch{status.textContent=text;}
    };
    return panel;
  }

  function weekHome(snapshot){
    const api=globalThis.arenaPaired,dates=api.signalDates(snapshot);
    const parts=location.hash.split("/");
    const [,stamp="latest",key="kronos"]=parts;
    const cutoff=stamp==="latest"?dates[0]:stamp;
    if(![1,3].includes(parts.length)||!Object.hasOwn(labels,key)||!dates.includes(cutoff)){
      render(snapshot);
      el(root,"p",t("Check the weekly review date or participant.","请核对周报日期或参赛方。"),"dr-gap");
      root.scrollIntoView();return;
    }
    const w=api.weekReview(snapshot,cutoff,globalThis.arenaInsights);
    stopPractice?.();root.replaceChildren();
    const home=el(root,"section",null,"dm-home dw-week");
    const header=el(home,"div",null,"dl-head");
    el(header,"small",t("PAPER LEAGUE · WEEKLY REVIEW","模拟赛 · 每周回顾"));
    el(header,"a",t("← All decisions","← 返回每日决策")).href="#decision-center";
    el(home,"h2",w.start+" → "+w.end);
    const fields=el(home,"div",null,"dm-fields");
    const date=el(el(fields,"label",t("Through signal day","截至信号日")),"select");
    date.add(new Option(t("Latest","最新"),"latest"));
    for(const d of dates)date.add(new Option(d,d));
    date.value=stamp;
    const model=el(el(fields,"label",t("Featured participant","查看选手")),"select");
    for(const [k,v] of Object.entries(labels))model.add(new Option(v,k));
    model.value=key;
    fields.onchange=()=>{location.hash="#weekly/"+date.value+"/"+model.value;};
    const previous=dates.find(d=>d>=w.priorStart&&d<=w.priorEnd);
    if(previous)el(home,"a",t("Previous week through ","查看上周截至 ")+previous+" →").href="#weekly/"+previous+"/"+key;
    const highlight=el(home,"div",null,"ds-status");
    el(highlight,"strong",t("Settled market rounds ","已结算市场场次 ")+w.settled+"/"+w.due);
    el(highlight,"span",t("Due without result ","到期未出结果 ")+(w.due-w.settled));
    el(home,"p",t("By settlement date from Monday through the cutoff. Each market counts separately. Missing and unconfirmed calls are excluded from hits. The prior period covers the same weekdays.",
      "按周一到截止日的结算日期归组，市场分别计数。缺席和未确认的判断不计入命中率。上周取相同星期范围。"));
    const selected=w.scores.find(x=>x.key===key);
    const ratio=r=>r.graded?r.hits+"/"+r.graded:"—";
    const summary=el(home,"section",null,"dw-feature");
    el(summary,"h3",labels[key]+" · "+t("Hits ","命中 ")+ratio(selected));
    el(summary,"p",t("Always long on these calls ","同场始终持有命中 ")+(selected.graded?selected.longHits+"/"+selected.graded:"—")+
      t(" · Prior week "," · 上周同期 ")+ratio(selected.prior));
    const grid=el(summary,"div",null,"ds-values");
    for(const r of selected.breakdown){
      const item=el(grid,"div");el(item,"small",markets[r.symbol][1]);el(item,"b",ratio(r));
    }
    const share=playerCard(home,key,cutoff,w.start,selected,selected.breakdown,"#weekly/"+cutoff+"/"+key);
    share.open=true;
    const tools=el(home,"div",null,"dm-links");
    el(tools,"a",t("Model profile →","选手主页 →")).href="#model/"+key+"/"+cutoff;
    el(tools,"a",t("Pro · Filter individual models →","Pro · 筛选独立模型 →")).href="https://members.quantarenas.com/#tool=weekly&lang="+(zh?"zh":"en");
    tools.lastChild.rel="noreferrer nofollow";
    const save=el(tools,"button",t("Export week CSV","导出周报 CSV"));
    save.type="button";save.disabled=!w.due;
    save.onclick=()=>{
      const link=document.createElement("a");
      link.href=URL.createObjectURL(new Blob([api.weekCsv(w)],{type:"text/csv;charset=utf-8"}));
      link.download="QA-week-"+cutoff+".csv";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
    };
    el(home,"h3",t("All participants · Hits / settled","全部参赛方 · 命中 / 结算"));
    el(home,"p",t("Prior period ","上周同期 ")+w.priorStart+" → "+w.priorEnd+t(" · Different samples. A dash means no scored calls."," · 样本数量不同，横线表示无计分记录。"));
    for(const r of w.scores){
      const row=el(home,"article");
      el(row,"a",labels[r.key]).href="#weekly/"+cutoff+"/"+r.key;
      el(row,"strong",ratio(r));
      el(row,"span",t("Prior ","上周 ")+ratio(r.prior));
      el(row,"span",t("Absent ","缺席 ")+r.absent+t(" · Not entered "," · 未参赛 ")+r.outside+t(" · Awaiting "," · 待出结果 ")+r.unresolved);
    }
    root.scrollIntoView({block:"start"});
  }
  const followKey="qa:league:follows:v1";
  let memoryOnly=false,following={};
  function loadFollows(){
    if(memoryOnly)return;
    try{
      const raw=JSON.parse(localStorage.getItem(followKey)||"{}");
      following={};
      for(const key of Object.keys(labels)){
        if(!Object.hasOwn(raw,key)||!raw[key]||typeof raw[key]!=="object")continue;
        following[key]={};
        for(const symbol of Object.keys(markets)){
          const day=raw[key][symbol];
          if(typeof day==="string"&&/^\d{4}-\d\d-\d\d$/.test(day))following[key][symbol]=day;
        }
      }
    }catch{memoryOnly=true;}
  }
  function writeFollows(){
    if(memoryOnly)return;
    try{
      if(Object.keys(following).length)localStorage.setItem(followKey,JSON.stringify(following));
      else localStorage.removeItem(followKey);
    }catch{memoryOnly=true;}
  }
  function followControl(parent,key,marketRows,changed){
    const button=el(parent,"button",null,"dh-follow");
    button.type="button";
    button.dataset.privateLocal="";
    const show=()=>{
      const on=Object.hasOwn(following,key);
      button.textContent=on?t("Following · Remove","已关注 · 取消"):t("+ Follow","+ 关注");
      button.setAttribute("aria-pressed",String(on));
      button.setAttribute("aria-label",labels[key]+" · "+button.textContent);
    };
    show();
    button.onclick=()=>{
      const remove=button.getAttribute("aria-pressed")==="true";
      loadFollows();
      if(remove)delete following[key];
      else if(!Object.hasOwn(following,key))following[key]=Object.fromEntries(marketRows.map(m=>[m.symbol,m.date]));
      writeFollows();show();changed();
    };
  }
  function pulseHome(snapshot){
    const api=globalThis.arenaPaired,days=api.signalDates(snapshot);
    const [,stamp,...rest]=location.hash.split("/");
    const cutoff=stamp===undefined?days[0]:stamp;
    if(rest.length||!days.includes(cutoff)){
      render(snapshot);
      el(root,"p",t("No edition for this signal date.","该信号日暂无赛事日报。"),"dr-gap");
      root.scrollIntoView();return;
    }
    stopPractice?.();root.replaceChildren();
    const report=api.pulse(snapshot,cutoff,globalThis.arenaInsights);
    const page=el(root,"section",null,"dm-home dq-pulse");
    const top=el(page,"div",null,"dl-head");
    el(top,"small",t("PAPER LEAGUE · DAILY RECAP","模拟赛 · 赛事日报"));
    el(top,"a",t("← League hub","← 赛事中心")).href="#league";
    const header=el(page,"div",null,"dl-head");
    el(header,"h2",t("What changed · ","赛事看点 · ")+cutoff);
    const date=el(el(header,"label",t("Signal day ","信号日 ")),"select");
    for(const d of days)date.add(new Option(d,d));
    date.value=cutoff;
    date.onchange=()=>{location.hash="#pulse/"+date.value;};
    const menus=el(page,"div",null,"dm-links");
    if(report.previous)el(menus,"a",t("Previous edition","上一期")).href="#pulse/"+report.previous;
    el(menus,"a",t("Latest","最新一期")).href="#pulse";
    el(menus,"a",t("Dated link","固定日期链接")).href="#pulse/"+cutoff;
    el(menus,"a",t("Weekly recap","每周回顾")).href="#weekly/"+cutoff+"/kronos";
    const save=el(menus,"button",t("Signals CSV","导出信号 CSV"));
    save.type="button";
    save.onclick=()=>{
      const a=document.createElement("a");
      a.download="QA-pulse-"+cutoff+".csv";
      a.href=URL.createObjectURL(new Blob([api.pulseCsv(report)],{type:"text/csv;charset=utf-8"}));
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    };
    const direction={long:t("Long","持有"),cash:t("Cash","空仓"),none:t("No calls","无判断"),tie:t("Split","平票")};
    const stats=el(page,"div",null,"dm-stats");
    for(const [title,value] of [[t("Markets updated","更新市场"),report.markets.filter(m=>m.current).length+"/"+report.markets.length],
      [t("Model flips","判断转向"),report.changes.length],[t("Rank changes","名次变化"),report.movers.length],
      [t("Settled / due","结算 / 到期"),report.settlements.filter(r=>r.move!==null).length+"/"+report.settlements.length]]){
      const cell=el(stats,"div");el(cell,"span",title);el(cell,"strong",value);
    }
    el(page,"p",t("One vote per accepted independent model. QA Desk is shown separately. Only adjacent market sessions count as flips. Older market snapshots retain their own dates.",
      "仅统计独立模型的有效投票，QA Desk 单列。转向只比较相邻交易日，较早的市场记录保留原日期。"));
    const grid=el(page,"div",null,"dm-grid");
    for(const m of report.markets){
      const card=el(grid,"section");
      const h=el(card,"div",null,"dl-head");
      el(h,"b",markets[m.symbol][1]);el(h,"time",(m.current?"":t("Last signal ","上次信号 "))+m.date);
      el(card,"strong",(m.previous&&m.previous!==m.direction?direction[m.previous]+" → ":"")+direction[m.direction]);
      el(card,"p",direction.long+" "+m.long+" · "+direction.cash+" "+m.cash+" · QA Desk "+(direction[m.desk]||"—"));
      if(m.missing.length)el(card,"p",t("No valid call · ","无有效判断 · ")+m.missing.map(k=>labels[k]).join(" / "),"dq-absent");
      if(m.opposite)el(card,"b",t("Team opposes the majority","团队与多数独立模型方向相反"));
      const flips=report.changes.filter(r=>r.symbol===m.symbol);
      if(!m.current)el(card,"p",t("No new signal on this date.","本期无新信号。"));
      else if(!flips.length)el(card,"p",t("No confirmed flips.","没有可确认的转向。"));
      for(const r of flips){
        const line=el(card,"div",null,"dl-head");
        el(line,"a",labels[r.key]).href="#model/"+r.key+"/"+cutoff;
        el(line,"span",direction[r.from]+" → "+direction[r.to]);
      }
      el(card,"a",t("Review round →","回看该场 →")).href="#daily-results/"+m.symbol+"/"+m.date+"/";
    }
    function line(parent,label,value,url){
      const row=el(parent,"div",null,"dq-row");
      el(row,"a",label).href=url;el(row,"span",value);
    }
    const ranks=el(page,"section",null,"dq-ranks");
    el(ranks,"h3",t("Direction rank changes","方向命中榜异动"));
    el(ranks,"p",report.previous?t("Since "+report.previous+" · At least 5 settlements across markets. Samples differ. Entry of new models can change ranks.",
      "对比 "+report.previous+" · 各自至少结算 5 场。不同模型样本量可能不同，新模型上榜也会影响名次。"):t("First edition","首期记录"));
    for(const r of report.movers)line(ranks,labels[r.key],
      (r.newRank?t("New","新上榜"):"#"+r.prior)+" → #"+r.rank+" · "+t("Hits ","命中 ")+r.hits+"/"+r.count,
      "#model/"+r.key+"/"+cutoff);
    if(!report.movers.length)el(ranks,"p",t("No qualifying rank changes.","暂无符合条件的排名变化。"));
    el(ranks,"a",t("View full table →","完整排名 →")).href="#standings/all/5/own/"+cutoff;
    for(const [which,title] of [["settlements",t("Due this edition","本期到期")],["released",t("Earlier results now available","本期可查的往期结算")],
      ["overdue",t("Past due without data","往期待更新")],["upcoming",t("Next settlements","待结算日程")]]){
      if(!report[which].length&&["overdue","released"].includes(which))continue;
      const block=el(page,"section",null,"dq-"+which);
      el(block,"h3",title);
      for(const r of report[which]){
        const value=which==="upcoming"?r.due+" · "+r.calls+t(" calls"," 个判断"):
          (which==="settlements"?"":r.due+" · ")+(r.move===null?t("Awaiting market data","等待行情"):pct(r.move)+" · "+t("Hits ","命中 ")+(r.calls?r.hits+"/"+r.calls:"—"));
        line(block,markets[r.symbol][1]+" · "+r.signal,value,"#daily-results/"+r.symbol+"/"+r.signal+"/");
      }
      if(!report[which].length)el(block,"p",t("No rounds scheduled.","暂无安排。"));
    }
    el(page,"p",t("Dates beside tickers are signal dates. Moves are underlying returns before costs. Round links open the latest published results.",
      "品种旁为信号日期，涨跌为标的扣费前变动。场次链接展示最新已公布结果。"));
    root.scrollIntoView({block:"start"});
  }
  function leagueHome(snapshot){
    const book=globalThis.arenaPaired.leagueHome(snapshot,globalThis.arenaInsights);
    stopPractice?.();root.replaceChildren();loadFollows();
    const home=el(root,"section",null,"dm-home dh-home");
    const head=el(home,"div",null,"dl-head");
    el(head,"small",t("PAPER LEAGUE · LATEST SIGNAL ","模拟赛 · 最新信号 ")+book.latest);
    el(head,"a",t("All decisions →","全部决策 →")).href="#decision-center";
    el(home,"h2",t("AI league hub","AI 赛事中心"));
    const nav=el(home,"nav",null,"dm-links");
    if(globalThis.arenaPaired?.pulse)el(nav,"a",t("Daily recap","赛事日报")).href="#pulse";
    if(globalThis.arenaChallenge?.resolveFriend)el(nav,"a",t("Challenge a friend","好友对战")).href="#friends";
    if(globalThis.arenaChallenge?.personalSeason)el(nav,"a",t("My season","我的赛季")).href="#my-season";
    for(const [url,text] of [["#weekly",t("Weekly recap","每周回顾")],["#standings",t("Direction ranks","方向命中榜")],
        ["#returns",t("Returns","模拟收益榜")],["#risk",t("Risk ranks","风险榜")],["#daily-pick",t("Daily challenge","每日挑战")]]){
      el(nav,"a",text).href=url;
    }
    const hero=el(home,"section",null,"dh-hero");
    const f=book.focus;
    if(f){
      el(hero,"small",t("FEATURED SPLIT · ","焦点对决 · ")+markets[f.symbol][1]+" · "+f.date);
      const matchup=el(hero,"div",null,"dh-match");
      for(const key of [f.left,f.right]){
        const left=key===f.left;
        if(!left)el(matchup,"b","VS");
        const player=el(matchup,"div");
        el(player,"a",labels[key]).href="#model/"+key+"/"+f.date;
        el(player,"strong",left?t("Long","持有"):t("Cash","空仓"));
        el(player,"span",f.shared?t("Past shared hits ","历史同场命中 ")+(left?f.leftHits:f.rightHits)+"/"+f.shared:t("No shared results yet","暂无同场赛果"));
      }
      const actions=el(hero,"div",null,"dl-head");
      el(actions,"span",t("Settlement scheduled · ","预定结算 · ")+f.settlement);
      el(actions,"a",t("Compare the pair →","四市场对照 →")).href="#duels/"+f.symbol+"/"+f.date+"/"+f.left+"/"+f.right;
      el(hero,"p",t("Among opposing independent calls on the latest signal date, the most jointly settled rounds take priority. Ties rotate by date.",
        "从最新信号日的独立模型分歧中，优先选历史共同结算场次最多的一组，并列时按日期轮换。"));
    }else{
      el(hero,"strong",t("No opposing independent calls on the latest signal date.","最新信号日暂无方向相反的独立模型判断。"));
    }
    el(home,"h3",t("Latest market signals","各市场最新信号"));
    el(home,"p",t("Market dates differ. Counts include accepted independent decisions only. These are simulations.",
      "各市场更新日期不同，仅统计有效的独立模型判断。以下均为模拟记录。"));
    const grid=el(home,"div",null,"dh-grid");
    for(const m of book.markets){
      const card=el(grid,"section");
      el(card,"b",markets[m.symbol][1]);
      el(card,"time",m.date);
      const n=m.longs.length+m.cash.length;
      if(n){
        const meter=el(card,"meter");
        meter.max=n;meter.value=m.longs.length;
        meter.setAttribute("aria-label",t("Long calls","持有判断"));
        el(card,"span",t("Long ","持有 ")+m.longs.length+t(" · Cash "," · 空仓 ")+m.cash.length);
      }else el(card,"span",t("No accepted calls","无有效判断"));
      el(card,"a",t("Round →","回看 →")).href="#daily-results/"+m.symbol+"/"+m.date+"/";
    }
    const personal=el(home,"section",null,"dh-personal");
    personal.dataset.privateLocal="";
    const bar=el(personal,"div",null,"dl-head");
    el(bar,"h3",t("Following","我的关注"));
    const mark=el(bar,"button",t("Mark all as read","全部标为已读"));
    mark.type="button";
    const message=el(personal,"p");message.setAttribute("role","status");
    const current=el(personal,"div",null,"dh-current");
    const roster=el(personal,"details",null,"dh-roster");
    el(roster,"summary",t("Choose models to follow","选择关注的模型"));
    const choices=el(roster,"div");
    function update(){
      const keys=Object.keys(following);
      current.replaceChildren();
      let unread=0;
      for(const key of keys){
        const row=el(current,"section");
        el(row,"a",labels[key]).href="#model/"+key;
        const signals=el(row,"div",null,"dh-grid");
        for(const m of book.markets){
          const fresh=!!m.calls[key]&&m.date>(following[key][m.symbol]||"");
          if(fresh)unread++;
          const link=el(signals,"a",null,fresh?"dh-new":"");
          link.href="#daily-results/"+m.symbol+"/"+m.date+"/"+key;
          el(link,"b",markets[m.symbol][1]);
          el(link,"span",(fresh?t("New · ","新 · "):"")+(m.calls[key]==="long"?t("Long","持有"):m.calls[key]==="cash"?t("Cash","空仓"):t("No call","无判断")));
          el(link,"time",m.date);
        }
      }
      mark.disabled=!unread;
      message.textContent=(keys.length?unread+t(" unread model–market updates. "," 条未读模型动态。"):t("Follow a model to see its latest calls here. ","关注后可在此查看各模型最新判断。"))+
        (memoryOnly?t("Storage unavailable. Changes last until reload.","存储不可用，本次更改仅保留到刷新前。"):t("Stored only in this browser.","仅保存在本浏览器。"));
    }
    mark.onclick=()=>{
      loadFollows();
      for(const record of Object.values(following))for(const m of book.markets){
        if(!record[m.symbol]||record[m.symbol]<m.date)record[m.symbol]=m.date;
      }
      writeFollows();update();
    };
    roster.open=!Object.keys(following).length;
    for(const key of Object.keys(labels)){
      const item=el(choices,"div",null,"dl-head");
      el(item,"a",labels[key]).href="#model/"+key;
      followControl(item,key,book.markets,update);
    }
    update();root.scrollIntoView({block:"start"});
  }
  function modelHome(snapshot){
    const [,key,stamp,...extra]=location.hash.split("/");
    const dates=globalThis.arenaPaired.signalDates(snapshot);
    if(!Object.hasOwn(labels,key)||extra.length||(stamp!==undefined&&!dates.includes(stamp))||!dates.length){
      render(snapshot);
      el(root,"p",t("Profile unavailable. Check the model or date.","档案不可用，请核对模型和日期。"),"dr-gap");
      root.scrollIntoView();
      return;
    }
    const book=globalThis.arenaPaired.modelArchive(snapshot,key,stamp||dates[0],globalThis.arenaInsights);
    stopPractice?.();
    root.replaceChildren();
    const home=el(root,"section",null,"dm-home");
    const head=el(home,"div",null,"dl-head");
    el(head,"small",t("PAPER LEAGUE · MODEL PROFILE","模拟赛 · 模型主页"));
    el(head,"a",t("← All decisions","← 返回每日决策")).href="#decision-center";
    el(home,"h2",labels[key]);
    const bar=el(home,"div",null,"dm-fields");
    function select(parent,title,items,value){
      const input=el(el(parent,"label",title),"select");
      for(const [v,label] of items)input.add(new Option(label,v));
      input.value=value;
      return input;
    }
    const player=select(bar,t("Participant","参赛方"),Object.entries(labels),key);
    const date=select(bar,t("Through signal day","截至信号日"),[["",t("Latest","最新")],...dates.map(d=>[d,d])],stamp||"");
    player.onchange=date.onchange=()=>{location.hash="#model/"+player.value+(date.value?"/"+date.value:"");};
    const links=el(home,"div",null,"dm-links");
    el(links,"a",t("Direction rankings","方向命中榜")).href="#standings/all/5/own/"+book.cutoff;
    if(globalThis.arenaPaired?.leagueHome){
      loadFollows();
      const note=el(home,"p",null,"dh-note");
      note.setAttribute("role","status");
      const hint=()=>{note.textContent=memoryOnly?t("Following until reload only.","存储不可用，仅保留到刷新前。"):t("Follow updates in this browser only.","关注状态仅保存在本浏览器。");};
      followControl(links,key,globalThis.arenaPaired.leagueHome(snapshot,globalThis.arenaInsights).markets,hint);
      el(links,"a",t("My league →","我的赛事中心 →")).href="#league";
    }
    el(links,"a",t("Bookmark latest","收藏最新档案")).href="#model/"+key;
    el(links,"a",t("Dated link · ","固定日期链接 · ")+book.cutoff).href="#model/"+key+"/"+book.cutoff;
    const graded=rows=>rows.filter(r=>r.outcome==="hit"||r.outcome==="miss");
    const ratio=rows=>rows.length?rows.filter(r=>r.outcome==="hit").length+"/"+rows.length:"—";
    const scored=graded(book.rows);
    el(links,"a",t("Weekly recap","每周回顾")).href="#weekly/"+book.cutoff+"/"+key;
    playerCard(home,key,book.cutoff,null,{graded:scored.length,hits:scored.filter(r=>r.outcome==="hit").length,
      absent:book.rows.filter(r=>r.outcome==="missing").length,
      unresolved:book.rows.filter(r=>["pending","unresolved"].includes(r.outcome)).length},
      book.markets.map(m=>({...m,graded:m.settled})),"#model/"+key+"/"+book.cutoff);
    const metrics=el(home,"div",null,"dm-stats");
    for(const [label,value] of [[t("Accepted calls","有效判断"),book.rows.filter(r=>r.action).length],
      [t("Hits / settled","命中 / 结算"),ratio(scored)],[t("Pending","待结算"),book.rows.filter(r=>r.outcome==="pending").length],
      [t("Missing calls","缺席"),book.rows.filter(r=>r.outcome==="missing").length]]){
      const tile=el(metrics,"div");
      el(tile,"span",label);el(tile,"strong",value);
    }
    el(home,"p",t("One observation per market and signal. Each market stops at its last published signal by this date. No decision means no score. A flat move counts for cash. Short histories and model changes limit comparisons.",
      "每个市场的每次信号单独计数，按各市场截至所选日期最后一个已公布信号结算。无判断不计分，持平计空仓命中。样本少或模型版本变化会影响对比。"));
    el(home,"p",t("Up to 10 recent signals per market, oldest first. Select a mark to review. ✓ hit, × miss, … pending, – absent, · not entered, ? missing result.",
      "各市场最近 10 个信号从早到晚排列，点击符号回看。✓ 命中　× 未命中　… 待结算　– 缺席　· 未参赛　? 缺结算"),"dm-key");
    const grid=el(home,"div",null,"dm-grid");
    const outcomes={hit:t("Hit","命中"),miss:t("Miss","未命中"),pending:t("Pending","待结算"),
      unresolved:t("Result missing","缺结算"),missing:t("Absent","缺席"),notEntered:t("Not entered","未参赛")};
    const side=a=>a==="long"?t("Long","持有"):a==="cash"?t("Cash","空仓"):"—";
    for(const m of book.markets){
      const card=el(grid,"section");
      const last=book.rows.find(r=>r.symbol===m.symbol);
      const top=el(card,"div",null,"dl-head");
      el(top,"b",markets[m.symbol][1]);el(top,"time",m.asOf);
      el(card,"strong",last.action?side(last.action)+" · "+outcomes[last.outcome]:outcomes[last.outcome]);
      el(card,"p",t("Hit / settled ","命中 / 结算 ")+(m.settled?m.hits+"/"+m.settled:"—")+t(" · Flips "," · 转向 ")+m.flips);
      el(card,"p",side("long")+" "+m.long+" · "+side("cash")+" "+m.cash+" · "+outcomes.pending+" "+m.pending);
      el(card,"p",outcomes.missing+" "+m.missing+" · "+outcomes.notEntered+" "+m.notEntered+" · "+outcomes.unresolved+" "+m.unresolved);
      const recent=book.rows.filter(r=>r.symbol===m.symbol).slice(0,10).reverse();
      const strip=el(card,"div",null,"dm-strip");
      strip.setAttribute("aria-label",t("Recent rounds, oldest first","最近场次，从早到晚"));
      const marks={hit:"✓",miss:"×",pending:"…",missing:"–",notEntered:"·",unresolved:"?"};
      for(const r of recent){
        const item=el(strip,"a",marks[r.outcome]);
        item.dataset.outcome=r.outcome;
        item.href="#daily-results/"+r.symbol+"/"+r.date+"/"+key;
        item.title=r.date+" · "+side(r.action)+" · "+outcomes[r.outcome];
        item.setAttribute("aria-label",item.title);
      }
      const rival=key==="openai"?"kronos":"openai";
      el(card,"a",t("Compare with ","对比 ")+labels[rival]+" →").href="#duels/"+m.symbol+"/"+m.asOf+"/"+key+"/"+rival;
    }
    el(home,"h3",t("Decision archive","逐场记录"));
    const filters=el(home,"div",null,"dm-fields");
    const market=select(filters,t("Market","市场"),[["",t("All markets","全部市场")],...book.markets.map(m=>[m.symbol,markets[m.symbol][1]])],"");
    const filter=select(filters,t("Outcome","结果"),[["",t("All outcomes","全部结果")],["settled",t("All settled","全部已结算")],...Object.entries(outcomes)],"");
    const month=select(filters,t("Signal month","信号月份"),[["",t("All months","全部月份")],...[...new Set(book.rows.map(r=>r.date.slice(0,7)))].map(v=>[v,v])],"");
    const months=el(home,"details",null,"dm-months");
    el(months,"summary",t("Monthly record by signal date","按信号月份查看表现"));
    const summary=el(months,"div");
    function showMonths(rows){
      summary.replaceChildren();
      const periods=new Map();
      for(const row of rows){
        const month=row.date.slice(0,7);
        if(!periods.has(month))periods.set(month,[]);
        periods.get(month).push(row);
      }
      for(const [stamp,entries] of periods){
        const line=el(summary,"div",null,"dl-head");
        el(line,"b",stamp);
        const scored=graded(entries);
        el(line,"span",t("Hits ","命中 ")+ratio(scored)+" · "+side("long")+" "+ratio(scored.filter(r=>r.action==="long"))+
          " · "+side("cash")+" "+ratio(scored.filter(r=>r.action==="cash"))+" · "+outcomes.pending+" "+entries.filter(r=>r.outcome==="pending").length);
      }
    }
    const count=el(home,"p");count.setAttribute("role","status");
    const save=el(home,"button",t("Export filtered CSV","导出筛选明细 CSV"));
    const log=el(home,"div",null,"dm-log");
    const more=el(home,"button",t("Show 12 more","再看 12 条"));
    save.type=more.type="button";
    function draw(){
      const rows=book.rows.filter(r=>(!market.value||r.symbol===market.value)&&r.date.startsWith(month.value));
      showMonths(rows);
      const active=graded(rows);
      const visible=rows.filter(r=>!filter.value||(filter.value==="settled"?r.move!==null:r.outcome===filter.value));
      count.textContent=t("Market and month · Hits ","所选市场与月份 · 命中 ")+ratio(active)+" · "+side("long")+" "+ratio(active.filter(r=>r.action==="long"))+
        " · "+side("cash")+" "+ratio(active.filter(r=>r.action==="cash"))+t(" · Filtered rows "," · 筛选后记录 ")+visible.length;
      log.replaceChildren();
      save.disabled=!visible.length;
      if(!visible.length)el(log,"p",t("No records match these filters.","没有符合条件的记录。"));
      save.onclick=()=>{
        if(!visible.length)return;
        const a=document.createElement("a");
        a.href=URL.createObjectURL(new Blob([globalThis.arenaPaired.archiveCsv(book,visible)],{type:"text/csv;charset=utf-8"}));
        a.download="QA-"+key+"-"+book.cutoff+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
      };
      let offset=0;
      function append(){
        for(const r of visible.slice(offset,offset+12)){
          const row=el(log,"article");
          el(row,"b",markets[r.symbol][1]+" · "+r.date);
          el(row,"span",side(r.action)+" · "+outcomes[r.outcome]+(r.move===null?"":" · "+t("Market ","标的 ")+pct(r.move)));
          el(row,"small",r.action?(r.model||labels[key]):absence(r.status,key));
          el(row,"a",t("Round →","查看场次 →")).href="#daily-results/"+r.symbol+"/"+r.date+"/"+key;
        }
        offset+=12;
        more.hidden=offset>=visible.length;
      }
      more.onclick=append;append();
    }
    market.onchange=filter.onchange=month.onchange=draw;
    draw();
    root.scrollIntoView({block:"start"});
  }
  function personalHome(snapshot){
    stopPractice?.();root.replaceChildren();
    const game=globalThis.arenaChallenge;
    const home=el(root,"section",null,"dm-home dp-season");
    home.dataset.privateLocal="";
    const header=el(home,"div",null,"dl-head");
    el(header,"small",t("PERSONAL PRACTICE · UTC","个人练习 · UTC"));
    el(header,"a",t("← League hub","← 赛事中心")).href="#league";
    el(home,"h2",t("My monthly season","我的月度赛季"));
    el(home,"p",t("A pick locked before the deadline checks you in once per UTC day, even across markets. Historical replays are excluded. Records are local to this browser and do not affect public standings.",
      "在截止前锁定判断即签到。同一 UTC 日参加多个市场只记一天。历史重玩不计入。战绩保存在本浏览器，不计入公开排名。"));
    const main=el(home,"div");
    const titles={start:t("First lock","首次锁定"),streak:t("Three in a row","连续三天"),week:t("Seven in a row","连续七天"),
      markets:t("Four markets","四市场挑战"),settled:t("Five results","五场结算"),month:t("15 active days","月内签到 15 天")};
    let timer,month="",rival="kronos";
    function draw(){
      if(!home.isConnected)return;
      clearTimeout(timer);
      main.replaceChildren();
      let book;
      const now=Date.now();
      try{book=game.personalSeason(localStorage,snapshot,now,month);}
      catch{
        el(main,"p",t("Local storage is unavailable. Enable it to review locked picks.","无法读取本地存储，启用后可查看已锁定的判断。"),"dr-gap");
        return;
      }
      timer=setTimeout(draw,book.next-now+25);
      const controls=el(main,"div",null,"dl-head");
      const select=el(el(controls,"label",t("Season ","赛季 ")),"select");
      for(const m of book.months)select.add(new Option(m,m));
      select.value=book.month;
      select.onchange=()=>{month=select.value===book.current?"":select.value;draw();main.querySelector("select").focus({preventScroll:true});};
      el(controls,"a",t("Open daily challenges →","参加每日挑战 →")).href="#practice-markets";
      if(book.month===book.current){
        const status=el(main,"div",null,"ds-status");
        el(status,"strong",book.checked?t("Checked in today","今日已签到"):t("No pick locked today","今日尚未签到"));
        el(status,"span",book.today+" UTC · "+t("Current streak ","当前连续签到 ")+book.streak+t(book.streak===1?" day":" days"," 天"));
      }
      const stats=el(main,"div",null,"dm-stats");
      for(const [caption,value] of [[t("Active days","签到天数"),book.dates.length],[t("Best streak","月内最长连续"),book.best],
        [t("Hits / settled","命中 / 结算"),book.graded?book.hits+"/"+book.graded:"—"],[t("Awaiting results","待出结果"),book.rows.length-book.graded]]){
        const card=el(stats,"div");el(card,"span",caption);el(card,"strong",value);
      }
      const done=book.goals.filter(g=>g.earned).length;
      el(main,"h3",t("Season milestones","赛季成就")+" · "+done+"/"+book.goals.length);
      const badges=el(main,"div",null,"dp-badges");
      for(const goal of book.goals){
        const badge=el(badges,"div");badge.dataset.earned=String(goal.earned);
        el(badge,"b",(goal.earned?"✓ ":"")+titles[goal.id]);
        el(badge,"span",goal.earned?t("Earned","已达成"):goal.value+" / "+goal.goal);
        const bar=el(badge,"progress");bar.max=goal.goal;bar.value=Math.min(goal.value,goal.goal);
        bar.setAttribute("aria-label",titles[goal.id]);
      }
      el(main,"h3",t("Check-in calendar","签到日历")+" · "+book.month);
      const calendar=el(main,"div",null,"dp-month");
      for(const name of t(["Mo","Tu","We","Th","Fr","Sa","Su"],["一","二","三","四","五","六","日"]))el(calendar,"small",name);
      const first=new Date(book.month+"-01T00:00:00Z");
      for(let i=0;i<(first.getUTCDay()+6)%7;i++)el(calendar,"div");
      const selected=el(main,"p");selected.setAttribute("role","status");
      const results=el(main,"div",null,"dp-season-log");
      function show(date){
        results.replaceChildren();
        const items=book.rows.filter(r=>!date||r.locked===date);
        selected.textContent=(date||t("All days","全部日期"))+" · "+items.length+t(items.length===1?" pick":" picks"," 次判断");
        for(const button of calendar.querySelectorAll("button"))button.setAttribute("aria-pressed",String(button.dataset.day===date));
        for(const r of items){
          const row=el(results,"div");
          el(row,"b",r.locked+" · "+markets[r.symbol][1]);
          el(row,"span",(r.action==="long"?t("Long","持有"):t("Cash","空仓"))+" · "+
            (r.hit===null?t("Awaiting result","待出结果"):r.hit?t("Hit","命中"):t("Miss","未命中")));
          el(row,"small",t("Signal ","信号 ")+r.signal+t(" · Due "," · 结算 ")+r.due);
        }
        if(!items.length)el(results,"p",t("Lock a pick during an open challenge to start your record.","在开放的每日挑战中锁定判断，即可开始记录。"));
      }
      for(let i=1;i<=31;i++){
        const d=new Date(first.getTime()+(i-1)*86400000).toISOString().slice(0,10);
        if(!d.startsWith(book.month+"-"))break;
        const on=book.dates.includes(d);
        const tile=el(calendar,on?"button":"span",String(i));
        if(d===book.today)tile.setAttribute("aria-current","date");
        if(on){
          tile.type="button";tile.dataset.day=d;tile.setAttribute("aria-label",d);
          tile.onclick=()=>show(tile.getAttribute("aria-pressed")==="true"?"":d);
        }
      }
      show("");
      const versus=el(main,"section",null,"dp-season-duel");
      el(versus,"h3",t("My season vs AI","本月人机对战"));
      const opponent=el(el(versus,"label",t("Opponent ","对手 ")),"select");
      for(const [key,label] of Object.entries(labels))opponent.add(new Option(label,key));
      opponent.value=rival;
      const score=el(versus,"p");score.setAttribute("role","status");
      function compare(){
        rival=opponent.value;
        const result=game.personalDuel(book.rows,rival);
        score.textContent=result.count?t("You ","你 ")+result.mine+" · "+labels[rival]+" "+result.theirs+
          t(" · Shared settlements "," · 共同结算 ")+result.count+t(" · Disagreements "," · 分歧 ")+result.split:
          t("No jointly settled calls with this opponent.","与该对手暂无共同结算。");
      }
      opponent.onchange=compare;compare();
    }
    const sync=e=>{if(e.key===null||e.key.startsWith("qa:practice:v1:"))draw();};
    const visible=()=>{if(!document.hidden)draw();};
    window.addEventListener("storage",sync);
    document.addEventListener("visibilitychange",visible);
    stopPractice=()=>{clearTimeout(timer);window.removeEventListener("storage",sync);document.removeEventListener("visibilitychange",visible);};
    draw();root.scrollIntoView({block:"start"});
  }
  function friendLobby(snapshot){
    stopPractice?.();
    root.replaceChildren();
    const game=globalThis.arenaChallenge;
    const home=el(root,"section",null,"dm-home df-lobby");
    home.dataset.privateLocal="";
    const top=el(home,"div",null,"dl-head");
    el(top,"small",t("FRIENDLY · HISTORICAL REPLAY","好友赛 · 历史回放"));
    el(top,"a",t("← League hub","← 返回赛事中心")).href="#league";
    el(home,"h2",t("Challenge a friend","好友同场挑战"));
    el(home,"p",t("Play up to three settled rounds, then send an invite. Your friend answers the same questions and can send both scores back. No accounts or season points.",
      "先挑战最多三场已结算的历史题，再复制邀请。好友答完同一组题后，可将双方比分发回。无需登录，不计赛季积分。"));
    el(home,"p",t("Group mode · After playing, create a leaderboard for up to eight people. Send numbered invites, merge replies and download a results poster.",
      "多人赛 · 答完后可创建最多 8 人的好友榜，分发编号邀请，合并回复并下载对战海报。"));
    const choices=el(home,"div",null,"dm-fields");
    const market=el(el(choices,"label",t("Market","市场")),"select");
    const rival=el(el(choices,"label",t("AI opponent","AI 对手")),"select");
    const data=new Map();
    for(const [symbol,[,name]] of Object.entries(markets)){
      const m=symbol==="BTC-USD"?snapshot:snapshot.markets?.[symbol];
      if(!m?.rounds?.length||m.symbol!==symbol)continue;
      const sets=Object.keys(labels).map(k=>[k,game.practiceRounds(m,k)]).filter(([,r])=>r.length);
      if(!sets.length)continue;
      market.add(new Option(name,symbol));data.set(symbol,new Map(sets));
    }
    const result=el(home,"div",null,"play-friends");
    result.setAttribute("aria-live","polite");
    function choose(){
      result.replaceChildren();
      const rounds=data.get(market.value)?.get(rival.value);
      if(!rounds){
        el(result,"p",t("No settled rounds available yet.","暂时没有已结算的可用题目。"));
        return;
      }
      el(result,"h3",markets[market.value][1]+" · "+labels[rival.value]);
      el(result,"p",t("Signal dates · ","信号日 · ")+rounds.map(r=>r.signal.replaceAll("-","‑")).join(" / "));
      el(result,"a",t("Start my replay →","开始答题 →"),"df-begin").href=game.replayHash(market.value,rival.value,rounds);
    }
    function populate(){
      const previous=rival.value;
      rival.replaceChildren();
      for(const [id,rows] of data.get(market.value)||[])rival.add(new Option(labels[id]+" · "+rows.length,id));
      if(data.get(market.value)?.has(previous))rival.value=previous;
      choose();
    }
    market.onchange=populate;rival.onchange=choose;populate();
    el(home,"p",t("Choose a questions-only link or include your total. Scores in links are visible and editable. A perfect score or zero can reveal your picks.",
      "分享时可选仅发题目，或附上总分。网址中的分数可见、可修改，满分或零分可能让人推断出你的判断。"));
    root.scrollIntoView({block:"start"});
  }
  function openRound(snapshot) {
    if((location.hash==="#pulse"||location.hash.startsWith("#pulse/"))&&globalThis.arenaPaired?.pulse){
      pulseHome(snapshot);return true;
    }
    if(location.hash==="#friends"&&globalThis.arenaChallenge?.resolveFriend){
      friendLobby(snapshot);return true;
    }
    if(location.hash==="#my-season"&&globalThis.arenaChallenge?.personalSeason){
      personalHome(snapshot);return true;
    }
    if(location.hash==="#league"&&globalThis.arenaPaired?.leagueHome){
      leagueHome(snapshot);return true;
    }
    if((location.hash==="#weekly"||location.hash.startsWith("#weekly/"))&&globalThis.arenaPaired?.weekReview){
      weekHome(snapshot);return true;
    }
    if((location.hash==="#risk"||location.hash.startsWith("#risk/"))&&globalThis.arenaPaired?.riskBoard){
      returnHome(snapshot,true);return true;
    }
    if((location.hash==="#returns"||location.hash.startsWith("#returns/"))&&globalThis.arenaPaired?.returnBoard){
      returnHome(snapshot);return true;
    }
    if((location.hash==="#standings"||location.hash.startsWith("#standings/"))&&globalThis.arenaPaired?.standings){
      standingsHome(snapshot);return true;
    }
    if(location.hash.startsWith("#model/")&&globalThis.arenaPaired?.modelArchive){
      modelHome(snapshot);return true;
    }
    const featured=location.hash==="#daily-pick";
    const group=/^#(group|join)\//.test(location.hash);
    const friendly=group||location.hash.startsWith("#friend/")||location.hash.startsWith("#podium/");
    if(featured||friendly||location.hash.startsWith("#play/")){
      stopPractice?.();
      root.replaceChildren();
      const landing=el(root,"div",null,"dl-invitation");
      const game=globalThis.arenaChallenge;
      if(friendly)landing.setAttribute("data-private-local","");
      const invite=group?game?.resolveGroup?.(snapshot,labels,location.hash):friendly?game?.resolveFriend?.(snapshot,labels,location.hash):
        featured?game?.featuredReplay?.(snapshot,labels,Date.now()):game?.resolveReplay?.(snapshot,labels,location.hash);
      if(group&&invite&&!invite.seat){
        game.groupPanel(landing,invite,labels,t,el);
      }else if(invite?.scores?.length===2){
        el(landing,"h2",t("Friendly results","好友对战结果")+" · "+markets[invite.data.symbol][1]);
        game.friendPanel(landing,invite,labels,t,el);
      }else if(invite){
        invite.suggested=!featured&&location.hash===suggestedHash;
        const daily=invite.suggested?game.featuredReplay(snapshot,labels,Date.now()):null;
        invite.featured=featured||daily?.hash===location.hash;
        if(invite.featured&&daily)invite.edition=daily.edition;
        if(game.featuredReplay)invite.onFinish=stage=>nextReplay(stage,snapshot,invite);
        game.mount(landing,invite.data,null,labels,t,el,pct,null,invite);
      }else{
        el(landing,"h3",t("Challenge unavailable","无法打开同场挑战"));
        if(featured)el(landing,"p",t("No eligible historical rounds yet. Check back after settlement.",
          "暂时没有符合条件的历史场次，结算后再来看看。"),"dr-gap");
        else el(landing,"p",t("Check the invitation. Every round needs a matching settled call.",
          "请核对邀请链接。所有场次都需要有对应的已结算判断。"),"dr-gap");
      }
      el(landing,"a",t("Explore all markets and challenges →","查看全部市场和挑战 →")).href="#my-challenge";
      landing.scrollIntoView({block:"start"});
      return true;
    }
    if(location.hash.startsWith("#duels/")){
      const [,market,date,left,right,...other]=location.hash.split("/");
      const data=market==="BTC-USD"?snapshot:snapshot.markets?.[market];
      if(!other.length && Object.hasOwn(markets,market) && data?.rounds?.some(r=>r.date===date) &&
          Object.hasOwn(labels,left) && Object.hasOwn(labels,right) && left!==right){
        render(snapshot,market,"",date,null,null,{left,right,open:true});
      }else{
        replaceMatch("#market-duels");
        render(snapshot);
        const panel=root.querySelector("#market-duels");
        if(panel)el(panel,"p",t("Invalid link. Showing the default comparison.","链接无效，已显示默认对照。"),"dr-gap");
      }
      root.querySelector("#market-duels")?.scrollIntoView();
      return true;
    }
    if(openMatch(snapshot))return true;
    const [target, symbol, signal, focus = "", ...other] = location.hash.split("/");
    if (target !== "#daily-results" || !symbol) return false;
    const data = symbol === "BTC-USD" ? snapshot : snapshot.markets?.[symbol];
    if (Object.hasOwn(markets, symbol) && data?.rounds.some(r => r.date === signal) &&
        (!focus || Object.hasOwn(labels, focus)) && !other.length) {
      render(snapshot, symbol, focus, signal);
    } else {
      render(snapshot);
      const panel = document.getElementById("daily-results");
      if (panel) {
        const warning = el(panel, "p", t("This link has no matching round. Showing the latest BTC signal.",
          "未找到链接中的场次，当前显示最新 BTC 信号。"), "dr-gap");
        panel.prepend(warning);
      }
    }
    document.getElementById("daily-results")?.scrollIntoView();
    return true;
  }

  async function start() {
    const packed = document.getElementById("daily-snapshot");
    let snapshot;
    if (packed) snapshot = JSON.parse(packed.textContent);
    else {
      const result = await fetch("/data/ai_daily.json", {cache: "no-cache"});
      if (!result.ok) throw new Error("Daily data unavailable");
      snapshot = await result.json();
    }
    if (!openRound(snapshot)) render(snapshot);
    window.addEventListener("hashchange", () => {
      if(root.querySelector(".dm-home")&&!location.hash.startsWith("#model/")){
        if(openRound(snapshot))return;
        render(snapshot);
        if(location.hash==="#decision-center")root.scrollIntoView({block:"start"});
        if(location.hash==="#practice-markets")root.querySelector("#practice-markets")?.scrollIntoView({block:"start"});
        if(location.hash==="#my-challenge")root.querySelector("#my-challenge")?.scrollIntoView({block:"start"});
      }
      if(root.querySelector(".dl-invitation")&&location.hash!=="#daily-pick"&&!/^#(play|friend|podium|join|group)\//.test(location.hash)){
        render(snapshot);
        if(location.hash==="#my-challenge")root.querySelector("#my-challenge")?.scrollIntoView();
      }
      if (location.hash === "#team-trial") {
        const button = root.querySelector(".df-launch");
        if (button && !button.hidden) button.click();
      } else if(["#attendance","#market-duels"].includes(location.hash)){
        const table=root.querySelector(location.hash);
        if(table){table.open=true;table.scrollIntoView();}
      } else openRound(snapshot);
    });
    if (["#practice-markets", "#team-trial", "#paper-funds", "#decision-center", "#daily-team", "#my-challenge", "#consensus", "#attendance", "#market-duels", "#daily-results"].includes(location.hash)) document.querySelector(location.hash)?.scrollIntoView();
  }
  start().catch(() => {
    root.textContent = t("Daily data unavailable. See the separate rule replay below.", "每日赛数据暂不可用。下方为独立规则回放。");
  });
})();
