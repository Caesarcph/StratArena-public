// A fixed worksheet. No arbitrary questions, file access, telemetry or persistent state.
(() => {
  "use strict";
  const sheet = document.getElementById("research-checks");
  if (!sheet) return;
  const zh = document.documentElement.lang.startsWith("zh");
  const cards = new Map(Array.from(sheet.querySelectorAll(".rc-case"), el => [el.id, el]));
  const links = [...sheet.querySelectorAll("aside nav a")];
  const select = sheet.querySelector("#rc-select");
  const progress = sheet.querySelector("#rc-progress");
  const bar = progress.querySelector("progress");
  const done = new Set();
  const missed = new Set();
  const review = sheet.querySelector("#rc-review");
  const alternate = document.querySelector("[data-static-lang]");
  const warning = sheet.querySelector("#rc-unknown");

  function showProgress() {
    const label = zh ? `已答 ${done.size} / ${cards.size} 题` : `${done.size} of ${cards.size} answered`;
    bar.value = done.size;
    bar.setAttribute("aria-label", label);
    progress.querySelector("span").textContent = label;
    for (const link of links) link.classList.toggle("rc-done", done.has(link.hash.slice(1)));
    if (done.size < cards.size) return;
    review.hidden = false;
    const body = review.querySelector("div");
    body.textContent = missed.size ? (zh ? "以下题目可以再试一次。" : "Revisit the questions below.") :
      (zh ? "每题的最新答案都正确。可打开对应工具，试试换一组数字。" :
        "Your latest answers are all correct. Try a new set of numbers in a linked tool.");
    for (const link of links) {
      if (!missed.has(link.hash.slice(1))) continue;
      const again = document.createElement("a");
      again.href = link.hash;
      again.textContent = link.textContent.slice(2);
      body.append(again);
    }
  }

  function present(moveFocus) {
    const id = location.hash.slice(1) || cards.keys().next().value;
    const current = cards.get(id);
    warning.hidden = !!current;
    for (const card of cards.values()) card.hidden = card !== current;
    for (const link of links) {
      if (link.hash === "#" + id) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    }
    select.value = current ? id : "";
    if (alternate) alternate.hash = current ? "#" + id : "";
    if (moveFocus && current) {
      current.querySelector("h2").focus({preventScroll:true});
      const top = sheet.querySelector(".rc-layout").getBoundingClientRect().top;
      if (top < 74 || top > window.innerHeight * .38) {
        sheet.querySelector(".rc-layout").scrollIntoView({block:"start"});
      }
    }
  }

  for (const card of cards.values()) {
    const options = card.querySelector(".rc-options");
    const result = card.querySelector(".rc-result");
    const proof = card.querySelector("details");
    const choices = [...options.querySelectorAll("button")];
    for (const choice of choices) {
      choice.setAttribute("aria-pressed", "false");
      choice.addEventListener("click", () => {
        const hit = choice.dataset.choice === card.dataset.solution;
        for (const other of choices) {
          other.setAttribute("aria-pressed", String(other === choice));
          other.classList.toggle("rc-right", other.dataset.choice === card.dataset.solution);
        }
        const correct = choices[Number(card.dataset.solution)].textContent.slice(0, 1);
        result.textContent = hit ? (zh ? "答对了。" : "Correct.") :
          (zh ? `答案是 ${correct}。可在下方复核。` : `The answer is ${correct}. Check the steps below.`);
        result.classList.toggle("rc-miss", !hit);
        proof.open = true;
        done.add(card.id);
        if (hit) missed.delete(card.id);
        else missed.add(card.id);
        showProgress();
        if (result.getBoundingClientRect().bottom > innerHeight - 44) {
          result.scrollIntoView({block:"center"});
        }
      });
    }
    const summary = proof.querySelector("summary");
    const initialLabel = summary.textContent;
    proof.addEventListener("toggle", () => {
      summary.textContent = proof.open ? (zh ? "收起计算过程" : "Hide calculation") : initialLabel;
    });
    options.hidden = false;
  }
  select.addEventListener("change", () => {
    if (cards.has(select.value)) location.hash = select.value;
  });
  window.addEventListener("hashchange", () => present(true));
  select.parentElement.hidden = false;
  progress.hidden = false;
  sheet.classList.add("rc-ready");
  showProgress();
  present(false);
  // The browser skips fragments on hidden cards unless we reveal them first.
  if (!warning.hidden) warning.scrollIntoView({block:"nearest"});
  else if (location.hash) sheet.querySelector(".rc-layout").scrollIntoView({block:"start"});
})();
