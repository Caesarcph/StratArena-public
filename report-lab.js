(() => {
  "use strict";
  // Match the input ledger's eight decimal places before multiplying by the close count.
  function costPreview(net,best,count,raw){
    if(!Number.isFinite(net)||!Number.isFinite(best)||best<0||!Number.isSafeInteger(count)||count<1||
       typeof raw!=="string"||!/^(?:\d{1,9}(?:[.,]\d{1,8})?|[.,]\d{1,8})$/.test(raw.trim()))return null;
    const [whole,part=""]=raw.trim().replace(",",".").split(".");
    const cost=BigInt((whole||"0")+part.padEnd(8,"0"));
    const units=value=>BigInt(value.toFixed(8).replace(".",""));
    const cash=value=>Number(value)/1e8;
    const extra=cost*BigInt(count),before=units(net),without=before-units(best);
    return {extra:cash(extra),after:cash(before-extra),afterWithout:best?cash(without-extra):null,
      perClose:net/count,withoutPerClose:best?cash(without)/count:null};
  }
  if(typeof module==="object"&&module.exports&&typeof document==="undefined"){
    module.exports={costPreview};return;
  }
  const zh = document.documentElement.lang === "zh-CN";
  const t = (en,cn) => zh ? cn : en;
  const $ = id => document.getElementById("tr-" + id);
  const fmt = n => n == null ? "—" : n !== 0 && Math.abs(n) < .0001 ? n.toExponential(2)
    : n.toLocaleString(zh ? "zh-CN" : "en-US",{ maximumFractionDigits:4 });
  const pct = n => n == null ? "—" : fmt(n) + "%";
  const words = {
    invalid: t("Check numeric values, units, seed and limits.", "请核对数值、单位、种子及范围。"),
    too_large: t("Use up to 20 MiB, 100,000 rows, 128 columns and 8,192 characters per field.", "最多 20 MiB、10 万行、128 列，每格最多 8,192 个字符。"),
    no_trades: t("No closed trades found. Include completed deals, beyond deposits or entries.", "没有找到已平仓交易。请保留出场成交，仅有入金或开仓记录无法复核。"),
    format: t("Choose a UTF-8 CSV, a TradingView trade list or the MT5 tester HTML with its Deals table.", "请选择 UTF-8 CSV、TradingView 成交列表，或含成交表的 MT5 测试器 HTML。"),
    tv_sheet: t("No list of trades in this workbook. Export it from the Strategy Tester in TradingView, or save the sheet as CSV.",
      "这个表格里没有成交列表。请从 TradingView 的策略测试器导出，或把那一页另存为 CSV。"),
    tv_language: t("We could not read these column names. Switch TradingView to English and export the list of trades again.",
      "认不出这些列名。把 TradingView 切换成英文，再导出一次成交列表。"),
    tv_layout: t("This list of trades has rows we could not read. Export it again and do not edit it.",
      "成交列表里有读不懂的行。请重新导出，不要改动文件。"),
    tv_xlsx: t("This browser cannot open Excel files. Save the List of trades sheet as CSV.",
      "这个浏览器打不开 Excel 文件。请把成交列表那一页另存为 CSV。"),
    tv_date: t("The dates mix day-first and month-first order.", "日期里“日在前”和“月在前”混在一起了。"),
    tv_capital: t("TradingView leaves out the starting capital. We worked it out from the cumulative columns.",
      "TradingView 的文件不写初始资金，这里按累计盈亏的两列反推。"),
    tv_open: t("The position still open at the end is left out.", "期末还没平仓的那笔不计入。"),
    tv_date_order: t("Day and month could not be told apart for certain. Check the dates.", "日和月分不太清，请核对日期。"),
    unsupported: t("Unsupported layout or transaction. Check type and direction or use the sample CSV format.", "无法识别格式或交易。请核对成交类型和方向，或改用示例 CSV 格式。"),
    inconsistent: t("Check chronological order, time zones, cash flows, signed fees and balance totals.", "核对时间顺序、时区、出入金、费用正负号和余额合计。"),
    time: t("Daily tests require a full date and time for each trade.", "按日考核需要每笔交易的完整日期和时间。"),
    timezone: t("Use a valid IANA zone such as America/New_York.", "请输入有效的 IANA 时区，如 America/New_York。"),
    offset: t("Enter the source UTC offset in minutes for unzoned trades.", "无时区的交易请填写原始 UTC 偏移分钟数。"),
    order: t("Sort trades from earliest to latest.", "请按时间从早到晚排列交易。"),
    overflow: t("The result exceeds the numeric range.", "结果超出可计算范围。"),
    limit: t("Reduce the trade count. One run allows up to five million draws.", "请缩短交易序列。单次最多进行五百万次抽样。"),
    no_equity: t("Equity drawdown unavailable.", "缺少净值序列，不估算净值回撤。"),
    no_balance: t("No reliable opening balance.", "无可靠的期初余额。"),
    no_time: t("No time for daily tests.", "缺少按日考核的时间。"),
    date_only: t("Date-only rows cannot verify daily limits.", "只有日期，无法核对日内限制。"),
    entry_fees: t("Entry fees affect account P&L. Closed-trade statistics and replays exclude separate entry charges.",
      "单列开仓费计入账户净盈亏，不计入平仓统计及回放。"),
    cash_flows: t("P&L excludes transfers.", "交易盈亏已排除出入金。"),
    net_only: t("Net values are already after fees.", "净额已经扣费。")
  };
  const views = {
    report: t("Trade checkup", "一页交易体检"),
    simulation: t("500 simulated paths", "模拟 500 条路径"),
    challenge: t("Your challenge rules", "自定义考核规则"),
    journal: t("Trading journal", "交易日记")
  };
  let report, active, synthetic = false, serial = 0;
  const parent = $("results");
  function append(target, tag, text = "", cls = "") {
    const item = document.createElement(tag);
    if (cls) item.className = cls;
    item.textContent = text;
    target.append(item);
    return item;
  }
  function metric(label, value, note) {
    const key = append(parent, "div", "", "rl-key");
    append(key, "p", $("source").textContent + " · " + label);
    append(key, "strong", value);
    append(key, "span", note);
  }
  function ledger(pairs, host = parent) {
    const list = append(host,"dl","","tr-summary");
    for (const [name, value] of pairs) {
      const row = append(list,"div");
      append(row,"dt",name);
      append(row,"dd",value);
    }
  }
  function table(head, rows, host = parent) {
    const box = append(host,"div","","rl-scroll");
    box.tabIndex = 0;
    box.setAttribute("role","region");
    box.setAttribute("aria-label",views[active]);
    const result = append(box,"table");
    const h = result.createTHead().insertRow();
    for (const label of head) append(h,"th",label).scope = "col";
    const body = result.createTBody();
    for (const row of rows) {
      const tr = body.insertRow();
      for (const cell of row) append(tr,"td",cell);
    }
  }
  // Work from closed cash outcomes only. The first occurrence wins ties.
  function checkup(x) {
    const box = append($("inputs"), "div", "", "tr-checkup");
    box.id = "tr-checkup";
    let best = 0, bestIndex = 0, losses = 0, runEnd = 0, runNet = 0, total = 0;
    for (const [i, trade] of x.trades.entries()) {
      if (trade.net > best) { best = trade.net; bestIndex = i + 1; }
      if (trade.net < 0) {
        losses++;
        total += trade.net;
        if (losses === x.longestLossRun && !runEnd) { runEnd = i + 1; runNet = total; }
      } else { losses = 0; total = 0; }
    }
    const without = best ? x.net - best : null;
    const main = append(box, "div", "", "tr-dependence");
    const lead = !best ? t("No winning closes in this sample", "这组记录没有盈利的平仓交易")
      : without > 0 ? t("Still profitable without the largest win", "剔除最大盈利后仍有利润")
      : without === 0 ? t("The result breaks even without the largest win", "剔除最大盈利后盈亏持平")
      : x.net > 0 ? t("A loss without the largest win", "剔除最大盈利后转为亏损")
      : t("Removing the largest win leaves a loss", "剔除最大盈利后的结果为亏损");
    append(main, "h2", lead);
    const comparison = append(main, "div", "", "tr-sensitivity");
    const before = append(comparison, "div");
    append(before, "span", t("Trading P&L", "交易净盈亏"));
    append(before, "b", fmt(x.net));
    const after = append(comparison, "div");
    append(after, "span", t("Without best win", "剔除最大盈利后"));
    append(after, "b", fmt(without));
    if (best) {
      const share = Number((100 * x.largestWinShare).toFixed(2)) || 100 * x.largestWinShare;
      const proportion = append(main, "div", "", "tr-proportion");
      proportion.setAttribute("aria-hidden","true");
      append(proportion, "i").style.width = (100 * x.largestWinShare) + "%";
      append(main, "p", t("Close #" + bestIndex + " earned " + fmt(best) + ", or " + pct(share) + " of the " +
        fmt(x.grossProfit) + " in winning trades.", "平仓 #" + bestIndex + " 盈利 " +
        fmt(best) + "，占全部正收益 " + fmt(x.grossProfit) + " 的 " + pct(share) + "。"));
    } else {
      append(main, "p", t("There is no gain to remove. A dash means unavailable.", "没有可剔除的正收益，破折号表示无法计算。"));
    }
    if (x.count <= 10000) {
      const next = append(box,"a",t("Replay these trades · 500 paths →", "用这组交易模拟 500 条路径 →"),"tr-next");
      next.href="#simulation";
      next.id="tr-insight-next";
    } else {
      append(box,"p",t("Use at most 10,000 closed trades to replay 500 paths.", "模拟 500 条路径最多支持 10,000 笔平仓记录。"),"tr-note");
    }
    const findings = append(box, "dl", "", "tr-findings");
    const line = (label, value) => {
      const row = append(findings,"div");
      append(row,"dt",label);
      append(row,"dd",value);
    };
    const span = runEnd ? "#" + (runEnd - x.longestLossRun + 1) + (x.longestLossRun > 1 ? "–" + runEnd : "") : "";
    line(t("Longest losing run", "最长连亏"), runEnd ?
      t("Closes " + span + " totaled " + fmt(runNet) + ". Ties show the first run.",
        "平仓 " + span + " 合计 " + fmt(runNet) + "。并列时取首次。") :
      t("No losing closes.", "没有亏损的平仓交易。"));
    if (x.opening !== null && x.ending !== null) {
      // Align derived amounts with the eight-decimal precision of the source ledger.
      const change = Number((x.ending - x.opening).toFixed(8));
      const flow = x.warnings.includes("cash_flows") ? Number((change - x.net).toFixed(8)) : 0;
      line(t("Balance change","余额变化"), t(fmt(change) + " = " + fmt(x.net) + " in trading P&L " +
        (flow < 0 ? "− " : "+ ") + fmt(Math.abs(flow)) + " in net transfers after opening.",
        fmt(change) + " = 交易净盈亏 " + fmt(x.net) + (flow < 0 ? " − 净出金 " : " + 净入金 ") +
        fmt(Math.abs(flow)) + "（期初余额之后）。"));
    } else {
      line(t("Balance change","余额变化"), t("Opening balance unavailable. Transfers are excluded from P&L.",
        "缺少期初余额，无法核对余额变化。交易盈亏已排除出入金。"));
    }
    const dd = x.equityDrawdown === null ?
      t("Equity drawdown unavailable. A balance cannot establish intratrade losses.", "缺少净值观测，余额无法反映持仓期间的浮亏。") :
      t("Observed equity " + pct(100 * x.equityDrawdown) + ".", "已观测净值回撤 " + pct(100 * x.equityDrawdown) + "。");
    line(t("Drawdown","回撤"), t("Balance ", "余额回撤 ") +
      pct(x.balanceDrawdown == null ? null : 100 * x.balanceDrawdown) + " · " + dd);
    feeCheck(box,x,best);
    return without;
  }

  function feeCheck(box,x,best){
    const panel=append(box,"section","","tr-cost-check");
    panel.setAttribute("data-private-local","");
    append(panel,"h3",t("How much extra cost can these trades absorb?","每笔多付多少会耗尽利润？"));
    const margin=costPreview(x.net,best,x.count,"0");
    const amount=n=>n==null?"—":n!==0&&Math.abs(n)<.0001?fmt(n):n.toLocaleString(zh?"zh-CN":"en-US",{maximumFractionDigits:8});
    const context=margin.perClose>0?
      t("Break-even extra cost per close ≈ ","每笔平仓的额外成本达到约 ")+amount(margin.perClose)+t("."," 时，净利润归零。"):
      margin.perClose<0?t("Already below zero. The average shortfall per close is ","当前已亏损，平均每笔差额为 ")+amount(-margin.perClose)+t(".","。"):
        t("At break-even before any extra charges.","追加成本前已经持平。");
    const reduced=margin.withoutPerClose>0?t(" With the best win set to zero, the limit falls to ≈ "," 最大盈利归零后，临界值降至约 ")+amount(margin.withoutPerClose)+t(".","。"):"";
    append(panel,"p",context+reduced,"tr-cost-margin");
    const controls=append(panel,"div","","tr-cost-controls");
    const label=append(controls,"label",t("Extra per close · account currency","每笔追加成本 · 账户货币"));
    const field=append(label,"input");
    field.id="tr-extra";field.type="text";field.inputMode="decimal";field.autocomplete="off";
    field.spellcheck=false;field.value="0";
    const reset=append(controls,"button",t("Reset","重置"));reset.type="button";
    const response=append(panel,"div");
    response.setAttribute("aria-live","polite");
    function recalculate(){
      response.replaceChildren();
      const preview=costPreview(x.net,best,x.count,field.value);
      field.setAttribute("aria-invalid",String(!preview));
      if(!preview){
        append(response,"p",t("Enter a nonnegative amount under one billion, with up to eight decimal places. No thousands separators.",
          "请输入小于十亿的非负金额，最多八位小数，不使用千位分隔符。"),"tr-cost-alert");
        return;
      }
      const grid=append(response,"div","","tr-sensitivity");
      for(const [name,value] of [[t("After extra costs","追加成本后"),preview.after],
        [t("Also zero the best win","再将最大盈利归零"),preview.afterWithout]]){
        const item=append(grid,"div");
        append(item,"span",name);
        append(item,"b",amount(value),value<0?"tr-cost-alert":"");
      }
      const message=preview.after<0?t("Loss after costs","追加成本后亏损"):
        preview.after===0?t("Break-even after costs","追加成本后持平"):
        preview.afterWithout===null?t("Positive after extra costs","追加成本后仍盈利"):
        preview.afterWithout<=0?t("Profit depends on the largest win","盈利依赖最大一笔"):
          t("Profit remains after both checks","两项检验后仍盈利");
      append(response,"p",x.count+t(" closes · Extra cost "," 笔平仓 · 追加成本合计 ")+amount(preview.extra)+" · "+message);
    }
    field.oninput=recalculate;
    reset.onclick=()=>{field.value="0";recalculate();field.focus();};
    recalculate();
    append(panel,"p",t("Already recorded costs stay in trading P&L. Add only unrecorded costs. Keep all closes and set the largest winning close to zero in the second test. Transfers are excluded.",
      "已记录费用保留在交易净额中，只填写未计入的成本。第二项将原最大盈利归零，仍按全部平仓笔数扣费。出入金不计入。"),"tr-note");
    const link=append(panel,"a",t("Pro · See a sample report on recovery and risk ↗","Pro · 试读回撤恢复与风险体检报告 ↗"),"link");
    link.href=(zh?"/zh":"")+"/pro/#sample-files";link.target="_blank";link.rel="noopener noreferrer";
    const handoff=append(panel,"details","","tr-doctor-next");
    append(handoff,"summary",t("Continue with my report in Pro","用我的报告继续做 Pro 复查"));
    append(handoff,"p",t("Compare the original, the best win set to zero, extra costs and both changes together. See maximum closed drawdown, recovery time and a CSV for each scenario.",
      "对照原始记录、最大盈利归零、追加成本和两项同时调整。查看各情景的最大平仓回撤、恢复笔数并导出 CSV。"));
    const steps=append(handoff,"p");
    const go=append(handoff,"a",t("Open EA Doctor in Pro ↗","打开 Pro 风险体检 ↗"),"link");
    go.href="https://members.quantarenas.com/#tool=doctor&lang="+(zh?"zh":"en");
    go.target="_blank";go.rel="noopener noreferrer";
    function updateSteps(){
      const raw=field.value.trim().replace(",",".");
      const value=costPreview(x.net,best,x.count,raw);
      const pick=synthetic?t("Choose Try sample","选择「试用示例」"):t("Select this same file again","重新选择同一份文件");
      steps.textContent=pick+(value?t(", enter "+raw+" per close and recalculate. ","，每笔追加成本填 "+raw+"，再点击重新计算。"):" ")+
        t("Your file and settings stay here. Only the fixed tool link opens.","文件和设置均留在此页，链接只打开指定工具。");
    }
    field.addEventListener("input",updateSteps);
    reset.addEventListener("click",updateSteps);
    updateSteps();
  }
  function breakdown() {
    const x = report;
    const without = checkup(x);
    const details = append($("inputs"),"details","","tr-account");
    append(details,"summary",t("Check balances and fees","核对余额和费用"));
    ledger([
      [t("Closed trades","平仓笔数"), fmt(x.count)],
      [t("Wins / losses / flat","盈利 / 亏损 / 持平"), [x.wins,x.losses,x.flat].join(" / ")],
      [t("Winning cash","正收益合计"),fmt(x.grossProfit)],
      [t("Losing cash","负收益绝对值合计"),fmt(x.grossLoss)],
      [t("Commission","佣金"), fmt(x.commission)],
      [t("Swap","隔夜费"),fmt(x.swap)],
      [t("Other fees","其他费用"),fmt(x.fees)],
      [t("Deposits / withdrawals","入金 / 出金"), fmt(x.deposits) + " / " + fmt(x.withdrawals)],
      [t("Opening balance","起始余额"),fmt(x.opening)],
      [t("Ending balance","期末余额"),fmt(x.ending)]
    ],details);
    metric(t("Trading P&L excluding transfers","扣除出入金影响后的交易盈亏"),fmt(x.net),
      x.closedNet !== x.net ? t("Sum of closed outcomes", "平仓盈亏合计") + " · " + fmt(x.closedNet)
      : t(x.wins + " wins · " + x.losses + " losses · " + x.flat + " flat",
        "盈利 " + x.wins + " 笔 · 亏损 " + x.losses + " 笔 · 持平 " + x.flat + " 笔"));
    ledger([
      [t("Profit factor","盈利因子"),fmt(x.profitFactor)],
      [t("Longest losing run","最长连亏"),fmt(x.longestLossRun)],
      [t("Largest win / total gains","最大一笔占全部盈利"),pct(x.largestWinShare == null ? null : 100 * x.largestWinShare)],
      [t("P&L without the largest win","剔除最大盈利后"),fmt(without)],
      [t("Balance drawdown","余额回撤"),pct(x.balanceDrawdown == null ? null : 100 * x.balanceDrawdown)],
      [t("Observed equity drawdown","已观测净值回撤"),pct(x.equityDrawdown == null ? null : 100 * x.equityDrawdown)]
    ]);
    const bars = append(parent,"div","","tr-bars");
    const sample = x.trades.slice(-60);
    const high = Math.max(1,...sample.map(item=>Math.abs(item.net)));
    bars.setAttribute("aria-hidden","true");
    for (const item of sample) {
      const bar=append(bars,"i","",item.net < 0 ? "loss" : "gain");
      bar.style.height = (49*Math.abs(item.net)/high)+"%";
      bar.title = fmt(item.net);
    }
    append(parent,"p",t("Last ","最近 ") + sample.length + t(" closed trades · zero at center"," 笔平仓盈亏 · 中线为零"),"tr-note");
    append(details,"p",t("Profit factor divides total gains by absolute losses. A dash indicates an undefined or unobserved value. Only provided observations can establish equity drawdown.",
      "盈利因子等于平仓正收益总额除以负收益总额的绝对值。破折号表示缺少观测或无法计算。只根据提供的净值记录计算净值回撤。"),"tr-note");
  }

  function simulation(v) {
    const result = QAReplay.simulate({...v,trades:report.trades,trials:500});
    metric(t("Paths touching the floor","触及资金线的路径占比"),pct(result.hitRate*100),
      result.hits+" / 500 · "+t("Seed ","随机种子 ")+result.seed);
    const p = ["p05","p50","p95"];
    table([t("Percentile","分位数"), t("Max drawdown","最大回撤"),t("Final balance","期末余额")],
      p.map(k=>[k.toUpperCase(),pct(result.drawdown[k]),fmt(result.ending[k])]));
    append(parent,"p",t("A hit counts even if the path recovers. Paths continue after the first hit, so simulated drawdown can exceed 100%. These are historical scenarios, not a forecast.",
      "中途触线后即使恢复也计入一次。模拟触线后仍按固定金额继续，回撤可能超过 100%。历史抽样结果不能预测未来。"),"tr-note");
  }

  function challenge(v) {
    const r = QAReplay.challenge({...v,trades:report.trades});
    const breach = r.firstBreach, step = breach || r.passedAt;
    const labels = { breached:t("Limit hit","触及限制"), passed:t("Target met","达到目标"), incomplete:t("Incomplete","尚未达标") };
    const rules = { daily:t("Daily loss limit","每日损失限制"), total:t("Total loss limit","总损失限制"), both:t("Both limits","同时触及两项限制") };
    metric(t("At recorded closes only","仅按交易平仓时点"),labels[r.status],breach ? rules[breach.rule] : v.timezone);
    ledger([
      [t("Trades reviewed","已检查交易"),fmt(r.observed)],
      [t("Trading days","交易日数"),fmt(r.days)],
      [t("Balance","余额"),fmt(r.balance)],
      [t("Target balance","目标余额"),fmt(r.targetBalance)],
      [t("Closing high","余额高点"),fmt(r.peak)],
      [t("Daily floor","当日底线"),fmt(r.dailyFloor)],
      [t("Overall floor","总底线"),fmt(r.totalFloor)],
      [t("First decisive close","首次触线或达标"),step ? "#"+step.index+" · "+step.day : "—"]
    ]);
    append(parent,"p",t("Stop at the first breach or qualifying close. Touching a floor counts. Neither open losses nor a breach between closes can be verified.",
      "按首次触及限制或满足全部目标时的记录停止。碰到底线即算触发。无法核实持仓浮亏或两次平仓之间的违规。"),"tr-note");
  }
  const fields = {
    simulation: [
      ["floor", t("Cash floor", "资金线"), 7500],
      ["method",t("Sampling method","抽样方法"),[
        ["bootstrap",t("With replacement","有放回抽样")],["permutation",t("Shuffle order","顺序重排")],["block",t("Circular blocks","循环分块")]]],
      ["seed",t("Random seed","随机种子"),42], ["blockSize",t("Trades per block","每块笔数"),5]
    ],
    challenge: [
      ["timezone", t("Challenge time zone","考核时区"),"America/New_York"],
      ["offsetMinutes",t("Source UTC offset (minutes)","原始 UTC 偏移（分钟）"),""],
      ["mode",t("Overall floor","总底线"),[["fixed",t("Fixed","固定")],["trailing",t("Trailing","跟踪")]]],
      ["dailyLoss",t("Daily loss (%)","每日损失 (%)"),5],["maxLoss",t("Max loss (%)","总损失 (%)"),10],
      ["target",t("Profit target (%)","盈利目标 (%)"),8],["minDays",t("Minimum days","最少交易日"),5]
    ]
  };
  function controls() {
    const box = $("inputs");
    const form = append(box,"div","","tr-fields");
    const list = [["capital",t("Starting capital","起始本金"),report.opening > 0 ? report.opening : 10000],...fields[active]];
    for (const [name,label,initial] of list) {
      const wrap = append(form,"label",label);
      const field = append(wrap,Array.isArray(initial) ? "select" : "input");
      field.id = "tr-" + name;
      field.autocomplete = "off";
      if (Array.isArray(initial)) {
        for (const [value,caption] of initial) field.append(new Option(caption,value));
      } else {
        field.type = name === "timezone" ? "text" : "number";
        if (field.type === "number") field.step = "any";
        field.value = name === "floor" && report.opening > 0 ? Number((report.opening * (synthetic ? .99 : .75)).toFixed(8)) : initial;
      }
    }
    const hint = t("When no initial deposit is supplied, 10,000 is a hypothetical starting value. ", "若缺少起始入金，默认用 10,000 试算。");
    const apply = append(box,"button",t("Run test","运行测试"),"tr-action");
    apply.type = "button";
    const message = append(box,"p","","tr-message");
    message.setAttribute("role","alert");
    append(box,"p",(report.opening > 0 ? "" : hint) + (active === "simulation"
      ? t("Repeat a seed to reproduce a result. A block length of one is independent resampling. At 500 paths the trade limit is 10,000.",
          "相同数据与种子可复现结果。分块长度为 1 时相当于独立抽样。500 条路径最多处理一万笔交易。")
      : t("Use an IANA zone. For timestamps without a zone, enter minutes east of UTC, for example 120 for UTC+2. A single offset cannot correct daylight-saving changes. Use time-stamped CSV for changing offsets.",
          "考核时区使用 IANA 名称。交易时间无时区时填写原始分钟偏移，例如 UTC+2 填 120。单个偏移无法处理夏令时切换，跨时制请逐行标明时区。")),"tr-note");
    function stale() {
      if (active === "simulation") $("blockSize").parentElement.hidden = $("method").value !== "block";
      message.textContent = "";
      parent.replaceChildren();
      append(parent,"p",t("Run again with these inputs.", "参数已更改，请重新运行。"));
    }
    form.oninput = stale;
    stale();
    function calculate() {
      parent.replaceChildren();
      message.textContent = "";
      try {
        const values = {};
        for (const [key] of list) {
          const field = $(key);
          if (field.parentElement.hidden) continue;
          if (field.validity.badInput) throw Error("invalid");
          if (field.value === "" && key === "offsetMinutes") continue;
          if (field.value === "") throw Error("invalid");
          values[key] = field.type === "number" ? field.valueAsNumber : field.value;
        }
        if (active === "simulation") simulation(values);
        else challenge(values);
      } catch (error) {
        parent.replaceChildren();
        message.textContent = words[error.message] || words.invalid;
        append(parent,"p",t("No valid result.", "暂无有效结果。"));
      }
    }
    apply.onclick = () => {
      calculate();
      if (!message.textContent) {
        const top = $("analysis").getBoundingClientRect().top;
        if (innerWidth < 791) parent.scrollIntoView({block:"start"});
        else if (top < 65) $("analysis").scrollIntoView({block:"start"});
      }
    };
    calculate();
  }
  // Notes live only in this report session, including switches between review tabs.
  let journal = null;
  function journalView() {
    const side = $("inputs");
    if (!window.QAJournal) {
      append(side,"p",t("Reload the lab to load the journal.","请重新加载页面以载入交易日记。"));
      return;
    }
    if (!journal) {
      try {
        const summary = QAJournal.summarize(report.trades);
        journal = {summary, date:summary.days.at(-1).date, notes:new Map(), request:0};
      } catch (e) {
        append(side,"p",e.message==="undated" ?
          t("Some closes have no date. Add a date to every close to use the calendar.","部分平仓记录没有日期，请补齐后再查看日历。") :
          t("Check the dates and net values in the report.","请核对报告日期和净盈亏。"));
        append(parent,"p",t("No journal created. The checkup still works.","未创建日记，仍可查看一页体检。"));
        return;
      }
    }
    const current = journal;
    const {summary} = current;
    const {days, months, weekdays} = summary;
    const names = zh ? ["一","二","三","四","五","六","日"] : ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
    const signed = n => (n>0 ? "+" : "")+fmt(n);
    const select = append(append(side,"label",t("Month","月份"),"tj-month"),"select");
    select.id = "tj-month";
    for (const m of months) select.add(new Option(m.month,m.month));
    select.value = current.date.slice(0,7);
    const total = append(side,"p","","tj-total");
    const calendar = append(side,"div","","tj-grid");
    calendar.setAttribute("role","group");
    calendar.setAttribute("aria-label",t("Trading days","交易日"));
    append(side,"p",t("+ gain · − loss · = flat · ● note. Dates follow the report. Closed trades only, excluding transfers and separate entry charges.",
      "+ 盈利 · − 亏损 · = 持平 · ● 有笔记。按报告所列日期归组，只统计平仓净额，不含出入金和单列开仓费。"),"tr-note");
    const controls = append(side,"div","","tj-actions");
    const download = append(controls,"button",t("Export journal","导出日记"));
    const upload = append(controls,"label",t("Restore notes","恢复笔记"),"tr-import");
    const input = append(upload,"input");
    input.type = "file";
    input.accept = ".json";
    input.id = "tj-file";
    const message = append(side,"p","","tr-note");
    message.setAttribute("role","status");
    append(side,"p",t("Export before clearing, changing reports or leaving. The JSON contains daily totals and your notes in plain text. Keep it private. Use the same account. All archived daily totals must match. Newer days can follow. Existing notes are not overwritten.",
      "清空、更换报告或离开前请先导出。JSON 含每日汇总和明文笔记，请妥善保存。请核对账户。仅在历史每日汇总一致时恢复，可追加新日期，不覆盖已有笔记。"),"tr-note");
    const example=append(side,"a",t("Free example · Remove the biggest wins ↗","免费试算 · 去掉最大盈利后还赚吗？↗"),"tj-example");
    example.href=(zh?"/zh":"")+"/pro/#case-diagnosis";
    example.target="_blank";
    example.rel="noopener noreferrer";
    const extra = append(side,"a",t("Pro · Review four-hour close patterns by month ↗","Pro · 按四小时时段复查各月盈亏 ↗"),"tj-more");
    extra.href = (zh ? "/zh" : "") + "/pro/#member-tools";
    extra.target = "_blank";
    extra.rel = "noopener noreferrer";
    const detail = append(parent,"div","","tj-day");
    detail.setAttribute("aria-live","polite");
    const label = append(parent,"label",t("What would you repeat or change?","哪些做法值得保留，哪些需要调整？"),"tj-label");
    const note = append(label,"textarea");
    Object.assign(note,{id:"tj-note",maxLength:QAJournal.MAX_NOTE,rows:4,autocomplete:"off",spellcheck:false});
    note.setAttribute("translate","no");
    const count = append(parent,"small","","tj-count");
    const history=append(parent,"section","","tj-prior");
    history.setAttribute("aria-live","polite");
    function compareDay(day){
      history.replaceChildren();
      const weekday=names[(new Date(day.date).getUTCDay()+6)%7];
      const {prior,median,difference}=QAJournal.priorWeekdays(summary,day.date);
      append(history,"h3",day.date+" · "+(zh?"周"+weekday+"对照":weekday+" comparison"));
      if(!prior.length){
        append(history,"p",t("No earlier closes on this weekday.","此前没有同星期的平仓记录。"));
        return;
      }
      const anchor=append(history,"div","","tj-baseline");
      for(const [title,amount] of [[t("Selected day","当日净额"),day.net],
        [t("Earlier median","此前中位数"),median],[t("Difference","差额"),difference]]){
        const cell=append(anchor,"div");
        append(cell,"span",title);
        append(cell,"b",signed(amount));
      }
      const positive=prior.filter(d=>d.net>0).length;
      append(history,"p",t("Profitable days: ","盈利天数 ")+positive+" / "+prior.length+
        t(". Up to eight earlier dates with closes. Trade counts and sizes can vary.",
          "。只比较此前最多八个同星期有平仓的日期，笔数和仓位可能不同。"));
      if(prior.length===1)append(history,"p",t("Only one earlier day. This cannot establish a pattern.","只有一个参照日，暂不能判断是否反复发生。"));
      const list=append(history,"details");
      append(list,"summary",t("Open an earlier day","回看之前的日记"));
      for(const d of prior){
        const jump=append(list,"button");
        jump.type="button";
        append(jump,"span",d.date+" · "+d.count+t(d.count===1?" close":" closes"," 笔"));
        append(jump,"b",signed(d.net));
        jump.onclick=()=>{
          if(current!==journal||!jump.isConnected)return;
          current.date=d.date;
          select.value=d.date.slice(0,7);
          drawMonth();
          detail.scrollIntoView({block:"start"});
          calendar.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
        };
      }
    }
    const review = append(parent,"details","","tj-week");
    append(review,"summary",t("Weekday totals · full report","按星期汇总 · 整份报告"));
    table([t("Day","星期"),t("Days","天数"),t("Trades","笔数"),t("Net","净盈亏")],
      weekdays.map((d,i)=>[names[i],d.activeDays,d.count,signed(d.net)]),review);
    function drawDay(day) {
      current.date = day.date;
      calendar.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.date===day.date)));
      detail.replaceChildren();
      const key = append(detail,"div","","rl-key");
      append(key,"p",day.date+" · "+t("Closed net","平仓净额"));
      append(key,"strong",signed(day.net),day.net<0?"tj-loss":"");
      append(key,"span",day.count+t(" closes"," 笔平仓"));
      ledger([
        [t("Won / lost / flat","盈利 / 亏损 / 持平"),[day.wins,day.losses,day.count-day.wins-day.losses].join(" / ")],
        [t("Mean per close","平均每笔"),signed(day.net/day.count)]
      ],detail);
      compareDay(day);
      note.value = current.notes.get(day.date)||"";
      count.textContent = note.value.length+" / "+QAJournal.MAX_NOTE;
    }
    function drawMonth() {
      const m = months[select.selectedIndex];
      const selected = days.filter(d=>d.date.startsWith(m.month+"-"));
      total.textContent = t("Net ","净额 ")+signed(m.net)+" · "+m.activeDays+t(" days · "," 天 · ")+m.count+t(" closes"," 笔");
      calendar.replaceChildren();
      for (const name of names) append(calendar,"b",name);
      const start = new Date(m.month+"-01T00:00:00Z");
      const offset = (start.getUTCDay()+6)%7;
      for (let i=0;i<offset;i++) append(calendar,"span");
      const lookup = new Map(selected.map(d=>[Number(d.date.slice(-2)),d]));
      start.setUTCMonth(start.getUTCMonth()+1,0);
      for (let i=1;i<=start.getUTCDate();i++) {
        const day = lookup.get(i);
        if (!day) { append(calendar,"span",String(i)); continue; }
        const b = append(calendar,"button",String(i),day.net>0?"tj-gain":day.net<0?"tj-negative":"tj-flat");
        b.type = "button";
        b.dataset.date = day.date;
        append(b,"small",day.net>0?"+":day.net<0?"−":"=");
        b.setAttribute("aria-label",day.date+" · "+signed(day.net));
        b.classList.toggle("tj-mark",current.notes.has(day.date));
        b.onclick = () => drawDay(day);
      }
      drawDay(selected.find(d=>d.date===current.date)||selected.at(-1));
    }
    select.onchange = drawMonth;
    note.oninput = () => {
      if (note.value.trim()) current.notes.set(current.date,note.value);
      else current.notes.delete(current.date);
      calendar.querySelector('[aria-pressed="true"]').classList.toggle("tj-mark",current.notes.has(current.date));
      count.textContent = note.value.length+" / "+QAJournal.MAX_NOTE;
      message.textContent = "";
    };
    download.onclick = () => {
      try {
        const text = QAJournal.encode(summary,current.notes,synthetic);
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([text],{type:"application/json"}));
        link.download = "Quant-Arena-journal.json";
        link.click();
        setTimeout(()=>URL.revokeObjectURL(link.href),5000);
      } catch {
        message.textContent = t("Could not export. Check notes and the 4 MiB limit.","导出失败，请检查笔记和 4 MiB 大小限制。");
      }
    };
    input.onchange = async () => {
      const file = input.files[0];
      input.value = "";
      if (!file) return;
      const request = ++current.request;
      try {
        if (file.size>QAJournal.MAX_BYTES) throw Error("too_large");
        const text = new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());
        if (journal!==current || !input.isConnected || request!==current.request) return;
        const notes = QAJournal.decode(text,summary,synthetic,true);
        let added = 0;
        for (const [date,value] of notes) {
          if (!current.notes.has(date)) { current.notes.set(date,value); added++; }
        }
        drawMonth();
        message.textContent = t("Notes restored: ","已恢复笔记数 ")+added;
      } catch {
        message.textContent = t("Check the journal file, daily totals and 4 MiB limit. No notes changed.",
          "请核对日记文件、每日汇总和 4 MiB 限制。原笔记未变。");
      }
    };
    drawMonth();
  }

  // Scope links to the active tool, never to imported records or rule inputs.
  const examples = {
    report: ["case-diagnosis",t("How much profit came from your best trades?","利润有多少来自最赚钱的几笔？"),
      t("Pro adds drawdown recovery and performance alerts. Explore a sample with the largest wins removed.",
        "Pro 可检查回撤恢复时间和近期表现变化。先用示例试算剔除多笔盈利后的结果。"),
      t("Try the profit check","试算盈利集中度")],
    simulation: ["demo",t("Need more than 500 paths?","想测试超过 500 条路径？"),
      t("Pro lets you choose up to 10,000 paths, capped at 5 million simulated trades. See how a loss limit changes the result.",
        "Pro 最多可选 10,000 条路径，每次最多模拟 500 万笔交易。试试改变资金线对结果的影响。"),
      t("Try the path example","试算路径示例")],
    challenge: ["case-floors",t("Would a trailing floor change the outcome?","换成跟踪底线，考核结果会变吗？"),
      t("Pro compares two sets of challenge rules on the same closes. Try fixed and trailing floors on a two-trade sample.",
        "Pro 可用同一组平仓记录对照两套考核规则。先用两笔示例交易比较固定底线和跟踪底线。"),
      t("Compare loss limits","对比两种底线")]
  };
  function showExample() {
    const box=$("pro"), demo=$("pro-demo");
    box.hidden=!report || !Object.hasOwn(examples,active);
    if(box.hidden)return;
    const [target,title,details,label]=examples[active];
    const base=zh?"/zh/pro/":"/pro/";
    box.querySelector("strong").textContent=title;
    box.querySelector("p").textContent=details+t(" Opens a new tab with synthetic data only."," 新标签页只展示合成数据。");
    demo.href=base+"#"+target;
    demo.textContent=label+" ↗";
    if(!$("pro-plans")){
      const plans=append(box,"a",t("See Pro plans ↗","查看会员价格 ↗"));
      plans.id="tr-pro-plans";
      plans.href=base+"#plans";
      plans.target="_blank";
      plans.rel="noopener noreferrer";
    }
  }

  function draw() {
    const tabs = Array.from(document.querySelectorAll("[data-view]"));
    const selected = tabs.find(a=>a.hash === location.hash) || tabs[0];
    active = selected.dataset.view;
    for (const tab of tabs) {
      if (tab === selected) tab.setAttribute("aria-current","page");
      else tab.removeAttribute("aria-current");
    }
    const switcher = document.querySelector("[data-static-lang]");
    if (switcher) switcher.hash = active;
    $("inputs").replaceChildren();
    parent.replaceChildren();
    $("analysis").hidden = !report;
    showExample();
    if (!report) return;
    if (active !== "report") append($("inputs"),"h2",views[active]);
    if (active === "report") breakdown();
    else if (active === "journal") journalView();
    else controls();
  }
  function clear() {
    serial++;
    journal = null;
    report = null;
    synthetic = false;
    $("file").value = "";
    $("count").textContent = $("error").textContent = $("warning").textContent = "";
    $("source").textContent = t("No data", "尚无数据");
    draw();
  }
  // Diagnose only bounded, unquoted CSVs. Reuse the original parser to find
  // the first rejected prefix without echoing source cells or the filename.
  async function locateLine(file, code, ticket) {
    if (!file || !/\.csv$/i.test(file.name) || file.size > 512 * 1024 ||
        !["format","invalid","inconsistent","unsupported"].includes(code)) return "";
    try {
      const text = QAReport.decode(await file.arrayBuffer());
      if (serial !== ticket || text.trimStart().startsWith("<") || /["\0]/.test(text)) return "";
      const lines = text.split(/\r\n|\r|\n/,5001);
      if (lines.length > 5000) return "";
      const first = lines.findIndex(s => s.trim() !== "");
      // Trimming a prefix can drop trailing empty tab-separated fields.
      if (first < 0 || lines[first].includes("\t")) return "";
      const issue = end => {
        try { QAReport.parse(lines.slice(first,end).join("\n")); }
        catch (err) { if (err.message !== "no_trades") return err.message; }
        return "";
      };
      let low = first + 1, high = lines.length;
      while (low < high) {
        const mid = Math.floor((low + high) / 2);
        if (issue(mid)) high = mid;
        else low = mid + 1;
      }
      if (issue(low) !== code) return "";
      const label = t("CSV line " + low + ". ", "CSV 第 " + low + " 行。");
      if (code === "format") return label + (low === first + 1 ?
        t("The header needs a unique net or profit column. ", "表头需要 net 或 profit 列，同一列名不能重复。") :
        t("Check the number of columns and separators. ", "核对列数和分隔符。"));
      return label;
    } catch { return ""; }
  }
  async function load(file) {
    clear();
    const pending = serial;
    $("source").textContent = t("Reading locally…","正在本地读取…");
    try {
      let result, notes = [];
      if (file && /\.(csv|xlsx)$/i.test(file.name)) {
        if (file.size > QAReport.MAX_BYTES) throw Error("too_large");
        const trades = await QATradingView.convert(await file.arrayBuffer(), QAReport.decode);
        if (trades) {
          result = QAReport.parse(trades.csv);
          result.format = "TradingView";
          notes = trades.notes;
        }
      }
      result ||= file ? await QAReport.read(file) : QAReport.parse(QAReport.samples[0]);
      if (pending !== serial) return;
      report = result;
      synthetic = !file;
      $("source").textContent = file ? t("Your local file", "本地文件") : t("Synthetic sample", "模拟样本");
      $("count").textContent = (result.format === "TradingView" ? result.format : result.format.toUpperCase())+" · "+fmt(result.count)+t(" closed trades"," 笔平仓");
      notes = [...notes, ...result.warnings].map(k=>words[k]).filter(Boolean);
      if (result.count < 30) notes.push(t("Small sample. One trade can dominate.", "样本较少，单笔交易可能显著改变结果。"));
      $("warning").textContent = notes.join(" ");
      draw();
    } catch (error) {
      if (pending !== serial) return;
      const line = await locateLine(file, error.message, pending);
      if (pending !== serial) return;
      clear();
      const hint = error.message === "invalid" ?
        t("Use valid dates and signed cash amounts. Avoid percent signs and thousands separators.",
          "请填写有效日期和带正负号的金额，避免百分号和千位分隔符。") :
        words[error.message] || words.format;
      $("error").textContent = line + hint;
      $("prep").open = true;
    }
  }
  $("show-guide").onclick = () => {
    $("prep").open = true;
    $("prep").querySelector("summary").focus({preventScroll:true});
    $("prep").scrollIntoView({block:"start"});
  };
  $("template").onclick = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([QAReport.samples[0]],{type:"text/csv;charset=utf-8"}));
    link.download = "quant-arena-trades-sample.csv";
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),10000);
  };
  $("demo").onclick = () => load(null);
  $("clear").onclick = clear;
  $("file").onchange = () => { if ($("file").files.length) load($("file").files[0]); };
  window.addEventListener("pagehide",clear);
  window.addEventListener("hashchange", () => {
    draw();
    if (report) {
      const title = $("inputs").querySelector("h2");
      title.tabIndex = -1;
      title.focus({preventScroll:true});
      $("tabs").scrollIntoView({block:"start"});
    }
  });
  load(null);
})();
