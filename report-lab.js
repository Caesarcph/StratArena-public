(() => {
  "use strict";
  const zh = document.documentElement.lang === "zh-CN";
  const t = (en,cn) => zh ? cn : en;
  const $ = id => document.getElementById("tr-" + id);
  const fmt = n => n == null ? "—" : n !== 0 && Math.abs(n) < .0001 ? n.toExponential(2)
    : n.toLocaleString(zh ? "zh-CN" : "en-US",{ maximumFractionDigits:4 });
  const pct = n => n == null ? "—" : fmt(n) + "%";
  const words = {
    invalid: t("Check numeric values, units, seed and limits.", "请核对数值、单位、种子及范围。"),
    too_large: t("Use a file under 20 MiB.", "请选择 20 MiB 以内的文件。"),
    no_trades: t("No closed trades found.", "没有找到已平仓交易。"),
    format: t("Use the example CSV headers or a supported MT5 deals table.", "请使用示例 CSV 表头或受支持的 MT5 成交表。"),
    unsupported: t("This layout or transaction type cannot be interpreted safely.", "暂时不能可靠识别该格式或交易类型。"),
    inconsistent: t("The figures do not reconcile. Check cash flows and signs.", "数据对账不一致，请核对资金变动和正负号。"),
    time: t("Daily tests require a full date and time for each trade.", "按日考核需要每笔交易的完整日期和时间。"),
    timezone: t("Use a valid IANA zone such as America/New_York.", "请输入有效的 IANA 时区，如 America/New_York。"),
    offset: t("Enter the source UTC offset in minutes for unzoned trades.", "无时区的交易请填写原始 UTC 偏移分钟数。"),
    order: t("Sort trades from earliest to latest.", "请按时间从早到晚排列交易。"),
    overflow: t("The result exceeds the numeric range.", "结果超出可计算范围。"),
    limit: t("Reduce the trade count. One run allows up to five million draws.", "请缩短交易序列。单次最多进行五百万次抽样。"),
    no_equity: t("No observed equity series. Equity drawdown is unavailable.", "缺少净值序列，不估算净值回撤。"),
    no_balance: t("No reliable opening balance.", "无可靠的期初余额。"),
    no_time: t("No time for daily tests.", "缺少按日考核的时间。"),
    date_only: t("Date-only rows cannot verify daily limits.", "只有日期，无法核对日内限制。"),
    entry_fees: t("Entry fees affect account P&L. Closed-trade statistics and replays exclude separate entry charges.",
      "单列开仓费计入账户净盈亏，不计入平仓统计及回放。"),
    cash_flows: t("Transfers excluded from trading P&L.", "交易盈亏已排除出入金。"),
    net_only: t("Net values are already after fees.", "净额已经扣费。")
  };
  const views = {
    report: t("Closed-trade results", "平仓记录复核"),
    simulation: t("500 simulated paths", "模拟 500 条路径"),
    challenge: t("Your challenge rules", "自定义考核规则")
  };
  let report, active, serial = 0;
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
  function breakdown() {
    const x = report;
    const largest = x.trades.reduce((max, item) => Math.max(max, item.net), 0);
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
    ],$("inputs"));
    metric(t("Trading P&L excluding transfers","扣除出入金影响后的交易盈亏"),fmt(x.net),
      t("Sum of closed outcomes", "平仓盈亏合计") + " · " + fmt(x.closedNet));
    ledger([
      [t("Profit factor","盈利因子"),fmt(x.profitFactor)],
      [t("Longest losing run","最长连亏"),fmt(x.longestLossRun)],
      [t("Largest win / total gains","最大一笔占全部盈利"),pct(x.largestWinShare == null ? null : 100 * x.largestWinShare)],
      [t("P&L without the largest win","剔除最大盈利后"),largest > 0 ? fmt(x.net - largest) : "—"],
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
    append($("inputs"),"p",t("Profit factor divides total gains by absolute losses. A dash indicates an undefined or unobserved value. Only provided observations can establish equity drawdown.",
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
        field.value = name === "floor" && report.opening > 0 ? Number((report.opening * .75).toFixed(8)) : initial;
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
    if (!report) return;
    append($("inputs"),"h2",views[active]);
    if (active === "report") breakdown();
    else controls();
  }
  function clear() {
    serial++;
    report = null;
    $("file").value = "";
    $("count").textContent = $("error").textContent = $("warning").textContent = "";
    $("source").textContent = t("No data", "尚无数据");
    draw();
  }
  async function load(file) {
    clear();
    const pending = serial;
    $("source").textContent = t("Reading locally…","正在本地读取…");
    try {
      const result = file ? await QAReport.read(file) : QAReport.parse(QAReport.samples[0]);
      if (pending !== serial) return;
      report = result;
      $("source").textContent = file ? t("Your local file", "本地文件") : t("Synthetic sample", "模拟样本");
      $("count").textContent = result.format.toUpperCase()+" · "+fmt(result.count)+t(" closed trades"," 笔平仓");
      const notes = result.warnings.map(k=>words[k]).filter(Boolean);
      if (result.count < 30) notes.push(t("Small sample. Individual trades can dominate the result.", "样本较少，单笔交易可能显著改变结果。"));
      $("warning").textContent = notes.join(" ");
      draw();
    } catch (error) {
      if (pending !== serial) return;
      clear();
      $("error").textContent = words[error.message] || words.format;
    }
  }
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
  window.addEventListener("hashchange",draw);
  load(null);
})();
