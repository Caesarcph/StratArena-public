(() => {
  "use strict";
  const market = document.getElementById("score-market");
  if (market) {
    const boards = document.querySelectorAll("#scores .score-board");
    const showBoard = () => boards.forEach((table,i) => { table.hidden = i !== market.selectedIndex; });
    market.addEventListener("change", showBoard);
    showBoard();
  }
  const ea = document.getElementById("ea-market");
  if (ea) {
    const panels = Array.from(document.querySelectorAll("#ea .ea-snapshot"));
    const show = () => panels.forEach((panel,index) => { panel.hidden = index !== ea.selectedIndex; });
    const follow = () => {
      const index = panels.findIndex(panel => "#" + panel.id === location.hash);
      if (index >= 0) ea.selectedIndex = index;
      show();
      if (index >= 0) document.getElementById("ea").scrollIntoView();
    };
    ea.addEventListener("change", () => {
      show();
      if (location.hash.startsWith("#ea")) history.replaceState(null, "", "#" + panels[ea.selectedIndex].id);
    });
    window.addEventListener("hashchange", follow);
    follow();
  }
  const select = document.getElementById("widget-choice");
  const code = document.getElementById("widget-code");
  const button = document.getElementById("copy-widget");
  const preview = document.querySelector("#partners .embed-preview a");
  const state = document.getElementById("copy-state");
  const zh = document.documentElement.lang.startsWith("zh");
  if (!select || !code || !button || !preview || !state) return;
  function update() {
    const choice = select.selectedOptions[0];
    const image = preview.querySelector("img");
    code.value = choice.dataset.code;
    image.src = choice.dataset.image;
    image.alt = "Quant Arena · " + choice.textContent;
    preview.href = choice.dataset.target;
    state.textContent = "";
  }
  select.addEventListener("change", update);
  button.addEventListener("click", async event => {
    if (!event.isTrusted || button.disabled) return;
    const markup = code.value;
    try {
      button.disabled = true;
      await navigator.clipboard.writeText(markup);
      if (markup === code.value) state.textContent = zh ? "已复制" : "Copied";
      button.dispatchEvent(new Event("qa-widget-copied", { bubbles: true }));
    } catch {
      code.focus();
      code.select();
      state.textContent = zh ? "请手动复制选中的代码" : "Copy the selected text manually";
    } finally {
      button.disabled = false;
    }
  });
  update();
})();
