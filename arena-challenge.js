// Personal practice only. No network writes or shared leaderboard.
(function (root) {
  "use strict";
  const paired = typeof module === "object" ? require("./arena-paired.js") : root.arenaPaired;
  const symbols = ["BTC-USD", "SPY", "GLD", "EURUSD=X"];
  const day = 86400000;
  const valid = action => action === "long" || action === "cash";
  const key = (data, row) => "qa:practice:v1:" + data.symbol + ":" + row.date;
  function date(value) {
    const ms = Date.parse(value + "T00:00:00Z");
    return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === value ? ms : NaN;
  }
  function deadline(symbol, row) {
    if (!symbols.includes(symbol) || !(date(row.date) < date(row.execution) && date(row.execution) < date(row.settlement))) return NaN;
    return date(row.execution) + (symbol === "BTC-USD" ? day : 16 * 3600000);
  }
  function timely(symbol, row, now) {
    return Number.isSafeInteger(now) && now >= date(row.date) + day && now < deadline(symbol, row);
  }
  function read(storage, data, row) {
    const raw = storage.getItem(key(data, row));
    if (!raw) return null;
    let pick;
    try { pick = JSON.parse(raw); } catch { return null; }
    return pick && pick.symbol === data.symbol && pick.date === row.date && pick.inputHash === row.inputHash
      && pick.execution === row.execution && pick.settlement === row.settlement
      && valid(pick.action) && timely(data.symbol, row, pick.at) ? pick : null;
  }
  function open(data, row, now) {
    return row === data.rounds.at(-1) && data.date === row.date && row.marketReturn == null &&
      /^[a-f0-9]{64}$/.test(row.inputHash) && timely(data.symbol, row, now);
  }
  function save(storage, data, action, now) {
    const row = data.rounds.at(-1);
    if (!valid(action) || !row || !open(data, row, now)) throw new Error("closed");
    const id = key(data, row);
    if (storage.getItem(id) != null) throw new Error("already saved");
    const pick = {symbol: data.symbol, date: row.date, execution: row.execution, settlement: row.settlement,
      inputHash: row.inputHash, action, at: now};
    storage.setItem(id, JSON.stringify(pick));
    if (read(storage, data, row)?.action !== action) throw new Error("unavailable");
    return pick;
  }
  // Rebuild from the same input-bound picks as the original practice panel.
  // A settlement date on the calendar is never a substitute for a market move.
  function practiceStatus(storage, data, now) {
    const last = data.rounds.at(-1);
    const closes = deadline(data.symbol,last);
    const opens = date(last.date)+day;
    const today = new Date(now).toISOString().slice(0,10);
    const summary = {id:data.symbol, signal:last.date, closes, activity:[], pending:[], latest:null, hits:0, graded:0};
    let saved = false;
    for (const row of data.rounds) {
      const pick = read(storage,data,row);
      if (!pick) continue;
      if (row === last) saved = true;
      const activity = {at:pick.at,hit:null};
      summary.activity.push(activity);
      if (row.settlement > data.date || row.settlement > today || !Number.isFinite(row.marketReturn) || row.marketReturn < -1) {
        summary.pending.push({signal:row.date, due:row.settlement, waiting:row.settlement<=today});
        continue;
      }
      const hit = (row.marketReturn>0) === (pick.action==="long");
      activity.hit = hit;
      summary.latest = {signal:row.date, settlement:row.settlement, hit};
      summary.graded++;
      if (hit) summary.hits++;
    }
    summary.state = saved ? "saved" : storage.getItem(key(data,last)) !== null ? "mismatch" :
      open(data,last,now) ? "open" : "closed";
    const boundaries = [opens,closes,...summary.pending.map(p=>date(p.due))].filter(ts=>ts>now);
    summary.next = Math.min(...boundaries);
    return summary;
  }

  function weeklyProgress(cards,now) {
    const today = Math.floor(now/day);
    const monday = today - (new Date(now).getUTCDay()+6)%7;
    const iso = n => new Date(n*day).toISOString().slice(0,10);
    const dates = new Set();
    const weeks = Array.from({length:4},(_,i)=>({
      start:iso(monday-i*7),active:0,graded:0,hits:0,pending:0
    }));
    for (const card of cards) for (const entry of card.activity) {
      const n = Math.floor(entry.at/day);
      if (entry.at > now) continue;
      const w = weeks[Math.floor((monday+6-n)/7)];
      if (w) {
        if (!dates.has(n)) w.active++;
        if (entry.hit===null) w.pending++;
        else {
          w.graded++;
          if (entry.hit) w.hits++;
        }
      }
      dates.add(n);
    }
    let streak=0, best=0, last;
    for (const n of [...dates].sort((a,b)=>a-b)) {
      streak=last===n-1 ? streak+1 : 1;
      best=Math.max(best,streak);
      last=n;
    }
    if (last<today-1) streak=0;
    const days=Array.from({length:7},(_,i)=>({
      date:iso(monday+i),active:dates.has(monday+i),today:monday+i===today
    }));
    return {streak,best,weeks,days,goal:3,next:(today+1)*day};
  }

  function personalSeason(storage,snapshot,now,month){
    if(!Number.isSafeInteger(now))throw Error("Invalid time");
    const today=new Date(now).toISOString().slice(0,10);
    const current=today.slice(0,7);
    const events=[],seen=new Set();
    for(const symbol of symbols){
      const data=symbol==="BTC-USD"?snapshot:snapshot.markets?.[symbol];
      if(data?.symbol!==symbol||!Number.isFinite(date(data.date))||!Array.isArray(data.rounds))continue;
      for(const row of data.rounds){
        const id=key(data,row);
        if(seen.has(id)||row.date>data.date||!/^[a-f0-9]{64}$/.test(row.inputHash))continue;
        const pick=read(storage,data,row);
        if(!pick||pick.at>now)continue;
        seen.add(id);
        const locked=new Date(pick.at).toISOString().slice(0,10);
        const resolved=row.settlement<=today&&row.settlement<=data.date&&
          Number.isFinite(row.marketReturn)&&row.marketReturn>=-1;
        const hit=action=>(action==="long")===(row.marketReturn>0);
        const rivals={};
        if(resolved)for(const [k,entry] of Object.entries(row.entries||{})){
          if(k!=="passive"&&/^[a-z][a-z0-9_-]{0,31}$/.test(k)&&entry?.status==="accepted"&&valid(entry.action))
            rivals[k]=hit(entry.action);
        }
        events.push({symbol,signal:row.date,locked,at:pick.at,due:row.settlement,action:pick.action,
          hit:resolved?hit(pick.action):null,rivals});
      }
    }
    events.sort((a,b)=>b.at-a.at||a.symbol.localeCompare(b.symbol));
    const months=[...new Set([current,...events.map(e=>e.locked.slice(0,7))])].sort().reverse();
    if(!months.includes(month))month=current;
    const rows=events.filter(e=>e.locked.startsWith(month+"-"));
    const dates=[...new Set(rows.map(e=>e.locked))].sort();
    const progress=weeklyProgress([{activity:events}],now);
    const best=weeklyProgress([{activity:rows}],now).best;
    const graded=rows.filter(e=>e.hit!==null).length;
    const hits=rows.filter(e=>e.hit).length;
    const marketCount=new Set(rows.map(e=>e.symbol)).size;
    const goals=[
      ["start",dates.length,1],["streak",best,3],["week",best,7],
      ["markets",marketCount,4],["settled",graded,5],["month",dates.length,15]
    ].map(([id,value,goal])=>({id,value,goal,earned:value>=goal}));
    return {today,current,month,months,rows,dates,graded,hits,marketCount,best,goals,streak:progress.streak,
      next:progress.next,checked:dates.includes(today)};
  }

  function personalDuel(rows,rival){
    const shared=rows.filter(r=>r.hit!==null&&Object.hasOwn(r.rivals,rival));
    return {count:shared.length,mine:shared.filter(r=>r.hit).length,theirs:shared.filter(r=>r.rivals[rival]).length,
      split:shared.filter(r=>r.hit!==r.rivals[rival]).length};
  }

  function compare(storage, data, rival) {
    const rounds = data.rounds.map(row => {
      const pick = read(storage, data, row);
      const desk = pick ? {status: "accepted", action: pick.action} : null;
      return {...row, entries: {desk, opponent: row.entries?.[rival]}};
    });
    return paired({date: data.date, rounds}, "opponent");
  }

  function replayHash(symbol, rival, rounds) {
    return "#play/"+symbol+"/"+rival+"/"+rounds.map(r=>r.signal).join(",");
  }

  function friendHash(symbol,rival,rounds,scores){
    if(!Array.isArray(scores)||![1,2].includes(scores.length)||!rounds.length||rounds.length>3||
      !scores.every(n=>Number.isInteger(n)&&n>=0&&n<=rounds.length))throw Error("Invalid scores");
    const route=scores.length===1?"#friend/":"#podium/";
    return route+replayHash(symbol,rival,rounds).slice(6)+"/"+scores.join("-");
  }

  function resolveFriend(snapshot,labels,hash){
    if(typeof hash!=="string"||hash.length>105)return null;
    const [route,symbol,rival,dates,value,...extra]=hash.split("/");
    if(extra.length||!["#friend","#podium"].includes(route)||!value||
      !(route==="#friend"?/^[0-3]$/:/^[0-3]-[0-3]$/).test(value))return null;
    const game=resolveReplay(snapshot,labels,["#play",symbol,rival,dates].join("/"));
    if(!game)return null;
    const scores=value.split("-").map(Number);
    if(scores.some(n=>n>game.rounds.length)||friendHash(symbol,rival,game.rounds,scores)!==hash)return null;
    return {...game,scores};
  }

  // A room tag separates unrelated games. It is public, not an authentication credential.
  function groupHash(game,seat=0){
    const {data,rival,rounds,room,slots}=game;
    const base=replayHash(data.symbol,rival,rounds).slice(6)+"/"+room+"/";
    return seat?"#join/"+base+slots[0]+"/"+seat:"#group/"+base+slots;
  }

  function resolveGroup(snapshot,labels,hash){
    if(typeof hash!=="string"||hash.length>128)return null;
    const [route,symbol,rival,dates,room,values,position,...extra]=hash.split("/");
    if(extra.length||!room||!/^[a-z0-9]{8}$/.test(room)||!values)return null;
    const joining=route==="#join";
    if(joining?!/^[2-8]$/.test(position)||!/^[0-3]$/.test(values):
      route!=="#group"||position!==undefined||!/^\d[0-3-]{7}$/.test(values))return null;
    const game=resolveReplay(snapshot,labels,["#play",symbol,rival,dates].join("/"));
    if(!game||[...values].some(v=>v!=="-"&&Number(v)>game.rounds.length))return null;
    const slots=joining?values+"-------":values,seat=joining?Number(position):0;
    const entry={...game,room,slots,seat,scores:[Number(slots[0])]};
    return groupHash(entry,seat)===hash?entry:null;
  }

  function mergeGroup(game,address){
    if(typeof address!=="string"||address.length>240)throw Error("invalid");
    const raw=address.trim();
    const hash=raw.slice(raw.indexOf("#"));
    const reply=resolveGroup(game.data,{[game.rival]:true},hash);
    if(!reply||reply.seat||!["","https://quantarenas.com/ai-arena/seasons/","https://quantarenas.com/zh/ai-arena/seasons/"].includes(raw.slice(0,raw.indexOf("#")))||
       reply.room!==game.room||reply.slots[0]!==game.slots[0]||groupHash({...game,slots:reply.slots})!==hash)
      throw Error("invalid");
    const slots=[...game.slots];
    for(const [i,v] of [...reply.slots].entries()){
      if(v==="-")continue;
      if(slots[i]!=="-"&&slots[i]!==v)throw Error("conflict");
      slots[i]=v;
    }
    if(slots.join("")===game.slots)throw Error("duplicate");
    return {...game,slots:slots.join("")};
  }

  function groupRanks(game){
    const humans=[];
    for(const [i,v] of [...game.slots].entries())if(v!=="-")humans.push({seat:i+1,score:Number(v)});
    humans.sort((a,b)=>b.score-a.score||a.seat-b.seat);
    return humans.map(r=>({...r,rank:1+humans.filter(other=>other.score>r.score).length}));
  }

  function groupPanel(parent,game,labels,t,el){
    const box=el(parent,"section",null,"play-group");
    box.setAttribute("data-private-local","");
    const rows=groupRanks(game),total=game.rounds.length;
    const ai=game.rounds.filter(r=>(r.action==="long")===(r.move>0)).length;
    const title=n=>n===1?t("Host","发起方"):t("Player ","选手 ")+n;
    const ticker=game.data.symbol.replace("EURUSD=X","EUR/USD");
    const dates=game.rounds.map(r=>r.signal).join(" / ");
    const address=hash=>"https://quantarenas.com/"+t("","zh/")+"ai-arena/seasons/"+hash;
    el(box,"small","QUANT ARENA · "+ticker+" · "+game.room);
    el(box,"h2",t("Friends leaderboard","好友排行榜")+" · "+rows.length+"/8");
    el(box,"p",dates);
    const list=el(box,"div",null,"pg-scores");
    for(const row of rows){
      const item=el(list,"div");
      el(item,"b","#"+row.rank);el(item,"span",title(row.seat));el(item,"strong",row.score+" / "+total);
    }
    el(box,"p",t("AI benchmark · ","AI 对照 · ")+labels[game.rival]+" · "+ai+" / "+total,"pg-ai");
    el(box,"p",t("Historical practice. Player totals in links are editable and unverified. Ties share rank. AI is scored separately. No season credit.",
      "历史练习。网址中的玩家总分可编辑，未经认证。同分并列，AI 单独计分，不计赛季积分。"));
    const actions=el(box,"div",null,"play-friend-actions");
    function button(parent,label,fn){
      const b=el(parent,"button",label);b.type="button";b.onclick=fn;return b;
    }
    async function copy(url,status){
      try{await navigator.clipboard.writeText(url);status.textContent=t("Link copied","链接已复制");}
      catch{status.textContent=url;}
    }
    const info=el(box,"p");info.setAttribute("role","status");
    button(actions,t("Copy current table","复制当前榜单"),()=>copy(address(groupHash(game)),info));
    button(actions,t("Save poster · PNG","保存对战海报 PNG"),()=>{
      const canvas=document.createElement("canvas");
      canvas.width=1080;canvas.height=588+rows.length*82;
      const c=canvas.getContext("2d");
      if(!c){info.textContent=t("Image unavailable","无法生成海报");return;}
      const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
      function line(value,x,y,size,color="#edf5ff",width=944){
        c.font="650 "+size+"px system-ui, Microsoft YaHei, sans-serif";
        c.fillStyle=color;c.fillText(value,x,y,width);
      }
      const mint="#90eed5",ice="#aec7eb";
      rect(0,0,1080,canvas.height,"#101928");rect(0,0,1080,12,mint);
      line("QUANT ARENA    /    "+ticker,60,84,34,mint);
      line(t("Friends leaderboard","好友排行榜"),60,173,63);
      line(dates,60,230,31,ice);
      let y=270;
      for(const r of rows){
        rect(60,y,960,72,r.rank===1?"#15433f":"#1b304a");
        line("#"+r.rank,86,y+49,35,mint);
        line(title(r.seat),235,y+49,34);
        line(r.score+" / "+total,868,y+49,36,r.rank===1?mint:"#edf5ff");
        y+=82;
      }
      line(t("AI benchmark · ","AI 对照 · ")+labels[game.rival]+"    "+ai+" / "+total,60,y+61,37,"#ffd08a");
      line(t("Historical practice · Player scores are self-reported","历史练习 · 玩家自报成绩，未认证"),60,y+138,31,ice);
      line(t("Challenge a friend","来挑战好友"),60,y+216,32);
      line("quantarenas.com/"+t("","zh/")+"ai-arena/seasons/#friends",60,y+265,32,mint);
      canvas.toBlob(blob=>{
        if(!box.isConnected)return;
        if(!blob){info.textContent=t("Image unavailable","无法生成海报");return;}
        const a=document.createElement("a");
        a.href=URL.createObjectURL(blob);a.download="QA-friends-"+game.room+".png";a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href),3000);
      },"image/png");
    });
    if(rows.length<8){
      const manage=el(box,"div",null,"pg-manage");
      el(manage,"h3",t("Invite one friend per seat","每个席位邀请一位好友"));
      el(manage,"p",t("Give each friend a different number. The invite includes the host score. Paste their reply links here one at a time. Save the latest table link to resume. Tables do not sync automatically.",
        "给每位好友分配不同编号。邀请含发起方总分。收到回复后逐条粘贴到这里，保存最新榜单链接即可续接。榜单不会自动同步。"));
      const bar=el(manage,"div",null,"play-friend-actions");
      const seat=el(bar,"select");seat.setAttribute("aria-label",t("Open seat","空闲席位"));
      for(let n=2;n<=8;n++)if(game.slots[n-1]==="-")seat.add(new Option(title(n),n));
      const notice=el(manage,"p");notice.setAttribute("role","status");
      button(bar,t("Copy seat invite","复制席位邀请"),()=>copy(address(groupHash(game,Number(seat.value))),notice));
      const input=el(el(manage,"label",t("Reply or updated table link","好友回复或更新后的榜单链接")),"input");
      input.type="text";input.maxLength=240;input.autocomplete="off";input.spellcheck=false;
      const merge=()=>{
        try{
          const updated=mergeGroup(game,input.value);
          location.hash=groupHash(updated);
        }catch(e){
          notice.textContent=e.message==="duplicate"?t("No new scores in this link.","这条链接没有新增成绩。"):
            e.message==="conflict"?t("A seat has two different scores. Nothing changed.","同一席位有不同成绩，未合并。"):
              t("Use a reply for this room and these exact rounds.","请使用同一房间、同一组题的回复链接。");
        }
      };
      button(manage,t("Merge scores","合并成绩"),merge);
      input.onkeydown=e=>{if(e.key==="Enter")merge();};
    }
    el(box,"a",t("Replay the questions →","重玩同一组题 →")).href=replayHash(game.data.symbol,game.rival,game.rounds);
  }

  function friendPanel(parent,game,labels,t,el,mine=null){
    const {data,rival,rounds,scores=[]}=game;
    const total=rounds.length;
    const box=el(parent,"section",null,"play-friends");
    box.setAttribute("data-private-local","");
    const result=scores.length===2;
    const values=result?scores:[...scores,mine];
    const ai=rounds.filter(r=>(r.action==="long")===(r.move>0)).length;
    if(values.length===2){
      const [host,guest]=values;
      const headline=host===guest?t("A draw","双方打平"):result?
        (host>guest?t("Host wins","发起方胜出"):t("Guest wins","应战方胜出")):
        (guest>host?t("You beat the host","你赢了好友"):t("The host scored higher","好友得分更高"));
      el(box,"h3",headline);
      const grid=el(box,"div",null,"play-tally");
      for(const [name,n] of [[t("Host","发起方"),host],[result?t("Guest","应战方"):t("You","你"),guest],[labels[rival],ai]]){
        const tile=el(grid,"div");
        el(tile,"span",name);el(tile,"strong",n+" / "+total);
      }
    }else el(box,"h3",t("Can a friend beat your score?","邀请好友挑战你的成绩"));
    el(box,"p",result?t("The two scores are self-reported. Only the AI score is recalculated from the public rounds.",
      "双方分数由参与者自行提供，AI 分数按公开场次重新计算。"):
      t("Optional link includes the total score and public rounds. It can be edited. No individual picks or names. No season credit.",
        "可选链接含总分和公开场次，不含姓名和逐题选择。分数可编辑，不计入赛季积分。"));
    const actions=el(box,"div",null,"play-friend-actions");
    const status=el(box,"p");
    status.setAttribute("role","status");
    const url=fragment=>"https://quantarenas.com/"+t("","zh/")+"ai-arena/seasons/"+fragment;
    function copy(label,fragment){
      const button=el(actions,"button",label);
      button.type="button";
      button.onclick=async()=>{
        const address=url(fragment);
        try{
          await navigator.clipboard.writeText(address);
          status.textContent=t("Link copied. Share it with your friend.","链接已复制，可以发给好友。");
        }catch{
          status.textContent=address;
        }
      };
    }
    if(game.seat){
      const slots=[...game.slots];slots[game.seat-1]=String(mine);
      copy(t("Copy reply · Player ","复制回复 · 选手 ")+game.seat,groupHash({...game,slots:slots.join("")}));
    }else if(!result)copy(scores.length?t("Copy both scores to send back","复制双方比分链接，发回好友"):t("Copy invite with my score","复制含我成绩的邀请"),
      friendHash(data.symbol,rival,rounds,values));
    copy(t("Copy questions only","仅复制题目链接"),replayHash(data.symbol,rival,rounds));
    if(!scores.length){
      const room=Math.random().toString(36).slice(2,10).padEnd(8,"0");
      el(actions,"a",t("Start a group with my score · Up to 8 →","用我的成绩创建多人赛 · 最多 8 人 →"),"pg-start").href=
        groupHash({data,rival,rounds,room,slots:String(mine)+"-------"});
    }
    if(result)el(actions,"a",t("Replay these rounds →","重玩同一组题 →")).href=replayHash(data.symbol,rival,rounds);
    if(result){
      el(box,"p",t("Historical practice · No verified ranking or season credit.","历史练习，仅供娱乐，不计入正式排名和赛季积分。"));
      for(const r of rounds){
        const item=el(box,"div",null,"dl-head");
        el(item,"b",r.signal+" → "+r.settlement);
        el(item,"span",labels[rival]+" · "+(r.action==="long"?t("Long","持有"):t("Cash","空仓"))+" · "+(100*r.move).toFixed(2)+"%");
      }
    }
  }

  function resolveReplay(snapshot, labels, hash) {
    if (typeof hash!=="string" || hash.length>96) return null;
    const [route,symbol,rival,dates,...extra]=hash.split("/");
    if (route!=="#play" || extra.length || !symbols.includes(symbol) ||
        !Object.hasOwn(labels,rival) || !dates) return null;
    const data=symbol===snapshot.symbol?snapshot:snapshot.markets?.[symbol];
    if (data?.symbol!==symbol || !Array.isArray(data.rounds)) return null;
    const signals=dates.split(",");
    if (signals.length>3 || signals.some((d,i)=>!Number.isFinite(date(d)) || (i && d<=signals[i-1]))) return null;
    const rounds=practiceRounds(data,rival,signals);
    if (replayHash(symbol,rival,rounds)!==hash) return null;
    return {data,rival,rounds};
  }

  // Rotate by UTC day, never by outcome. Only the public round identifiers
  // influence eligibility. Keep the short replay's existing grading rules.
  function featuredReplay(snapshot, labels, now, played = new Set()) {
    const index = Math.floor(now/day);
    const edition = new Date(now).toISOString().slice(0,10);
    const ids = Object.keys(labels).sort();
    const candidates = [];
    for (let offset=0; offset<symbols.length; offset++) {
      const symbol = symbols[(index+offset)%symbols.length];
      const data = snapshot.symbol===symbol ? snapshot : snapshot.markets?.[symbol];
      if (data?.symbol!==symbol || !Array.isArray(data.rounds)) continue;
      const eligible = data.rounds.filter(r=>r.settlement<edition &&
        !played.has(symbol+"/"+r.date) && date(r.date)<date(r.execution) &&
        date(r.execution)<date(r.settlement) && date(r.settlement)<=date(data.date) &&
        Number.isFinite(r.marketReturn) && r.marketReturn>=-1);
      for (let n=0; n<ids.length; n++) {
        const rival=ids[(index*3+Math.floor(index/symbols.length)+n)%ids.length];
        const signals=eligible.filter(r=>r.entries?.[rival]?.status==="accepted" &&
          valid(r.entries[rival].action)).slice(-3).map(r=>r.date);
        if (signals.length) candidates.push({data,rival,signals});
        if (signals.length===3) break;
      }
      if (candidates.some(c=>c.signals.length>=2)) break;
    }
    const pick=candidates.sort((a,b)=>b.signals.length-a.signals.length)[0];
    if (!pick) return null;
    const {data,rival,signals}=pick;
    const rounds=practiceRounds(data,rival,signals);
    return {data,rival,rounds,edition,hash:replayHash(data.symbol,rival,rounds)};
  }

  function practiceRounds(data, rival, signals = null) {
    const settled = data.rounds.filter(r => date(r.date) < date(r.execution) &&
      date(r.execution) < date(r.settlement) && date(r.settlement) <= date(data.date) &&
      Number.isFinite(r.marketReturn) && r.marketReturn >= -1);
    return settled.filter(r => (!signals || signals.includes(r.date)) &&
      r.entries?.[rival]?.status === "accepted" && valid(r.entries[rival].action))
      .slice(-3).map(r => ({
        signal:r.date, execution:r.execution, settlement:r.settlement, move:r.marketReturn,
        action:r.entries[rival].action,
        prior:settled.filter(p => p.settlement <= r.date).slice(-3).map(p => p.marketReturn)
      }));
  }

  function replayReview(data, rounds, answers, ids) {
    if (!rounds.length || rounds.length !== answers.length || !answers.every(valid)) throw Error("Incomplete replay");
    const byDay = new Map(data.rounds.map(r => [r.date, r]));
    const calls = rounds.map(({signal}) => {
      const r = byDay.get(signal);
      if (!r || !(date(r.settlement) <= date(data.date)) || !Number.isFinite(r.marketReturn) || r.marketReturn < -1)
        throw Error("Unsettled replay");
      return r;
    });
    return ids.map(id => {
      let mine = 0, theirs = 0, shared = 0, won = 0, lost = 0;
      const outcomes = calls.map((r,i) => {
        const call = r.entries?.[id];
        if (call?.status !== "accepted" || !valid(call.action)) return null;
        shared++;
        const correct = r.marketReturn > 0 ? "long" : "cash";
        if (answers[i] === correct) mine++;
        if (call.action === correct) theirs++;
        if (answers[i] === call.action) return answers[i] === correct ? "both" : "neither";
        if (answers[i] === correct) { won++; return "you"; }
        lost++;
        return "rival";
      });
      return {id, mine, theirs, shared, won, lost, outcomes};
    });
  }

  // The member importer requires an earlier signal to anchor a dated pick.
  function memberFile(data, log, rival) {
    const picks = [];
    const previous = new Map(data.rounds.slice(1).map((r,i) => [r.date, data.rounds[i]]));
    for (const [row, pick] of log) {
      const base = previous.get(row.date);
      if (base && base.date < row.date && base.execution <= row.date) {
        picks.push({symbol:data.symbol, rival, anchor:base.date, signal:row.date, pick:pick.action});
        if (picks.length === 100) break;
      }
    }
    return {kind:"qa-challenge-v1", picks};
  }

  // Draw only the aggregate fields shown in the preview. No remote fonts,
  // external images, local identifiers, individual answers or shared state.
  function drawScore(canvas, card, t) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("Canvas unavailable");
    const mint="#74ebcb", white="#f3f8ff", blue="#a8caff", muted="#b5c7df";
    const bg=ctx.createLinearGradient(0,0,1080,720);
    bg.addColorStop(0,"#122846");
    bg.addColorStop(1,"#071325");
    ctx.fillStyle=bg;
    ctx.fillRect(0,0,1080,720);
    ctx.strokeStyle="#25425c";
    ctx.lineWidth=2;
    for(let r=70;r<520;r+=36){
      ctx.beginPath();
      ctx.arc(1060,0,r,0,Math.PI);
      ctx.stroke();
    }
    const rect=(x,y,w,h,color)=>{
      ctx.fillStyle=color;
      ctx.fillRect(x,y,w,h);
    };
    function text(value,x,y,size,color,width,weight=600){
      ctx.fillStyle=color;
      ctx.font=weight+" "+size+"px system-ui, 'Microsoft YaHei', sans-serif";
      ctx.fillText(String(value),x,y,width);
    }
    [22,39,29,50].forEach((h,i)=>rect(60+i*13,100-h,8,h,mint));
    text("QUANT ARENA",130,94,34,white,390,800);
    text(t("PERSONAL PRACTICE","个人模拟练习"),700,92,26,blue,320,700);
    text(card.title,60,204,68,white,955,800);
    text(card.period,62,263,31,muted,950);
    rect(60,304,960,238,"#0b192e");
    card.metrics.forEach(({name,value,amount,total},i)=>{
      const x=94+i*482, color=i?blue:mint;
      text(name,x,362,31,color,410,700);
      text(value,x,463,86,white,407,800);
      rect(x,493,406,10,"#233955");
      if(total)rect(x,493,Math.round(406*amount/total),10,color);
    });
    text(card.note,60,597,30,muted,960,500);
    rect(60,628,960,2,"#314563");
    text(t("Play against AI","挑战 AI"),60,683,30,mint,360,750);
    text("quantarenas.com",705,683,32,white,320,700);
  }

  function scoreCard(parent, cards, t, el, fragment = "#my-challenge") {
    if (!cards.length) return;
    const box=el(parent,"details",null,"dp-share");
    box.setAttribute("data-private-local","");
    el(box,"summary",t("Preview & save scorecard","预览并保存战绩卡"));
    const invite="https://quantarenas.com/"+t("","zh/")+"ai-arena/seasons/"+fragment;
    const content=el(box,"div");
    function render(){
      content.replaceChildren();
      if(!box.open)return;
      let card=cards[0];
      if(cards.length>1){
        const label=el(content,"label",t("Week starting (UTC) ","周起始日（UTC） "));
        const menu=el(label,"select");
        for(const c of cards)menu.add(new Option(c.week,c.week));
        menu.onchange=()=>{ card=cards[menu.selectedIndex]; preview(); };
      }
      const canvas=el(content,"canvas");
      canvas.width=1080;
      canvas.height=720;
      canvas.setAttribute("role","img");
      const actions=el(content,"div",null,"dp-share-actions");
      const save=el(actions,"button",t("Save PNG","保存 PNG"));
      const copy=el(actions,"button",t("Copy invite link","复制邀请链接"));
      save.type=copy.type="button";
      const message=el(content,"small");
      message.setAttribute("role","status");
      function preview(){
        message.textContent=fragment.startsWith("#play/") ?
          t("The invite repeats these rounds. Your picks and score stay out of the link.",
            "邀请好友挑战相同场次。链接不含你的判断或成绩。") :
          t("Only the image shows your score. The link opens the free challenge.",
          "只有图片展示成绩。邀请链接仅打开免费挑战页。");
        canvas.setAttribute("aria-label",[card.title,card.period,...card.metrics.map(m=>m.name+" "+m.value),card.note].join(" · "));
        try {
          drawScore(canvas,card,t);
          canvas.hidden=save.disabled=false;
        } catch {
          canvas.hidden=save.disabled=true;
          message.textContent=t("Image unavailable. You can still copy the invite.","无法生成图片，仍可复制邀请链接。");
        }
      }
      save.onclick=()=>{
        const selected=card;
        const fail=()=>{message.textContent=t("Unable to save this image.","图片保存失败。");};
        try{
          canvas.toBlob(blob=>{
            if(!canvas.isConnected||!box.open||card!==selected)return;
            if(!blob){fail();return;}
            const link=document.createElement("a");
            link.download="Quant-Arena-"+(card.week||"replay")+".png";
            link.href=URL.createObjectURL(blob);
            link.click();
            setTimeout(()=>URL.revokeObjectURL(link.href),2000);
          },"image/png");
        }catch{fail();}
      };
      copy.onclick=async()=>{
        try{
          await navigator.clipboard.writeText(invite);
          message.textContent=t("Invite link copied.","邀请链接已复制。");
        }catch{
          message.textContent=invite;
        }
      };
      preview();
    }
    box.ontoggle=render;
  }

  function weeklyCards(report,t) {
    return report.weeks.filter(w=>w.active).map(w=>({
      week:w.start,
      title:t("My challenge week","我的挑战周报"),
      period:t("Week starting ","周起始日 ")+w.start+" · UTC",
      metrics:[
        {name:t("Days played","参与天数"),value:w.active+" / 7",amount:w.active,total:7},
        {name:t("Hits / settled","命中 / 已结算"),value:w.graded?w.hits+" / "+w.graded:"—",amount:w.hits,total:w.graded}
      ],
      note:t(`${w.pending} pending · Direction only · Local record`,`待结算 ${w.pending} 场 · 仅计方向 · 本机记录`)
    }));
  }

  function mount(parent, data, row, labels, t, el, pct, onSaved, invitation = null) {
    const box = el(parent, "section", null, "dl-play");
    box.id = "my-challenge";
    const header = el(box, "div", null, "dl-head");
    el(header, "h3", invitation?.featured ? t("Daily challenge","每日精选挑战") :
      invitation?.suggested ? t("Next matchup","下一组挑战") :
      invitation ? t("A friend challenged you","好友同场挑战") : t("You vs AI", "你对战 AI"));
    const label = el(header, "label", t("Compare with ", "对手 "));
    const select = el(label, "select");
    for (const [id, name] of Object.entries(labels)) select.add(new Option(name, id));
    select.value = invitation?.rival || Object.keys(labels).find(id => row.entries[id]?.status === "accepted") || "openai";
    if (invitation) label.remove();
    const ticker = data.symbol === "EURUSD=X" ? "EUR/USD" : data.symbol;
    if (invitation) {
      el(box,"b",ticker+" · "+labels[invitation.rival]);
      const dates=invitation.rounds.map(r=>r.signal);
      el(box,"small",t("Signal ","信号日 ")+(dates.length===1?dates[0]:dates[0]+" → "+dates.at(-1)));
      if(invitation.seat)el(box,"b",t("Player ","选手 ")+invitation.seat+t(" · Return your link to the host after playing."," · 答完请将回复链接发给发起人。"));
      if (invitation.featured) el(box,"p",invitation.edition+t(" UTC · Historical practice. The market and opponent rotate daily. Finish to see the AI calls.",
        " UTC · 历史练习，每日轮换市场和对手，答完揭晓 AI 判断。"));
      else if(invitation.scores)el(box,"p",t("Finish the same historical rounds to compare scores. The invitation includes an unverified total in its address.",
        "完成同一组历史题后揭晓比分。邀请网址含好友自报总分，成绩未经认证。"));
      else if (!invitation.suggested) el(box,"p",t("Play the same historical rounds. Finish to reveal the AI calls and compare your score.",
        "挑战同一组历史场次，答完后揭晓 AI 的判断和双方成绩。"));
    } else el(box, "small", ticker + t(" · Signal ", " · 信号日 ") + row.date);
    const body = el(box, "div");
    const notice = el(box, "p", "", "play-notice");
    notice.setAttribute("role", "status");
    const position = a => a === "long" ? t("Long", "持有") : t("Cash", "空仓");
    const answer = r => r.marketReturn > 0 ? "long" : "cash";
    const settled = r => r.settlement <= data.date && Number.isFinite(r.marketReturn);
    const unavailable = t("Browser storage unavailable. Enable site storage to play.", "浏览器无法保存，请允许本站使用本地存储。");
    function draw() {
      const expanded = body.querySelector("details")?.open;
      body.replaceChildren();
      let storage, pick, score, log, mismatch;
      try {
        storage = root.localStorage;
        pick = read(storage, data, row);
        mismatch = !pick && storage.getItem(key(data,row)) !== null;
        score = compare(storage, data, select.value);
        log = data.rounds.map(r => [r, read(storage, data, r)]).filter(([, p]) => p).reverse();
      } catch { notice.textContent = unavailable; return; }
      if (notice.textContent === unavailable) notice.textContent = "";
      const their = row.entries[select.value];
      const enabled = open(data, row, Date.now());
      el(body, "p", t("Will the close rise from ", "收盘价 ") + row.execution + t(" to ", " 至 ") + row.settlement + t("?", " 会涨吗？"));
      if (pick) {
        const verdict = el(body, "div", null, "play-pick");
        el(verdict, "b", t("Your pick · ", "你的选择 · ") + position(pick.action));
        el(verdict, "span", their?.status === "accepted"
          ? labels[select.value] + " · " + position(their.action) : t("No opponent call", "对手未提交"));
        el(verdict, "strong", settled(row)
          ? t("Market ", "标的涨跌 ") + pct(row.marketReturn) + (answer(row) === pick.action ? t(" · Hit", " · 命中") : t(" · Miss", " · 未命中"))
          : t("Pending", "待结算"));
      } else if (mismatch) {
        el(body,"p",t("This browser has a different or invalid record for that signal. It cannot be scored or replaced.",
          "本机记录与该信号不匹配或记录无效，无法计分或覆盖。"));
      } else if (enabled) {
        const choices = el(body, "div", null, "play-buttons");
        for (const [action, text] of [["long", t("↑  Rise · Long", "↑  上涨 · 持有")], ["cash", t("→  Flat or down · Cash", "→  持平或下跌 · 空仓")]]) {
          const btn = el(choices, "button", text);
          btn.type = "button";
          btn.onclick = () => {
            try {
              save(storage, data, action, Date.now());
              notice.textContent = t("Saved on this browser.", "已保存在本浏览器。");
            } catch (e) {
              notice.textContent = e.message === "closed" ? t("Entry closed.", "已截止。") :
                e.message === "already saved" ? t("Pick already locked.", "已锁定，无法重复提交。") : unavailable;
            }
            draw();
            onSaved?.();
          };
        }
        const due = new Date(deadline(data.symbol, row));
        el(body, "p", t("One tap locks your pick. Closes ", "点击即锁定。截止于 ") +
          due.toLocaleString(t("en-US", "zh-CN"), {month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", timeZoneName: "short"}));
      } else {
        el(body, "p", t("This round is closed. Select the latest signal or return for the next one.",
          "本轮已截止。请切换到最新信号日，或等下一轮开放。"));
      }
      if (log.length) {
        const details = el(body, "details");
        details.open = !!expanded;
        el(details, "summary", t("Your history · ", "个人记录 · ") + log.length + t(" picks", " 次"));
        for (const [r, p] of log) {
          const item = el(details, "div", null, "play-pick");
          el(item, "span", r.date);
          el(item, "b", position(p.action));
          el(item, "strong", settled(r) ? pct(r.marketReturn) + (answer(r) === p.action ? " ✓" : " ×") : t("Pending", "待结算"));
        }
        const file = memberFile(data,log,select.value);
        if (file.picks.length) {
          const carry = el(details,"button",t("Save for Pro · JSON","保存到 Pro 复查 · JSON"),"play-transfer");
          carry.type = "button";
          el(details,"small",t(`${file.picks.length}/${log.length} picks vs ${labels[select.value]}. Import in Pro under Pick a signal date. Up to 100 recent picks with an earlier signal. Editable, local only.`,
            `${file.picks.length}/${log.length} 场对战 ${labels[select.value]}。请在 Pro「指定日期挑战」中导入。仅含有前序信号的最近 100 场，本地文件可编辑。`));
          carry.onclick = () => {
            const link = document.createElement("a");
            link.download = "QA-challenge.json";
            link.href = URL.createObjectURL(new Blob([JSON.stringify(file)],{type:"application/json"}));
            link.click();
            setTimeout(()=>URL.revokeObjectURL(link.href),2000);
          };
        }
        const csv = el(details, "button", t("Export picks (CSV)", "导出记录 CSV"));
        csv.type = "button";
        csv.onclick = () => {
          const lines = log.map(([r, p]) => [data.symbol, r.date, r.execution, r.settlement,
            new Date(p.at).toISOString(), p.action, settled(r) ? r.marketReturn : "", settled(r) ? answer(r) === p.action : ""].join(","));
          const a = document.createElement("a");
          a.download = "QA-practice-" + data.symbol.replace("=", "_") + ".csv";
          a.href = URL.createObjectURL(new Blob(["symbol,signal,execution,settlement,saved_utc,pick,market_return,hit\r\n" + lines.join("\r\n")], {type:"text/csv"}));
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        };
      }
      if (score.count) {
        el(body, "b", t("Net returns after costs", "扣费后净收益"));
        const result = el(body, "div", null, "dt-stats");
        for (const [title, stat] of [[t("You", "你"), score.desk], [labels[select.value], score.rival]]) {
          const card = el(result, "div");
          el(card, "b", title);
          el(card, "strong", pct(stat.net));
          el(card, "span", t("Hits ", "命中 ") + stat.correct + "/" + score.count + t(" · Max DD ", " · 最大回撤 ") + pct(stat.drawdown));
        }
        el(body, "p", t("Shared settled calls only. Each switch costs 0.10%. Gaps reset both accounts to cash.",
          "只比较双方都已结算的场次，每次换仓扣 0.10%，中断时双方退回现金。"));
      } else if (log.length) {
        el(body, "p", t("Scores appear after your first shared settlement.", "首次共同结算后显示双方成绩。"));
      }
    }
    const trial = el(box, "div", null, "play-replay");
    const pro = el(box,"a",t("Pro · Schedule future picks and track monthly points →",
      "Pro · 指定未来挑战日期，跟踪每月积分 →"),"play-pro");
    pro.href = "https://members.quantarenas.com/#tool=challenge&lang=" + t("en","zh");
    pro.rel = "noreferrer nofollow";
    const defaultLabel = pro.textContent;
    const plans = el(box,"a",t("Compare Pro plans","查看会员价格"),"play-plans");
    plans.href = t("/pro/#plans","/zh/pro/#plans");
    function resetTrial() {
      plans.hidden = true;
      pro.textContent = defaultLabel;
      pro.classList.remove("play-ready");
      const id = select.value;
      const rounds = invitation?.rounds || practiceRounds(data, id);
      const answers = [];
      trial.replaceChildren();
      const title = el(trial,"b",t("Quick replay · ","即时练习 · ")+labels[id]);
      if (!rounds.length) {
        el(trial,"small",t("No settled calls for this opponent yet. Try another model.","该对手暂无已结算判断，请更换模型。"));
        return;
      }
      const stage = el(trial,"div");
      stage.setAttribute("aria-live","polite");
      function step() {
        stage.replaceChildren();
        const r = rounds[answers.length];
        if (!r) {
          const comparisons = replayReview(data,rounds,answers,Object.keys(labels));
          const {mine,theirs,won,lost,outcomes} = comparisons.find(item=>item.id===id);
          const score = el(stage,"strong",t(`Hits · You ${mine} vs AI ${theirs}`,`命中 · 你 ${mine} 对 AI ${theirs}`),"play-score");
          score.tabIndex = -1;
          const verdict = {you:t("You won","仅你命中"),rival:t("AI won","仅 AI 命中"),
            both:t("Both hit","双方命中"),neither:t("Both missed","双方未命中")};
          el(stage,"p",won+lost
            ? t(`You won ${won} of ${won+lost} split decisions. AI won ${lost}.`,
                `双方有 ${won+lost} 场判断不同，其中你命中 ${won} 场，AI 命中 ${lost} 场。`)
            : t("Your calls matched the opponent in every round.","每一场你和对手的判断都相同。"),"play-split");
          rounds.forEach((v,i) => {
            const card = el(stage,"div",null,"play-pick");
            el(card,"b",v.signal);
            el(card,"strong",pct(v.move));
            el(card,"b",verdict[outcomes[i]],"play-verdict");
            el(card,"span",t("You ","你 ")+position(answers[i])+" · "+labels[id]+" "+position(v.action));
          });
          el(stage,"small",t("Underlying moves before costs. Direction only. Practice earns no season points.",
            "涨跌为标的扣费前变化。仅计方向，练习不计赛季积分。"));
          const more = el(stage,"details",null,"play-others");
          el(more,"summary",t("Compare the same picks with other models","用相同判断对比其他模型"));
          el(more,"small",t("Hits on shared rounds only. Missed submissions reduce the sample.",
            "仅统计双方共同作答的场次，缺席不算答错。"));
          for (const item of comparisons) {
            if (item.id === id) continue;
            const line = el(more,"div");
            el(line,"b",labels[item.id]);
            el(line,"span",item.shared ? t(`You ${item.mine} vs AI ${item.theirs} · ${item.shared}/${rounds.length} shared`,
              `你 ${item.mine} 对 AI ${item.theirs} · 同场 ${item.shared}/${rounds.length}`) : t("No shared calls","未共同作答"));
          }
          friendPanel(stage,{data,rival:id,rounds,scores:invitation?.scores,room:invitation?.room,slots:invitation?.slots,seat:invitation?.seat},labels,t,el,mine);
          invitation?.onFinish?.(stage);
          const again = el(stage,"button",t("Play again","再练一次"));
          again.type = "button";
          again.className = "play-again";
          scoreCard(stage,[{
            title:t("Me vs ","我对战 ")+labels[id],
            period:ticker+" · "+rounds[0].signal+" → "+rounds.at(-1).signal,
            metrics:[
              {name:t("My hits","我的命中"),value:mine+" / "+rounds.length,amount:mine,total:rounds.length},
              {name:t("Opponent hits","对手命中"),value:theirs+" / "+rounds.length,amount:theirs,total:rounds.length}
            ],
            note:t("Historical replay · Direction only · No official ranking","历史回放 · 仅计方向 · 不计入正式排名")
          }],t,el,replayHash(data.symbol,id,rounds));
          again.onclick = () => { resetTrial(); trial.querySelector("button")?.focus(); };
          const next = el(stage,"div",null,"play-next");
          el(next,"b",t("Pro · Try the next signal","Pro · 挑战下一场"));
          el(next,"p",t("Pick a signal date before the result is known. Save the file, then import it after settlement to see monthly points and head-to-head scores.",
            "选择信号日，提前记录判断并保存文件。结算后导入，即可查看个人月度积分和各对手的同场比分。"));
          const sample = el(next,"a",t("See a sample decision report →","查看个人诊断报告示例 →"),"play-sample");
          sample.href = t("/pro/decision-sample.html","/zh/pro/decision-sample.html");
          sample.rel = "noreferrer";
          plans.hidden = false;
          pro.textContent = t("Open dated challenges in Pro →","进入 Pro 指定日期挑战 →");
          pro.classList.add("play-ready");
          score.focus({preventScroll:true});
          return;
        }
        title.textContent = (invitation?t("Round ","第 "):t("Quick replay · ","即时练习 · ")+labels[id]+" · ")+(answers.length+1)+"/"+rounds.length+(invitation?t(""," 场"):"");
        if (!invitation) el(stage,"p",ticker+t(" · Close to close"," · 收盘至收盘"));
        if (invitation) el(stage,"small",t("Close to close","收盘至收盘"));
        el(stage,"small",r.execution+" → "+r.settlement);
        el(stage,"small",t("Moves known by ","截至 ")+r.signal+t(" · "," 已结算涨跌 · ")+(r.prior.map(pct).join(" / ")||"—"));
        el(stage,"small",t("Pick the direction. Results after the last round. No picks saved.",
          "选择历史涨跌方向，全部答完揭晓，不保存练习记录。"));
        const buttons = el(stage,"div",null,"play-buttons");
        for (const action of ["long","cash"]) {
          const btn = el(buttons,"button",action==="long"?t("Rise","上涨"):t("Flat or down","持平或下跌"));
          btn.type = "button";
          btn.onclick = () => {
            if (!btn.isConnected || select.value !== id) return;
            answers.push(action);
            step();
            stage.querySelector(".play-buttons button")?.focus({preventScroll:true});
          };
        }
      }
      step();
      try {
        if (typeof qaBindArenaReplay === "function") qaBindArenaReplay(trial,pro);
      } catch { /* Practice also works without analytics. */ }
    }
    select.onchange = () => { draw(); resetTrial(); };
    if (!invitation) draw();
    resetTrial();
    el(box, "small", t("Practice only · This browser only · No public ranking or real orders",
      "本机练习 · 不参与公开排名或真实交易"));
    return () => { notice.textContent = ""; draw(); };
  }
  const api = {deadline, save, read, practiceStatus, weeklyProgress, personalSeason, personalDuel, compare, friendHash, resolveFriend, friendPanel, groupHash, resolveGroup, groupPanel, groupRanks, mergeGroup, replayHash, resolveReplay, featuredReplay, practiceRounds, replayReview, memberFile, scoreCard, weeklyCards, mount};
  if (typeof module === "object") module.exports = api;
  else root.arenaChallenge = api;
})(globalThis);
