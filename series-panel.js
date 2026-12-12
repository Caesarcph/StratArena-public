// Shared local worksheet. No network calls, external libraries or persistent storage.
(function (root) {
  "use strict";
  function mount(host, {lang = "en", canSave = null} = {}) {
    const model = root.QASeries;
    const t = (en,zh) => lang === "zh" ? zh : en;
    const fmt = (value, n = 3) => value == null ? "—" : value !== 0 && Math.abs(value)<10**-n
      ? value.toExponential(2) : value.toLocaleString(lang === "zh" ? "zh-CN" : "en-US", {maximumFractionDigits:n});
    const pct = value => value == null ? "—" : fmt(100 * value) + "%";
    function el(parent, tag, text = "", cls = "") {
      const node = document.createElement(tag);
      node.textContent = text;
      if (cls) node.className = cls;
      parent.append(node);
      return node;
    }
    function button(parent, label, key) {
      const b = el(parent,"button",label);
      b.type = "button";
      b.setAttribute("data-series-" + key,"");
      return b;
    }
    const messages = {
      size: t("Use up to 1 MiB and 10,000 observations per file.", "每份文件上限为 1 MiB、10,000 条记录。"),
      format: t("Check the column headers and CSV format.", "请检查列名和 CSV 格式。"),
      date: t("Use a real calendar date in YYYY-MM-DD format.", "日期需为有效的 YYYY-MM-DD 日期。"),
      order: t("Use unique dates in increasing order.", "日期须递增且不能重复。"),
      number: t("Check the numeric cells. Use decimals for returns.", "请检查数值，收益率用小数填写。"),
      baseline: t("Start with zero return or zero external flow.", "第一条记录的收益率或外部现金流应为零。"),
      wealth: t("Equity before and after cash flows and growth factors must be positive.", "扣除现金流前后净值及每期增长因子都必须为正。"),
      overlap: t("At least two distinct months with exact shared dates are needed.", "至少两个月需各有一个双方完全相同的日期。"),
      capital: t("Use nonnegative contributions with a positive total.", "本金和定投额不能为负，合计投入必须大于零。"),
      overflow: t("Calculation outside supported range.", "超出支持的数值范围。"),
      missing: t("Choose both files or use both samples.", "请同时选择两份文件，或重载成对的示例。")
    };
    const box = el(host,"div","","qa-series");
    const inputs = el(box,"section","","qs-entry");
    const head = el(inputs,"div","","qs-bar");
    const state = el(head,"b");
    const clear = button(head,t("Clear","清空"),"clear");
    const sample = button(head,t("Use sample","载入示例"),"sample");
    const selectors = el(inputs,"div","","qs-selectors");
    const names = [t("Primary series","主序列"), t("Comparison","对照序列")];
    const files = names.map((name,i) => {
      const wrap = el(selectors,"label",name + " · CSV");
      const file = el(wrap,"input");
      file.type = "file";
      file.accept = ".csv";
      file.setAttribute("data-series-file",String(i));
      return file;
    });
    const desc = el(inputs,"p",t("Files stay in this tab. Compare the last date both series share in each month.",
      "文件留在本机。每月取双方都有记录的最后一个日期进行比较。"));
    desc.className = "qs-note";
    const amounts = el(inputs,"div","","qs-amounts");
    function amount(text,value,key) {
      const input = el(el(amounts,"label",text),"input");
      input.type = "number";
      input.autocomplete = "off";
      input.step = "any";
      input.min = 0;
      input.inputMode = "decimal";
      input.value = value;
      input.setAttribute("data-series-" + key,"");
      return input;
    }
    const initial = amount(t("Initial amount","初始金额"),10000,"initial");
    const monthly = amount(t("Month-end deposit","每月末定投"),500,"monthly");
    const action = button(inputs,t("Compare series","比较序列"),"calculate");
    const warning = el(inputs,"p","","qs-error");
    warning.setAttribute("role","alert");
    const results = el(box,"section","","qs-results");
    results.setAttribute("aria-live","polite");
    let output = null;
    let demo = false;
    let serial = 0;
    let destroyed = false;

    function table(headers,rows) {
      const wrap=el(results,"div","","qs-table");
      wrap.tabIndex=0;
      const grid=el(wrap,"table");
      const head=grid.createTHead().insertRow();
      for(const name of headers) el(head,"th",name).scope="col";
      const body=grid.createTBody();
      for(const row of rows) {
        const tr=body.insertRow();
        el(tr,"th",row[0]).scope="row";
        for(const val of row.slice(1)) el(tr,"td",val);
      }
    }
    function show(r,synthetic,a,b) {
      results.replaceChildren();
      const stamp = synthetic ? t("Synthetic sample","模拟样本") : t("Your local files","本地文件");
      el(results,"small",stamp + " · " + r.start + " → " + r.end);
      const heading=el(results,"div","","qs-score");
      el(heading,"span",t("Monthly return correlation","月收益相关系数"));
      el(heading,"strong",fmt(r.correlation,4));
      el(results,"p",t("Common dates","共同日期") + " " + r.matched + " · " +
        t("Usable months","有效月收益") + " " + r.months.length + " · " +
        t("Unmatched dates","各自独有日期") + " " + r.primaryOnly + " / " + r.benchmarkOnly);
      table([t("Statistic","统计项"),...names],[
        [t("Mean monthly return","月均收益"),pct(r.primary.mean),pct(r.benchmark.mean)],
        [t("Annualized volatility","年化波动"),pct(r.primary.volatility),pct(r.benchmark.volatility)],
        [t("Annualized Sharpe","年化夏普"),fmt(r.primary.sharpe),fmt(r.benchmark.sharpe)]
      ]);
      if (r.months.length < 12) el(results,"p",t("Fewer than 12 monthly returns. Annualized estimates can be unstable.",
        "不足 12 个有效月收益，年化估计可能很不稳定。"),"qs-caution");
      if (r.correlation == null) el(results,"p",t("Too few observations or no variation. A dash means unavailable.",
          "样本不足或没有波动。破折号表示无法计算。"),"qs-caution");
      if (r.dca) {
        const {contributed,ending,lumpSum,periods} = r.dca;
        el(results,"h3",t("Same total, different timing","总投入相同，入金时间不同"));
        el(results,"p",t("Primary series only","仅用主序列") + " · " + periods + t(" months"," 个月") +
           " · " + t("Total contributions ","累计投入 ") + fmt(contributed,2));
        for (const [title,value] of [[t("Monthly","按月定投"),ending],[t("Up front","一次投入"),lumpSum]]) {
          const label=el(results,"div","","qs-bar");
          el(label,"span",title);
          el(label,"b",fmt(value,2));
          const bar=el(results,"div","","qs-track");
          el(bar,"i").style.width = (100*value/Math.max(ending,lumpSum)) + "%";
        }
      } else {
        el(results,"p", t("Missing months","缺失月份") + " " + r.missingMonths + " · " +
          t("Intervals omitted","跳过的区间") + " " + r.skippedMonths + ". " +
          t("No contribution comparison across gaps.", "缺月时不跨段模拟定投。"),"qs-caution");
      }
      output = {synthetic,start:r.start,end:r.end,matched:r.matched,monthlyReturns:r.months.length,
        missingMonths:r.missingMonths, skippedMonths:r.skippedMonths,correlation:r.correlation,
        primary:r.primary,benchmark:r.benchmark,riskFreeAnnual:0,
        dca:r.dca ? {initial:a,monthly:b,periods:r.dca.periods,contributed:r.dca.contributed,
          ending:r.dca.ending,lumpSum:r.dca.lumpSum} : null};
      if (canSave?.()) {
        const save = button(results,t("Save summary JSON","保存汇总 JSON"),"save");
        const receipt = output;
        save.onclick = () => {
          if (destroyed || output !== receipt || !canSave()) return;
          const link=document.createElement("a");
          link.href=URL.createObjectURL(new Blob([JSON.stringify(output,null,2)],{type:"application/json"}));
          link.download="quant-arena-series.json";
          link.click();
          setTimeout(()=>URL.revokeObjectURL(link.href),30000);
        };
      }
      el(results,"p",t("Zero risk-free rate. Values depend on historical monthly data.", "采用零无风险利率。结果仅描述历史样本。"));
    }

    function invalidate() {
      serial++;
      output = null;
      results.replaceChildren();
      warning.textContent = "";
      el(results,"p",t("Run the comparison to see results.","运行比较后在此查看结果。"));
    }
    function reset() {
      demo = false;
      for(const input of files) input.value="";
      initial.value="10000";
      monthly.value="500";
      state.textContent=t("Choose two files","选择两份文件");
      invalidate();
    }
    async function run() {
      invalidate();
      const ticket=serial;
      try {
        const sources=files.map(input=>input.files[0]);
        if (!demo && sources.some(f=>!f)) throw Error("missing");
        if (!demo && sources.some(f=>f.size > model.MAX_BYTES)) throw Error("size");
        const [primary,benchmark]=demo ? model.samples : await Promise.all(sources.map(f=>f.text()));
        if (ticket !== serial || destroyed) return;
        const start = initial.valueAsNumber, extra = monthly.valueAsNumber;
        const result = model.compare({primary,benchmark,initial:start,monthly:extra});
        show(result,demo,start,extra);
      } catch (err) {
        if (ticket !== serial || destroyed) return;
        warning.textContent=messages[err.message] || messages.format;
      }
    }
    sample.onclick=()=>{reset();demo=true;state.textContent=t("Synthetic sample","模拟样本");run();};
    clear.onclick=reset;
    files.forEach(file=>file.onchange=()=>{
      demo=false;
      state.textContent=t("Your local files","本地文件");
      invalidate();
    });
    initial.oninput=monthly.oninput=invalidate;
    action.onclick=run;
    sample.click();
    return () => { destroyed=true; reset(); box.remove(); };
  }
  root.QASeriesPanel = {mount};
  const start = document.getElementById("series-lab");
  if (start) {
    const destroy = mount(start,{lang:document.documentElement.lang.split("-")[0]});
    window.addEventListener("pagehide",destroy,{once:true});
    window.addEventListener("pageshow",event=>{ if(event.persisted) location.reload(); });
  }
})(window);
