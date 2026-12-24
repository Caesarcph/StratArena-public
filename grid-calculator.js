"use strict";
// Grid and martingale calculator. Everything stays in this page.
(() => {
  const root = document.getElementById("grid-calculator");
  if (!root || typeof QAGridMath === "undefined") return;
  const zh = document.documentElement.lang.startsWith("zh");
  const t = (en, cn) => zh ? cn : en;
  const $ = id => document.getElementById(id);
  const moves = JSON.parse($("gc-moves").textContent);
  const form = $("gc-form"), output = $("gc-output"), error = $("gc-error");
  const windows = { week: t("1 week", "1 周"), month: t("1 month", "1 个月"), quarter: t("3 months", "3 个月"), year: t("1 year", "1 年") };
  const spacing = { XAUUSD: 10, EURUSD: 30, GBPUSD: 30, USDJPY: 30 };
  const number = (value, digits = 2) => value.toLocaleString(zh ? "zh-CN" : "en-US",
    { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const make = (tag, text, name) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (name) node.className = name;
    return node;
  };

  function table(head, rows) {
    const box = make("div", undefined, "rl-scroll"), grid = make("table"), top = make("tr");
    box.tabIndex = 0;
    head.forEach(text => { const cell = make("th", text); cell.scope = "col"; top.append(cell); });
    const thead = make("thead"), body = make("tbody");
    thead.append(top);
    rows.forEach(row => { const line = make("tr"); row.forEach(text => line.append(make("td", text))); body.append(line); });
    grid.append(thead, body);
    box.append(grid);
    return box;
  }

  function share(value) {
    if (value === null) return t("Never", "没有过");
    if (value < 0.01) return t("Under 1%", "不到 1%");
    return Math.round(value * 100) + "%";
  }

  function history(symbol, side, percent) {
    const data = moves[symbol], head = [t("Within", "多久之内")], columns = [];
    if (data.day) {
      columns.push(data.day);
      head.push(t("Since ", "") + data.day.from.slice(0, 4) + t(", daily closes", " 年以来，按日收盘"));
    }
    columns.push(data.hour);
    head.push(t("Past year, hourly", "最近一年，按小时"));
    return table(head, Object.entries(windows).filter(([key]) => columns.some(item => item[side][key])).map(([key, label]) =>
      [label, ...columns.map(item => item[side][key] ? share(QAGridMath.reached(item[side][key], percent)) : "—")]));
  }

  function show() {
    const value = name => form.elements[name].value;
    const input = { symbol: value("symbol"), side: value("side") };
    ["price", "balance", "lots", "multiplier", "spacing", "orders", "leverage", "stopOut"].forEach(name => {
      input[name] = value(name).trim() === "" ? NaN : Number(value(name));
    });
    const market = QAGridMath.MARKETS[input.symbol], digits = market.digits, gold = input.symbol === "XAUUSD";
    output.replaceChildren();
    error.hidden = true;
    let result;
    try { result = QAGridMath.run(input); } catch (problem) {
      error.textContent = problem.message === "margin"
        ? t("The balance does not cover the margin of the first order.", "余额不够付第一单的保证金。")
        : t("Check the numbers: every field needs a value in its normal range.", "请检查填写的数字，每一项都要有值，并且在正常范围内。");
      error.hidden = false;
      return;
    }
    const key = make("div", undefined, "rl-key");
    key.append(make("p", t("The broker closes everything at", "爆仓价，也就是全部被强平的价格")));
    key.append(make("strong", result.stop === null ? t("Never reached", "不会触及") : number(result.stop, digits)));
    if (result.stop !== null) {
      key.append(make("span", gold ? t(`$${number(result.distance)} away, ${number(result.percent)}% of the price`, `距离 ${number(result.distance)} 美元，相当于价格的 ${number(result.percent)}%`)
        : t(`${number(result.distanceUnits, 0)} pips away, ${number(result.percent)}% of the price`, `距离 ${number(result.distanceUnits, 0)} 点，相当于价格的 ${number(result.percent)}%`)));
    }
    output.append(key);
    const last = result.rows[result.rows.length - 1], stats = make("dl", undefined, "rl-stats");
    [[t("Orders opened", "实际开出的单数"), `${result.rows.length} / ${result.planned}`],
      [t("Lots held", "累计手数"), number(last.totalLots)],
      [t("Loss at that price", "到那时的亏损"), result.lossAtStop === null ? "—" : "$" + number(result.lossAtStop, 0)],
      [t("Balance for the full plan", "撑完全部层数需要的余额"), "$" + number(result.needed, 0)]].forEach(([label, text]) => {
      const item = make("div");
      item.append(make("dt", label), make("dd", text));
      stats.append(item);
    });
    output.append(stats);
    if (result.refused) {
      output.append(make("p", t(`Order ${result.refused} would be refused: there is not enough free margin left. The earlier orders stay open.`,
        `第 ${result.refused} 单开不出来，因为可用保证金不够。前面的单子还留着。`), "rl-context"));
    }
    if (result.stop !== null) {
      output.append(make("h3", input.side === "long" ? t("How often the price has fallen that far", "历史上多久会跌这么多")
        : t("How often the price has risen that far", "历史上多久会涨这么多"), "gc-h"));
      output.append(history(input.symbol, input.side, result.percent));
      output.append(make("p", t("Share of past starting points after which the price reached that distance. It says how often this happened, not how often it will.",
        "把过去每一天（或每小时）都当成一次起点，数一数有多少次走到了那么远。这是过去发生的频率，不是对以后的预测。"), "rl-context"));
    }
    output.append(make("h3", t("Order by order", "逐单明细"), "gc-h"));
    output.append(table([t("Order", "第几单"), t("Price", "价格"), t("Lots", "手数"), t("Total lots", "累计手数"), t("Open profit", "浮动盈亏"), t("Equity", "净值")],
      result.rows.map(row => [String(row.order), number(row.price, digits), number(row.lots), number(row.totalLots), number(row.loss, 0), number(row.equity, 0)])));
  }

  function market() {
    const symbol = form.elements.symbol.value;
    form.elements.price.value = moves[symbol].last.toFixed(QAGridMath.MARKETS[symbol].digits);
    form.elements.spacing.value = spacing[symbol];
    $("gc-spacing").textContent = symbol === "XAUUSD" ? t("Distance between orders ($)", "每隔多少美元加一单") : t("Distance between orders (pips)", "每隔多少点加一单");
    show();
  }

  form.addEventListener("submit", event => event.preventDefault());
  form.addEventListener("input", event => { if (event.target.name !== "symbol") show(); });
  form.elements.symbol.addEventListener("change", market);
  form.addEventListener("reset", () => setTimeout(market));
  root.querySelector(".rl-sheet").hidden = false;
  market();
})();
