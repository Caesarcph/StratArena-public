// Draw only evidence rows verified by the page's archive loader.
(() => {
  "use strict";

  const mounted = new WeakMap();
  const labels = {
    en: {
      date: "Date (UTC)", equity: "Net asset value", drawdown: "Drawdown in this view",
      exposure: "Effective net exposure", inspect: "Inspect date", all: "Full chart range",
      recent: "Last 60 observations", count: "observations", panels: "Net asset value above, drawdown below",
      note: "Drawdown uses the running peak since the first loaded observation. Zooming changes which dates are visible.",
    },
    zh: {
      date: "日期（UTC）", equity: "净值", drawdown: "本图范围内回撤", exposure: "生效净敞口",
      inspect: "查看日期", all: "图表全区间", recent: "最近 60 个观测点", count: "个观测点",
      panels: "上图为净值，下图为回撤",
      note: "回撤以已加载记录首日以来的滚动峰值计算。缩放只改变可见日期。",
    },
  };

  function element(tag, text, classes) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (classes) node.className = classes;
    return node;
  }

  function palette() {
    const style = getComputedStyle(document.documentElement);
    const variable = name => style.getPropertyValue(name).trim();
    const dark = document.documentElement.dataset.theme === "dark";
    return {
      surface: variable("--surface"),
      ink: variable("--ink"),
      stroke: variable("--stroke"),
      equity: variable("--accent"),
      drawdown: dark ? "#ec9b87" : "#a94a32",
      fill: dark ? "rgba(236, 155, 135, 0.26)" : "rgba(169, 74, 50, 0.24)",
    };
  }

  function themeOptions(theme, solid) {
    return {
      layout: {
        background: { type: solid, color: theme.surface },
        textColor: theme.ink,
        attributionLogo: false,
        panes: { separatorColor: theme.stroke, enableResize: false },
      },
      grid: { vertLines: { color: theme.stroke }, horzLines: { color: theme.stroke } },
      rightPriceScale: { borderColor: theme.stroke },
      timeScale: { borderColor: theme.stroke },
    };
  }

  function render(container, rows, { zh = false } = {}) {
    const library = window.LightweightCharts;
    if (!library?.createChart || !Array.isArray(rows) || rows.length < 2) throw new Error("Chart unavailable");

    mounted.get(container)?.();
    const t = labels[zh ? "zh" : "en"];
    const locale = zh ? "zh-CN" : "en";
    const formatValue = new Intl.NumberFormat(locale, { maximumFractionDigits: 6 }).format;
    const formatPercent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 }).format;
    let peak = rows[0].equity;
    const drawdowns = rows.map(row => {
      peak = Math.max(peak, row.equity);
      return row.equity / peak - 1;
    });
    const last = rows.length - 1;

    const summary = element("p", `${rows[0].date} → ${rows[last].date} · ${rows.length} ${t.count}`, "evidence-chart-dates");
    const actions = element("div", "", "evidence-chart-actions");
    const all = element("button", t.all, "button ghost small");
    all.type = "button";
    all.dataset.evidenceChartRange = "all";
    actions.append(all);

    const canvas = element("div", "", "evidence-chart-canvas");
    canvas.dataset.evidenceChartCanvas = "";
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", t.panels);
    const inspect = element("label", t.inspect, "evidence-chart-inspect");
    const slider = element("input");
    slider.type = "range";
    slider.min = "0";
    slider.max = String(last);
    slider.step = "1";
    slider.dataset.evidenceChartDate = "";
    inspect.append(slider);

    const readout = element("dl", "", "evidence-chart-readout");
    readout.dataset.evidenceChartReadout = "";
    const fieldLabels = [t.date, t.equity, t.drawdown, t.exposure];
    const values = fieldLabels.map(label => {
      const item = element("div");
      const value = element("dd");
      item.append(element("dt", label), value);
      readout.append(item);
      return value;
    });
    container.replaceChildren(summary, actions, canvas, inspect, readout, element("p", t.note, "muted small-note"));
    container.hidden = false;

    const theme = palette();
    const chart = library.createChart(canvas, {
      autoSize: true,
      ...themeOptions(theme, library.ColorType.Solid),
      localization: { locale },
      handleScroll: { mouseWheel: false, vertTouchDrag: false },
      handleScale: { mouseWheel: false },
    });
    try {
      const equity = chart.addSeries(library.LineSeries, {
        color: theme.equity, lineWidth: 2, priceLineVisible: false,
        priceFormat: { type: "custom", minMove: 0.0001, formatter: formatValue },
      }, 0);
      const drawdown = chart.addSeries(library.AreaSeries, {
        lineColor: theme.drawdown, topColor: theme.fill, bottomColor: "transparent", lineWidth: 2, priceLineVisible: false,
        priceFormat: { type: "custom", minMove: 0.0001, formatter: formatPercent },
      }, 1);
      equity.setData(rows.map(row => ({ time: row.date, value: row.equity })));
      drawdown.setData(rows.map((row, i) => ({ time: row.date, value: drawdowns[i] })));
      chart.panes()[0].setStretchFactor(2);
      const scale = chart.timeScale();
      scale.fitContent();

      function read(index) {
        const { date, equity, effectiveNetExposure } = rows[index];
        const shown = [date, formatValue(equity), formatPercent(drawdowns[index]), formatPercent(effectiveNetExposure)];
        slider.value = String(index);
        slider.setAttribute("aria-valuetext", shown.map((value, i) => `${fieldLabels[i]} ${value}`).join(", "));
        shown.forEach((value, i) => { values[i].textContent = value; });
      }

      all.addEventListener("click", () => scale.fitContent());
      if (rows.length > 60) {
        const recent = element("button", t.recent, "button ghost small");
        recent.type = "button";
        recent.dataset.evidenceChartRange = "recent";
        recent.addEventListener("click", () => scale.setVisibleLogicalRange({ from: rows.length - 60, to: last }));
        actions.append(recent);
      }
      // A pointer that only rests where the chart appeared must not undo a date chosen by keyboard.
      let resting = false;
      const noteMove = event => { resting = !event.movementX && !event.movementY; };
      for (const type of ["mouseover", "mousemove"]) canvas.addEventListener(type, noteMove, true);
      chart.subscribeCrosshairMove(({ time, logical, sourceEvent }) => {
        if (sourceEvent && !resting && time && Number.isInteger(logical) && rows[logical]) read(logical);
      });
      slider.addEventListener("input", () => {
        const index = Number(slider.value);
        const range = scale.getVisibleLogicalRange();
        if (range && (index < range.from || index > range.to)) {
          const width = range.to - range.from;
          const from = Math.max(0, Math.min(index - width / 2, last - width));
          scale.setVisibleLogicalRange({ from, to: Math.min(last, from + width) });
        }
        read(index);
        chart.setCrosshairPosition(rows[index].equity, rows[index].date, equity);
      });
      read(last);

      const observer = new MutationObserver(() => {
        const theme = palette();
        chart.applyOptions(themeOptions(theme, library.ColorType.Solid));
        equity.applyOptions({ color: theme.equity });
        drawdown.applyOptions({ lineColor: theme.drawdown, topColor: theme.fill });
      });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      const cleanup = () => {
        observer.disconnect();
        chart.remove();
        mounted.delete(container);
      };
      mounted.set(container, cleanup);
      return cleanup;
    } catch (error) {
      chart.remove();
      throw error;
    }
  }

  window.QAEvidenceChart = Object.freeze({ render });
})();
