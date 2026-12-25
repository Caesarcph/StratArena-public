"use strict";
// Rule form of the season-2 sign-up page. It writes the same rule format that scripts/ai_seasons.py scores.
const QASeasonRule = (() => {
  const INDICATORS = {
    close: ["closing price", "收盘价"], sma: ["average", "均线"], ema: ["exponential average", "指数均线"], rsi: ["RSI", "RSI"],
    roc: ["change", "涨跌幅"], rolling_max: ["highest close", "最高收盘价"], rolling_min: ["lowest close", "最低收盘价"], volatility: ["yearly volatility", "年化波动率"],
  };
  const COMPARISONS = {
    gt: ["is above", "高于"], lt: ["is below", "低于"], gte: ["is at or above", "不低于"], lte: ["is at or below", "不高于"],
    cross_above: ["crosses above", "上穿"], cross_below: ["crosses below", "下穿"],
  };
  const MOST = 4;
  const whole = (value, low, high) => Number.isInteger(value) && value >= low && value <= high;

  // Codes of everything that is wrong; an empty list means the rule can be entered.
  function problems(rule) {
    const found = new Set();
    if (!rule.name || rule.name.length > 200) found.add("name");
    if (!rule.idea || rule.idea.length > 2000) found.add("idea");
    const operand = item => {
      if ("value" in item) { if (!Number.isFinite(item.value)) found.add("number"); return; }
      if (!Object.hasOwn(INDICATORS, item.indicator)) found.add("indicator");
      if (!whole(item.lag, 0, 5)) found.add("lag");
      if (item.indicator !== "close" && !whole(item.period, 2, 252)) found.add("period");
    };
    ["entry", "exit"].forEach(side => {
      const { op, conditions } = rule[side];
      if (!["all", "any"].includes(op) || !whole(conditions.length, 1, MOST)) found.add("conditions");
      conditions.forEach(item => {
        if (!Object.hasOwn(COMPARISONS, item.op)) found.add("comparison");
        if ("value" in item.left && "value" in item.right) found.add("constant");
        operand(item.left);
        operand(item.right);
      });
    });
    if (JSON.stringify(rule.entry) === JSON.stringify(rule.exit)) found.add("same");
    return [...found];
  }

  function operandText(item, zh) {
    if ("value" in item) return String(item.value);
    const name = INDICATORS[item.indicator][zh ? 1 : 0], days = item.period;
    if (item.indicator === "close") return item.lag ? (zh ? `${item.lag} 天前的收盘价` : `the close ${item.lag} ${item.lag === 1 ? "day" : "days"} earlier`) : (zh ? "收盘价" : "the close");
    const main = zh ? `${days} 日${/^[A-Z]/.test(name) ? " " : ""}${name}` : `the ${days}-day ${name}`;
    return item.lag ? (zh ? `${item.lag} 天前的 ${main}` : `${main} ${item.lag} ${item.lag === 1 ? "day" : "days"} earlier`) : main;
  }

  // No space between two Chinese characters.
  const tidy = line => line.replace(/([\u4e00-\u9fff]) (?=[\u4e00-\u9fff])/g, "$1");

  function sideText(side, zh) {
    const parts = side.conditions.map(item => zh ? tidy(`${operandText(item.left, true)} ${COMPARISONS[item.op][1]} ${operandText(item.right, true)}`) : `${operandText(item.left, false)} ${COMPARISONS[item.op][0]} ${operandText(item.right, false)}`);
    return parts.join(side.op === "all" ? (zh ? "，并且" : " and ") : (zh ? "，或者" : " or "));
  }

  const describe = (rule, zh) => zh
    ? [`买入：${sideText(rule.entry, true)}。`, `卖出：${sideText(rule.exit, true)}。`]
    : [`Buy when ${sideText(rule.entry, false)}.`, `Sell when ${sideText(rule.exit, false)}.`];

  return { INDICATORS, COMPARISONS, MOST, problems, describe };
})();

