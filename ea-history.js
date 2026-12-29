// Public H1 summaries only. Each row is an overlapping historical simulation.
(function(root){
  "use strict";
  const symbols=["EURUSD","GBPUSD","USDJPY","XAUUSD"];
  const day=value=>typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&
    Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;

  function historyRows(runs,symbol){
    if(!symbols.includes(symbol)||!Array.isArray(runs)||runs.length<2||runs.length>12)throw Error("Invalid history");
    const ids=new Set();
    const batches=runs.map((run,i)=>{
      if(!day(run.day)||(i&&run.day>=runs[i-1].day)||!run.version||run.version!==runs[0].version)
        throw Error("Incomparable batches");
      const window=run.windows?.[symbol];
      if(window&&(!day(window[0])||!day(window[1])||window[0]>window[1]))throw Error("Invalid price window");
      if(run.replayedAt&&!day(run.replayedAt))throw Error("Invalid replay date");
      const rows=run.markets[symbol], positions=new Map();
      for(const [id,pnl,dd,trades] of rows){
        if(!/^EA-[0-9]+$/.test(id)||positions.has(id)||!Number.isFinite(pnl)||!Number.isFinite(dd)||
           dd<0||!Number.isSafeInteger(trades)||trades<1)throw Error("Invalid market row");
        positions.set(id,{rank:positions.size+1,pnl,dd,trades});
        ids.add(id);
      }
      return {date:run.day,replayed:run.replayedAt||"",start:window?.[0]||"",end:window?.[1]||"",
        size:rows.length,positions};
    });
    return Array.from(ids,id=>{
      const entries=batches.map(({positions,...batch})=>({...batch,result:positions.get(id)||null}));
      const graded=entries.filter(e=>e.result);
      const streak=entries.findIndex(e=>!e.result);
      const profitable=graded.filter(e=>e.result.pnl>0).length;
      const top=graded.filter(e=>e.result.rank<=10).length;
      const worst=Math.max(...graded.map(e=>e.result.dd));
      return {id,symbol,entries,listed:graded.length,profitable,top,worst,streak:streak<0?entries.length:streak};
    });
  }

  function reviewRuns(record,limits={}){
    const {entries}=record;
    const {drop=5,rise=5,periods=Math.min(3,entries.length),cap=20,trades=30}=limits;
    if(![drop,rise].every(v=>[1,3,5,10,20].includes(v))||![10,20,30,50,100].includes(cap)||
        ![1,10,30,50,100].includes(trades)||!Number.isInteger(periods)||periods<2||periods>entries.length)
      throw Error("Invalid history limits");
    const [a,b,c]=entries.map(e=>e.result);
    const reasons=[];
    const comparable=!!(a&&b);
    const returnChange=comparable?Number((a.pnl-b.pnl).toFixed(2)):null;
    const ddChange=comparable?Number((a.dd-b.dd).toFixed(2)):null;
    if(comparable){
      if(a.pnl<0&&b.pnl>0)reasons.push("reversal");
      if(returnChange<=-drop)reasons.push("return");
      if(ddChange>=rise)reasons.push("drawdown");
    }
    const threeListed=!!(a&&b&&c);
    const declining=threeListed&&a.pnl<b.pnl&&b.pnl<c.pnl;
    const window=entries.slice(0,periods);
    const passed=window.filter(e=>e.result&&e.result.pnl>0&&e.result.dd<=cap&&e.result.trades>=trades).length;
    const missing=window.filter(e=>!e.result).length;
    return {drop,rise,periods,cap,trades,comparable,returnChange,ddChange,reasons,threeListed,declining,
      alert:reasons.length>0,passed,missing,consistent:passed===periods};
  }

  function crossScreen(source,limits,{minimum=2,required="",full=false,quiet=false}={}){
    if(![1,2,3,4].includes(minimum)||(required&&!symbols.includes(required)))throw Error("Invalid market filter");
    const ids=new Map();
    for(const symbol of symbols){
      for(const row of source.get(symbol)){
        if(!ids.has(row.id))ids.set(row.id,new Map());
        ids.get(row.id).set(symbol,row);
      }
    }
    const matches=[];
    for(const [id,records] of ids){
      const cells=symbols.map(symbol=>{
        const row=records.get(symbol);
        if(!row)return {symbol,status:"absent"};
        const test=reviewRuns(row,limits);
        const entries=row.entries.slice(0,test.periods);
        const status=test.missing?"missing":!test.consistent?"failed":quiet&&test.alert?"excluded":"pass";
        const issues=[];
        if(entries.some(e=>e.result&&e.result.pnl<=0))issues.push("return");
        if(entries.some(e=>e.result&&e.result.dd>test.cap))issues.push("drawdown");
        if(entries.some(e=>e.result&&e.result.trades<test.trades))issues.push("trades");
        return {symbol,status,test,issues};
      });
      const passed=cells.filter(c=>c.status==="pass");
      if(passed.length<minimum||required&&!passed.some(c=>c.symbol===required))continue;
      if(full&&cells.some(c=>!c.test||c.test.missing))continue;
      matches.push({id,count:passed.length,cells});
    }
    matches.sort((a,b)=>b.count-a.count||Number(a.id.slice(3))-Number(b.id.slice(3)));
    return {matches,total:ids.size,minimum,required,full,quiet};
  }

  function exportCross({matches,minimum,required,full,quiet}){
    const lines=["ea_id,passing_markets,market,status,issues,passing_runs,missing_runs,latest_alert,runs,dd_cap_pct,min_trades,drop_pp,rise_pp,min_markets,required_market,require_full,exclude_alerts"];
    for(const {id,count,cells} of matches){
      const {periods,cap,trades,drop,rise}=cells.find(c=>c.test).test;
      for(const {symbol,status,test,issues} of cells){
        lines.push([id,count,symbol,status,issues?.join("|"),test?.passed,test?.missing??periods,
          test?.comparable?test.alert:"",periods,cap,trades,drop,rise,minimum,required,full,quiet].join(","));
      }
    }
    return lines.join("\r\n");
  }

  function screen(rows,mode,limits){
    return rows.filter(r=>{
      if(mode==="alert")return reviewRuns(r,limits).alert;
      if(mode==="declining")return reviewRuns(r,limits).declining;
      if(mode==="consistent")return reviewRuns(r,limits).consistent;
      if(mode==="incomplete")return !reviewRuns(r,limits).comparable;
      const n=r.entries.length;
      if(mode==="always")return r.listed===n;
      if(mode==="positive")return r.profitable===n;
      if(mode==="top")return r.top===n;
      if(mode==="gap")return r.listed<n;
      return mode==="all";
    });
  }

  function exportRows(record){
    const lines=["market,ea_id,batch_date,recalculated_on,price_start,price_end,rank,eligible_count,return_pct,max_drawdown_pct,trades"];
    for(const e of record.entries){
      const r=e.result;
      lines.push([record.symbol,record.id,e.date,e.replayed,e.start,e.end,r?.rank,e.size,r?.pnl,r?.dd,r?.trades].join(","));
    }
    return lines.join("\r\n")+"\r\n";
  }

  function exportScreen(rows,limits) {
    const lines=["market,ea_id,first_batch,last_batch,runs,listed,current_streak,profitable_when_listed,top_ten,worst_listed_dd_pct,return_change_pp,dd_change_pp,return_drop_limit_pp,dd_rise_limit_pp,review_flags,three_run_decline,recent_runs,dd_cap_pct,min_trades,passed_runs,missing_runs,consistent"];
    for(const r of rows){
      const test=reviewRuns(r,limits);
      lines.push([r.symbol,r.id,r.entries.at(-1).date,r.entries[0].date,r.entries.length,
        r.listed,r.streak,r.profitable,r.top,r.worst,test.returnChange,test.ddChange,test.drop,test.rise,
        test.comparable?test.reasons.join("|")||"clear":"missing",test.threeListed?Number(test.declining):null,
        test.periods,test.cap,test.trades,test.passed,test.missing,Number(test.consistent)].join(","));
    }
    return lines.join("\r\n")+"\r\n";
  }

  function compareHistory(left,right){
    if(left.id===right.id||left.symbol!==right.symbol||left.entries.length!==right.entries.length)
      throw Error("Select two different EAs in the same market");
    const rows=left.entries.map((a,i)=>{
      const b=right.entries[i];
      if(a.date!==b.date||a.start!==b.start||a.end!==b.end||a.replayed!==b.replayed||a.size!==b.size)
        throw Error("Mismatched windows");
      const common=!!(a.result&&b.result);
      return {date:a.date,start:a.start,end:a.end,replayed:a.replayed,a:a.result,b:b.result,common,
        returnGap:common?a.result.pnl-b.result.pnl:null,ddGap:common?a.result.dd-b.result.dd:null};
    });
    const shared=rows.filter(row=>row.common);
    return {symbol:left.symbol,left:left.id,right:right.id,rows,count:shared.length,
      higher:shared.filter(r=>r.returnGap>0).length,lowerDD:shared.filter(r=>r.ddGap<0).length,
      both:shared.filter(r=>r.returnGap>0&&r.ddGap<0).length};
  }

  function exportComparison(pair){
    const lines=["market,ea_a,ea_b,batch_date,recalculated_on,price_start,price_end,shared,rank_a,rank_b,return_a_pct,return_b_pct,return_gap_pp,max_dd_a_pct,max_dd_b_pct,max_dd_gap_pp"];
    for(const r of pair.rows)lines.push([pair.symbol,pair.left,pair.right,r.date,r.replayed,r.start,r.end,
      Number(r.common),r.a?.rank,r.b?.rank,r.a?.pnl,r.b?.pnl,r.returnGap?.toFixed(2),r.a?.dd,r.b?.dd,r.ddGap?.toFixed(2)].join(","));
    return lines.join("\r\n")+"\r\n";
  }

  if(typeof module==="object"&&module.exports){
    module.exports={crossScreen,exportCross,historyRows,reviewRuns,screen,exportRows,compareHistory,exportComparison,exportScreen};
    return;
  }
  // Fixed public examples, newest first. Keep these numbers paired with the dates in research_preview.
  function deskPreview(panel){
    const tr=(en,zh)=>document.documentElement.lang.startsWith("zh")?zh:en;
    const cases={
      "EA-298":{XAUUSD:[[21,23,53.67],[9,82.52,43.41]],USDJPY:[[15,.89,6.66],[7,3.99,5.4]],EURUSD:[[24,.71,7.56],[22,2.49,7.45]]},
      "EA-919":{XAUUSD:[[44,-26.61,39.59],[42,-10.99,31.72]],USDJPY:[[37,-2.94,6.31],[49,-3.3,6.29]],EURUSD:[[19,1.96,1.59],[24,2.21,1.56]]},
      "EA-16849":{XAUUSD:[[25,13.96,11.63],[24,27.64,11.4]],USDJPY:[[23,-.2,1.34],[27,.11,1.53]],EURUSD:[[22,1.31,1.31],[25,.93,1.32]]}
    };
    const get=k=>panel.querySelector("#desk-"+k);
    const id=get("id"),pp=get("pp"),rank=get("rank"),result=get("result"),note=get("note").querySelector("div");
    for(const key of Object.keys(cases))id.add(new Option(key,key));
    for(const field of [pp,rank]){
      for(const n of [1,3,5,10,20])field.add(new Option(n,n));
      field.value="5";
      field.onchange=drawPreview;
    }
    const put=(parent,tag,text)=>{
      const node=document.createElement(tag);
      node.textContent=text;
      parent.append(node);
      return node;
    };
    const labels={return:tr("Return drop","收益下降"),drawdown:tr("Drawdown rise","回撤扩大"),
      reversal:tr("Profit to loss","由盈转亏"),rank:tr("Rank drop","名次下降")};
    function drawPreview(){
      result.replaceChildren();note.replaceChildren();
      const status=put(result,"strong","");
      const cards=put(result,"div","");
      const alerts=[];
      for(const [symbol,pair] of Object.entries(cases[id.value])){
        const entries=pair.map(([rank,pnl,dd])=>({result:{rank,pnl,dd}}));
        const [a,b]=entries.map(e=>e.result);
        const {reasons,returnChange,ddChange}=reviewRuns({entries},{drop:Number(pp.value),rise:Number(pp.value)});
        if(a.rank-b.rank>=Number(rank.value))reasons.push("rank");
        const card=put(cards,"article","");
        card.dataset.flag=String(!!reasons.length);
        put(card,"strong",symbol);
        put(card,"b",reasons.length?reasons.map(k=>labels[k]).join(" · "):tr("No alert","未触发"));
        const pct=x=>x.toFixed(2)+"%";
        for(const [label,old,next] of [[tr("Return","收益"),pct(b.pnl),pct(a.pnl)],[tr("Max DD","最大回撤"),pct(b.dd),pct(a.dd)],[tr("Rank","名次"),b.rank,a.rank]]){
          const row=put(card,"div","");
          put(row,"span",label);put(row,"span",old+" → "+next);
        }
        if(!reasons.length)continue;
        alerts.push(symbol);
        put(note,"strong",symbol+" · "+reasons.map(k=>labels[k]).join(" / "));
        const delta=x=>(x>0?"+":"")+x.toFixed(2)+tr(" pp"," 个百分点");
        put(note,"p",tr("Return ","收益变化 ")+delta(returnChange)+tr(" · Drawdown "," · 回撤变化 ")+delta(ddChange)+
          tr(" · Rank "," · 名次 ")+b.rank+" → "+a.rank);
      }
      status.textContent=id.value+" · "+alerts.length+tr(" of 3 markets flagged"," / 3 个市场需复查");
      put(note,"p",alerts.length?tr("Next check · Compare the trades added and removed between the two windows. A rank drop can also reflect changes in the other EAs.",
        "下一步可对比两个回测窗口新增和移出的交易。名次下滑也可能来自其他 EA 的表现变化。"):
        tr("No threshold was crossed. An unflagged backtest can still lose money. Try a lower threshold to see smaller changes.",
          "没有触发当前门槛。未触发的回测仍可能亏损，调低门槛可以查看较小的变化。"));
    }
    id.onchange=drawPreview;
    drawPreview();panel.hidden=false;
    function reveal(){
      if(location.hash==="#desk-preview"){
        panel.open=true;
        panel.scrollIntoView({block:"start"});
      }
    }
    window.addEventListener("hashchange",reveal);
    reveal();
  }
  const preview=document.getElementById("desk-preview");
  if(preview)deskPreview(preview);
  const host=document.getElementById("ea-history");
  if(!host)return;
  const t=(en,cn)=>document.documentElement.lang.startsWith("zh")?cn:en;
  const field=id=>host.querySelector("#eah-"+id);
  const market=field("market"),mode=field("view"),ea=field("ea"),save=field("csv"),output=field("output");
  const fmt=v=>(v>0?"+":"")+v.toFixed(2)+"%";
  const add=(parent,tag,text,cls)=>{
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    el.textContent=text;
    parent.append(el);
    return el;
  };
  let source,batch,filtered=[];
  const other=field("other");
  function drawComparison(pair){
    const section=add(output,"section","","eah-pair");
    add(section,"h3",pair.left+t(" vs "," 对比 ")+pair.right);
    add(section,"p",t(`Both listed in ${pair.count} of ${pair.rows.length} runs. Gaps below are ${pair.left} minus ${pair.right}, in percentage points.`,
      `共 ${pair.rows.length} 期，双方共同入榜 ${pair.count} 期。下方差值为 ${pair.left} 减去 ${pair.right}，单位为百分点。`));
    if(pair.count){
      add(section,"b",t(`${pair.left} had higher returns in ${pair.higher}, lower drawdown in ${pair.lowerDD}, and both in ${pair.both}.`,
        `${pair.left} 收益较高 ${pair.higher} 期、回撤较小 ${pair.lowerDD} 期，同时满足两项 ${pair.both} 期。`));
    }
    const pp=x=>(x>0?"+":"")+x.toFixed(2);
    for(const r of pair.rows){
      const line=add(section,"div","","eah-paired-row");
      add(line,"strong",r.date+(r.replayed?t(" · Recalculated"," · 历史重算"):""));
      if(!r.common){
        const absent=[!r.a&&pair.left,!r.b&&pair.right].filter(Boolean).join(" / ");
        add(line,"span",absent+t(" unlisted · Excluded"," 未入榜 · 排除"));
        continue;
      }
      add(line,"span",t("Return gap ","收益差 ")+pp(r.returnGap));
      add(line,"span",t("Drawdown gap ","回撤差 ")+pp(r.ddGap));
    }
    const file=add(section,"button",t("Export comparison CSV","导出同窗对比 CSV"),"button ghost");
    file.type="button";
    file.onclick=()=>download("QA-pair-"+pair.symbol+"-"+pair.left+"-"+pair.right,exportComparison(pair));
  }
  function download(filename,body,extension="csv"){
    const link=document.createElement("a");
    link.download=filename+"."+extension;
    link.href=URL.createObjectURL(new Blob([body],{type:extension==="json"?"application/json":"text/csv;charset=utf-8"}));
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),2000);
  }
  function limits(){
    return Object.fromEntries(["drop","rise","periods","cap","trades"].map(k=>[k,Number(field(k).value)]));
  }
  function screenRules(){
    return {...limits(),minimum:Number(field("minimum").value),required:field("required").value,
      full:field("full").checked,quiet:field("quiet").checked};
  }
  function planFile(pins){
    const rules=screenRules();
    const baseline=crossScreen(source,rules,rules).matches.map(row=>row.id);
    const ranks={},metrics={};
    const latest=symbols.map(s=>new Map(source.get(s).map(row=>[row.id,row.entries[0].result])));
    for(const id of new Set([...pins,...baseline])){
      ranks[id]=latest.map(m=>m.get(id)?.rank??null);
      metrics[id]=latest.map(m=>{
        const r=m.get(id);
        return r?[r.pnl,r.dd]:null;
      });
    }
    const name=pins.length?pins.join(" + ").slice(0,48):t("Cross-market screen","跨市场筛选")+" · "+batch.day;
    return {kind:"qa-ea-watch-v1",name,day:batch.day,version:batch.version,rules,pins,baseline,ranks,metrics,rankDrop:5};
  }
  function handoff(box,pins,count){
    if(!box)return;
    box.replaceChildren();
    box.hidden=!pins.length&&!count;
    if(box.hidden)return;
    const pair=pins.length===2;
    const test=pins.length===1?reviewRuns(source.get(market.value).find(r=>r.id===pins[0]),limits()):null;
    const task=!pins.length?"screen":pair?"pair":test.missing?"gap":test.alert||test.declining?"review":"watch";
    box.dataset.task=task;
    const titles={
      screen:t("Which EAs will still qualify next time?","下一期还有哪些 EA 达标？"),
      pair:t("Recheck both EAs on the next run","下期一起复查这两个 EA"),
      gap:t("Recheck this EA across incomplete runs","跟踪缺期 EA 的后续入榜情况"),
      review:t("Keep this result for your next review","保留本期结果，跟踪后续变化"),
      watch:t("Track this EA across four markets","跟踪这个 EA 在四个市场的表现")
    };
    add(box,"strong",titles[task]);
    const description=pins.length?pins.join(" + ")+t(" will be pinned. The plan also includes your cross-market rules and matches.",
      " 将加入收藏。方案也包含当前跨市场条件和达标名单。"):
      count+t(" matches with your filters and the latest ranks. Pro shows new matches and departures when you reopen the file.",
        " 个达标 EA，附筛选条件和本期名次。下次用 Pro 打开文件可查看新增和移出的候选。");
    add(box,"p",description);
    const actions=add(box,"div","","hero-actions");
    const savePlan=add(actions,"button",t("Save plan free · JSON","免费保存方案 · JSON"),"button primary");
    savePlan.type="button";
    savePlan.onclick=()=>{
      const plan=planFile(pins);
      download("QA-EA-"+(pins.join("-")||"screen")+"-"+batch.day,JSON.stringify(plan),"json");
    };
    const previewLink=add(actions,"a",t("Try a sample report →","免费试读报告 →"),"link");
    previewLink.href=t("/pro/","/zh/pro/")+"#desk-preview";
    const member=add(actions,"a",pins.length?t("Pro · Research desk ↗","Pro · 研究工作台 ↗"):t("Pro · Watch portfolios ↗","Pro · 收藏组合 ↗"),"link");
    member.href="https://members.quantarenas.com/#tool="+(pins.length?"research":"ea-watch")+"&lang="+t("en","zh");
    for(const link of [previewLink,member]){
      link.target="_blank";
      link.rel="noopener noreferrer";
    }
    add(box,"small",t("The file stays on your device. Save any open work first. In Pro, choose Open local plan to review "+batch.day+" against later runs.",
      "文件保存在本机。请先保存原有工作，再在 Pro 中选择「导入本机方案」，即可将 "+batch.day+" 的记录与后续批次对比。"));
  }
  const warnings={
    reversal:t("Profit turned to loss","由盈转亏"),
    return:t("Return drop reached limit","收益降幅达到阈值"),
    drawdown:t("Drawdown increase reached limit","回撤增幅达到阈值")
  };
  function verdict(test){
    if(!test.comparable)return t("Latest pair incomplete","最近两期不齐");
    return test.alert?test.reasons.map(key=>warnings[key]).join(" · "):t("No trigger","未触发");
  }
  function explain(record){
    const test=reviewRuns(record,limits());
    const box=add(output,"div","","eah-diagnosis");
    box.dataset.alert=test.alert?"review":test.comparable?"clear":"missing";
    add(box,"strong",verdict(test));
    if(test.comparable){
      const diff=n=>(n>0?"+":"")+n.toFixed(2);
      add(box,"div",t(`Latest vs prior · Return ${diff(test.returnChange)} pp · Drawdown ${diff(test.ddChange)} pp`,
        `本期对上期 · 收益率变化 ${diff(test.returnChange)} 个百分点 · 回撤变化 ${diff(test.ddChange)} 个百分点`));
    }
    if(test.declining)add(box,"div",t("Returns fell across the last three runs.","最近三期收益率逐期下降。"));
    add(box,"div",t(`Passed ${test.passed}/${test.periods} recent runs · ${test.missing} missing`,
      `最近 ${test.periods} 期中 ${test.passed} 期达标 · 缺少 ${test.missing} 期`));
  }
  function draw(){
    output.replaceChildren();
    const record=filtered.find(r=>r.id===ea.value);
    const against=other.value;
    const alternatives=filtered.filter(r=>r.id!==ea.value);
    other.replaceChildren(new Option(t("No comparison","不对比"),""),...alternatives.map(r=>new Option(r.id,r.id)));
    if(alternatives.some(r=>r.id===against))other.value=against;
    other.disabled=!alternatives.length;
    save.disabled=ea.disabled=!record;
    save.onclick=null;
    handoff(field("plan"),record?[ea.value,...(other.value?[other.value]:[])]:[],0);
    if(!record){
      add(output,"p",t("No EA meets this filter across all available runs.","当前筛选没有匹配的 EA。"));
      return;
    }
    const n=record.entries.length;
    add(output,"p",t(`${filtered.length} matching · ${record.id} · ${record.symbol}`,
      `匹配 ${filtered.length} 个 · ${record.id} · ${record.symbol}`),"eah-caption");
    const metrics=add(output,"div","","eah-metrics");
    for(const [title,value] of [
      [t("Listed","入榜期数"),record.listed+"/"+n],
      [t("Current streak","连续入榜"),record.streak+t(record.streak===1?" run":" runs"," 期")],
      [t("Profitable when listed","盈利 / 入榜"),record.profitable+"/"+record.listed],
      [t("Worst listed drawdown","入榜期最深回撤"),record.worst.toFixed(2)+"%"]
    ]){
      const tile=add(metrics,"div","");
      add(tile,"span",title);
      add(tile,"strong",value);
    }
    explain(record);
    const opponent=alternatives.find(r=>r.id===other.value);
    if(opponent)drawComparison(compareHistory(record,opponent));
    const log=add(output,"div","","eah-log");
    for(const e of record.entries){
      const item=add(log,"div","","eah-row");
      const dates=add(item,"div","");
      add(dates,"b",e.date);
      if(e.replayed)add(dates,"small",t("Recalculated ","历史重算于 ")+e.replayed+" UTC","eah-recast");
      if(e.start)add(dates,"small",e.start+" → "+e.end);
      if(!e.result){
        add(item,"span",t("Not listed · No score","未入榜 · 不计分"),"eah-absent");
        continue;
      }
      const r=e.result;
      const rank=add(item,"div","");
      add(rank,"span",t("Rank ","名次 ")+r.rank+" / "+e.size);
      const bar=add(rank,"meter","");
      bar.min=0;bar.max=e.size;bar.value=e.size-r.rank+1;
      bar.setAttribute("aria-label",t("Rank ","名次 ")+r.rank+"/"+e.size);
      const pnl=add(item,"div","");
      add(pnl,"small",t("Return","模拟收益"));
      add(pnl,"strong",fmt(r.pnl));
      const risk=add(item,"div","");
      add(risk,"small",t("Max drawdown","最大回撤"));
      add(risk,"strong",r.dd.toFixed(2)+"%");
      add(item,"span",r.trades+t(" trades"," 笔交易"));
    }
    add(output,"small",t("Newest first. Dates below each run show the price window. Longer bars mean a higher rank. Recalculated rows use archived prices with the current rules. Overlap means these are not independent returns.",
      "按批次从新到旧排列，日期下方为行情区间。横条越长，排名越靠前。历史重算使用封存行情和当前规则。各期区间重叠，不能把收益逐期累加。"));
    const details=add(output,"a",t("Open current EA details →","查看当前 EA 详情 →"),"link");
    details.href="/ea-pages/"+t("","zh/")+record.id+".html";
    save.onclick=()=>download("QA-history-"+record.symbol+"-"+record.id,exportRows(record));
  }
  const all=field("list"),board=all.querySelector("tbody"),exportAll=all.querySelector("button");
  function showMatches(){
    board.replaceChildren();
    all.hidden=filtered.length===0;
    all.querySelector("summary").textContent=t("All matching EAs · ","查看全部匹配 EA · ")+filtered.length;
    exportAll.onclick=()=>download("QA-history-"+market.value+"-"+mode.value,exportScreen(filtered,limits()));
    for(const item of filtered){
      const tr=board.insertRow();
      const label=add(tr,"th","");
      label.scope="row";
      const open=add(label,"button",item.id);
      open.type="button";
      open.onclick=()=>{
        ea.value=item.id;
        all.open=false;
        draw();
        ea.focus({preventScroll:true});
        host.scrollIntoView({block:"start"});
      };
      const test=reviewRuns(item,limits());
      for(const value of [verdict(test),test.passed+"/"+test.periods,item.listed+"/"+item.entries.length,item.streak,item.profitable+"/"+item.listed,
        item.top+"/"+item.listed,item.worst.toFixed(2)+"%"])add(tr,"td",value);
    }
  }
  const cross=field("cross");
  function showCross(){
    if(!cross)return;
    const rules=screenRules();
    const result=crossScreen(source,rules,rules);
    handoff(field("screen-plan"),[],result.matches.length);
    const count=result.matches.length;
    cross.querySelector("summary").textContent=t("Cross-market screen","跨市场持续达标筛选")+" · "+count+" / "+result.total;
    const board=field("matrix");
    board.replaceChildren();
    field("cross-save").disabled=!count;
    field("cross-save").onclick=()=>download("QA-cross-market",exportCross(result));
    if(!count)add(board,"p",t("No EA meets all selected conditions.","没有 EA 同时满足所选条件。"));
    const labels={return:t("Nonpositive","未盈利"),drawdown:t("DD over cap","回撤超限"),trades:t("Few trades","笔数不足")};
    for(const {id,cells,count} of result.matches){
      const row=add(board,"div","","eah-cross-row");
      add(row,"strong",id+" · "+count+"/4");
      for(const {symbol,status,test,issues} of cells){
        const cell=add(row,test?"button":"span",symbol);
        cell.className=status==="absent"?"eah-unlisted":"eah-"+status;
        const reason=status==="absent"?t("Unlisted","未入榜"):status==="missing"?t("Missing ","缺期 ")+test.missing:
          status==="excluded"?t("Excluded","已排除"):status==="pass"?t("Pass","达标"):issues.map(k=>labels[k]).join(" / ");
        add(cell,"small",reason+(test?.alert?t(" · Review"," · 复查"):""));
        if(!test)continue;
        cell.type="button";
        cell.setAttribute("aria-label",id+" "+symbol+" "+cell.lastChild.textContent);
        cell.onclick=()=>{
          market.value=symbol;
          mode.value="all";
          other.value="";
          cross.open=false;
          all.open=false;
          refresh();
          ea.value=id;
          draw();
          ea.focus({preventScroll:true});
          host.scrollIntoView({block:"start"});
        };
      }
    }
  }
  function refresh(){
    const previous=ea.value;
    const rows=source.get(market.value);
    const config=limits();
    const checks=rows.map(r=>reviewRuns(r,config));
    field("active").textContent=t(
      `Return −${config.drop} pp · Drawdown +${config.rise} pp. Last ${config.periods} runs · Positive return, DD ≤ ${config.cap}%, trades ≥ ${config.trades}.`,
      `收益率降 ${config.drop} 个百分点 · 回撤增 ${config.rise} 个百分点。近 ${config.periods} 期均盈利、回撤 ≤ ${config.cap}%、交易 ≥ ${config.trades} 笔。`);
    const count=test=>checks.filter(test).length;
    field("counts").textContent=t(
      `Review ${count(r=>r.alert)} · Incomplete pair ${count(r=>!r.comparable)} · Consistent ${count(r=>r.consistent)}/${rows.length}`,
      `触发复查 ${count(r=>r.alert)} · 两期不齐 ${count(r=>!r.comparable)} · 持续达标 ${count(r=>r.consistent)}/${rows.length}`);
    filtered=screen(rows,mode.value,config);
    ea.replaceChildren(...filtered.map(r=>new Option(r.id,r.id)));
    if(filtered.some(r=>r.id===previous))ea.value=previous;
    showMatches();
    showCross();
    draw();
  }
  try{
    const runs=JSON.parse(field("data").textContent);
    source=new Map(symbols.map(symbol=>[symbol,historyRows(runs,symbol)]));
    batch=runs[0];
    for(let n=2;n<=runs.length;n++)field("periods").add(new Option(String(n),n));
    function resetLimits(){
      for(const [key,value] of Object.entries({drop:5,rise:5,periods:Math.min(3,runs.length),cap:20,trades:30}))
        field(key).value=String(value);
      if(cross){
        field("minimum").value="2";
        field("required").value="";
        field("full").checked=field("quiet").checked=false;
      }
      refresh();
    }
    if(cross)cross.onchange=showCross;
    field("reset").onclick=resetLimits;
    for(const input of field("limits").querySelectorAll("select"))input.onchange=refresh;
    market.onchange=mode.onchange=refresh;
    ea.onchange=other.onchange=draw;
    resetLimits();
    host.hidden=false;
    const link=document.querySelector('a[href="#ea-history"]');
    if(link)link.hidden=false;
    if(cross&&location.hash==="#eah-cross"){
      cross.open=true;
      cross.scrollIntoView({block:"start"});
    }
    if(location.hash==="#ea-history")host.scrollIntoView({block:"start"});
  }catch{host.hidden=true;}
})(globalThis);
