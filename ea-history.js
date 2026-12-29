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

  function screen(rows,mode){
    return rows.filter(r=>{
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

  function exportScreen(rows) {
    const lines=["market,ea_id,first_batch,last_batch,runs,listed,current_streak,profitable_when_listed,top_ten,worst_listed_dd_pct"];
    for(const r of rows)lines.push([r.symbol,r.id,r.entries.at(-1).date,r.entries[0].date,r.entries.length,
      r.listed,r.streak,r.profitable,r.top,r.worst].join(","));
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
    module.exports={historyRows,screen,exportRows,compareHistory,exportComparison,exportScreen};
    return;
  }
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
  let source,filtered=[];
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
  function download(filename,body){
    const link=document.createElement("a");
    link.download=filename+".csv";
    link.href=URL.createObjectURL(new Blob([body],{type:"text/csv;charset=utf-8"}));
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),2000);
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
    exportAll.onclick=()=>download("QA-history-"+market.value+"-"+mode.value,exportScreen(filtered));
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
      for(const value of [item.listed+"/"+item.entries.length,item.streak,item.profitable+"/"+item.listed,
        item.top+"/"+item.listed,item.worst.toFixed(2)+"%"])add(tr,"td",value);
    }
  }
  function refresh(){
    const previous=ea.value;
    filtered=screen(source.get(market.value),mode.value);
    ea.replaceChildren(...filtered.map(r=>new Option(r.id,r.id)));
    if(filtered.some(r=>r.id===previous))ea.value=previous;
    showMatches();
    draw();
  }
  try{
    const runs=JSON.parse(field("data").textContent);
    source=new Map(symbols.map(symbol=>[symbol,historyRows(runs,symbol)]));
    market.onchange=mode.onchange=refresh;
    ea.onchange=other.onchange=draw;
    refresh();
    host.hidden=false;
    const link=document.querySelector('a[href="#ea-history"]');
    if(link)link.hidden=false;
    if(location.hash==="#ea-history")host.scrollIntoView({block:"start"});
  }catch{host.hidden=true;}
})(globalThis);
