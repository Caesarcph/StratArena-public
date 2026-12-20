(() => {
  "use strict";
  const root = document.getElementById("daily-league");
  if (!root) return;
  const zh = document.documentElement.lang.startsWith("zh");
  const t = (en, cn) => zh ? cn : en;
  const labels = {kronos: "Kronos", openai: "OpenAI", anthropic: "Claude", qwen: "Qwen", google: "Gemini"};
  const pct = x => (100 * x).toFixed(2) + "%";
  const el = (parent, tag, text, cls) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    parent.append(node);
    return node;
  };
  function render(data) {
    if (data.schema !== 1 || data.symbol !== "BTC-USD" || data.feeBps !== 10 || !data.rounds.length)
      throw new Error("Bad daily snapshot");
    root.replaceChildren();
    const head = el(root, "div", null, "dl-head");
    const title = el(head, "div");
    el(title, "small", "BTC-USD   /   UTC   •   " + t("PAPER LEAGUE", "模拟赛"));
    el(title, "h2", t("One market, independent calls", "同一份行情，各自决策"));
    const label = el(head, "label", t("Last candle · UTC ", "最后一根日线 · UTC "));
    const select = el(label, "select");
    for (const row of data.rounds.slice().reverse()) select.add(new Option(row.date, row.date));
    const area = el(root, "div");
    function decisions() {
      const row = data.rounds.find(x => x.date === select.value);
      const entries = Object.values(row.entries).filter(x => x.status === "accepted");
      const long = entries.filter(x => x.action === "long").length;
      const settled = Number.isFinite(row.marketReturn);
      area.replaceChildren();
      const counts = el(area, "div", null, "dl-counts");
      el(counts, "strong", long + t(" long", " 持有"), "dl-long");
      el(counts, "strong", (entries.length - long) + t(" cash", " 空仓"), "dl-cash");
      el(counts, "span", (Object.keys(labels).length - entries.length) + t(" absent", " 缺席"));
      const timeline = el(area, "div", null, "dl-time");
      for (const [key, value] of [[t("Signal candle", "信号日线"), row.date],
        [t("Execute at close", "收盘换仓"), row.execution], [t("Evaluate at close", "收盘结算"), row.settlement]]) {
        const step = el(timeline, "div");
        el(step, "span", key);
        el(step, "b", value);
      }
      el(area, "p", settled ? t("Underlying move: ", "标的涨跌幅 ") + pct(row.marketReturn) :
        t("Awaiting the evaluation close. Calls are locked.", "等待结算日收盘，已提交的决策锁定。"));
      const grid = el(area, "div", null, "dl-grid");
      for (const [key, name] of Object.entries(labels)) {
        const r = row.entries[key];
        const card = el(grid, "article");
        const line = el(card, "div", null, "dl-head");
        el(line, "b", name);
        if (r?.status !== "accepted") {
          el(line, "strong", t("Absent", "缺席"));
          el(card, "p", t("No eligible reply recorded.", "没有符合条件的回执。"));
          continue;
        }
        const up = r.action === "long";
        el(line, "strong", up ? t("Long", "持有") : t("Cash", "空仓"), up ? "dl-long" : "dl-cash");
        el(card, "span", (key === "openai" ? t("Requested: ", "请求型号 ") : "") + r.model);
        if (key === "kronos") el(card, "p", r.samples + t(" paths · median move ", " 条路径 · 预测涨跌中位数 ") + pct(r.score));
        else if (key === "qwen") el(card, "p", t("Two-order logit margin ", "交换选项顺序后的分差 ") + r.score.toFixed(3));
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
    el(root, "h3", t("Account snapshot · ", "账户快照 · ") + data.date + " UTC");
    el(root, "p", t("Latest completed candle for every account. Changing the round above only changes the decision cards.",
      "按最新已完成日线计算全部账户。上方日期仅切换当期决策。"));
    const table = el(el(root, "div", null, "dl-scroll"), "table");
    const header = table.createTHead().insertRow();
    for (const s of [t("Account", "账户"), t("Position", "仓位"), t("Net", "净收益"), t("Max DD", "最大回撤"),
      t("Correct / settled", "命中 / 结算"), t("Calls / days", "提交 / 天数")]) el(header, "th", s);
    const body = table.createTBody();
    for (const [key, name] of Object.entries({...labels, passive: t("Buy & hold", "买入持有")})) {
      const m = data.board[key];
      const comparable = m.nav.length > 1 && (m.accepted || key === "passive");
      const line = body.insertRow();
      for (const value of [name, comparable ? (m.invested ? t("Long", "持有") : t("Cash", "空仓")) : "—",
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
      t("120 completed Coinbase Exchange daily BTC-USD candles, ending at midnight UTC. Models see no other calls. Decisions are recorded between 00:05 and 05:00 UTC following the signal day. Late or missing calls target cash. Missed days get no retroactive calls.",
        "输入为 Coinbase Exchange 的 120 根 BTC-USD 完整日线，按 UTC 零点切日。各模型看不到其他选手的回答。信号日结束后 UTC 00:05 至 05:00 收取预测。迟交和缺席按空仓处理，不补录预测。"),
      t("At the next close, exposure changes cost 10 bp (0.10%). A long then earns the following close-to-close return. Cash earns zero. Flat or negative moves count as cash hits. Only actual calls count toward accuracy. The passive account enters at the first execution close.",
        "次日收盘换仓，每次仓位变化扣除 0.10%。持有者获得此后两个收盘价之间的收益，现金不计息。持平或下跌算空仓判断正确，缺席不计命中率。被动基准也在首个执行日收盘建仓。"),
      t("Kronos uses the median return across 17 paths. Qwen compares token scores in two answer orders. Positive means long. Other LLMs give a direct choice. These scores and self-reported confidence are not comparable probabilities. No real orders or investment advice.",
        "Kronos 取 17 条路径的收益中位数，Qwen 交换两次选项顺序比较词元分数，各自分数为正时选择持有。其余大模型直接二选一。分数与自报信心不能当作可比较的概率。仅供研究，不真实下单。")
    ]) el(method, "p", p);
  }
  async function start() {
    const packed = document.getElementById("daily-snapshot");
    if (packed) return render(JSON.parse(packed.textContent));
    const result = await fetch("/data/ai_daily.json", {cache: "no-cache"});
    if (!result.ok) throw new Error("Daily data unavailable");
    render(await result.json());
  }
  start().catch(() => {
    root.textContent = t("Daily data unavailable. See the separate rule replay below.", "每日赛数据暂不可用。下方为独立规则回放。");
  });
})();
