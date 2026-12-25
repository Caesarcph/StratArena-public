// Evidence objects are loaded only after an explicit chart or download request.
(() => {
  "use strict";
  // An evidence link may select only one exact, currently listed pair.
  // Use the directory labels for display and never forward untrusted URL text.
  function revisionSelection(hash, rows) {
    const prefix = "#revisions?";
    if (typeof hash !== "string" || hash.length > 128 || !hash.startsWith(prefix)) return null;
    const query = hash.slice(prefix.length);
    const params = new URLSearchParams(query);
    const strategy = params.get("strategy"), symbol = params.get("market");
    if (!strategy || !symbol || [...params].length !== 2 || params.toString() !== query ||
        !/^[A-Z]{1,16}-[0-9]{2}$/.test(strategy) || symbol.length > 32 ||
        !/^[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*(?:=X)?$/.test(symbol)) return null;
    const pair = rows.find(row => row.strategy === strategy && row.symbol === symbol);
    return pair ? {strategy:pair.strategy, symbol:pair.symbol} : null;
  }

  if (typeof module === "object" && module.exports && typeof document === "undefined") {
    module.exports = {revisionSelection};
    return;
  }
  const zh = document.documentElement.lang.startsWith("zh");
  const status = document.querySelector("[data-evidence-status]");
  const buttons = document.querySelectorAll("[data-evidence-download]");
  const chart = document.querySelector("[data-evidence-chart]");
  const chartButton = chart?.querySelector("[data-evidence-chart-open]");
  const chartStatus = chart?.querySelector("[data-evidence-chart-status]");
  const chartOutput = chart?.querySelector("[data-evidence-chart-output]");
  const comparison = chart?.querySelector("[data-evidence-check]");
  const revisionButton = document.querySelector("[data-revision-open]");
  const revisionState = document.querySelector("[data-revision-status]");
  const revisionOutput = document.getElementById("evidence-revision-results");
  const vendorIntegrity = "sha384-qGyrXqhWsMe1Lr86L5fJi0yolgjPNWh66KdDZpqJs28GQzwhNfqrIi26VP6NJ0EP";
  const maxBytes = 128 * 1024 * 1024;
  const text = (en, cn) => zh ? cn : en;
  const fail = message => { throw new Error(message); };

  async function digest(bytes) {
    return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
      value => value.toString(16).padStart(2, "0")).join("");
  }

  async function getBytes(relative) {
    if (typeof relative !== "string" || !/^\/?data\/evidence\/[a-zA-Z0-9_./-]+$/.test(relative) || relative.split("/").includes("..")) {
      fail("Invalid evidence path");
    }
    const response = await fetch(`/${relative.replace(/^\//, "")}`, { credentials: "same-origin", redirect: "error" });
    if (!response.ok) fail(`HTTP ${response.status}`);
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength > maxBytes) fail("Evidence object is too large");
    return bytes;
  }

  async function object(ref) {
    if (!ref || !/^[a-f0-9]{64}$/.test(ref.sha256) || ref.path !== `data/evidence/objects/${ref.sha256}.json.gz`) {
      fail("Object identity mismatch");
    }
    if (!Number.isSafeInteger(ref.uncompressedBytes) || ref.uncompressedBytes < 0 || ref.uncompressedBytes > maxBytes) {
      fail("Invalid object size");
    }
    return verifiedJson(await getBytes(ref.path), ref);
  }

  async function bounded(stream, limit, message) {
    const reader = stream.getReader();
    const chunks = [];
    let length = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > limit) {
        await reader.cancel();
        fail(message);
      }
      chunks.push(value);
    }
    return new Blob(chunks).arrayBuffer();
  }

  async function verifiedJson(compressed, ref) {
    if (compressed.byteLength !== ref.compressedBytes) fail("Compressed size mismatch");
    const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream("gzip"));
    const raw = await bounded(stream, ref.uncompressedBytes, "Uncompressed size mismatch");
    if (raw.byteLength !== ref.uncompressedBytes || await digest(raw) !== ref.sha256) fail("Object checksum mismatch");
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(raw));
  }

  function csvCell(value) {
    let result = String(value ?? "");
    // Keep signed numeric weights usable while preventing formula injection in text.
    if (typeof value === "string" && /^[=+\-@\t\r]/.test(result)) result = `'${result}`;
    return /[",\r\n]/.test(result) ? `"${result.replace(/"/g, '""')}"` : result;
  }

  async function csv(manifest, changesOnly) {
    const totals = ["grossReturn", "equity", "targetGrossExposure", "targetNetExposure", "targetCashWeight",
      "effectiveGrossExposure", "effectiveNetExposure", "effectiveCashWeight", "driftedCashWeight", "targetChange", "rebalanceTurnover"];
    const assetFields = ["targetWeight", "effectiveWeight", "assetReturn", "contribution", "driftedWeight", "targetChange", "rebalanceTurnover"];
    const lines = [["date", ...totals, ...manifest.assets.flatMap(asset => assetFields.map(key => `${asset}.${key}`))].map(csvCell).join(",")];
    let previous = "";
    for (const ref of manifest.objects.records) {
      const chunk = await object(ref);
      if (JSON.stringify(chunk.assets) !== JSON.stringify(manifest.assets)) fail("Asset coverage mismatch");
      for (const row of chunk.rows) {
        if (row.date <= previous || row.date.slice(0, 7) !== chunk.month) fail("Record date mismatch");
        previous = row.date;
        if (changesOnly && row.rebalanceTurnover === 0 && row.targetChange === 0) continue;
        const values = [...totals.map(key => row[key]), ...manifest.assets.flatMap(asset => assetFields.map(key => row.assets[asset]?.[key]))];
        if (values.some(value => typeof value !== "number" || !Number.isFinite(value))) fail("Invalid record values");
        lines.push([row.date, ...values].map(csvCell).join(","));
      }
    }
    return `${lines.join("\r\n")}\r\n`;
  }

  async function verifiedManifest(button) {
    const bytes = await getBytes(button.dataset.manifest);
    if (await digest(bytes) !== button.dataset.manifestSha256) fail("Manifest checksum mismatch; refresh this page");
    const manifest = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    if (manifest.schemaVersion !== 2) fail("Unsupported manifest version");
    return manifest;
  }

  async function recentChartRows(manifest) {
    if (!Array.isArray(manifest.assets) || !Array.isArray(manifest.objects?.records) || !manifest.objects.records.length) {
      fail("Missing chart records");
    }
    // Keep requests bounded even for strategies with decades of archived history.
    const refs = manifest.objects.records.slice(-12);
    const assets = JSON.stringify(manifest.assets);
    const rows = [];
    let previous = "";
    let previousMonth = "";
    for (let start = 0; start < refs.length; start += 4) {
      const chunks = await Promise.all(refs.slice(start, start + 4).map(object));
      for (const chunk of chunks) {
        if (JSON.stringify(chunk.assets) !== assets || !Array.isArray(chunk.rows) || !chunk.rows.length ||
            !/^\d{4}-\d{2}$/.test(chunk.month) || chunk.month <= previousMonth) {
          fail("Chart record coverage mismatch");
        }
        previousMonth = chunk.month;
        for (const row of chunk.rows) {
          const { date, equity, effectiveNetExposure } = row;
          if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date <= previous ||
              date.slice(0, 7) !== chunk.month) {
            fail("Chart record date mismatch");
          }
          const timestamp = Date.parse(`${date}T00:00:00Z`);
          if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== date) {
            fail("Chart record date mismatch");
          }
          if (!Number.isFinite(equity) || equity <= 0 || !Number.isFinite(effectiveNetExposure)) {
            fail("Invalid chart record values");
          }
          previous = date;
          rows.push(row);
        }
      }
    }
    return rows;
  }

  function loadScript(src, integrity) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      if (integrity) {
        script.integrity = integrity;
        script.crossOrigin = "anonymous";
      }
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        reject(new Error(text("The chart component could not be loaded.", "图表组件加载失败。")));
      };
      script.src = src;
      document.head.append(script);
    });
  }

  function currentDirectory() {
    const area = document.getElementById("current-runs");
    if (!area) return;
    const box = area.querySelector("#er-table");
    const market = area.querySelector("#er-market");
    const query = area.querySelector("#er-query");
    const status = area.querySelector("#er-count");
    const rows = [...box.querySelectorAll("tbody tr")].map(row => ({
      row, name: row.cells[0].textContent.toLowerCase(), symbol: row.cells[1].textContent,
      strategy: row.cells[0].textContent.split(" · ", 1)[0].trim()
    }));
    for (const symbol of [...new Set(rows.map(item => item.symbol))].sort()) {
      market.add(new Option(symbol, symbol));
    }
    function filter() {
      const search = query.value.trim().toLowerCase();
      let total = 0;
      for (const {row, name, symbol} of rows) {
        row.hidden = !name.includes(search) || (market.value !== "" && market.value !== symbol);
        if (!row.hidden) total++;
      }
      status.textContent = total ? text(`${total} of ${rows.length} reports`, `显示 ${total} / ${rows.length} 份报告`) :
        text("No matching reports. Try another name or market.", "未找到报告，请更换策略名称或品种。");
      box.hidden = total === 0;
      box.scrollTop = 0;
      box.scrollLeft = 0;
    }
    area.querySelector("#er-clear").addEventListener("click", () => {
      query.value = market.value = "";
      filter();
      query.focus();
    });
    query.addEventListener("input", filter);
    market.addEventListener("change", filter);
    area.classList.add("er-ready");
    area.querySelector(".er-find").hidden = false;
    filter();
    return rows;
  }

  let revisionPreset = null, selectRevision = null;

  function bindRevisionLinks(rows) {
    const area = document.getElementById("revisions");
    if (!area || !rows?.length) return;
    const toggle = document.querySelector("[data-static-lang]");
    const base = toggle?.getAttribute("href");
    function follow() {
      const pair = revisionSelection(location.hash, rows);
      if (!pair && !revisionPreset) return;
      revisionPreset = pair;
      if (!pair) {
        if (base) toggle.setAttribute("href", base);
        if (!revisionButton.disabled && !selectRevision) revisionState.textContent = "";
        return;
      }
      const {strategy, symbol} = pair;
      if (base) {
        const query = new URLSearchParams({strategy, market:symbol});
        toggle.setAttribute("href", base.split("#")[0] + "#revisions?" + query);
      }
      if (selectRevision) selectRevision(pair);
      else if (!revisionButton.disabled) {
        revisionState.textContent = text(
          `Selected ${strategy} / ${symbol}. Verify the archive to filter its revisions.`,
          `已选 ${strategy} / ${symbol}，点击校验后筛选修订记录。`);
      }
      requestAnimationFrame(() => {
        if (revisionPreset !== pair) return;
        area.scrollIntoView({block:"start"});
        if (!revisionButton.disabled) revisionButton.focus({preventScroll:true});
      });
    }
    window.addEventListener("hashchange", follow);
    follow();
  }

  // Older records live in sealed files the index lists by checksum.
  async function sealedRecords(ref) {
    if (!/^[0-9a-f]{64}$/.test(ref.sha256) || !(ref.compressedBytes > 0 && ref.compressedBytes <= 32 * 1024 * 1024) ||
        !(ref.uncompressedBytes > 0 && ref.uncompressedBytes <= 48 * 1024 * 1024)) fail("Invalid history reference");
    const response = await fetch(`/data/evidence/history/${ref.sha256}.json.gz`,
      { credentials: "omit", redirect: "error", referrerPolicy: "no-referrer" });
    if (!response.ok || !response.body) fail("History unavailable");
    return verifiedJson(await bounded(response.body, ref.compressedBytes, "Compressed size mismatch"), ref);
  }

  async function openRevisions() {
    if (revisionButton.disabled) return;
    if (revisionOutput.childElementCount) {
      toggleHistory();
      return;
    }
    revisionButton.disabled = true;
    revisionState.textContent = text("Verifying the index archive…", "正在校验索引归档…");
    try {
      const meta = revisionButton.dataset;
      const sha256 = meta.indexSha256;
      const compressedBytes = Number(meta.indexCompressed);
      const uncompressedBytes = Number(meta.indexRaw);
      const count = Number(meta.indexRecords);
      if (!/^[0-9a-f]{64}$/.test(sha256) ||
          !Number.isSafeInteger(compressedBytes) || compressedBytes <= 0 || compressedBytes > 32 * 1024 * 1024 ||
          !Number.isSafeInteger(uncompressedBytes) || uncompressedBytes <= 0 || uncompressedBytes > 48 * 1024 * 1024 ||
          !Number.isSafeInteger(count) || count < 1) fail("Invalid archive reference");
      const response = await fetch(`/data/evidence/indexes/${sha256}.json.gz`,
        { credentials: "omit", redirect: "error", referrerPolicy: "no-referrer" });
      if (!response.ok || !response.body) fail("Archive unavailable");
      const bytes = await bounded(response.body, compressedBytes, "Compressed size mismatch");
      const index = await verifiedJson(bytes, { sha256, compressedBytes, uncompressedBytes });
      if (index?.schemaVersion !== 2 || !Array.isArray(index.corrections)) fail("Invalid correction records");
      const older = [];
      for (const ref of JSON.parse(meta.indexHistory || "[]")) older.push(...(await sealedRecords(ref)).corrections);
      const corrections = [...older, ...index.corrections];
      if (corrections.length !== count || corrections.some(item => !item || typeof item !== "object" || Array.isArray(item))) {
        fail("Invalid correction records");
      }
      if (!globalThis.QAEvidenceHistory) await loadScript("/evidence-history.js?v=20261219desk1");
      selectRevision = globalThis.QAEvidenceHistory.render(revisionOutput, corrections, zh, revisionPreset);
      revisionButton.disabled = false;
      toggleHistory();
      revisionState.textContent = text("Index verified. Filters work on this device.", "索引校验通过。筛选仅在本机进行。");
      revisionOutput.focus({ preventScroll: true });
      const top = revisionOutput.getBoundingClientRect().top;
      if (top < 72 || top > innerHeight * .6) revisionOutput.scrollIntoView({ block: "start" });
    } catch {
      selectRevision = null;
      revisionOutput.hidden = true;
      revisionOutput.replaceChildren();
      revisionButton.disabled = false;
      revisionState.textContent = text("Could not load and verify this archive. Retry or download it to check the checksum.",
        "未能加载并核验这份归档。可重试，或下载后核对校验值。");
    }
  }

  async function openChart() {
    chartButton.disabled = true;
    chartStatus.textContent = text("Verifying records for the chart…", "正在校验图表记录…");
    try {
      const manifest = await verifiedManifest(chartButton);
      const rows = await recentChartRows(manifest);
      if (comparison && !globalThis.QAEvidenceCheck) await loadScript("/evidence-check.js?v=20261219monthly1");
      const series = comparison ? globalThis.QAEvidenceCheck.prepare(manifest, rows) : null;
      if (!globalThis.LightweightCharts) {
        await loadScript("/vendor/lightweight-charts/lightweight-charts.standalone.production.js?v=5.3.0", vendorIntegrity);
      }
      if (globalThis.LightweightCharts?.version() !== "5.3.0") fail("Unexpected chart library version");
      if (!globalThis.QAEvidenceChart) await loadScript("/evidence-chart.js?v=20261202lwc1");
      globalThis.QAEvidenceChart.render(chartOutput, rows, { zh });
      if (comparison) globalThis.QAEvidenceCheck.render(comparison, series, manifest, zh);
      chartButton.hidden = true;
      chartStatus.textContent = text("Chart ready. Displayed records passed checksum verification.", "图表已就绪，展示记录已通过校验。");
      const focus = comparison || chartOutput;
      focus.focus({ preventScroll: true });
      const top = focus.getBoundingClientRect().top;
      if (top < 72 || top > window.innerHeight * 0.6) focus.scrollIntoView({ block: "start" });
    } catch (error) {
      if (comparison) {
        comparison.hidden = true;
        comparison.replaceChildren();
      }
      chartOutput.hidden = true;
      chartOutput.replaceChildren();
      chartButton.disabled = false;
      chartStatus.textContent = `${text("Chart unavailable.", "图表不可用。")} ${error.message}`;
    }
  }

  function toggleHistory() {
    const hidden = !revisionOutput.hidden;
    revisionOutput.hidden = hidden;
    revisionButton.setAttribute("aria-expanded", String(!hidden));
    revisionButton.textContent = hidden ? text("Show verified revisions", "展开已核验记录") : text("Hide revisions", "收起修订记录");
    document.querySelector(".er-return").hidden = hidden;
  }

  async function download(button) {
    const manifest = await verifiedManifest(button);
    const kind = button.dataset.evidenceDownload;
    let content, extension, mime;
    if (kind === "source") {
      const sources = await object(manifest.objects.source);
      const source = await object(sources.files[sources.strategyPath]);
      if (typeof source.text !== "string") fail("Invalid strategy source");
      if (await digest(new TextEncoder().encode(source.text)) !== sources.fileHashes[sources.strategyPath]) {
        fail("Strategy source checksum mismatch");
      }
      content = source.text;
      extension = "py";
      mime = "text/plain;charset=utf-8";
    } else if (kind === "config") {
      content = `${JSON.stringify(await object(manifest.objects.config), null, 2)}\n`;
      extension = "json";
      mime = "application/json;charset=utf-8";
    } else {
      if (!["daily", "trades"].includes(kind)) fail("Unknown download");
      content = await csv(manifest, kind === "trades");
      extension = "csv";
      mime = "text/csv;charset=utf-8";
    }
    const url = URL.createObjectURL(new Blob([content], { type: mime }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${manifest.strategyId}-${manifest.symbol}-${kind}.${extension}`.replace(/[^a-zA-Z0-9._-]/g, "_");
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  const directoryRows = currentDirectory();
  if (typeof DecompressionStream === "undefined" || !globalThis.crypto?.subtle) {
    if (revisionState) revisionState.textContent = text(
      "This browser cannot verify the archive. Download the compressed index to inspect it locally.",
      "此浏览器无法校验归档，可下载压缩索引在本机查看。");
    buttons.forEach(button => { button.disabled = true; });
    if (status) status.textContent = text("This browser cannot verify compressed downloads. Use the Python bundle downloader below.",
      "此浏览器不支持压缩文件校验，请使用下方 Python 工具下载完整复核包。");
    if (chartButton && chartStatus) {
      chartButton.disabled = true;
      chartStatus.textContent = text("This browser cannot verify the chart records.", "此浏览器无法校验图表记录。");
    }
    return;
  }
  if (revisionButton && revisionState && revisionOutput) {
    revisionButton.disabled = false;
    revisionButton.addEventListener("click", openRevisions);
    bindRevisionLinks(directoryRows);
  }
  if (chartButton && chartStatus && chartOutput) chartButton.addEventListener("click", openChart);
  buttons.forEach(button => button.addEventListener("click", async () => {
    buttons.forEach(item => { item.disabled = true; });
    status.textContent = text("Downloading and verifying…", "正在下载并校验…");
    try {
      await download(button);
      status.textContent = text("Verified download ready.", "校验通过，下载已就绪。");
      document.dispatchEvent(new CustomEvent("qa:download-ready", { detail: { anchor: button } }));
    } catch (error) {
      status.textContent = `${text("Download unavailable. No file was saved.", "下载不可用，未保存任何文件。")} ${error.message}`;
    } finally {
      buttons.forEach(item => { item.disabled = false; });
    }
  }));
})();
