// You vs AI: ten settled days of the daily league. Nothing is sent or stored.
(function (root) {
  "use strict";
  const ROUNDS = 10;
  const GAP = 3 * 86400000;

  // Ten questions in random order. Days of one market that lie close together would give each other away.
  function choose(questions, count, random) {
    const pool = questions.slice();
    for (let k = pool.length - 1; k > 0; k -= 1) {
      const other = Math.floor(random() * (k + 1));
      [pool[k], pool[other]] = [pool[other], pool[k]];
    }
    const chosen = [];
    for (const item of pool) {
      const day = Date.parse(item.date);
      if (chosen.length < count && chosen.every(one => one.market !== item.market || Math.abs(Date.parse(one.date) - day) > GAP)) chosen.push(item);
    }
    // A dense single-market pool can strand a random greedy draw at nine.
    // Earliest finishing first maximizes the number of non-overlapping dates.
    if (chosen.length < count) {
      const spaced = [], last = new Map();
      for (const item of pool.slice().sort((a,b)=>a.date.localeCompare(b.date))) {
        const stamp = Date.parse(item.date);
        if (stamp - (last.get(item.market) ?? -Infinity) <= GAP) continue;
        spaced.push(item);
        last.set(item.market, stamp);
      }
      if (spaced.length > chosen.length) {
        const usable = new Set(spaced);
        return pool.filter(item=>usable.has(item)).slice(0,count);
      }
    }
    return chosen;
  }

  // Right answers per player on the questions that player answered, best share first.
  function score(chosen, picks, players) {
    const rows = [{id: "you", right: 0, asked: chosen.length}, {id: "always", right: 0, asked: chosen.length}];
    chosen.forEach((item, k) => {
      const rose = item.move > 0;
      rows[0].right += picks[k] === rose;
      rows[1].right += rose;
    });
    for (const id of Object.keys(players)) {
      let asked = 0, right = 0, yourRight = 0;
      chosen.forEach((item, k) => {
        if (!Object.hasOwn(item.calls, id) || typeof item.calls[id] !== "boolean") return;
        const rose = item.move > 0;
        asked++;
        right += item.calls[id] === rose;
        yourRight += picks[k] === rose;
      });
      if (asked && asked * 2 >= chosen.length) rows.push({id, right, asked, yourRight});
    }
    return rows.sort((a, b) => b.right / b.asked - a.right / a.asked || (a.id === "you" ? -1 : b.id === "you" ? 1 : 0));
  }

  if (typeof module === "object") {
    module.exports = {choose, score};
    return;
  }

  const page = document.getElementById("ai-quiz");
  const source = document.getElementById("aq-data");
  if (!page || !source) return;
  const data = JSON.parse(source.textContent);
  const board = page.querySelector(".aq-board");
  const zh = document.documentElement.lang.startsWith("zh");
  const t = (en, cn) => zh ? cn : en;
  const percent = value => {
    if (value && Math.abs(value) < .00005) return value > 0 ? t("Up <0.01%", "涨幅不足 0.01%") : t("Down <0.01%", "跌幅不足 0.01%");
    return (value > 0 ? "+" : value < 0 ? "−" : "") + Math.abs(value * 100).toFixed(2) + "%";
  };
  const name = id => id === "you" ? t("You", "你") : id === "always" ? t("Always up", "每次都猜涨") : data.players[id];
  let chosen, picks, started = false;

  function el(parent, tag, text, cls) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    parent.append(node);
    return node;
  }

  function button(parent, text, cls, action) {
    const node = el(parent, "button", text, cls);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  }

  function chart(parent, shape) {
    const space = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(space, "svg");
    svg.setAttribute("viewBox", "0 0 600 220");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", t("Shape of the last 60 trading days. It ends at ", "最近 60 个交易日的走势，最后一天位于最低和最高之间的 ") + shape.at(-1) + t("% of the way from the lowest to the highest.", "%。"));
    const at = shape.map((value, k) => [10 + k * 570 / (shape.length - 1), 205 - value * 1.9]);
    const line = document.createElementNS(space, "polyline");
    line.setAttribute("points", at.map(point => point.map(value => value.toFixed(1)).join(",")).join(" "));
    const dot = document.createElementNS(space, "circle");
    dot.setAttribute("cx", at.at(-1)[0]);
    dot.setAttribute("cy", at.at(-1)[1]);
    dot.setAttribute("r", 5);
    svg.append(line, dot);
    parent.append(svg);
  }

  function start() {
    chosen = choose(data.questions, ROUNDS, Math.random);
    picks = [];
    ask();
  }

  // The keyboard starts at the question, so neither answer looks preselected.
  function ask() {
    const item = chosen[picks.length];
    board.replaceChildren();
    el(board, "p", t("Day ", "第 ") + (picks.length + 1) + t(" of ", " 题，共 ") + chosen.length + t("", " 题"), "aq-step");
    chart(board, item.shape);
    const question = el(board, "h2", t("Buy at the next close. Is the price higher a day later?", "从下一次收盘到再下一次收盘，价格会上涨吗？"));
    const row = el(board, "div", null, "aq-choices");
    button(row, t("▲ Up", "▲ 涨"), "aq-up", () => answer(true));
    button(row, t("Flat or down", "不涨"), "aq-down", () => answer(false));
    question.tabIndex = -1;
    if (started) question.focus({preventScroll: true});
    started = true;
  }

  function answer(up) {
    const item = chosen[picks.length];
    const rose = item.move > 0;
    picks.push(up);
    board.replaceChildren();
    el(board, "p", t("Day ", "第 ") + picks.length + t(" of ", " 题，共 ") + chosen.length + t("", " 题"), "aq-step");
    chart(board, item.shape);
    el(board, "h2", (up === rose ? t("Right. ", "猜对了。") : t("Wrong. ", "猜错了。")) + data.names[item.market] + " " + percent(item.move));
    el(board, "p", t("From the close of ", "从 ") + item.from + t(" to the close of ", " 收盘到 ") + item.to + t(".", " 收盘。"), "muted");
    const list = el(board, "ul", null, "aq-calls");
    for (const [id, call] of Object.entries(item.calls)) {
      const good = call === rose;
      el(list, "li", (good ? "✓ " : "✗ ") + name(id) + t(": ", "：") + (call ? t("up", "涨") : t("flat or down", "不涨")), good ? "aq-good" : "aq-bad");
    }
    for (const [id, words] of Object.entries(item.words)) {
      const quote = el(board, "p", null, "aq-words");
      el(quote, "b", name(id) + t(" said: ", " 当时的理由（英文原话）："));
      el(quote, "span", words).lang = "en";
    }
    button(board, picks.length < chosen.length ? t("Next day", "下一题") : t("See the score", "看成绩"), "aq-next", picks.length < chosen.length ? ask : finish).focus({preventScroll: true});
  }

  function finish() {
    const rows = score(chosen, picks, data.players);
    const mine = rows.find(row => row.id === "you");
    const models = rows.filter(row => row.id in data.players);
    const beaten = models.filter(row => row.right < row.yourRight).length;
    const headline = t(`You got ${mine.right} of ${mine.asked}`, `${mine.asked} 题猜对 ${mine.right} 题`);
    const tied = models.filter(row => row.right === row.yourRight).length;
    const lost = models.length - beaten - tied;
    const detail = models.length ? t(`On shared questions · ${beaten} ${beaten===1?"win":"wins"}, ${tied} ${tied===1?"tie":"ties"}, ${lost} ${lost===1?"loss":"losses"}`,
      `同题对照 · ${beaten} 胜，${tied} 平，${lost} 负`) : t("No model answered half the questions.", "本局没有模型答满一半题目。");
    board.replaceChildren();
    el(board, "h2", headline);
    el(board, "p", detail);
    const table = el(board, "div", null, "aq-score");
    for (const row of rows) {
      const line = el(table, "div", null, row.id === "you" ? "aq-you" : null);
      el(line, "span", name(row.id));
      const track = el(line, "span", null, "aq-track");
      track.setAttribute("aria-hidden", "true");
      el(track, "i").style.width = 100 * row.right / row.asked + "%";
      el(line, "span", row.right + " / " + row.asked);
      if (row.yourRight != null) el(line,"small",t("You on these questions · ","你在相同题目中 · ")+row.yourRight+" / "+row.asked+
        (row.yourRight>row.right?t(" · Win"," · 胜"):row.yourRight<row.right?t(" · Loss"," · 负"):t(" · Tie"," · 平")), "aq-match");
    }
    el(board, "p", t("Only models answering at least half the questions are shown. Each matchup uses just the questions you both answered.",
      "模型至少答完一半题目才会列出。与每个模型的胜负只比较双方都答过的题。"), "muted small-note");
    const review = el(board, "details", null, "aq-review");
    el(review, "summary", t("Review your answers", "逐题复盘"));
    chosen.forEach((item, k) => {
      const line = el(review, "div");
      const correct = picks[k] === (item.move > 0);
      el(line, "strong", (k+1) + " · " + data.names[item.market] + " · " + percent(item.move));
      el(line, "span", (picks[k] ? t("Up", "猜涨") : t("Flat or down", "猜不涨")) +
        (correct ? t(" · Correct", " · 正确") : t(" · Miss", " · 未中")), correct ? "aq-good" : "aq-bad");
      el(line, "small", item.from + " → " + item.to);
      const opposite = Object.entries(item.calls).filter(([,call]) => call !== picks[k]).map(([id]) => name(id));
      el(line, "small", opposite.length ? t("Opposite calls · ", "相反判断 · ") + opposite.join(", ") :
        t("All responding models agreed with you.", "作答的模型与你判断一致。"));
    });
    const row = el(board, "div", null, "aq-choices");
    button(row, t("Play again", "再来一局"), "aq-next", start).focus({preventScroll: true});
    button(row, t("Save as image", "保存成图片"), "aq-save", () => save(headline, detail, rows));
  }

  function save(headline, detail, rows) {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    const pen = canvas.getContext("2d");
    const font = size => size + 'px "Space Grotesk", "PingFang SC", "Microsoft YaHei", sans-serif';
    pen.fillStyle = "#f7f2ea";
    pen.fillRect(0, 0, 1200, 630);
    pen.fillStyle = "#1d2a2b";
    pen.font = "bold " + font(64);
    pen.fillText(headline, 70, 125);
    pen.font = font(32);
    pen.fillText(detail, 70, 180);
    const shown = rows.slice(0, 7);
    if (!shown.some(row => row.id === "you")) shown[6] = rows.find(row => row.id === "you");
    shown.forEach((row, k) => {
      const y = 250 + k * 44;
      pen.fillStyle = "#1d2a2b";
      pen.font = (row.id === "you" ? "bold " : "") + font(26);
      const label = name(row.id) + (row.yourRight == null ? "" : t(" · You ", " · 你 ") + row.yourRight + "/" + row.asked);
      pen.fillText(label, 70, y, 315);
      pen.fillText(row.right + " / " + row.asked, 1030, y);
      pen.fillStyle = "#e3ddd2";
      pen.fillRect(400, y - 20, 600, 22);
      pen.fillStyle = row.id === "you" ? "#d9774f" : "#1f7f80";
      pen.fillRect(400, y - 20, 600 * row.right / row.asked, 22);
    });
    pen.fillStyle = "#5c6667";
    pen.font = font(24);
    const caption = page.hasAttribute("data-practice") ? t("Quant Arena · Synthetic practice only", "Quant Arena · 合成数据试玩") :
      "quantarenas.com/ai-arena/play · " + t("a game, not investment advice", "小游戏，不构成投资建议");
    pen.fillText(caption, 70, 590);
    const link = document.createElement("a");
    link.download = "you-vs-ai.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  board.hidden = false;
  start();
})(typeof window === "undefined" ? globalThis : window);
