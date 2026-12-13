(() => {
  "use strict";
  const $ = key => document.getElementById("rb-" + key);
  const t = (en, zh) => document.documentElement.lang.startsWith("zh") ? zh : en;
  const fields = {
    fast: t("Fast days", "短期天数"), mid: t("Middle days", "中期天数"), slow: t("Slow days", "长期天数"),
    period: t("Lookback", "窗口天数"), low: t("Enter below", "低于时买入"), high: t("Exit above", "高于时卖出"),
    width: t("Band width (σ)", "带宽 (σ)")
  };
  const presets = {
    dual:{fast:50,slow:200}, triple:{fast:50,mid:100,slow:200},
    rsi:{period:14,low:30,high:70}, bands:{period:20,width:2}
  };
  const explain = {
    dual:t("Hold while the fast average is above the slow average. Otherwise hold cash.",
      "短均线高于长均线时持有，否则空仓。"),
    triple:t("Buy on a bullish stack. Exit on a bearish stack. Keep the last target between them.",
      "短、中、长均线从高到低排列时买入，完全反转时退出，其他情况保持原目标。"),
    rsi:t("Enter below the low threshold. Exit above the high threshold. Use simple RSI.",
      "简单 RSI 低于下限时买入，高于上限时退出。"),
    bands:t("Buy at or below the lower band. Exit at or above the mean.",
      "收盘触及或低于下轨时买入，回到均线或以上时退出。")
  };
  const problems = {
    format:t("Use a UTF-8 CSV with just date,close and one observation per line.", "请选择仅含 date,close 两列的 UTF-8 CSV，每行一条记录。"),
    size:t("Limit the CSV to 1 MiB and 10,000 rows.", "CSV 不能超过 1 MiB 或 10,000 条记录。"),
    date:t("Dates must be valid YYYY-MM-DD values.", "请使用有效的 YYYY-MM-DD 日期。"),
    order:t("Sort dates from oldest to newest and remove duplicates.", "日期须严格递增，请检查重复行和倒序。"),
    price:t("Close must be a number from 1e-10 to 1e12.", "收盘价须为 1e-10 至 1e12 之间的数字。"),
    config:t("Choose increasing whole windows from 2 to 500, RSI thresholds from 1 to 99 in order, width 0.1–5, stop 0–90% and fees 0–500 bp.",
      "窗口须为 2 至 500 的递增整数，RSI 阈值为 1 至 99 且下限小于上限，带宽 0.1 至 5，止损 0 至 90%，成本 0 至 500 基点。"),
    json:t("Load a saved rule JSON up to 4 KiB, with no extra keys or code.", "请使用本页保存的规则 JSON，限 4 KiB，不接受额外字段或代码。"),
    short:t("Add more prices or shorten the window. Minimum rows", "价格记录不足，请增加数据或缩短周期。最少需要"),
    overflow:t("The result exceeds the calculation range. Check price units.", "结果超出计算范围，请检查价格单位。"),
    limit:t("Up to 10 runs in 5 seconds. Please try again shortly.", "5 秒内最多运行 10 次，请稍后再试。"),
    timeout:t("Calculation timed out. Try fewer rows.", "计算超时，请减少数据行数。"),
    worker:t("Unable to run locally. Reload the page and try again.", "无法启动本机计算，请刷新重试。")
  };
  const actions = {
    buy:t("Buy","买入"),sell:t("Sell","卖出"),close:t("Final exit","期末清仓"),
    stop:t("Stop exit","止损退出"),none:t("No fill","无成交")
  };
  const el = (tag,parent,text="")=>{
    const n=document.createElement(tag);
    n.textContent=text;
    parent.append(n);
    return n;
  };
  function sample(){
    const rows=[];
    let price=100, seed=503;
    for(let i=0;rows.length<780;i++){
      const d=new Date(Date.UTC(2022,0,3+i));
      if(d.getUTCDay()===0||d.getUTCDay()===6)continue;
      seed=seed*16807%2147483647;
      const k=rows.length;
      price*=1.00045+.0039*Math.sin(k/36)+.0018*Math.cos(k/11)+.026*(seed/2147483647-.5);
      rows.push({date:d.toISOString().slice(0,10),close:+price.toFixed(4)});
    }
    return rows;
  }
  let rows=[], result=null, first=0, runId=0, timer, worker;
  let loadId=0, loading=false, attempts=[];
  const pct=x=>Math.abs(x)>1e4 ? (x*100).toExponential(2)+"%" : (x*100).toFixed(2)+"%";
  const price=x=>x<.0001||x>1e7?x.toExponential(3):String(+x.toFixed(6));
  function metric(parent,name,value){
    const pair=el("dl",parent);
    el("dt",pair,name);el("dd",pair,value);
  }
  function inputs(values=presets[$("rule").value]){
    $("fields").replaceChildren();
    for(const key of Object.keys(presets[$("rule").value])){
      const control=el("input",el("label",$("fields"),fields[key]));
      control.type="number";control.id="rb-"+key;control.required=true;
      control.step=["width","low","high"].includes(key)?"any":"1";
      control.value=values[key];
    }
    $("rule-text").textContent=explain[$("rule").value];
  }
  function settings(){
    const rule=$("rule").value, config={version:1,rule};
    for(const key of ["stop","fee",...Object.keys(presets[rule])])config[key]=$(key).valueAsNumber;
    return QARules.validate(config);
  }
  function stop(){
    clearTimeout(timer);
    if(worker)worker.terminate();
    worker=null;
    $("run").disabled=loading;
  }
  function invalidate(message=t("Run the backtest to see this rule.","请运行回测查看当前规则。")){
    runId++;
    stop();
    result=null;
    $("error").textContent="";
    $("output").hidden=true;
    $("empty").hidden=false;
    $("empty").textContent=message;
    $("chart").onclick=$("scrub").oninput=$("back").onclick=$("forward").onclick=null;
    for(const id of ["chart","metrics","inspect","heading","window","context"])$(id).replaceChildren();
  }
  function fail(code){
    invalidate();
    let text=problems[code]||problems.worker;
    if(code==="short")text+=" "+(first+2);
    $("error").textContent=text;
    $("empty").textContent=text;
  }
  function stopLoading(){
    loading=false;
    $("run").disabled=false;
  }
  function source(synthetic){
    $("source").textContent=(synthetic?t("Synthetic weekdays","合成工作日"):t("Local CSV","本机 CSV"))+
      " · "+rows.length+t(" closes"," 条收盘价");
  }
  function demo(){
    ++loadId;
    stopLoading();
    $("data").value="";
    rows=sample();
    source(true);
    run(false);
  }
  async function load(kind){
    const file=$(kind).files[0];
    if(!file)return;
    const id=++loadId;
    $(kind).value="";
    loading=true;
    invalidate(t("Reading…","正在读取…"));
    const data=kind==="data";
    if(data){rows=[];$("source").textContent=t("Select a CSV or restore the example.","选择 CSV 或恢复示例。")}
    try{
      if(file.size>(data?QARules.MAX_BYTES:4096))throw Error(data?"size":"json");
      const text=await file.text();
      if(id!==loadId)return;
      if(data){
        rows=QARules.parse(text);
        source(false);
      }else{
        const c=QARules.validate(JSON.parse(text));
        $("rule").value=c.rule;inputs(c);
        $("fee").value=c.fee;$("stop").value=c.stop;
      }
      stopLoading();
      run(false);
    }catch(e){
      if(id!==loadId)return;
      stopLoading();
      fail(data?e.message:"json");
    }
  }
  function run(focus){
    if(loading)return;
    invalidate(t("Calculating…","正在计算…"));
    const id=runId;
    try{
      if(!rows.length)throw Error("format");
      const config=settings();
      first=config.slow??(config.period+Number(config.rule==="rsi"));
      if(rows.length<first+2)throw Error("short");
      const time=performance.now();
      attempts=attempts.filter(v=>time-v<5000);
      if(attempts.length>=10)throw Error("limit");
      attempts.push(time);
      worker=new Worker("/rule-worker.js?v=20261213rules1");
      $("run").disabled=true;
      timer=setTimeout(()=>{if(id===runId)fail("timeout")},4000);
      worker.onerror=()=>{if(id===runId)fail("worker")};
      worker.onmessage=event=>{
        if(id!==runId)return;
        stop();
        if(event.data.error)return fail(event.data.error);
        result=event.data.result;
        show(focus);
      };
      worker.postMessage({config,rows});
    }catch(e){fail(e.message)}
  }
  function plot(){
    const svg=$("chart"), path=result.path;
    svg.replaceChildren();
    const w=svg.clientWidth,h=svg.clientHeight;
    if(!w||!h)return;
    const left=w<400?57:73,right=w-8,last=path.length-1;
    let low=1,high=1;
    for(const row of path){low=Math.min(low,row.net,row.hold);high=Math.max(high,row.net,row.hold)}
    const pad=Math.max(.005,(high-low)*.08);
    low-=pad;high+=pad;
    const x=i=>left+(right-left)*i/last;
    const y=v=>15+(h-64)*(high-v)/(high-low);
    const draw=(tag,attrs,text="")=>{
      const n=document.createElementNS(svg.namespaceURI,tag);
      for(const [key,value] of Object.entries(attrs))n.setAttribute(key,value);
      n.textContent=text;
      svg.append(n);
      return n;
    };
    svg.setAttribute("viewBox","0 0 "+w+" "+h);
    draw("rect",{x:left,y:9,width:x(first)-left,height:h-46,fill:"#ffffff0b"});
    const step=(high-low)/4;
    for(let i=Math.ceil((low-1)/step);i<=Math.floor((high-1)/step);i++){
      const v=1+i*step;
      draw("line",{x1:left,x2:right,y1:y(v),y2:y(v),stroke:"#39585d"});
      const value=(v-1)*100;
      draw("text",{x:left-6,y:y(v)+4,"text-anchor":"end"},
        (Math.abs(value)>=10000?value.toExponential(0):+value.toFixed(high-low<.1?1:0))+"%");
    }
    draw("line",{x1:left,x2:right,y1:y(1),y2:y(1),stroke:"#819493","stroke-dasharray":"2 4"});
    draw("line",{x1:x(first),x2:x(first),y1:8,y2:h-35,stroke:"#8ba2a0","stroke-dasharray":"3 4"});
    for(const key of ["hold","net"]){
      draw("polyline",{points:path.map((row,i)=>x(i).toFixed(2)+","+y(row[key]).toFixed(2)).join(" "),
        fill:"none",stroke:key==="net"?"#8bedc2":"#ffd18b","stroke-width":key==="net"?2.3:1.7,
        "stroke-dasharray":key==="net"?"none":"6 4","stroke-linejoin":"round"});
    }
    draw("rect",{x:left,y:h-36,width:right-left,height:7,fill:"#315457"});
    for(let i=0;i<last;i++){
      if(!path[i].position)continue;
      const start=i;
      while(i<last&&path[i].position)i++;
      draw("rect",{x:x(start),y:h-36,width:Math.max(x(i)-x(start),1),height:7,fill:"#439c85"});
    }
    for(const i of [0,last])draw("text",{x:x(i),y:h-7,"text-anchor":i?"end":"start"},path[i].date);
    const guide=draw("line",{stroke:"#edf4f2",y1:8,y2:h-28});
    const point=draw("circle",{r:4,fill:"#8bedc2",stroke:"#163b40"});
    const at=i=>{
      const row=path[i];
      guide.setAttribute("x1",x(i));guide.setAttribute("x2",x(i));
      point.setAttribute("cx",x(i));point.setAttribute("cy",y(row.net));
      $("scrub").value=i;
      $("scrub").setAttribute("aria-valuetext",row.date+" "+pct(row.net-1));
      const inspect=$("inspect");
      inspect.replaceChildren();
      const state=value=>value?t("Long","持有"):t("Cash","空仓");
      metric(inspect,t("Date","日期"),row.date);
      metric(inspect,t("Close","收盘价"),price(row.close));
      metric(inspect,t("Net return","策略累计收益"),pct(row.net-1));
      metric(inspect,t("Order at close","收盘成交"),actions[row.action]);
      metric(inspect,t("Position","收盘后仓位"),state(row.position));
      metric(inspect,t("Next target","下期目标"),i===last?t("End of test","回测结束"):
        i<first-1?t("Warm-up","预热期"):state(row.target));
      for(const [key,dir] of [["back",-1],["forward",1]]){
        let j=i+dir;
        while(path[j]?.action==="none")j+=dir;
        $(key).disabled=!path[j];
        $(key).onclick=()=>{if(path[j])at(j)};
      }
    };
    $("scrub").oninput=()=>at($("scrub").valueAsNumber);
    svg.onclick=event=>{
      const local=event.clientX-svg.getBoundingClientRect().left;
      at(Math.max(0,Math.min(last,Math.round(last*(local-left)/(right-left)))));
    };
    at($("scrub").valueAsNumber);
  }
  function show(focus){
    $("output").hidden=false;$("empty").hidden=true;
    $("heading").textContent=$("rule").selectedOptions[0].textContent;
    $("context").textContent=[
      t("Warm-up ","预热 ")+first+t(" closes"," 日"),
      t("Time invested ","持仓占比 ")+pct(result.exposure),
      t("Cumulative costs ","累计费用 ")+pct(result.fees)
    ].join(" · ");
    $("window").textContent=t("Test from ","回测区间 ")+rows[first].date+" – "+rows.at(-1).date;
    const stats=$("metrics");
    metric(stats,t("Strategy net","策略净收益"),pct(result.net-1));
    metric(stats,t("Buy and hold","买入持有"),pct(result.hold-1));
    metric(stats,t("Max drawdown","最大回撤"),pct(result.drawdown));
    metric(stats,t("Round trips","往返交易"),result.trades);
    $("scrub").max=rows.length-1;$("scrub").value=rows.length-1;
    plot();
    if(focus&&innerWidth<=850){
      $("result").focus({preventScroll:true});
      $("result").scrollIntoView({block:"start"});
    }
  }
  function download(name,type,text){
    const a=document.createElement("a");
    a.download="quant-arena-"+name;
    a.href=URL.createObjectURL(new Blob([text],{type}));
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  }
  $("save").onclick=()=>{
    try{download("rule.json","application/json",JSON.stringify(settings(),null,2))}
    catch{fail("config")}
  };
  $("example-file").onclick=()=>download("example.csv","text/csv","date,close\n"+sample().map(r=>r.date+","+r.close).join("\n"));
  $("export").onclick=()=>{
    if(!result)return;
    const keys=["date","close","target","position","net","hold","action"];
    download("daily.csv","text/csv",[keys.join(","),...result.path.map(row=>keys.map(k=>row[k]).join(","))].join("\n"));
  };
  $("open").onclick=()=>$("config").click();
  $("config").onchange=()=>load("config");
  $("data").onchange=()=>load("data");
  $("sample").onclick=demo;
  $("rule").onchange=()=>{inputs();invalidate()};
  $("form").oninput=()=>invalidate();
  $("form").onsubmit=e=>{e.preventDefault();run(true)};
  new ResizeObserver(()=>{if(result)plot()}).observe($("chart"));
  window.addEventListener("pagehide",()=>{++loadId;stopLoading();rows=[];invalidate()});
  window.addEventListener("pageshow",e=>{if(e.persisted)location.reload()});
  $("app").hidden=false;
  inputs();demo();
})();
