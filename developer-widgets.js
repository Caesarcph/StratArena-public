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

// The request contains only fixed choices. Contact details stay in the user's mail app.
(() => {
  "use strict";
  const find = id => document.getElementById("request-" + id);
  const panel = find("builder");
  if (!panel) return;
  const zh = document.documentElement.lang.startsWith("zh");
  const t = (en,cn) => zh ? cn : en;
  const product = find("product"), purpose = find("purpose"), frequency = find("frequency");
  const text = find("text"), email = find("open"), copy = find("copy"), status = find("status");
  const address = find("address").textContent.trim();
  const topics = {
    scores: t("Market rankings across seven windows, with eligibility flags and a separate basket table.",
      "覆盖七个回测区间的市场排名，含评分资格和单列的组合记录。"),
    ea: t("Eligible hourly Python simulations for four markets. No trading code or native MT5 fills.",
      "四个市场的小时级 Python 模拟结果，不含交易源码或 MT5 原生成交记录。"),
    votes: t("Model votes, participation and disagreement by market. Team decisions are separate.",
      "按市场提供模型投票、参与情况和分歧率，团队决策单列。"),
    widget: t("Custom branding for score, vote or EA charts. Linked Quant Arena charts are already free.",
      "为评分、投票或 EA 图卡定制品牌。保留 Quant Arena 品牌和链接的图卡可免费使用。"),
    api: t("Tell us about your workflow and expected calls per month. Metered access is not yet open.",
      "请在邮件中说明使用场景和预计月调用量。计量接口尚未开放。")
  };
  const selected = field => field.selectedOptions[0].textContent;
  function compose() {
    const subject = "Quant Arena / " + selected(product);
    const lines = [
      t("Hello Quant Arena,", "Quant Arena 团队好，"), "",
      t("Please confirm availability, usage terms and a quote for the following request.",
        "请确认以下需求能否提供，并告知授权条件和报价。"), "",
      t("Product: ", "产品：") + selected(product),
      t("Use: ", "用途：") + selected(purpose),
      t("Frequency: ", "频率：") + selected(frequency), "",
      t("Project or website: ", "项目或网站："),
      product.value === "api" ? t("Fields and calls per month: ", "所需字段与每月调用量：") :
        t("Markets, date range and format: ", "市场、日期范围和格式：")
    ];
    const body = lines.join("\r\n");
    find("scope").textContent = topics[product.value];
    email.href = "mailto:" + address + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    text.value = t("To: ", "收件人：") + address + "\n" + t("Subject: ", "主题：") + subject + "\n\n" + body;
    status.textContent = "";
  }
  for (const field of [product,purpose,frequency]) field.addEventListener("change", compose);
  copy.addEventListener("click",async event=>{
    if (!event.isTrusted || copy.disabled) return;
    const draft = text.value;
    try {
      copy.disabled = true;
      await navigator.clipboard.writeText(draft);
      if (draft === text.value) status.textContent=t("Copied. Paste into your email app.", "已复制，请粘贴到邮件应用。");
      copy.dispatchEvent(new Event("qa-draft-copied",{bubbles:true}));
    } catch {
      text.focus();
      text.select();
      status.textContent=t("Copy the selected text manually.", "请手动复制已选中的草稿。");
    } finally { copy.disabled = false; }
  });
  compose();
  panel.hidden = false;
  for (const link of document.querySelectorAll("a[data-request-product]")) {
    if (!Object.hasOwn(topics,link.dataset.requestProduct)) continue;
    link.setAttribute("href","#licensing");
    link.addEventListener("click",event=>{
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      product.value = link.dataset.requestProduct;
      compose();
      product.focus({preventScroll:true});
    });
  }
})();