if (typeof module !== "undefined") module.exports = QASeasonRule;
else (() => {
  const root = document.getElementById("season-rule");
  if (!root) return;
  const zh = document.documentElement.lang.startsWith("zh"), word = zh ? 1 : 0;
  const t = (en, cn) => zh ? cn : en;
  const { examples } = JSON.parse(document.getElementById("sr-data").textContent);
  const example = k => ({ ...examples[k].rule, ...(zh ? examples[k].zh : {}) });
  const form = root.querySelector("form"), text = root.querySelector("#sr-text"), code = root.querySelector("#sr-code");
  const list = root.querySelector("#sr-problems"), copy = root.querySelector("#sr-copy"), copied = root.querySelector("#sr-copied");
  const messages = {
    name: t("Give the rule a name.", "给规则起个名字。"), idea: t("Say in one sentence why it might work.", "用一句话说说它为什么可能有用。"),
    number: t("Fill in every number.", "把数字填完整。"), period: t("Days must be a whole number from 2 to 252.", "天数要填 2 到 252 的整数。"),
    lag: t("“Days earlier” must be a whole number from 0 to 5.", "“几天前”要填 0 到 5 的整数。"),
    constant: t("A condition cannot compare two numbers.", "一个条件不能拿两个数字比。"), same: t("Buying and selling need different conditions.", "买入和卖出的条件不能一样。"),
  };
  const make = (tag, props = {}, ...children) => { const node = Object.assign(document.createElement(tag), props); node.append(...children); return node; };
  const choice = (options, value, label) => {
    const node = make("select");
    node.setAttribute("aria-label", label);
    options.forEach(([key, name]) => node.append(make("option", { value: key, textContent: name })));
    node.value = value;
    return node;
  };
  const field = (value, label, min, max, name) => {
    const node = make("input", { type: "number", value: value ?? "", className: name });
    if (name !== "sr-value") Object.assign(node, { min, max, step: 1 }); else node.step = "any";
    node.setAttribute("aria-label", label);
    return make("label", { className: `sr-${name.slice(3)}-field` }, node, make("span", { textContent: label }));
  };

  function operandFields(item, numbers) {
    const options = Object.entries(QASeasonRule.INDICATORS).map(([key, names]) => [key, names[word][0].toUpperCase() + names[word].slice(1)]);
    if (numbers) options.unshift(["value", t("A number", "一个数字")]);
    const box = make("span", { className: "sr-operand" });
    const pick = choice(options, "value" in item ? "value" : item.indicator, t("What to look at", "看什么"));
    box.append(pick, field(item.period ?? 20, t("days", "天"), 2, 252, "sr-period"), field(item.lag ?? 0, t("days earlier", "天前"), 0, 5, "sr-lag"), field(item.value ?? 0, t("value", "数值"), null, null, "sr-value"));
    const show = () => {
      const [period, lag, value] = [...box.children].slice(1);
      period.hidden = ["value", "close"].includes(pick.value);
      lag.hidden = pick.value === "value";
      value.hidden = pick.value !== "value";
    };
    pick.addEventListener("change", show);
    show();
    return box;
  }

  function conditionRow(item) {
    const row = make("li"), remove = make("button", { type: "button", className: "sr-remove", textContent: t("Remove", "删掉") });
    row.append(operandFields(item.left, false), choice(Object.entries(QASeasonRule.COMPARISONS).map(([key, names]) => [key, names[word]]), item.op, t("Comparison", "怎么比")), operandFields(item.right, true), remove);
    remove.addEventListener("click", () => { const rows = row.parentElement; row.remove(); limit(rows); update(); rows.closest("fieldset").querySelector(".sr-add").focus(); });
    return row;
  }

  function limit(rows) {
    rows.closest("fieldset").querySelector(".sr-add").disabled = rows.children.length >= QASeasonRule.MOST;
    [...rows.querySelectorAll(".sr-remove")].forEach(button => { button.hidden = rows.children.length === 1; });
  }

  const sides = Object.fromEntries(["entry", "exit"].map(key => [key, root.querySelector(`fieldset[data-side="${key}"]`)]));

  function fill(rule) {
    form.elements.name.value = rule.name;
    form.elements.idea.value = rule.idea;
    Object.entries(sides).forEach(([key, box]) => {
      box.querySelector(".sr-join").value = rule[key].op;
      const rows = box.querySelector("ol");
      rows.replaceChildren(...rule[key].conditions.map(conditionRow));
      limit(rows);
    });
    update();
  }

  function read() {
    const number = node => node.value.trim() === "" ? NaN : Number(node.value);
    const operand = box => {
      const pick = box.querySelector("select").value;
      if (pick === "value") return { value: number(box.querySelector(".sr-value")) };
      const lag = number(box.querySelector(".sr-lag"));
      return pick === "close" ? { indicator: pick, lag } : { indicator: pick, period: number(box.querySelector(".sr-period")), lag };
    };
    const side = box => ({ op: box.querySelector(".sr-join").value, conditions: [...box.querySelectorAll("li")].map(row => {
      const [left, right] = row.querySelectorAll(".sr-operand");
      return { op: row.querySelector(":scope > select").value, left: operand(left), right: operand(right) };
    }) });
    return { name: form.elements.name.value.trim(), idea: form.elements.idea.value.trim(), entry: side(sides.entry), exit: side(sides.exit) };
  }

  function update() {
    const rule = read(), wrong = QASeasonRule.problems(rule);
    const readable = !wrong.some(code => ["number", "period", "lag"].includes(code));
    text.replaceChildren(...(readable ? QASeasonRule.describe(rule, zh) : []).map(line => make("p", { textContent: line })));
    list.replaceChildren(...wrong.map(code => make("li", { textContent: messages[code] || code })));
    code.textContent = wrong.length ? "" : JSON.stringify(rule, null, 1);
    code.hidden = copy.hidden = Boolean(wrong.length);
    copied.textContent = "";
  }

  Object.values(sides).forEach(box => box.querySelector(".sr-add").addEventListener("click", () => {
    const rows = box.querySelector("ol");
    rows.append(conditionRow({ op: "gt", left: { indicator: "close", lag: 0 }, right: { indicator: "sma", period: 50, lag: 0 } }));
    limit(rows);
    rows.lastElementChild.querySelector("select").focus();
    update();
  }));
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", event => event.preventDefault());
  root.querySelector("#sr-example").addEventListener("change", event => { fill(example(Number(event.target.value))); });
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      copied.textContent = t("Copied.", "已复制。");
    } catch {
      getSelection().selectAllChildren(code);
      copied.textContent = t("Selected. Press Ctrl+C to copy.", "已选中，按 Ctrl+C 复制。");
    }
  });
  fill(example(0));
  root.hidden = false;
})();
