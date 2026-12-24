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
    if (entry && !team) el(box, "p", t("Incomplete or late role sequence. No directional credit.", "角色回执不完整或超时，本场不计命中。"));
    const demo = el(box, "details", null, "dt-trial");
    el(demo, "summary", t("SPY rehearsal · outside standings", "SPY 试跑记录 · 不计分"));
    el(demo, "p", t("Using the Dec 18 candle, Kronos projected +0.126%, Chronos −0.103% and DeepSeek leaned long. Claude allowed discretion. The manager chose cash because fees and the negative mean outweighed the bullish evidence. Tested after the round was locked. No performance is attributed.",
      "使用 12 月 18 日收盘数据。Kronos 预测 +0.126%，Chronos 预测 −0.103%，DeepSeek 偏多。Claude 放行，经理认为负向预测和换仓成本抵消了看多依据，最终空仓。试跑在封盘后进行，不计入成绩。"));
  }

  function render(snapshot, symbol = "BTC-USD") {
    const data = symbol === "BTC-USD" ? snapshot : snapshot.markets[symbol];
    if (data.schema !== 1 || data.symbol !== symbol || data.feeBps !== 10 || !data.rounds.length)
      throw new Error("Bad daily snapshot");
    root.replaceChildren();
    const head = el(root, "div", null, "dl-head");
    const title = el(head, "div");
    el(title, "small", markets[symbol][1] + "   /   " + t("PAPER LEAGUE", "模拟赛"));
    el(title, "h2", t("Daily model decisions", "每日模型决策"));
    const label = el(head, "label", t("Signal day ", "信号日 "));
    const select = el(label, "select");
    for (const row of data.rounds.slice().reverse()) select.add(new Option(row.date, row.date));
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
      btn.onclick = () => {
        const wasOpen = root.querySelector(".dl-comparison").open;
        render(snapshot, id);
        root.querySelector(".dl-comparison").open = wasOpen;
        root.querySelector('[aria-pressed="true"]').focus({preventScroll: true});
      };
    }
    el(root, "p", markets[symbol][2] + (symbol === "BTC-USD" ? "" :
      t(" Yahoo Finance · closed days skipped.", " Yahoo Finance · 休市日跳过。")));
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
        const decision = m.rounds.at(-1).entries[key]?.action;
        const cell = row.insertCell();
        cell.textContent = decision ? (decision === "long" ? t("L", "持") : t("C", "空")) : "—";
        if (decision) cell.className = "dl-" + decision;
      }
    }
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
    }
    function decisions() {
      const row = data.rounds.find(x => x.date === select.value);
      const settled = Number.isFinite(row.marketReturn);
      area.replaceChildren();
      showConsensus(row);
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
      globalThis.arenaChallenge?.mount(area, data, row, labels, t, el, pct);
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
          el(card, "p", key === "grok" ? t("No free provider connected.", "未接入免费通道。") : t("No eligible reply recorded.", "没有符合条件的回执。"));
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
    select.onchange = decisions;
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
  async function start() {
    const packed = document.getElementById("daily-snapshot");
    if (packed) return render(JSON.parse(packed.textContent));
    const result = await fetch("/data/ai_daily.json", {cache: "no-cache"});
    if (!result.ok) throw new Error("Daily data unavailable");
    render(await result.json());
    if (["#daily-team", "#my-challenge", "#consensus"].includes(location.hash)) document.querySelector(location.hash)?.scrollIntoView();
  }
  start().catch(() => {
    root.textContent = t("Daily data unavailable. See the separate rule replay below.", "每日赛数据暂不可用。下方为独立规则回放。");
  });
})();
