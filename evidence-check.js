// Recheck a pinned, checksum-verified suffix of v2 rows in memory. No fetches or persistence.
(() => {
  "use strict";
  const rates = [0, 5, 10, 25];
  const invalid = () => { throw new Error("Inconsistent evidence arithmetic"); };

  function equal(actual, expected) {
    if (!Number.isFinite(actual) || !Number.isFinite(expected) ||
        Math.abs(actual - expected) > 1e-10 * Math.max(1, Math.abs(actual), Math.abs(expected))) invalid();
  }

  // Previous weights earn (t-1, t]. Rebalancing at close t includes drift even with unchanged targets.
  function step(before, target, returns) {
    const gross = before.reduce((sum, weight, i) => sum + weight * returns[i], 0);
    if (!Number.isFinite(gross) || gross <= -1) return null;
    const turnover = before.reduce((sum, weight, i) =>
      sum + Math.abs(target[i] - weight * (1 + returns[i]) / (1 + gross)), 0);
    return Number.isFinite(turnover) ? { gross, turnover } : null;
  }

  function prepare(manifest, rows) {
    if (manifest.schemaVersion !== 2 || manifest.executionModel?.id !== "synthetic-daily-target-v3" ||
        manifest.executionModel.feesBasisPoints !== 0 || rows.every(row => row.assets == null)) return null;
    const names = manifest.assets;
    if (!Array.isArray(names) || !names.length || new Set(names).size !== names.length ||
        names.some(name => typeof name !== "string" || !name) ||
        !["single", "basket"].includes(manifest.kind) || manifest.kind === "single" && names.length !== 1 ||
        rows.length < 2 || rows.at(-1).date !== manifest.observedThrough) invalid();
    equal(rows.at(-1).equity, manifest.summary?.terminalEquity);
    const fixed = names.map(() => 1 / names.length);
    const strategy = [], delayed = [], benchmark = [];
    let priorTarget, priorEffective;
    rows.forEach((row, index) => {
      if (!row.assets || Object.keys(row.assets).length !== names.length ||
          !Number.isFinite(row.equity) || row.equity <= 0 ||
          index && row.date <= rows[index - 1].date) invalid();
      const returns = [], effective = [], target = [];
      names.forEach((name, i) => {
        const asset = row.assets[name];
        if (!asset || ![asset.targetWeight, asset.effectiveWeight, asset.assetReturn].every(Number.isFinite) ||
            asset.assetReturn <= -1) invalid();
        if (index) equal(asset.effectiveWeight, priorTarget[i]);
        target.push(asset.targetWeight);
        effective.push(asset.effectiveWeight);
        returns.push(asset.assetReturn);
      });
      const recorded = step(effective, target, returns);
      if (!recorded || row.rebalanceTurnover < 0) invalid();
      equal(row.effectiveNetExposure, effective.reduce((sum, weight) => sum + weight, 0));
      equal(row.grossReturn, recorded.gross);
      equal(row.rebalanceTurnover, recorded.turnover);
      if (index) {
        equal(row.equity, rows[index - 1].equity * (1 + row.grossReturn));
        strategy.push({ gross: row.grossReturn, turnover: row.rebalanceTurnover });
        // On a truncated window the previous row's effective weights retain the earlier close.
        delayed.push(step(priorEffective, effective, returns));
        benchmark.push(step(fixed, fixed, returns));
      }
      priorTarget = target;
      priorEffective = effective;
    });
    return { dates: rows.map(row => row.date), strategy, delayed, benchmark };
  }

  // Match the explicit start-close convention in scripts/cost_scenarios.py.
  function path(steps, first, end, rate) {
    let gross = 1, net = 1, peak = 1, drawdown = 0;
    for (let i = first; i < end; i++) {
      const row = steps[i];
      if (!row) return null;
      gross *= 1 + row.gross;
      net *= (1 + row.gross) * (1 - row.turnover * rate / 10000);
      if (!Number.isFinite(net) || net <= 0 || !Number.isFinite(gross) || gross <= 0) return null;
      peak = Math.max(peak, net);
      drawdown = Math.min(drawdown, net / peak - 1);
    }
    return { gross: gross - 1, net: net - 1, drawdown };
  }

  // (dates[i], dates[i + 1]] belongs to the month of its ending close.
  // A later month starts at the preceding close, even across missing months.
  function monthlyReturns(series, first, end, rate, timing) {
    const { dates } = series;
    const months = [];
    const ordinal = day => Number(day.slice(0, 4)) * 12 + Number(day.slice(5, 7)) - 1;
    const label = n => String(Math.floor(n / 12)).padStart(4, "0") + "-" + String(n % 12 + 1).padStart(2, "0");
    for (let start = first; start < end;) {
      let last = start + 1;
      const month = dates[last].slice(0, 7);
      while (last < end && dates[last + 1].slice(0, 7) === month) last++;
      const strategy = path(series[timing], start, last, rate);
      const benchmark = path(series.benchmark, start, last, rate);
      if (!strategy || !benchmark) return null;
      const prior = ordinal(dates[start]), current = ordinal(month);
      const missing = current > prior + 1
        ? { first: label(prior + 1), last: label(current - 1), count: current - prior - 1 } : null;
      months.push({
        month, start: dates[start], end: dates[last], intervals: last - start, missing,
        strategy: strategy.net, benchmark: benchmark.net, gap: strategy.net - benchmark.net,
      });
      start = last;
    }
    return months;
  }

  function compare(series, window, rate, timing) {
    if (!series || series.dates.length < 2) return null;
    const last = series.dates.length - 1;
    const mid = Math.floor(last / 2);
    if (!["all", "early", "late"].includes(window) || window !== "all" && !mid ||
        !rates.includes(rate) || !["strategy", "delayed"].includes(timing)) invalid();
    const first = window === "late" ? mid : 0;
    const end = window === "early" ? mid : last;
    const strategy = path(series[timing], first, end, rate);
    const benchmark = path(series.benchmark, first, end, rate);
    if (!strategy || !benchmark) return null;
    const months = monthlyReturns(series, first, end, rate, timing);
    if (!months) return null;
    return {
      start: series.dates[first], end: series.dates[end], intervals: end - first, strategy, benchmark, months,
      gap: strategy.net - benchmark.net,
    };
  }

  function element(tag, contents, classes) {
    const node = document.createElement(tag);
    if (contents) node.textContent = contents;
    if (classes) node.className = classes;
    return node;
  }

  function render(container, series, manifest, zh) {
    const t = (en, cn) => zh ? cn : en;
    const number = new Intl.NumberFormat(zh ? "zh-CN" : "en", {
      minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero",
    }).format;
    const pct = value => number(value * 100) + "%";
    container.replaceChildren();
    container.hidden = false;
    if (!series) {
      container.textContent = t("Fee and delay scenarios need fee-free daily targets, asset returns and turnover. This snapshot does not supply them.",
        "成本和延迟复算需要扣费前的逐日目标权重、资产收益及换手，本次快照未提供。");
      return;
    }

    const controls = element("div", "", "ev-controls");
    function choice(key, title, options, defaultValue) {
      const label = element("label", title);
      const select = element("select");
      select.dataset.evidenceChoice = key;
      for (const [value, name] of options) select.add(new Option(name, value));
      select.value = defaultValue;
      label.append(select);
      controls.append(label);
      return select;
    }
    const ranges = [["all", t("All dates", "全部已加载日期")]];
    if (series.dates.length > 2) ranges.push(["early", t("First half", "前半段")], ["late", t("Second half", "后半段")]);
    const period = choice("window", t("Period", "样本区间"), ranges, "all");
    const cost = choice("cost", t("Trading cost", "每单位换手费率"),
      rates.map(rate => [rate, rate + t(" bp", " 基点")]), "5");
    const timing = choice("timing", t("Timing", "策略调仓时间"), [
      ["strategy", t("As recorded", "原记录")], ["delayed", t("Next close", "延后一个收盘")],
    ], "strategy");
    const result = element("div", "", "ev-result");
    result.setAttribute("aria-live", "polite");
    result.setAttribute("aria-atomic", "true");
    const months = element("details", "", "ev-months");
    months.dataset.evidenceMonths = "";
    const summary = element("summary", t("Monthly returns after fees", "逐月复核扣费后收益"));
    const method = element("p", t(
      "Each return counts once, in the month it ends. First and last rows may be partial. Months without closes are omitted. Totals use unrounded returns.",
      "每个收益区间只计入期末收盘所在月。首末段可能不足整月，缺月不补零。按未舍入值分别复合策略和基准收益。"));
    const breakdown = element("div");
    months.append(summary, method, breakdown);

    function showMonths(parts) {
      const table = element("table");
      table.createCaption().textContent = cost.selectedOptions[0].text + " · " + timing.selectedOptions[0].text;
      const header = table.createTHead().insertRow();
      for (const title of [t("Observed period", "实际观测区间"), t("Strategy", "策略"),
        t("Benchmark", "基准"), t("Gap (pp)", "差值（百分点）")]) {
        const th = element("th", title);
        th.scope = "col";
        header.append(th);
      }
      const body = table.createTBody();
      parts.forEach((part, i) => {
        const row = body.insertRow();
        row.dataset.evidenceMonth = part.month;
        const th = element("th");
        th.scope = "row";
        const edge = parts.length === 1 ? t("Only", "仅此段") : i === 0 ? t("First", "首段")
          : i === parts.length - 1 ? t("Last", "末段") : "";
        const count = part.intervals + t(part.intervals === 1 ? " interval" : " intervals", " 个收益区间");
        const dates = element("span", "", "ev-month-dates");
        dates.append(element("time", part.start), " → ", element("time", part.end));
        th.append(element("strong", part.month), " · " + count + (edge ? " · " + edge : ""), dates);
        if (part.missing) {
          const { first, last } = part.missing;
          const gap = first === last ? first : first + " – " + last;
          th.append(element("span", t("No closes in " + gap + ". This row includes the crossing return.",
            gap + " 无收盘观测，跨缺口收益计入本段。"), "ev-month-warning"));
        }
        row.append(th, element("td", pct(part.strategy)), element("td", pct(part.benchmark)),
          element("td", number(part.gap * 100)));
      });
      breakdown.replaceChildren(table);
    }

    function update() {
      const run = compare(series, period.value, Number(cost.value), timing.value);
      months.hidden = !run;
      if (!run) {
        breakdown.replaceChildren();
        result.textContent = t("This scenario leaves no positive, finite balance. Try another period, cost or timing.",
          "此情景无法保持正值且有限的余额。请更换区间、费率或调仓时间。");
        return;
      }
      const dates = element("p", run.start + " → " + run.end + " · " + run.intervals +
        t(run.intervals === 1 ? " interval" : " intervals", " 个收益区间"), "ev-dates");
      const table = element("table");
      const header = table.createTHead().insertRow();
      for (const label of [t("Returns", "收益"), t("Strategy", "策略"), t("Benchmark", "基准")]) {
        const th = element("th", label);
        th.scope = "col";
        header.append(th);
      }
      const body = table.createTBody();
      for (const [field, label] of [["gross", t("Before fees", "扣费前")], ["net", t("After fees", "扣费后")],
        ["drawdown", t("Max net drawdown", "扣费后最大回撤")]]) {
        const row = body.insertRow();
        row.dataset.evidenceMetric = field;
        const th = element("th", label);
        th.scope = "row";
        row.append(th, element("td", pct(run.strategy[field])), element("td", pct(run.benchmark[field])));
      }
      const gap = element("p", t("After-fee gap vs. benchmark", "扣费后策略与基准的收益差"), "ev-gap");
      gap.append(element("strong", number(run.gap * 100) + t(" pp", " 个百分点")));
      result.replaceChildren(dates, table, gap);
      showMonths(run.months);
    }
    const benchmark = manifest.kind === "single"
      ? t("The benchmark holds the same asset.", "基准买入并持有同一资产。")
      : t("The benchmark gives its " + manifest.assets.length + " assets equal weight at each close.",
        "基准在每次收盘将 " + manifest.assets.length + " 个资产调回等权。");
    const note = element("p", benchmark + t(" Both pay the selected rate. The chart below shows the original timing before fees.",
      " 双方采用同一费率。下方图表始终显示原始扣费前记录。"), "ev-note");
    const assumptions = element("details");
    assumptions.append(element("summary", t("Calculation and snapshot", "计算方法与快照")),
      element("p", t("Use the positions held just after the first close. There is no opening charge. Drawdown tracks the largest decline from a running peak after fees. The halves share only their boundary close.",
        "每段始于首次收盘后的已有持仓，不另收入场费。回撤取扣费后余额从滚动峰值起的最大跌幅。前后两段只共用分界收盘。")),
      element("p", t("At each later close, multiply the gross balance by 1 − turnover × bp / 10,000. Turnover includes weight drift. Delaying moves each strategy target one close later and recalculates drift. Benchmark timing stays fixed.",
        "此后每次收盘，将扣费前余额乘以 1 − 换手 × 基点 / 10,000。换手包含权重漂移。延迟时将策略目标移至下一个收盘并重算漂移，基准调仓时点不变。")),
      element("p", t("This simulation keeps published targets fixed. It excludes financing, borrowing, market impact and final liquidation. A gap of 1 pp means one percentage point.",
        "模拟沿用已发布的目标，不含融资、借券、市场冲击及期末清仓费用。")),
      element("p", t("Run ", "运行编号 ") + manifest.runId.slice(0, 12) + " · " +
        t("SHA-256 checked in this browser ", "本机完成 SHA-256 校验 ") + new Date().toISOString().slice(0, 10) + " UTC"));
    controls.addEventListener("change", update);
    update();
    container.append(element("h3", t("What changes after trading costs?", "扣费后的收益对比")),
      controls, result, note, months, assumptions);
  }

  const api = Object.freeze({ prepare, compare, render });
  if (typeof module === "object" && module.exports) module.exports = api;
  else globalThis.QAEvidenceCheck = api;
})();
