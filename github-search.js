// Filter the same dated public snapshot locally. Never send visitor text.
(() => {
  "use strict";
  const box = document.querySelector(".gh-search");
  if (!box) return;
  const zh = document.documentElement.lang.startsWith("zh");
  const input = box.querySelector("input");
  const status = box.querySelector("[role=status]");
  const list = box.querySelector("ol");
  const more = box.querySelector("button");
  const {scope, value, date} = box.dataset;
  let snapshot, matches = [], serial = 0;

  async function load() {
    const response = await fetch("/data/github_trending.json", {referrerPolicy:"no-referrer", credentials:"omit", redirect:"error"});
    if (!response.ok) throw Error("unavailable");
    const data = await response.json();
    if (data.fetched !== date || !Array.isArray(data.repos) || data.count !== data.repos.length) throw Error("stale");
    return data.repos.filter(r => (scope === "all" || r[scope] === value) &&
      typeof r.full_name === "string" && /^[a-z0-9-]+\/[a-z0-9_.-]+$/i.test(r.full_name) &&
      !/\/\.{1,2}$/.test(r.full_name) && Number.isSafeInteger(r.stars) && r.stars >= 200)
      .map(r => ({...r, search:[r.full_name, r.language, ...(r.topics || [])].join(" ").toLowerCase()}))
      .sort((a,b) => b.stars-a.stars);
  }

  function show() {
    const start = list.childElementCount;
    for (const r of matches.slice(start, start + 10)) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = "https://github.com/" + r.full_name;
      a.textContent = r.full_name;
      a.rel = "noreferrer";
      const details = document.createElement("span");
      details.textContent = [r.language, r.license, "★ " + r.stars.toLocaleString("en-US")].filter(Boolean).join(" · ");
      li.append(a,details);
      list.append(li);
    }
    more.hidden = list.childElementCount >= matches.length;
    status.textContent = matches.length
      ? (zh ? `找到 ${matches.length} 个项目，已显示 ${list.childElementCount} 个` : `Showing ${list.childElementCount} of ${matches.length} matches`)
      : (zh ? "本期快照中没有匹配项。可尝试简短的仓库名。" : "No match in this snapshot. Try a shorter repository name.");
  }

  input.addEventListener("input",async () => {
    const seq = ++serial;
    const query = input.value.trim().toLowerCase();
    list.replaceChildren();
    more.hidden = true;
    status.textContent = "";
    if (!query) return;
    status.textContent = zh ? "正在加载快照…" : "Loading snapshot…";
    try {
      const rows = await (snapshot ||= load());
      if (seq !== serial) return;
      const words = query.split(/\s+/);
      matches = rows.filter(row => words.every(word => row.search.includes(word)));
      show();
    } catch {
      snapshot = null;
      if (seq === serial) status.textContent = zh ? "快照暂不可用，请刷新重试。下方榜单仍可浏览。" :
        "Snapshot unavailable. Reload to retry or browse the rankings below.";
    }
  });
  more.addEventListener("click",show);
  box.hidden = false;
})();
