(() => {
  "use strict";
  const kind = document.getElementById("sp-kind");
  const compose = document.getElementById("sp-compose");
  const contact = new URL(compose.href);
  const subject = contact.searchParams.get("subject");
  const zh = document.documentElement.lang.startsWith("zh");
  const update = () => {
    contact.searchParams.set("subject", subject + (kind.value ? " · " + kind.value : ""));
    compose.href = contact.href.replace(/\+/g, "%20");
  };
  kind.parentElement.hidden = false;
  kind.addEventListener("change", update);
  update();
  const copy = document.getElementById("sp-copy");
  if (!navigator.clipboard?.writeText) return;
  copy.hidden = false;
  copy.onclick = async () => {
    const note = document.getElementById("sp-status");
    try {
      await navigator.clipboard.writeText(contact.pathname);
      note.textContent = zh ? "邮箱已复制" : "Address copied";
    } catch {
      note.textContent = zh ? "请手动复制上方邮箱" : "Select and copy the address above.";
    }
  };
})();
