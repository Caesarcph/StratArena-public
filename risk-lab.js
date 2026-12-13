(() => {
  "use strict";
  const zh = document.documentElement.lang.startsWith("zh");
  const tr = (en, cn) => zh ? cn : en;
  const $ = id => document.getElementById("rl-" + id);
  const tabs = Array.from(document.querySelectorAll("[data-tool]"));
  const fmt = (n, places = 2) => n !== 0 && Math.abs(n) < 10 ** -places
    ? n.toExponential(2) : n.toLocaleString(zh ? "zh-CN" : "en-US", { maximumFractionDigits: places });
  const pct = n => fmt(n, 4) + "%";
  const money = tr("Account units", "账户货币单位");
  const lots = tr("Lots", "手数");
  const lotValue = tr("Value per pip per lot", "每手每点价值");
  const currency = tr("Account currency", "账户币种");
  const blank = tr("Value required", "请输入数值");
  const specs = {
    recovery: {
      name: tr("After a loss", "亏损后的资金路径"),
      fields: [
        ["capital", tr("Starting balance", "初始本金"), 10000, 0.01],
        ["loss", tr("Initial loss (%)", "初始亏损 (%)"), 50, 0, 100],
        ["rate", tr("Monthly net return (%)", "每月净收益 (%)"), 1.5, -99.999999],
        ["deposit", tr("Month-end deposit", "月末定投额"), 100, 0],
        ["periods", tr("Months", "月数"), 36, 1, 600, 1]
      ],
      help: tr("Use one currency throughout. Returns compound before each deposit. The balance can recover through deposits alone.",
        "金额单位保持一致。每月先计算收益，再加入定投。本金补充也能让余额回到原点。")
    },
    sizing: {
      name: tr("Size and margin", "仓位与保证金"),
      fields: [
        ["equity", tr("Account equity", "账户净值"), 10000, .01],
        ["risk", tr("Loss budget (%)", "亏损预算 (%)"), 1, 0, 100],
        ["account", currency, "USD", "currency"],
        ["quote", tr("Quote currency", "报价币种"), "USD", "currency"],
        ["price", tr("Price per unit", "每单位报价"), 1.1, 1e-12],
        ["conversion", tr("Account units per quote unit", "每 1 报价币折合账户币"), 1, 1e-12],
        ["stop", tr("Stop distance in pips", "止损距离（点）"), 25, 1e-12],
        ["pip", tr("Price change per pip", "每点价格变动"), 0.0001, 1e-12],
        ["contract", tr("Units per lot", "每手合约数量"), 100000, 1e-12],
        ["pipValue", tr("Pip value override", "每手点值（可选）"), "", 1e-12],
        ["leverage", tr("Leverage multiple", "杠杆倍数"), 30, 1],
        ["step", tr("Lot step", "手数步长"), 0.01, 1e-12]
      ],
      help: tr("Examples use hypothetical quotes and contract sizes. Verify the tick, minimum lot, margin basis and account conversion with your broker. Ordinary stops can fill past the trigger.",
        "示例报价和合约大小均为假设。请核对最小变动、最低手数、保证金口径与账户汇率。跳空时实际亏损可能超过止损预算。")
    },
    costs: {
      name: tr("Round-trip costs", "往返交易成本"),
      fields: [
        ["lots", lots, 1, 1e-12], ["pipValue", lotValue, 10, 1e-12],
        ["spread", tr("Spread in pips", "点差（点）"), 1, 0],
        ["slip", tr("Slippage per side (pips)", "单边滑点（点）"), 0.2, 0],
        ["commission", tr("Commission per lot", "每手佣金"), 3, 0],
        ["sides", tr("Commission quote", "佣金口径"), 2, "sides"],
        ["swap", tr("Financing per lot / day", "每手每日隔夜费"), 1, -1e12],
        ["nights", tr("Chargeable days", "计息天数"), 2, 0, 1e6, 1],
        ["trades", tr("Round trips / month", "每月往返次数"), 10, 0, 1e6, 1]
      ],
      help: tr("Use account currency. Enter a credit as a negative financing cost. Count any triple-charge day as three. Do not add a spread already reflected in your fills.",
        "金额按账户币种填写，隔夜返还填负数。三倍计息日按三天计。若成交价已含点差，勿重复计入。")
    },
    grid: {
      name: tr("One adverse path", "单边逆向路径"),
      fields: [
        ["equity", tr("Starting equity", "起始净值"), 10000, .01],
        ["lots", tr("First order (lots)", "首层手数"), 0.1, 1e-12],
        ["multiplier", tr("Lot multiplier", "逐层倍数"), 2, 1],
        ["spacing", tr("Grid distance (pips)", "网格间距（点）"), 30, 1e-12],
        ["levels", tr("Layers to test", "测试层数"), 8, 1, 50, 1],
        ["pipValue", lotValue, 10, 1e-12],
        ["marginPerLot", tr("Margin per lot", "每手保证金"), 1000, 1e-12]
      ],
      help: tr("A same-direction position is added after each adverse move. Use 1× for a fixed grid. No liquidation threshold, slippage, gaps, financing or hedging is modeled.",
        "每次逆向移动后再增加一层同向仓位。固定手数填 1 倍。未模拟强平线、滑点、跳空、融资或对冲。")
    },
    kelly: {
      name: tr("Binary Kelly model", "二元凯利模型"),
      fields: [
        ["win", tr("Win probability (%)", "胜率 (%)"), 50, 0, 100],
        ["sample", tr("Sample size", "样本笔数"), 100, 1, 1e9, 1],
        ["avgWin", tr("Average gross win", "平均毛盈利"), 120, 1e-12],
        ["avgLoss", tr("Average gross loss", "平均毛亏损绝对值"), 100, 1e-12],
        ["cost", tr("Cost per round trip", "每笔往返成本"), 5, 0]
      ],
      help: tr("Assumes fixed, independent binary outcomes. Enter positive gross payoffs and a separate cost. Estimated odds can change. This model measures a fraction at risk, not a position or order size.",
        "假定每次结果独立，且只有两种固定盈亏。毛盈亏均填正值，费用另填。模型比例指承担损失的资金份额，不代表下单手数。")
    }
  };
  const samples = [
    ["EURUSD", 1.1, "USD", 1, 0.0001, 100000, 25],
    ["USDJPY", 125, "JPY", .008, 0.01, 100000, 25],
    ["XAUUSD", 2000, "USD", 1, 0.01, 100, 500]
  ];
  let active = "", example = 0;
  const historyInputs = new Map();
  const el = (tag, text = "", cls = "") => {
    const n = document.createElement(tag);
    n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  function field(key, label, value, min, max, step) {
    const wrapper = el("label");
    const control = el(min === "sides" ? "select" : "input");
    control.id = "rl-" + key;
    control.autocomplete = "off";
    if (min === "sides") {
      control.append(new Option(tr("Per side", "单边报价"), 2), new Option(tr("Round trip", "往返合计"), 1));
    } else if (min === "currency") {
      control.type = "text";
      control.pattern = "[a-zA-Z]{3}";
      control.maxLength = 3;
      control.spellcheck = false;
    } else {
      control.type = "number";
      control.min = min;
      control.max = max ?? 1e12;
      control.step = step || "any";
      if (min >= 0) control.inputMode = step === 1 ? "numeric" : "decimal";
    }
    if (key === "pipValue" && active === "sizing") control.placeholder = tr("Auto", "自动计算");
    else control.required = true;
    control.value = value;
    wrapper.append(el("span", label), control);
    return wrapper;
  }

  function currencies(reset) {
    const same = $("quote").value && $("account").value.toUpperCase() === $("quote").value.toUpperCase();
    $("conversion").readOnly = Boolean(same);
    if (reset) {
      $("conversion").value = "";
      $("pipValue").value = "";
    }
    if (same) $("conversion").value = "1";
  }

  function loadExample(i) {
    const [, price, quote, conversion, pip, contract, stop] = samples[i];
    example = i;
    for (const [key, value] of Object.entries({ price, quote, conversion, pip, contract, stop, account: "USD", pipValue: "" })) {
      $(key).value = value;
    }
    currencies(false);
    $("examples").querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
    update();
  }

  function activate(id, reset = false) {
    if (active && !reset) historyInputs.set(active, Object.fromEntries(specs[active].fields.map(([k]) => [k, $(k).value])));
    if (reset) historyInputs.delete(id);
    active = id;
    const spec = specs[id];
    for (const tab of tabs) {
      if (tab.dataset.tool === id) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
    }
    $("title").textContent = spec.name;
    $("fields").replaceChildren(...spec.fields.map(([k, name, v, ...rest]) =>
      field(k, name, historyInputs.get(id)?.[k] ?? v, ...rest)));
    $("help").textContent = spec.help;
    $("examples").replaceChildren();
    if (id === "sizing") {
      if (reset) example = 0;
      samples.forEach(([name], i) => {
        const b = el("button", name);
        b.type = "button";
        b.setAttribute("aria-pressed", String(i === example));
        b.onclick = () => loadExample(i);
        $("examples").append(b);
      });
      currencies(false);
    }
    const langLink = document.querySelector("[data-static-lang]");
    if (langLink) langLink.hash = id;
    update();
  }

  function output(title, value, sub) {
    const heading = el("div", "", "rl-key");
    heading.append(el("p", title), el("strong", value), el("span", sub));
    $("result").append(heading);
  }
  function stats(items) {
    const list = el("dl", "", "rl-stats");
    for (const [label, number] of items) {
      const div = el("div");
      div.append(el("dt", label), el("dd", number));
      list.append(div);
    }
    $("result").append(list);
  }
  function details(formula, explanation, note = "") {
    $("formula").replaceChildren(el("code", formula), el("p", explanation));
    $("notice").textContent = note;
  }
  function rows(labels, data) {
    const wrap = el("div", "", "rl-scroll");
    wrap.tabIndex = 0;
    wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-label", specs[active].name);
    const table = el("table");
    const head = table.createTHead().insertRow();
    for (const name of labels) {
      const cell = el("th", name);
      cell.scope = "col";
      head.append(cell);
    }
    const body = table.createTBody();
    for (const cells of data) {
      const r = body.insertRow();
      cells.forEach(value => r.insertCell().textContent = value);
    }
    wrap.append(table);
    $("result").append(wrap);
  }

  function chart(values, r) {
    const box = el("div", "", "rl-chart");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const width = $("result").clientWidth || 540, height = 203;
    svg.setAttribute("viewBox", "0 0 " + width + " " + height);
    svg.setAttribute("aria-hidden", "true");
    const draw = (tag, attrs, text = "") => {
      const obj = document.createElementNS(svg.namespaceURI, tag);
      for (const [key,val] of Object.entries(attrs)) obj.setAttribute(key, val);
      obj.textContent = text;
      svg.append(obj);
      return obj;
    };
    const basis = r.path.map((_, i) => r.start + i * values.deposit);
    const high = Math.max(values.capital, ...basis, ...r.path);
    const short = n => n.toLocaleString(zh ? "zh-CN" : "en-US", { notation: "compact", maximumFractionDigits: 1 });
    const left = Math.max(43, short(high).length * 8 + 12);
    const x = i => left + i / values.periods * (width - left - 10);
    const y = n => height - 25 - (height - 46) * (n / high);
    for (const v of [0, .25, .5, .75, 1]) {
      const at = y(high * v);
      draw("line", { x1:left, y1:at, x2:width - 10, y2:at, class:"rl-line" });
      draw("text", { x:left-7, y:at+4, "text-anchor":"end" }, short(high * v));
    }
    const target = y(values.capital);
    draw("line", {x1:left,x2:width-10,y1:target,y2:target,class:"rl-target"});
    const points = data => data.map((v,i) => x(i) + "," + y(v)).join(" ");
    draw("polyline", {points:points(basis), class:"rl-basis"});
    draw("polyline", {points:points(r.path), class:"rl-path"});
    const marks = Math.min(values.periods, width < 400 ? 3 : 6);
    for (let i = 0; i <= marks; i++) {
      const month = Math.round(values.periods*i/marks);
      draw("text",{x:x(month), y:height-5,"text-anchor":i === marks ? "end" : "middle"}, month);
    }
    const guide = draw("line", {y1:11,y2:y(0),class:"rl-guide-line"});
    const point = draw("circle", {r:4.5,class:"rl-point"});
    const scrub = el("input");
    scrub.type = "range";
    scrub.min = 0;
    scrub.max = values.periods;
    scrub.value = values.periods;
    scrub.setAttribute("aria-label",tr("Inspect month", "查看月份"));
    const readout = el("div", "", "rl-inspect");
    const renderAt = month => {
      const balance = r.path[month];
      guide.setAttribute("x1",x(month));
      guide.setAttribute("x2",x(month));
      point.setAttribute("cx",x(month));
      point.setAttribute("cy",y(balance));
      const name = zh ? "第 " + month + " 月" : "Month " + month;
      readout.replaceChildren(el("b",name), el("span",tr("Balance ", "余额 ") + fmt(balance)),
        el("span",tr("Capital ", "本金 ") + fmt(basis[month])));
      scrub.setAttribute("aria-valuetext",name + " · " + fmt(balance));
    };
    scrub.oninput = () => renderAt(Number(scrub.value));
    svg.onpointermove = svg.onclick = event => {
      const b = svg.getBoundingClientRect();
      scrub.value = Math.round(((event.clientX-b.left)*width/b.width-left)/(width-10-left)*values.periods);
      renderAt(Number(scrub.value));
    };
    const legend = el("div", "", "rl-legend");
    for (const name of [tr("Balance","余额"),tr("After loss + deposits","亏损后本金 + 入金"),tr("Original balance","原始本金")]) {
      legend.append(el("span",name));
    }
    box.append(legend,svg,scrub,readout);
    $("result").append(box);
    renderAt(values.periods);
  }

  function recovery(v, r) {
    output(tr("Gain required without deposits", "不靠入金，回本所需涨幅"),
      r.required === null ? tr("No finite gain", "无法靠收益回本") : pct(r.required),
      tr("After loss", "亏损后") + " " + fmt(r.start) + " → " + tr("target", "目标") + " " + fmt(v.capital));
    chart(v, r);
    const reached = r.recovered == null ? tr("Beyond horizon", "期内未达到")
      : zh ? "第 " + r.recovered + " 月" : "Month " + r.recovered;
    stats([[tr("Ending balance", "期末余额"),fmt(r.final)],[tr("New deposits","新增入金"),fmt(r.contributed)],
      [tr("Net growth","净增长"),fmt(r.profit)],[tr("First at target","首次达到目标"),reached]]);
    details(tr("Gain = loss ÷ (1 − loss)   ·   Bₜ = Bₜ₋₁ × (1 + r) + deposit",
      "回本涨幅 = 亏损率 ÷ (1 − 亏损率)   ·   本月余额 = 上月余额 × (1 + 月收益率) + 月末入金"),
      tr("The dashed line marks your starting balance. Net growth is the final balance less the post-loss balance and all new deposits. The first crossing includes deposits.",
         "虚线标记初始本金。净增长是期末余额减去亏损后的余额和所有新增入金。首次达到目标的时间包含定投影响。"),
      v.loss === 100 ? tr("The original capital is gone. Only new deposits can start rebuilding the balance.", "初始本金已耗尽，只有新增资金才能重新积累余额。") : "");
  }
  function sizing(v, r) {
    const cash = value => fmt(value, 4) + " " + v.account;
    output(tr("Model size after rounding down", "按手数步长向下取整"), fmt(r.lots, 10) + (zh ? " 手" : " lots"),
      tr("Loss at the assumed stop", "假设按止损价成交的亏损") + " · " + cash(r.loss));
    stats([[tr("Loss budget", "亏损预算"), cash(r.budget)], [lotValue,cash(r.pipValue)],
      [tr("Position value", "名义价值"), cash(r.notional)], [tr("Estimated margin", "估算保证金"),cash(r.margin)]]);
    const title = el("h3", tr("If the exit slips", "止损成交偏差"));
    title.className = "rl-fill";
    $("result").append(title);
    rows([tr("Extra pips", "多亏点数"), tr("Loss at this size", "该手数下的亏损"), tr("Of equity", "占净值")],
      [0, 1, 5, 10].map(extra => {
        const cashLoss = r.loss + extra * r.pipValue * r.lots;
        if (!Number.isFinite(cashLoss) || cashLoss > 1e15) return [extra, "—", "—"];
        return [extra, cash(cashLoss), pct(100 * cashLoss / v.equity)];
      }));
    if (example >= 0) {
      const name = ["EURUSD","USDJPY","XAUUSD"][example];
      $("result").append(el("p",name + " · " + [
        tr("At five decimals, a 0.0001 pip spans ten last digits.", "五位报价中，0.0001 的标准点相当于十个报价末位。"),
        tr("For a three-decimal quote, a 0.01 pip spans ten last digits.", "三位报价中，0.01 的标准点相当于十个报价末位。"),
        tr("Here the price unit is 0.01 and a lot is 100 ounces. Check your actual contract.", "示例把 0.01 作为一格价格变动，一手为 100 盎司。请以实际合约为准。")
      ][example], "rl-context"));
    }
    details(tr("Lots = floor to step (equity × risk fraction ÷ stop distance ÷ pip value)",
      "手数 = 净值 × 风险比例 ÷ 止损点数 ÷ 每手点值，再按步长向下取整"),
      tr("Pip value = price increment × contract size × conversion, unless overridden. Margin = lots × contract size × price × conversion ÷ leverage. Flat linear contracts only. Check the broker's minimum and available margin separately. Fees are excluded.",
         "未手填点值时，每手点值 = 每点价格变动 × 合约数量 × 换算率。保证金 = 手数 × 合约数量 × 报价 × 换算率 ÷ 杠杆。仅适用固定杠杆的线性模型。最低手数与账户可用保证金另行核对，费用未计入。"),
      r.shortfall > 0 ? tr("Estimated margin exceeds equity by ", "估算保证金超出账户净值 ") + cash(r.shortfall)
        : r.lots === 0 ? tr("The budget is smaller than the loss for one step.", "预算不足以承担一个最小步长的假设亏损。") : "");
  }

  function costs(v, r) {
    output(tr("One round trip", "一次往返合计"), fmt(r.total, 4), money);
    stats([[tr("Per month","每月合计"),fmt(r.monthly, 4)],
      [tr("Break-even move","持平所需变动"), fmt(r.breakeven, 5) + (zh ? " 点" : " pips")]]);
    rows([tr("Component", "费用组成"), tr("Charge count","计费次数"), money],[
      [tr("Spread","点差"),1,fmt(r.spread, 4)], [tr("Slippage","滑点"),2,fmt(r.slip,4)],
      [tr("Commission","佣金"),v.sides,fmt(r.commission,4)], [tr("Financing","隔夜费"),v.nights,fmt(r.swap,4)]]);
    details(tr("Total = lots × [(spread + 2 × slippage) × pip value + commission × sides + financing × days]",
      "往返合计 = 手数 × [(点差 + 2 × 滑点) × 每手点值 + 佣金 × 次数 + 隔夜费 × 天数]"),
      tr("Break-even pips = total ÷ lots ÷ pip value. The monthly figure repeats the same trip. If spreads differ at entry and exit, use their average with a midpoint reference.",
        "持平点数 = 合计 ÷ 手数 ÷ 每手点值。每月费用按相同交易重复计算。若进出场点差不同，以中间价为基准，填两次点差的平均值。"),
      r.total < 0 ? tr("The assumed financing credit exceeds other costs. Credits can change.", "假设的隔夜返还超过其他费用。实际返还可能变化。") : "");
  }

  function grid(v, r) {
    const last = r.rows.at(-1);
    output(tr("First exhausted layer", "首次耗尽可用资金的层级"),
      r.blocked == null ? tr("Not reached", "期内未触及") : (zh ? "第 " + r.blocked + " 层" : "Layer " + r.blocked),
      tr("Remaining after proposed layer", "假设加入末层后剩余") + " · " + fmt(last.remaining));
    rows([tr("Layer","层"),lots,tr("Total lots","累计手数"),tr("Loss","浮亏"),tr("Margin","保证金"),tr("Free","剩余")],
      r.rows.map(row => [row.level,fmt(row.lots, 6),fmt(row.totalLots, 6),fmt(row.loss),fmt(row.margin),fmt(row.remaining)]));
    details(tr("Additional loss = previous total lots × spacing × pip value",
      "新增浮亏 = 上一层累计手数 × 间距 × 每手点值"),
      tr("Remaining funds = equity − cumulative loss − total lots × margin per lot. A nonpositive result stops the path. Actual stop-out may happen earlier. The last line tests the proposed order even if a broker would reject it.",
        "剩余资金 = 起始净值 − 累计浮亏 − 累计手数 × 每手保证金。剩余不大于零时停止。实际可能提前强平。末行包含假设新单，即使经纪商可能拒绝该单。"),
      r.blocked ? tr("This path runs out of free funds. The last row is a stress estimate.", "该路径已耗尽可用资金，末行只作压力估计。") : "");
  }

  function kelly(v, r) {
    output(tr("Full Kelly · fraction at risk", "完整凯利 · 模型风险比例"), pct(r.full),
      tr("Net expectation per trade", "单笔净期望") + " · " + fmt(r.expectancy, 6));
    stats([[tr("Half Kelly","半凯利"),pct(r.half)], [tr("Quarter Kelly","四分之一凯利"),pct(r.quarter)],
      [tr("Net gain if won","盈利时净额"),fmt(v.avgWin-v.cost, 4)],
      [tr("Loss including cost","亏损时含费损失"),fmt(v.avgLoss+v.cost, 4)]]);
    const notes = [];
    if (r.small) notes.push(tr("Under 30 observations. This caution threshold is illustrative, not a statistical guarantee.", "样本少于 30 笔。30 是本页提示门槛，达到门槛也不能保证估计可靠。"));
    if (r.expectancy <= 0) notes.push(tr("Non-positive expectation. The model shows zero exposure.", "期望不为正，模型显示零风险比例。"));
    details(tr("E = p × average win − (1 − p) × average loss − cost",
      "净期望 = 胜率 × 平均毛盈利 − (1 − 胜率) × 平均毛亏损 − 成本"),
      tr("For positive expectation, divide E by the net win. Show zero when E or the net win is nonpositive. This binary approximation ignores changes in probability and tail losses. The sample count only controls a warning.",
        "净期望和单次净盈利都大于零时，完整比例为净期望除以单次净盈利，否则显示零。二元近似忽略概率变化和尾部损失，样本笔数只影响提示。"),
      notes.join(" "));
  }

  function update() {
    $("result").replaceChildren();
    $("notice").textContent = "";
    $("formula").replaceChildren();
    $("method").hidden = false;
    $("error").hidden = true;
    for (const input of $("fields").querySelectorAll("[aria-invalid]")) input.removeAttribute("aria-invalid");
    $("print").disabled = false;
    try {
      const v = {};
      for (const [key, name, , min] of specs[active].fields) {
        const input = $(key);
        if (!input.validity.valid || (input.required && !input.value)) {
          input.setAttribute("aria-invalid", "true");
          const issue = key === "conversion" ? "conversion" : "field";
          const message = !input.value && !input.validity.badInput ? blank :
            tr("Check the value and units", "请核对数值与单位");
          throw Object.assign(Error(issue), { label: name + " · " + message });
        }
        v[key] = min === "currency" ? input.value.toUpperCase() : input.value === "" ? null : Number(input.value);
      }
      const result = window.QARisk[active](v);
      ({ recovery, sizing, costs, grid, kelly })[active](v, result);
    } catch (err) {
      $("print").disabled = true;
      $("error").hidden = false;
      $("method").hidden = true;
      $("error").textContent = err.message === "conversion" ? tr("Enter the quote-to-account conversion before calculating.", "请填写报价币种到账户币种的换算率。")
        : err.message === "overflow" ? tr("Result out of range. Reduce the size, factor or duration.", "结果超出范围，请缩小金额、倍数或期限。")
        : err.label || tr("Check all inputs before calculating.", "请核对输入后再计算。");
    }
  }

  $("fields").oninput = event => {
    if (active === "sizing") {
      if (["rl-quote","rl-account"].includes(event.target.id)) currencies(true);
      example = -1;
      $("examples").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", "false"));
    }
    update();
  };
  $("reset").onclick = () => activate(active, true);
  $("print").onclick = () => window.print();
  $("calculate").onclick = () => {
    update();
    const result = $("result").parentElement;
    result.tabIndex = -1;
    result.focus({preventScroll:true});
    if (innerWidth <= 790) result.scrollIntoView({block:"start"});
  };
  const selectTab = () => {
    const tab = tabs.find(a => a.hash === location.hash);
    activate(tab?.dataset.tool || "recovery");
  };
  window.addEventListener("hashchange", selectTab);
  const resize = new ResizeObserver(() => {
    if (active !== "recovery") return;
    const result = $("result");
    const svg = result.querySelector(".rl-chart svg");
    if (!svg || !result.clientWidth || svg.viewBox.baseVal.width === result.clientWidth) return;
    // Keep the inspected month and keyboard focus across layout-only redraws.
    const slider = result.querySelector(".rl-chart input");
    const focused = document.activeElement === slider;
    const month = slider.value;
    update();
    const next = result.querySelector(".rl-chart input");
    if (!next) return;
    next.value = month;
    next.oninput();
    if (focused) next.focus({ preventScroll: true });
  });
  document.querySelector(".rl-sheet").hidden = false;
  selectTab();
  resize.observe($("result"));
})();
