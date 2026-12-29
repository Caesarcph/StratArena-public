// Rebuild both accounts from the same settled calls, independent of full-season NAV.
(function (root) {
  "use strict";
  const FEE = 10 / 10000;

  function day(value) {
    return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
      && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
  }

  function action(entry) {
    return entry?.status === "accepted" && ["long", "cash"].includes(entry.action) ? entry.action : null;
  }

  function account(extended) {
    let switches = 0;
    let nav = 1, peak = 1, drawdown = 0, correct = 0, invested = false;

    function mark() {
      peak = Math.max(peak, nav);
      drawdown = Math.min(drawdown, nav / peak - 1);
    }

    // At execution the previous interval has just accrued. Mark this close after fees.
    function switchTo(target) {
      if (target !== invested) { nav *= 1 - FEE; switches++; }
      invested = target;
      mark();
    }

    return {
      gap() { switchTo(false); },
      step(call, move) {
        switchTo(call === "long");
        if (invested) nav *= 1 + move;
        if (invested === (move > 0)) correct++;
      },
      result() {
        mark(); // The final settled return earns no hypothetical liquidation.
        const stats = {net: nav - 1, drawdown, correct};
        if (extended) stats.switches = switches;
        return stats;
      }
    };
  }

  function arenaPaired(data, rival) {
    return replayPair(data, "desk", rival, data?.date, false);
  }

  function replayPair(data, first, rival, asOf, extended) {
    const left = account(extended), right = account(extended), benchmark = extended ? account(true) : null;
    let count = 0, disagree = 0, previous = null, largest = null;
    const result = () => extended
      ? {count, disagree, largest, first: left.result(), second: right.result(), benchmark: benchmark.result()}
      : {count, disagree, desk: left.result(), rival: right.result()};
    if (!day(asOf) || !Array.isArray(data?.rounds) || !rival || rival === first) return result();

    let last = "";
    for (const row of data.rounds) {
      if (!day(row?.date) || !day(row.execution) || !day(row.settlement)
          || !(row.date < row.execution && row.execution < row.settlement) || row.settlement > asOf) continue;
      // The release ledger has at most one observation per date in ascending order.
      if (row.date <= last) continue;
      last = row.date;
      const a = action(row.entries?.[first]), b = action(row.entries?.[rival]);
      const valid = a && b && Number.isFinite(row.marketReturn) && row.marketReturn >= -1;
      if (previous && (!valid || previous.execution !== row.date)) {
        left.gap();
        right.gap();
        benchmark?.gap();
        previous = null;
      }
      if (!valid) continue;
      left.step(a, row.marketReturn);
      right.step(b, row.marketReturn);
      benchmark?.step("long", row.marketReturn);
      previous = row;
      count++;
      if (a !== b) {
        disagree++;
        // One equal-size interval before fees, independent of each account's compounded balance.
        if (extended && (!largest || Math.abs(row.marketReturn) > Math.abs(largest.move))) {
          largest = {signal:row.date, settlement:row.settlement, first:a, second:b,
            move:row.marketReturn, difference:(a==="long"?1:-1)*row.marketReturn};
        }
      }
    }
    return result();
  }

  const independent = ["openai","anthropic","kronos","qwen","deepseek","google","grok","chronos","smol"];
  function validTrio(keys) {
    return Array.isArray(keys) && keys.length === 3 && new Set(keys).size === 3 &&
      Array.from(keys).every(key => independent.includes(key));
  }

  // Run the two vote thresholds through the same cash, fee and timing logic as other funds.
  function trio(data, index, keys, math) {
    if (!Array.isArray(data?.rounds) || !Number.isInteger(index) || index < 0 || index >= data.rounds.length ||
        !validTrio(keys) || !math?.fundWindow) return null;
    const ballots = [];
    const rounds = [];
    for (const row of data.rounds.slice(0,index+1)) {
      if (!row?.entries || typeof row.entries !== "object" || Array.isArray(row.entries)) return null;
      const actions = keys.map(key => Object.hasOwn(row.entries,key) ? action(row.entries[key]) : null);
      const full = !actions.includes(null);
      const count = actions.filter(v => v === "long").length;
      ballots.push({actions, full, count});
      const threshold = n => full ? {status:"accepted", action:count >= n ? "long" : "cash"} : {status:"absent"};
      rounds.push({...row, entries:{two:threshold(2), three:threshold(3)}});
    }
    const {start, accounts} = math.fundWindow({...data, rounds},index);
    const two = accounts.find(a => a.key === "two");
    const three = accounts.find(a => a.key === "three");
    if (!two || !three) return null;
    const current = ballots.slice(start);
    return {start, two, three, actions:current.at(-1).actions,
      missed:current.filter(b => !b.full).length,
      disagreements:current.filter(b => b.full && b.count === 2).length};
  }
  // Version 1 is the member team's settings-only import format. Never serialize a snapshot.
  function teamSetup(symbol, keys, threshold) {
    if (!["BTC-USD","SPY","GLD","EURUSD=X"].includes(symbol) ||
        !["two","three"].includes(threshold) || !validTrio(keys)) throw Error("Invalid team");
    const weights = Object.fromEntries(independent.map(key => [key, Number(keys.includes(key))]));
    return {
      version:1, symbol,
      settings:{weights, capital:100000, coverage:1, threshold:threshold==="two" ? .6 : 1,
        maxDrawdown:null, veto:null, rival:"desk"}
    };
  }
  // Keep the direction-only CSV prefix stable. Unscored markets have empty return fields.
  arenaPaired.duelReport = function(snapshot, cutoff, first, second, math) {
    const rows = math.marketDuels(snapshot,cutoff,first,second);
    const csv = math.duelsCsv(snapshot,cutoff,first,second).trimEnd().split("\r\n");
    csv[0] += ",fee_bps,first_net,first_drawdown,first_switches,second_net,second_drawdown,second_switches,benchmark_net,benchmark_drawdown,benchmark_switches";
    for (const [i,row] of rows.entries()) {
      const data = row.symbol === "BTC-USD" ? snapshot : snapshot.markets?.[row.symbol];
      const score = row.shared && data?.feeBps === 10 ? replayPair(data,first,second,row.asOf,true) : null;
      if (score && score.count===row.shared && score.disagree===row.split &&
          score.first.correct===row.firstHits && score.second.correct===row.secondHits &&
          [score.first,score.second,score.benchmark].every(book=>Number.isFinite(book.net) && Number.isFinite(book.drawdown))) {
        row.score = score;
        const values = [score.first,score.second,score.benchmark].flatMap(book=>[book.net,book.drawdown,book.switches]);
        csv[i+1] += "," + [data.feeBps,...values].join(",");
      } else {
        row.score = null;
        csv[i+1] += ",".repeat(10);
      }
    }
    return {rows, csv:csv.join("\r\n")+"\r\n"};
  };

  // Match the reader's local import contract. Never serialize the ledger or provider fields.
  arenaPaired.watchlist = function(snapshot, cutoff, key, rival, depth, math) {
    const known = id => id === "desk" || independent.includes(id);
    if (!known(key) || !known(rival) || key===rival || ![0,3].includes(depth)) throw Error("Invalid watchlist");
    const items=[];
    for (const row of math.marketDuels(snapshot,cutoff,key,rival)) {
      if (!row.asOf) continue;
      const m=row.symbol==="BTC-USD"?snapshot:snapshot.markets[row.symbol];
      const end=m.rounds.findIndex(r=>r.date===row.asOf);
      if (end<0) continue;
      const since=m.rounds[Math.max(0,end-depth)].date;
      items.push({market:row.symbol,key,rival,since});
    }
    return {kind:"qa-models-v1",items};
  };
  // Reuse the public settlement rules and stop each market at its own last published signal.
  arenaPaired.modelArchive = function(snapshot,key,cutoff,math){
    if(!day(cutoff)||!(key==="desk"||independent.includes(key)))throw Error("Invalid archive");
    const markets=[],rows=[];
    for(const symbol of ["BTC-USD","SPY","GLD","EURUSD=X"]){
      const data=symbol==="BTC-USD"?snapshot:snapshot.markets?.[symbol];
      if(data?.symbol!==symbol||!day(data.date)||!Array.isArray(data.rounds))continue;
      const index=data.rounds.findLastIndex(r=>day(r.date)&&r.date<=cutoff&&r.date<=data.date);
      if(index<0)continue;
      const asOf=data.rounds[index].date;
      const rounds=data.rounds.slice(0,index+1);
      const records=math.roundResults({date:asOf,rounds},key);
      if(records.length!==rounds.length)continue;
      const stats=math.profile(data,key,index);
      const group={symbol,asOf,...stats,pending:0,unresolved:0,missing:0,notEntered:0};
      for(const [i,r] of records.entries()){
        const outcome=!r.action?r.status==="not_entered"?"notEntered":"missing":
          r.correct===null?r.settlement>asOf?"pending":"unresolved":r.correct?"hit":"miss";
        if(!["hit","miss"].includes(outcome))group[outcome]++;
        const model=rounds[i].entries[key]?.model;
        rows.push({symbol,asOf,date:r.date,execution:r.execution,settlement:r.settlement,action:r.action,
          status:r.status,outcome,move:r.action?r.move:null,model:r.action&&typeof model==="string"?model:""});
      }
      markets.push(group);
    }
    rows.sort((a,b)=>b.date.localeCompare(a.date));
    return {key,cutoff,markets,rows};
  };

  const venues=["BTC-USD","SPY","GLD","EURUSD=X"];
  arenaPaired.leagueHome=function(snapshot,math){
    const days=arenaPaired.signalDates(snapshot);
    if(!days.length)throw Error("Empty league");
    const latest=days[0],markets=[],pairs=[];
    for(const symbol of venues){
      const data=symbol==="BTC-USD"?snapshot:snapshot.markets?.[symbol];
      if(!data?.rounds?.length||data.symbol!==symbol)continue;
      const index=data.rounds.length-1,row=data.rounds[index];
      if(!day(row?.date)||row.date!==data.date||!row.entries)continue;
      const votes=independent.filter(k=>action(row.entries[k]));
      const longs=votes.filter(k=>row.entries[k].action==="long");
      const cash=votes.filter(k=>row.entries[k].action==="cash");
      const calls=Object.fromEntries([...independent,"desk"].map(k=>[k,action(row.entries[k])]));
      markets.push({symbol,date:row.date,settlement:row.settlement,longs,cash,calls});
      if(row.date!==latest||!longs.length||!cash.length)continue;
      for(const left of longs){
        const roster=math.attendance(data,index,left);
        for(const right of cash){
          const peer=roster.find(r=>r.key===right);
          if(peer)pairs.push({symbol,left,right,date:row.date,settlement:row.settlement,
            shared:peer.shared,leftHits:peer.referenceHits,rightHits:peer.sharedHits});
        }
      }
    }
    const best=Math.max(0,...pairs.map(p=>p.shared));
    const leaders=pairs.filter(p=>p.shared===best);
    const focus=leaders.length?leaders[Math.floor(Date.parse(latest)/86400000)%leaders.length]:null;
    return {latest,markets,focus};
  };
  arenaPaired.signalDates=function(snapshot){
    return [...new Set(venues.flatMap(symbol=>{
      const m=symbol==="BTC-USD"?snapshot:snapshot.markets?.[symbol];
      if(m?.symbol!==symbol||!day(m.date)||!Array.isArray(m.rounds))return [];
      return m.rounds.filter(r=>day(r?.date)&&r.date<=m.date).map(r=>r.date);
    }))].sort().reverse();
  };

  // A market and signal form one observation. Never pool account NAVs across calendars.
  arenaPaired.standings=function(snapshot,cutoff,market,minimum,shared,math,steps=1){
    const dates=arenaPaired.signalDates(snapshot);
    const position=dates.indexOf(cutoff);
    if(position<0||!["all",...venues].includes(market)||![1,3,5,10,20].includes(minimum)||
       typeof shared!=="boolean"||![1,3,5].includes(steps))throw Error("Invalid standings");
    const previous=dates[position+steps]||null;
    const id=r=>r.symbol+"/"+r.date;
    function score(date){
      const entries=[...independent,"desk"].map(key=>{
        const archive=arenaPaired.modelArchive(snapshot,key,date,math);
        const rows=archive.rows.filter(r=>market==="all"||market===r.symbol);
        const settled=rows.filter(r=>r.outcome==="hit"||r.outcome==="miss");
        return {key,settled,pending:rows.filter(r=>r.outcome==="pending").length,
          absent:rows.filter(r=>r.outcome==="missing").length,
          notEntered:rows.filter(r=>r.outcome==="notEntered").length,
          unresolved:rows.filter(r=>r.outcome==="unresolved").length};
      });
      const pool=entries.filter(e=>e.settled.length>=minimum);
      const appearances=new Map();
      if(shared)for(const e of pool)for(const r of e.settled)appearances.set(id(r),(appearances.get(id(r))||0)+1);
      const lines=entries.map(({settled,...info})=>{
        const eligible=settled.length>=minimum;
        const matched=shared?settled.filter(r=>eligible&&pool.length>=2&&appearances.get(id(r))===pool.length):settled;
        const hits=matched.filter(r=>r.outcome==="hit").length;
        const breakdown=venues.map(symbol=>{
          const part=matched.filter(r=>r.symbol===symbol);
          return {symbol,hits:part.filter(r=>r.outcome==="hit").length,count:part.length};
        });
        return {...info,available:settled.length,breakdown,hits,count:matched.length,rank:null};
      });
      const order=(a,b)=>b.hits*a.count-a.hits*b.count;
      lines.sort((a,b)=>Number(b.count>=minimum)-Number(a.count>=minimum)||
        (a.count>=minimum?order(a,b):0)||b.available-a.available||a.key.localeCompare(b.key));
      lines.forEach((r,i)=>{
        if(r.count>=minimum)r.rank=i&&order(lines[i-1],r)===0?lines[i-1].rank:i+1;
      });
      return {lines,pool:pool.map(e=>e.key)};
    }
    const current=score(cutoff);
    const prior=previous?score(previous):null;
    const comparable=!!prior&&(!shared||prior.pool.join()===current.pool.join());
    for(const row of current.lines){
      const old=prior?.lines.find(r=>r.key===row.key);
      row.prior=comparable?old.rank:null;
      row.change=row.rank&&row.prior?row.prior-row.rank:null;
      row.newRank=!!(comparable&&row.rank&&!row.prior);
      row.delta=row.change===null?null:100*(row.hits/row.count-old.hits/old.count);
    }
    return {...current,market,minimum,shared,cutoff,previous,comparable,steps};
  };

  // Replay the existing virtual accounts once, all on the same market calendar.
  arenaPaired.returnBoard=function(snapshot,symbol,cutoff,minimum,math){
    if(!venues.includes(symbol)||!day(cutoff)||![1,3,5,10,20].includes(minimum))
      throw Error("Invalid account filters");
    const data=symbol==="BTC-USD"?snapshot:snapshot.markets?.[symbol];
    if(data?.symbol!==symbol||!Array.isArray(data.rounds)||!day(data.date))return null;
    const index=data.rounds.findLastIndex(r=>day(r?.date)&&r.date<=cutoff&&r.date<=data.date);
    if(index<0)return null;
    const {start,accounts}=math.fundWindow(data,index);
    const base=accounts.find(a=>a.key==="passive");
    if(!base)return null;
    const dates=base.history.map(r=>r.date);
    const byKey=new Map(accounts.map(a=>[a.key,a]));
    function summarize(account){
      let peak=100000;
      const underwater=account.nav.map(value=>{
        peak=Math.max(peak,value);
        return value/peak-1;
      });
      return {key:account.key,nav:account.nav,underwater,net:account.net,drawdown:account.drawdown,
        changes:account.changes,hits:account.hits,settled:account.settled,rank:null,
        settlements:account.history.filter(r=>r.action&&r.move!==null).map(r=>r.settlement),
        calls:account.history.filter(r=>r.action).length,excess:account.net-base.net};
    }
    const rows=[...independent,"desk"].map(k=>byKey.get(k)).filter(Boolean).map(summarize);
    // Compare at the precision of the published unit NAV, independent of currency formatting.
    const units=r=>Math.round((1+r.net)*1e10);
    rows.sort((a,b)=>Number(b.settled>=minimum)-Number(a.settled>=minimum)||
      (a.settled>=minimum?units(b)-units(a):b.settled-a.settled)||a.key.localeCompare(b.key));
    rows.forEach((r,i)=>{
      if(r.settled>=minimum)r.rank=i&&units(rows[i-1])===units(r)?rows[i-1].rank:i+1;
    });
    return {symbol,dates,start,minimum,rows,base:summarize(base)};
  };

  // Use only settlements available at each close, even when reconstructing from a later snapshot.
  arenaPaired.riskBoard=function(book,penalty){
    if(![0,.5,1,2].includes(penalty))throw Error("Invalid drawdown weight");
    const state=book.rows.map(row=>({row,settled:0,worst:0,eligible:0,leads:0,streak:0,ahead:0,above:0}));
    const history=[],periods=[];
    for(const [i,date] of book.dates.entries()){
      const daily=state.map(s=>{
        const {row}=s;
        while(s.settled<row.settlements.length&&row.settlements[s.settled]<=date)s.settled++;
        s.worst=Math.min(s.worst,row.underwater[i]);
        const net=row.nav[i]/100000-1;
        const score=net+penalty*s.worst;
        const eligible=s.settled>=book.minimum;
        if(eligible)s.eligible++;
        const ahead=eligible&&Math.round(row.nav[i]*1e5)>Math.round(book.base.nav[i]*1e5);
        if(ahead)s.above++;
        s.ahead=ahead?s.ahead+1:0;
        return {key:row.key,net,drawdown:s.worst,score,settled:s.settled,rank:null,
          eligible:s.eligible,above:s.above,ahead:s.ahead,units:Math.round((1+score)*1e10)};
      });
      const qualified=daily.filter(r=>r.eligible).sort((a,b)=>b.units-a.units);
      qualified.forEach((r,j)=>{r.rank=j&&qualified[j-1].units===r.units?qualified[j-1].rank:j+1;});
      const leaders=[];
      daily.forEach((r,j)=>{
        const s=state[j];
        if(r.rank===1){s.leads++;s.streak++;leaders.push(r.key);}
        else s.streak=0;
        r.leads=s.leads;
        r.streak=s.streak;
      });
      daily.sort((a,b)=>(a.rank??Infinity)-(b.rank??Infinity)||b.settled-a.settled||a.key.localeCompare(b.key));
      history.push({date,rows:daily});
      if(leaders.length){
        leaders.sort();
        const last=periods.at(-1);
        if(last&&last.leaders.join()===leaders.join()){
          last.end=date;last.count++;
        }else periods.push({from:date,end:date,count:1,leaders});
      }
    }
    return {symbol:book.symbol,minimum:book.minimum,penalty,history,periods,rows:history.at(-1).rows};
  };

  // Downloads hold results only. Daily prices and returns belong to the market data vendor.
  arenaPaired.riskCsv=function(report){
    const lines=["market,close,minimum,drawdown_weight,model,settled,rank,eligible_closes,leading_closes,lead_streak,above_hold_closes,above_hold_streak"];
    for(const day of report.history)for(const r of day.rows){
      if(!r.rank)continue;
      lines.push([report.symbol,day.date,report.minimum,report.penalty,r.key,r.settled,
        r.rank,r.eligible,r.leads,r.streak,r.above,r.ahead].join(","));
    }
    return lines.join("\r\n")+"\r\n";
  };

  arenaPaired.returnCsv=function(book){
    const lines=["market,from,through,minimum,account,rank,settled,direction_hits,net_return,max_drawdown,switches,excess_over_hold"];
    for(const r of [...book.rows,book.base])lines.push([book.symbol,book.dates[0],book.dates.at(-1),book.minimum,
      r.key,r.rank,r.settled,r.hits,r.net.toFixed(6),r.drawdown.toFixed(6),r.changes,r.excess.toFixed(6)].join(","));
    return lines.join("\r\n")+"\r\n";
  };

  // An edition is keyed by a published signal day, never by the viewer's clock.
  arenaPaired.pulse=function(snapshot,cutoff,math){
    const ranks=arenaPaired.standings(snapshot,cutoff,"all",5,false,math);
    const markets=[],settlements=[],changes=[],upcoming=[],overdue=[],released=[];
    for(const symbol of venues){
      const data=symbol==="BTC-USD"?snapshot:snapshot.markets?.[symbol];
      if(!Array.isArray(data?.rounds)||data.symbol!==symbol||!day(data.date))continue;
      const index=data.rounds.findLastIndex(r=>day(r.date)&&r.date<=cutoff&&r.date<=data.date);
      if(index<0)continue;
      const row=data.rounds[index],current=row.date===cutoff;
      const rounds=data.rounds.slice(0,index+1);
      const ledger=math.roundResults({date:row.date,rounds});
      if(ledger.length!==rounds.length)continue;
      const votes=math.consensus(data,index);
      const previous=index>0&&data.rounds[index-1].execution===row.date?math.consensus(data,index-1):null;
      const desk=action(row.entries.desk);
      const opposite=current&&!!desk&&["long","cash"].includes(votes.direction)&&desk!==votes.direction;
      markets.push({symbol,date:row.date,current,long:votes.long,cash:votes.cash,total:votes.total,
        direction:votes.direction,previous:current?previous?.direction||null:null,desk,opposite,
        missing:votes.missing.filter(k=>independent.includes(k))});
      if(current)for(const f of votes.flips)if(independent.includes(f.key))changes.push({...f,symbol});
      for(const r of ledger){
        const result={symbol,signal:r.date,due:r.settlement,move:r.move,hits:r.correct,calls:r.total};
        if(r.settlement===cutoff)settlements.push(result);
        else if(r.settlement<cutoff){
          if(r.move===null)overdue.push(result);
          else if(current&&r.settlement>(rounds[index-1]?.date||""))released.push(result);
        }
        if(r.settlement>cutoff&&r.total)upcoming.push({symbol,signal:r.date,due:r.settlement,calls:r.total});
      }
    }
    upcoming.sort((a,b)=>a.due.localeCompare(b.due)||a.symbol.localeCompare(b.symbol));
    const movers=ranks.lines.filter(r=>r.change||r.newRank);
    return {cutoff,previous:ranks.previous,markets,settlements,changes,upcoming,movers,overdue,released};
  };

  arenaPaired.pulseCsv=function(report){
    const lines=["cutoff,market,signal,current,independent_long,independent_cash,direction,previous_direction,desk,desk_opposes,flips,missing_models"];
    for(const m of report.markets){
      const flips=report.changes.filter(r=>r.symbol===m.symbol).map(r=>r.key+"_"+r.from+"_to_"+r.to).join("|");
      lines.push([report.cutoff,m.symbol,m.date,Number(m.current),m.long,m.cash,m.direction,m.previous,m.desk,
        m.current&&m.desk&&["long","cash"].includes(m.direction)?Number(m.opposite):null,flips,m.missing.join("|")].join(","));
    }
    return lines.join("\r\n")+"\r\n";
  };

  arenaPaired.standingsCsv=function(book){
    const lines=["model,market,minimum,shared_only,cutoff,lookback_signals,prior_date,comparable,rank,prior_rank,rank_gain,hit_rate_change_pp,hits,scored,available,pending,absent,not_entered,unresolved,"+
      venues.map(s=>s+"_hits,"+s+"_scored").join(",")];
    for(const r of book.lines)lines.push([r.key,book.market,book.minimum,Number(book.shared),book.cutoff,book.steps,book.previous,
      Number(book.comparable),r.rank,r.prior,r.change,r.delta?.toFixed(6),r.hits,r.count,r.available,r.pending,
      r.absent,r.notEntered,r.unresolved,...r.breakdown.flatMap(b=>[b.hits,b.count])].join(","));
    return lines.join("\r\n")+"\r\n";
  };

  // Group by scheduled settlement, including calls made before Monday.
  arenaPaired.weekReview=function(snapshot,cutoff,math){
    if(!day(cutoff)||!arenaPaired.signalDates(snapshot).includes(cutoff))throw Error("Invalid review date");
    const shift=(s,n)=>new Date(Date.parse(s)+n*86400000).toISOString().slice(0,10);
    const start=shift(cutoff,-((new Date(cutoff).getUTCDay()+6)%7));
    const priorStart=shift(start,-7),priorEnd=shift(cutoff,-7);
    const count=rows=>({
      hits:rows.filter(r=>r.outcome==="hit").length,
      graded:rows.filter(r=>r.outcome==="hit"||r.outcome==="miss").length,
      longHits:rows.filter(r=>r.move!==null&&r.move>0).length,
      absent:rows.filter(r=>r.outcome==="missing").length,
      outside:rows.filter(r=>r.outcome==="notEntered").length,
      unresolved:rows.filter(r=>r.outcome==="pending"||r.outcome==="unresolved").length
    });
    const scores=[...independent,"desk"].map(key=>{
      const archive=arenaPaired.modelArchive(snapshot,key,cutoff,math);
      const between=(from,to)=>archive.rows.filter(r=>r.settlement>=from&&r.settlement<=to);
      const rows=between(start,cutoff);
      const breakdown=venues.map(symbol=>({symbol,...count(rows.filter(r=>r.symbol===symbol))}));
      return {key,...count(rows),breakdown,prior:count(between(priorStart,priorEnd)),rows};
    });
    const due=scores[0].rows.length;
    const settled=scores[0].rows.filter(r=>{
      const data=r.symbol==="BTC-USD"?snapshot:snapshot.markets[r.symbol];
      const price=data.rounds.find(x=>x.date===r.date)?.marketReturn;
      return r.settlement<=r.asOf&&Number.isFinite(price)&&price>=-1;
    }).length;
    return {start,end:cutoff,priorStart,priorEnd,due,settled,scores};
  };

  arenaPaired.weekCsv=function(w){
    const lines=["from,through,model,hits,graded,always_long_hits,absent,not_entered,unresolved,prior_from,prior_through,prior_hits,prior_graded"];
    for(const s of w.scores)lines.push([w.start,w.end,s.key,s.hits,s.graded,s.longHits,s.absent,s.outside,
      s.unresolved,w.priorStart,w.priorEnd,s.prior.hits,s.prior.graded].join(","));
    return lines.join("\r\n")+"\r\n";
  };

  arenaPaired.archiveCsv = function(book,rows){
    const lines=["model,market,market_as_of,signal,execution,settlement,submission,action,outcome"];
    for(const r of rows)lines.push([book.key,r.symbol,r.asOf,r.date,r.execution,r.settlement,r.status,r.action,r.outcome].join(","));
    return lines.join("\r\n")+"\r\n";
  };

  arenaPaired.teamSetup = teamSetup;
  arenaPaired.trio = trio;

  root.arenaPaired = arenaPaired;
  if (typeof module === "object" && module.exports) module.exports = arenaPaired;
})(globalThis);
