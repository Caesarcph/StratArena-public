const CONTENT_PAGES = {
  about: {
    title: { en: "About QuantArenas", zh: "关于 QuantArenas" },
    subtitle: {
      en: "A bilingual research platform for systematic stock strategies and MQL5 Expert Advisor analysis with backtesting.",
      zh: "一个面向系统化股票策略与 MQL5 EA 分析的双语研究平台，配备回测功能。"
    },
    updated: "2026-12-02",
    sections: [
      {
        heading: { en: "Two arenas, one platform", zh: "两个竞技场，一个平台" },
        paragraphs: [
          {
            en: "Quant Arena publishes research on systematic rules across stocks, commodities, currencies and crypto. The Strategy Arena compares daily models within the same instrument and window. The EA catalog links to the original MQL5 CodeBase entries and distinguishes trading rules from tools that manage existing positions or provide other utilities.",
            zh: "Quant Arena 发布股票、商品、外汇和加密资产的系统化规则研究。策略竞技场在同一标的和时间窗口内比较日线模型。EA 目录链接到 MQL5 代码库的原始条目，并区分交易策略、持仓管理工具及其他辅助程序。"
          },
          {
            en: "QuantArenas is not a signal service, brokerage, or automated trading system. It does not issue buy or sell alerts, provide personalized investment recommendations, or promise results. Strategies and EAs here are research models meant to be inspected and stress tested by the reader. The goal is to make strategy behavior visible, not to offer a turnkey product or a performance guarantee.",
            zh: "QuantArenas 不是信号服务、券商平台，也不是自动化交易系统。它不会发布买卖提醒、提供个性化投资建议，或承诺任何结果。这里展示的策略与 EA 均为研究模型，旨在供读者审视、复核并进行压力测试。平台的目标，是让策略行为更加清晰可见，而不是提供开箱即用的产品或业绩保证。"
          }
        ]
      },
      {
        heading: { en: "EA Arena: MQL5 analysis pipeline", zh: "EA 竞技场：MQL5 分析流水线" },
        paragraphs: [
          {
            en: "The catalog's descriptions, parameter summaries and initial code-risk flags use language-model-assisted analysis. The original author and source link identify the MQL5 program. The evidence label on each page indicates whether we have an accepted simulation, source notes, a utility example or an unsuccessful conversion.",
            zh: "目录中的描述、参数摘要和初步代码风险提示来自语言模型辅助分析。原作者和来源链接标识对应的 MQL5 程序。每页的证据标签说明目前有可比较的模拟结果、源码分析、辅助工具说明，还是转换未成功。"
          },
          {
            en: "The ranking uses completed Python conversions that passed the quality checks of the published hourly batch. Utilities and conversions without usable results remain available for reference. Quant Arena's original execution studies identify the quote source, model assumptions, and limitations for the specific strategy tested.",
            zh: "排名只采用已完成转换且通过该小时线批次质量检查的 Python 模拟结果。辅助工具和缺少可用结果的条目仍可查阅。Quant Arena 的原创执行研究会列出所测策略使用的报价来源、模型假设及局限。"
          },
          {
            en: { type: "resources", items: [
              { label: "EA backtest ranking and inclusion rules", href: "/ea-ranking/" },
              { label: "EA hourly batch manifest", href: "/data/ea_backtest_cohort.json" },
              { label: "EA-17774 trailing-stop experiment", href: "/research/ea-17774-trailing-stop-tick-replay/" },
              { label: "Historical native MT5 comparison", href: "/mt5-comparison/" }
            ] },
            zh: { type: "resources", items: [
              { label: "EA 排名与纳入规则", href: "/zh/ea-ranking/" },
              { label: "EA 小时线批次记录", href: "/data/ea_backtest_cohort.json" },
              { label: "EA-17774 跟踪止损实验", href: "/zh/research/ea-17774-trailing-stop-tick-replay/" },
              { label: "历史 MT5 原生对照", href: "/zh/mt5-comparison/" }
            ] }
          }
        ]
      },
      {
        heading: { en: "Strategy Arena: stock strategy scoring", zh: "策略竞技场：股票策略评分" },
        paragraphs: [
          {
            en: "Stock strategies are scored with the Arena Score (v2, since November 2026). Every strategy is compared with all other strategies on the same market and time window, and five components are turned into percentiles: return quality (Sharpe and Sortino, 30%), drawdown control (Calmar and Ulcer index, 25%), consistency (share of positive months and time under water, 20%), robustness (the worst Sharpe across the 1Y, 3Y, 5Y and full windows, 15%) and statistical significance (the probabilistic Sharpe ratio, 10%). Because each component is a rank, a single extreme value cannot dominate, and strategies no longer tie at the top. Strategies that were in the market less than 5% of the time in a window are not ranked.",
            zh: "股票策略使用 Arena Score 评分（2026 年 11 月起为第二版）。每个策略都和同一品种、同一时间窗口内的所有策略比较，五个分项分别换算成百分位：收益质量（夏普和索提诺，30%）、回撤控制（卡玛比率和 Ulcer 指数，25%）、稳定性（正收益月份占比和水下时间，20%）、稳健性（1 年、3 年、5 年和全部历史中最差的夏普，15%）、统计可信度（概率夏普比率，10%）。因为每一项都是排名，单个极端值无法主导结果，头部也不会再出现并列。某个窗口内持仓时间不到 5% 的策略不参与排名。"
          },
          {
            en: "The system also compares strategy behavior across multiple time windows. A model that only looks strong in the last few months but collapses on longer windows will rank lower than a steadier approach. Parameters are re-selected every six months by walk-forward optimization, using only data available at the time, and the walk-forward result is the one shown. Until 3 November 2026 the default parameters were kept whenever they scored better over the whole history; because that choice looked at the full sample, it made about one in five results slightly optimistic, so it was dropped.",
            zh: "系统还会在多个时间窗口下比较策略行为。若某个模型仅在最近几个月表现强劲，却在更长周期中失效，其排名会低于更稳健的策略。参数每六个月用滚动前推优化重新选择，只用当时已有的数据，网站展示的就是滚动前推的结果。2026 年 11 月 3 日之前，如果默认参数在整段历史上得分更高，就保留默认参数；这一步看过了整段样本，让大约五分之一的结果略偏乐观，所以已经取消。"
          }
        ]
      },
      {
        heading: { en: "Data sources and transparency", zh: "数据来源与透明度" },
        paragraphs: [
          {
            en: "The daily strategy engine obtains public market data through yfinance and uses adjusted prices where applicable. Each market's latest observation is shown separately from the build time. The EA ranking instead uses the archived hourly inputs identified by the batch manifest. Its gold market uses a futures proxy. An update to the daily site does not advance that batch's price window.",
            zh: "日线策略引擎通过 yfinance 获取公共行情，在适用时使用复权价格。页面分别展示各市场的最新观察日期和构建时间。EA 排名使用批次记录所标识的封存小时线，黄金品种采用期货作为代理。日线网站更新时，该 EA 批次的行情窗口不会随之推进。"
          },
          {
            en: "The evidence index explains which strategy-market pairs have validated records. Individual studies identify their observation windows, explain the modeled fills and fees, and link to supporting files where available. Provider data can be revised and a proxy can behave differently from the instrument it represents.",
            zh: "证据索引列明哪些策略与市场组合具备已验证记录。各专题会说明观察区间、成交与费用假设，并在具备公开文件时提供链接。数据商可能修订历史行情，代理品种的表现也可能与所代表的资产不同。"
          }
        ]
      },
      {
        heading: { en: "Research goals and engineering", zh: "研究目标与工程" },
        paragraphs: [
          {
            en: "Start with the rule description, then compare return and drawdown over identical periods. Where evidence is available, inspect the stored positions, price dates and benchmark alongside the published metric. Read the execution assumptions before comparing two EA simulations.",
            zh: "先读规则说明，再比较相同区间的收益和回撤。有证据的结果可将公开指标与记录的仓位、行情日期及基准一同核查。对比两项 EA 模拟前，请先核对执行假设。"
          },
          {
            en: "Quant Arena publishes the research and maintains the data processing and comparison tools. An EA's CodeBase author is responsible for the source program. A catalog summary does not establish that the converted rules match the original program in every market condition.",
            zh: "Quant Arena 发布研究并维护数据处理及对比工具。EA 的源程序由 MQL5 代码库署名的作者发布。目录中的摘要不足以证明转换后的规则在各种市场条件下都和原程序一致。"
          },
          {
            en: { type: "resources", items: [
              { label: "Methodology and model assumptions", href: "/methodology/" },
              { label: "Published strategy evidence", href: "/evidence/" },
              { label: "Research and replication files", href: "/research/" }
            ] },
            zh: { type: "resources", items: [
              { label: "方法论与模型假设", href: "/zh/methodology/" },
              { label: "已发布的策略证据", href: "/zh/evidence/" },
              { label: "研究和复现文件", href: "/zh/research/" }
            ] }
          }
        ]
      },
      {
        id: "corrections",
        heading: { en: "Corrections and contact", zh: "纠错与联系" },
        paragraphs: [
          {
            en: "For a research correction, broken data link, or source attribution issue, email chenpeihao1997@gmail.com. Include the page URL, the strategy or EA ID, and the market and observation dates if relevant. A reproducible example helps compare the published claim with the source, input snapshot or verifier output.",
            zh: "如需提交研究纠错、报告数据链接失效或反馈来源署名问题，请发邮件至 chenpeihao1997@gmail.com。请附上页面网址、策略或 EA 编号，以及涉及的市场和观察日期。可复现的例子有助于核对公开结论、源码、输入快照和复核结果。"
          },
          {
            en: { type: "resources", items: [
              { label: "Published corrections", href: "/corrections/" },
              { label: "Changelog", href: "/changelog/" },
              { label: "Privacy and email contact", href: "/privacy-policy/" }
            ] },
            zh: { type: "resources", items: [
              { label: "公开更正", href: "/zh/corrections/" },
              { label: "更新日志", href: "/zh/changelog/" },
              { label: "隐私与邮件联系", href: "/zh/privacy-policy/" }
            ] }
          }
        ]
      },
      {
        heading: { en: "How to use the platform responsibly", zh: "如何负责任地使用本平台" },
        paragraphs: [
          {
            en: "Treat the rankings and backtest results as a research index, not a buy list. Use the results to narrow down ideas, then read the strategy description, inspect the chart behavior, and understand what the signal is actually doing. A strong rank or profitable backtest does not replace independent validation, and a weak rank does not mean the idea is useless. The point is to reveal trade offs and to surface questions worth testing.",
            zh: "请将排名与回测结果视为研究索引，而不是买入清单。你可以先借助结果缩小研究范围，再阅读策略说明、观察图表行为，并理解信号本身究竟在捕捉什么。高排名或盈利回测不能替代独立验证，低排名也不意味着想法毫无价值。平台的意义在于揭示权衡关系，并提出值得进一步检验的问题。"
          },
          {
            en: "If you decide to explore a strategy or EA further, rebuild it with your own data, add realistic costs, and stress test across multiple regimes. Consider position sizing, liquidity, and risk controls that are not modeled here. QuantArenas gives a clean baseline, but responsible use requires additional work and a clear understanding of the risks.",
            zh: "如果你决定进一步研究某个策略或 EA，请使用自己的数据进行重建，加入更真实的交易成本，并在多种市场环境下进行压力测试。同时也应考虑这里尚未建模的仓位规模、流动性与风险控制因素。QuantArenas 提供的是一个干净的基准起点，但负责任的使用仍然需要额外工作，以及对风险有清晰的理解。"
          },
          {
            en: "Keep notes on why a strategy ranks well or an EA backtest shows profit, and test whether that reason is still plausible today. A simple checklist such as data assumptions, regime fit, and failure mode helps avoid copying strategies blindly. The site is designed to be a starting point for that checklist, not the final answer, and it rewards careful reading over fast decisions.",
            zh: "请记录某个策略之所以排名较高或某个 EA 回测盈利的原因，并检验这些原因在当下是否仍然成立。一份简单的检查清单——例如数据假设、市场环境适配性与失效模式——有助于避免盲目照搬策略。本站的定位，是为这份清单提供一个起点，而不是给出最终答案；它鼓励的是审慎阅读，而非仓促决策。"
          }
        ]
      },
      {
        heading: { en: "Risk and usage disclaimer", zh: "风险与使用免责声明" },
        paragraphs: [
          {
            en: "All information on this site is for education and research. It is not financial advice or an offer to buy or sell securities, derivatives, or cryptocurrency. The baseline EA simulation applies a modeled commission. Broker spreads, fees and order handling can differ. A study using a separate replay model describes its own assumptions.",
            zh: "本站信息仅供教育和研究，不构成金融建议，也不构成证券、衍生品或加密资产的买卖要约。EA 基础模拟计入模型设定的佣金。券商的点差、费用和订单处理可能不同。采用独立重放模型的研究会列出各自的假设。"
          },
          {
            en: "Use this material at your own risk. If you act on any idea presented here, you are responsible for evaluating whether it is appropriate for your risk tolerance, time horizon, and regulatory environment. QuantArenas makes no warranties about the accuracy or completeness of the data, and it does not provide tax, legal, or investment guidance.",
            zh: "使用本站内容所产生的风险由你自行承担。若你基于此处展示的任何想法采取行动，你有责任自行评估其是否适合你的风险承受能力、投资期限与监管环境。QuantArenas 不对数据的准确性或完整性作出任何保证，也不提供税务、法律或投资建议。"
          }
        ]
      }
    ]
  },
  methodology: {
    title: { en: "Methodology", zh: "方法论" },
    subtitle: {
      en: "How QuantArenas evaluates stock strategies and MQL5 Expert Advisors using consistent, reproducible methods.",
      zh: "QuantArenas 如何使用一致、可复现的方法评估股票策略与 MQL5 Expert Advisor。"
    },
    updated: "2026-12-02",
    sections: [
      {
        heading: { en: "Strategy Arena methodology", zh: "策略竞技场方法论" },
        paragraphs: [
          {
            en: "The daily engine uses public market data collected through yfinance. Equity fund prices are adjusted for splits and dividends. Strategies may have different eligible instruments and start dates. Before comparing returns, check that the instrument, observation dates and benchmark match. The market and signal pages show the actual data cutoff.",
            zh: "日线引擎使用通过 yfinance 获取的公共行情，股票基金的价格会对拆股和分红作调整。不同策略适用的标的和起始日期可能不同。比较收益前，请先核对标的、观察日期和基准是否一致。市场与信号页面会显示实际的数据截止日期。"
          }
        ]
      },
      {
        heading: { en: "EA Arena methodology", zh: "EA 竞技场方法论" },
        paragraphs: [
          {
            en: "Language-model-assisted analysis extracts rules and parameters from the MQL5 source. The simulator runs supported conversions with Python and Backtrader. The hourly batch preserves the archived bar timestamps for EUR/USD, GBP/USD, USD/JPY and the gold futures proxy GC=F. Baseline assumptions include a USD 10,000 starting balance, 1:100 leverage, one order at a time, a modeled commission, and a stop-out when equity falls to 10% of the starting balance. Broker spreads and order handling can differ.",
            zh: "模型辅助分析从 MQL5 源码中提取规则和参数。支持转换的策略由 Python 和 Backtrader 模拟。小时线批次保留 EUR/USD、GBP/USD、USD/JPY 和黄金期货代理 GC=F 的封存 K 线时间戳。基础假设包括 1 万美元初始资金、1:100 杠杆、一次只处理一张订单、按模型计佣金，以及净值跌至初始资金 10% 时强制平仓。实际券商的点差和订单处理可能不同。"
          },
          {
            en: "The catalog shows evidence status separately from the code assessment. A utility or an unsuccessful conversion contributes no result to the ranking. The ranking also excludes results that fail the hourly clock or data quality checks, including too few trades and duplicated result summaries. A passing result supports comparison within this model. The separate historical MT5 comparison uses different feeds and execution models, so it cannot establish exact replication.",
            zh: "目录会将证据状态与源码评估分开显示。辅助工具或转换未成功的条目不参与排名。排名也会排除未通过小时线时钟或数据质量检查的结果，包括交易太少与回测摘要重复。通过检查的结果适合在同一模型内比较。另附的历史 MT5 对照使用了不同的行情和执行模型，不能据此证明完全复现。"
          },
          {
            en: { type: "resources", items: [
              { label: "Hourly batch manifest and recorded input hashes", href: "/data/ea_backtest_cohort.json" },
              { label: "EA backtest ranking", href: "/ea-ranking/" },
              { label: "Historical native MT5 comparison and limitations", href: "/mt5-comparison/" }
            ] },
            zh: { type: "resources", items: [
              { label: "小时线批次和输入校验记录", href: "/data/ea_backtest_cohort.json" },
              { label: "EA 回测排名", href: "/zh/ea-ranking/" },
              { label: "历史 MT5 原生对照与限制", href: "/zh/mt5-comparison/" }
            ] }
          }
        ]
      },
      {
        heading: { en: "Signal generation and execution", zh: "信号生成与执行" },
        paragraphs: [
          {
            en: "The daily strategy engine uses synthetic close-to-close accounting: the target decided from bars through close t earns the interval from close t to close t+1. This assumes allocation at the decision close; it is not a recorded next-open or next-day-close fill and may be optimistic about execution. The signal page separately shows the latest target and the previous target that earned the last observed interval. Converted EA simulations instead use next-bar-open execution on H1 bars. Neither timing convention alone proves that every underlying rule is free of look-ahead bias.",
            zh: "日线策略引擎采用合成的收盘价收益计算：根据截至第 t 日收盘的数据确定目标仓位，并用它计算从第 t 日收盘到第 t+1 日收盘的收益。这假设能在决策当日收盘价配置仓位，并不是实际记录的次日开盘或次日收盘成交，执行假设可能偏乐观。信号页分别显示最新目标仓位，以及获得最后一个已观察区间收益的前一日仓位。转换后的 EA 则在 H1 数据上使用下一根柱开盘成交。单凭这些时间约定不能证明每个底层规则都不存在前视偏差。"
          },
          {
            en: "Daily baseline scores omit transaction costs, slippage and financing. The cost view replays recorded exposures at 0, 5, 10 and 25 basis points per unit of turnover. Compare results only within identical assets, dates, return inputs and starting anchors. Financing, borrowing, funding, taxes and market impact remain outside that model.",
            zh: "日线基础评分不计交易成本、滑点和融资成本。成本页面按每单位换手 0、5、10、25 个基点复算已记录的仓位。只在相同资产、日期、输入收益及起始基准下比较结果。该模型未覆盖融资、借贷、资金费、税费和市场冲击。"
          }
        ]
      },
      {
        heading: { en: "Evidence, observation dates and accounting corrections", zh: "证据、观察日期与计算修正" },
        paragraphs: [
          {
            en: "The public evidence index records coverage for the declared strategy-market pairs. A validated bundle links the run configuration, code identity, derived daily records, simulated position changes and an arithmetic verifier. The verifier recomputes the published accounting from recorded data. Independent reconstruction of the original decisions would also require the exact source code and provider inputs. Original input files are retained privately, and adjusted prices can be revised by providers.",
            zh: "公开证据索引记录已声明的策略与市场组合的覆盖情况。通过验证的证据包提供运行配置、代码标识、每日衍生记录、模拟仓位变化和算术复核工具。该工具从已记录的数据重新计算公开账目。要独立重建原始决策，还需要完全相同的源程序和数据商输入。原始输入文件由站点私下保留，数据商也可能修订复权价格。"
          },
          {
            en: "Daily builds exclude bars dated today in UTC or later for every market. This deliberately delayed cutoff does not use exchange calendars. The actual observation date and build time are shown separately. The engine assembles walk-forward targets before recomputing returns from the previous published target, including at fold boundaries. Skipped folds retain defaults. The evidence index records same-input accounting differences separately from changes to overlapping published history and retains correction snapshots.",
            zh: "日构建对所有市场统一排除当前 UTC 日期及之后的数据。这个刻意延迟的截止规则不按交易所日历计算。页面分别显示实际观察日期和构建时间。引擎先拼接滚动前推目标仓位，再根据上一日已发布的目标重算收益，调参边界也遵循同一规则。被跳过的区间使用默认仓位。证据索引分别记录同一输入下的计算差异与新旧发布历史重叠区间的变化，并保留修正快照。"
          },
          {
            en: { type: "resources", items: [
              { label: "Evidence coverage, recorded runs and corrections", href: "/evidence/" },
              { label: "Machine-readable current evidence index", href: "/data/evidence/index.json" },
              { label: "Trading cost comparisons", href: "/costs/" },
              { label: "Daily observation dates and recorded targets", href: "/signals/" },
              { label: "How to report a correction", href: "/about/" }
            ] },
            zh: { type: "resources", items: [
              { label: "证据覆盖、运行记录与修正", href: "/zh/evidence/" },
              { label: "机器可读的当前证据索引", href: "/data/evidence/index.json" },
              { label: "交易成本对比", href: "/zh/costs/" },
              { label: "日线观察日期与已记录的目标仓位", href: "/zh/signals/" },
              { label: "如何提交纠错", href: "/zh/about/" }
            ] }
          }
        ]
      },
      {
        heading: { en: "Metrics and scoring", zh: "指标与评分" },
        paragraphs: [
          {
            en: "Stock strategies are scored with the Arena Score, a weighted average of percentile ranks (return quality, drawdown control, consistency, robustness and significance) within the same market and window. EA backtests report total trades, win rate, net P&L, maximum drawdown (both percentage and dollar), and an equity curve. The different scoring approaches reflect the different data frequencies and evaluation goals of each module.",
            zh: "股票策略使用 Arena Score 评分：在同一品种、同一窗口内，把收益质量、回撤控制、稳定性、稳健性和统计可信度换算成百分位后加权平均。EA 回测报告总交易次数、胜率、净盈亏、最大回撤（百分比与金额）以及净值曲线。不同的评分方式反映了两个模块在数据频率与评估目标上的差异。"
          }
        ]
      },
      {
        heading: { en: "Limitations and simplifications", zh: "局限性与简化" },
        paragraphs: [
          {
            en: "The strategy determines the allocation, and baseline returns have no borrow or financing charge. The archived EA instrument, chart period and account settings can differ from the original program's intended trading environment. Until 3 November 2026 the site kept the default parameters whenever they scored better over the full history. That applied to 106 of 576 strategy-market results and could favor a parameter choice informed by the full sample. Current runs no longer use that retrospective choice.",
            zh: "策略规则决定资产配置，基础收益未计融券或融资费用。封存 EA 批次的标的、图表周期和账户设置可能与原程序适用的交易环境不同。2026 年 11 月 3 日之前，如果默认参数在整段历史上得分更高，网站就会保留默认参数，576 个策略与市场组合中有 106 个属于这种情况。这个做法可能偏向已参考全样本的参数选择。当前运行已取消这项回顾式选择。"
          },
          {
            en: "A conversion can approximate or omit indicator calculations, intrabar logic, custom code and platform-specific behavior. The catalog identifies known gaps where recorded. Review the original code or a native replay before relying on a result that depends on those features.",
            zh: "转换可能近似处理或遗漏指标计算、柱内逻辑、自定义代码和平台专有行为。目录会显示已记录的差异。若结果依赖这些特性，请先核对原始代码或原生重放。"
          }
        ]
      },
      {
        heading: { en: "Interpreting results", zh: "如何解读结果" },
        paragraphs: [
          {
            en: "The methodology is intentionally transparent, but it is still a model. A high score or profitable backtest does not guarantee live performance, and a low score does not prove an idea is worthless. The output should be read as a research summary and combined with other due diligence such as liquidity analysis, execution modeling, and stress testing.",
            zh: "该方法论虽刻意保持透明，但它本质上仍是一个模型。高分或盈利回测并不保证实盘表现，低分也不意味着一个想法毫无价值。输出结果应被视为研究摘要，并与流动性分析、执行建模和压力测试等其他尽职调查工作结合使用。"
          },
          {
            en: "QuantArenas is updated with new strategies, new EA analyses, and new backtest results over time. Changes are logged in the changelog so readers can track when rankings shift and why a strategy may behave differently across releases.",
            zh: "QuantArenas 会随着新策略加入、新 EA 分析与新回测结果而持续演进。所有变更都会记录在更新日志中，方便读者追踪排名何时发生变化，以及为何同一策略会在不同版本之间呈现不同表现。"
          },
          {
            en: "All results are for research and education only. They are not financial advice and should not be treated as a recommendation to trade. Always validate a strategy in your own environment before taking any real market risk.",
            zh: "所有结果仅供研究与教育用途。它们不构成金融建议，也不应被视为交易推荐。在承担任何真实市场风险之前，请务必在你自己的环境中完成策略验证。"
          }
        ]
      }
    ]
  },
  privacy: {
    title: { en: "Privacy Policy", zh: "隐私政策" },
    subtitle: {
      en: "How QuantArenas collects, uses, and protects information.",
      zh: "QuantArenas 如何收集、使用并保护信息。"
    },
    updated: "2026-12-14",
    sections: [
      {
        heading: { en: "Overview", zh: "概述" },
        paragraphs: [
          {
            en: "You can browse public Quant Arena research without an account. The separate member site at members.quantarenas.com uses email sign-in for account features, paid research and protected downloads.",
            zh: "浏览 Quant Arena 公开研究无需注册。独立会员站 members.quantarenas.com 使用邮箱登录，提供账户功能、付费研究和受控下载。"
          }
        ]
      },
      {
        heading: { en: "Information we collect", zh: "我们收集的信息" },
        paragraphs: [
          {
            en: "We use analytics to measure page views, device types and aggregate engagement. If you contact us, we receive your email address and message. If you sign up for the optional newsletter, Buttondown processes the email address you submit and sends the weekly report. You can unsubscribe using the link in an email.",
            zh: "我们使用分析工具统计页面浏览量、设备类型和汇总交互情况。若你联系我们，我们会收到你的邮箱和邮件内容。如果你自愿订阅周报，Buttondown 会处理你提交的邮箱地址并发送周报。你可通过邮件中的链接退订。"
          }
        ]
      },
      {
        id: "member-data",
        heading: { en: "Member accounts and payments", zh: "会员账户与付款" },
        paragraphs: [
          {
            en: "Cloudflare Pages hosts the member site. Supabase manages sign-in, account and session identifiers, and access records. Resend processes your email address to deliver sign-in codes. The member service stores language and notification preferences and any strategy and market pairs you choose to import.",
            zh: "会员站托管于 Cloudflare Pages。Supabase 管理登录、账户与会话标识以及权限记录。Resend 处理你的邮箱地址以投递登录验证码。会员服务保存语言和通知偏好，以及你主动导入的策略和市场组合。"
          },
          {
            en: "Stripe handles checkout and payment details. We use customer, subscription and billing event identifiers, payment status and paid-through dates to manage access and investigate billing problems. Authorized download requests record the account, file version, checksum and request time. The portfolio and trade report tools process your price and trade files locally in your browser.",
            zh: "Stripe 处理结账和付款信息。我们使用客户、订阅及账单事件编号、付款状态和已付有效期管理权限、核查账单问题。获准的下载请求会记录账户、文件版本、校验值和请求时间。组合和交易报告工具在你的浏览器本地处理行情及成交文件。"
          },
          {
            en: "To request access, correction or deletion of member data, email chenpeihao1997@gmail.com from the address you used to sign in. Identify the request without sending card details or codes. To stop renewals, cancel separately in the billing portal. Signing out, clearing browser data or sending a deletion request does not cancel billing.",
            zh: "如需查询、更正或删除会员资料，请用登录邮箱向 chenpeihao1997@gmail.com 说明请求，无需发送卡号或验证码。停止续费请另行在账单门户取消订阅。退出登录、清除浏览器数据或发送删除申请都不会自动取消续费。"
          }
        ]
      },
      {
        heading: { en: "Cookies and analytics", zh: "Cookie 与分析" },
        paragraphs: [
          {
            en: "We use Umami for generic page categories and approved interaction counts. Before sending, the site removes private URL parameters, referrers, user-supplied titles and unapproved event fields. Cloudflare Web Analytics runs only on eligible public static pages, not the personalized app shell. Browser-local saved state is not included in these analytics payloads. On tool pages that read your numbers or files, we count only that the page was opened; what you enter or load there is not sent. Links you choose to share can contain portfolio settings and reach the hosting server when opened; this is not a promise of no network requests.",
            zh: "我们使用 Umami 统计通用页面类别及允许的交互计数。发送前，网站会移除私人网址参数、来源网址、用户提供的标题及未经允许的事件字段。Cloudflare Web Analytics 仅在符合条件的公开静态页面运行，不在个性化应用页面运行。浏览器本地保存的状态不包含在这些分析载荷中。在会读取你的数字或文件的工具页上，我们只统计页面被打开过，你输入或载入的内容不会发送。你主动分享的链接可能含有组合设置，打开时会到达托管服务器；这不表示网站不会发送任何网络请求。"
          }
        ]
      },
      {
        heading: { en: "Advertising", zh: "广告" },
        paragraphs: [
          {
            en: "Google AdSense code is limited to selected original research articles. If Google ads are served, third parties may place and read cookies in your browser or use web beacons, IP addresses or other identifiers. They may use this information for ad delivery, personalization where permitted, and measurement. Google explains its data use at https://policies.google.com/technologies/partner-sites and offers ad personalization controls at https://myadcenter.google.com/.",
            zh: "Google AdSense 代码仅用于指定的原创研究文章。若 Google 广告实际投放，第三方可能在你的浏览器中设置并读取 Cookie，或使用网络信标、IP 地址及其他标识符。相关信息可用于广告投放、在获准时提供个性化广告及衡量广告效果。Google 的数据使用说明位于 https://policies.google.com/technologies/partner-sites，广告个性化设置位于 https://myadcenter.google.com/。"
          },
          {
            en: "Some pages contain labeled affiliate links. The linked service applies its own privacy policy when you open its link or register. We may receive a commission if you sign up through an affiliate link. Affiliate arrangements do not affect rankings or results. Ko-fi opens when you choose the support link and processes any contribution under its own terms.",
            zh: "部分页面含有标明的推广链接。你打开链接或注册时，对方服务适用自己的隐私政策。如果你通过推广链接注册，我们可能收到佣金。推广关系不影响排名或结果。Ko-fi 在你主动点击支持链接时打开，并按其自身条款处理打赏。"
          }
        ]
      },
      {
        heading: { en: "Data sharing and retention", zh: "数据共享与保留" },
        paragraphs: [
          {
            en: "Analytics, newsletter and advertising services process information for the purposes described above. Their own policies govern how long they retain the information they receive. Links to external services can send a request directly to the destination site.",
            zh: "分析、周报和广告服务会按上述用途处理信息。各服务收到信息后的保留期限由其政策规定。访问外部服务的链接时，浏览器可能直接向目标站点发送请求。"
          }
        ]
      },
      {
        heading: { en: "Security and contact", zh: "安全与联系方式" },
        paragraphs: [
          {
            en: "We take reasonable steps to protect the site and its data, but no internet service is completely secure. If you have questions about this policy, contact chenpeihao1997@gmail.com.",
            zh: "我们会采取合理措施保护网站及其数据，但任何互联网服务都无法做到绝对安全。如果你对本政策有任何疑问，请联系 chenpeihao1997@gmail.com。"
          }
        ]
      }
    ]
  },
  terms: {
    title: { en: "Terms of Use", zh: "使用条款" },
    subtitle: {
      en: "Conditions for using the QuantArenas website and content.",
      zh: "使用 QuantArenas 网站及内容的相关条件。"
    },
    updated: "2026-01-13",
    sections: [
      {
        heading: { en: "Acceptance of terms", zh: "条款接受" },
        paragraphs: [
          {
            en: "By accessing QuantArenas, you agree to these Terms of Use and to all applicable laws and regulations. If you do not agree, please do not use the site.",
            zh: "访问 QuantArenas 即表示你同意遵守本使用条款以及所有适用法律法规。如不同意，请不要使用本站。"
          }
        ]
      },
      {
        heading: { en: "Research use only", zh: "仅供研究使用" },
        paragraphs: [
          {
            en: "All content is provided for informational, educational, and research purposes. The site does not provide investment advice, trading recommendations, or a guarantee of results. You are responsible for any decisions you make based on the information presented.",
            zh: "所有内容仅供信息获取、教育与研究之用。本站不提供投资建议、交易推荐，也不保证任何结果。你基于所展示信息作出的任何决策，均由你自行负责。"
          }
        ]
      },
      {
        heading: { en: "No warranties", zh: "不作任何保证" },
        paragraphs: [
          {
            en: "The site is provided on an as is basis without warranties of any kind. We do not guarantee accuracy, completeness, or availability. Historical performance does not guarantee future results.",
            zh: "本站按“现状”提供，不附带任何形式的保证。我们不保证内容的准确性、完整性或可用性。历史表现并不保证未来结果。"
          }
        ]
      },
      {
        heading: { en: "Intellectual property", zh: "知识产权" },
        paragraphs: [
          {
            en: "All text, design, and original research content on QuantArenas is owned by the site operator unless otherwise noted. You may share links to the site, but you may not copy or redistribute substantial portions of the content without permission.",
            zh: "除非另有说明，QuantArenas 上的所有文本、设计与原创研究内容均归网站运营方所有。你可以分享本站链接，但未经许可，不得复制或重新分发内容中的实质性部分。"
          }
        ]
      },
      {
        heading: { en: "Third party data", zh: "第三方数据" },
        paragraphs: [
          {
            en: "Some data and libraries are provided by third parties such as yfinance and public market data sources. Their terms may apply in addition to these terms.",
            zh: "部分数据与库由第三方提供，例如 yfinance 及公共市场数据源。除本条款外，这些第三方自身的使用条款也可能适用。"
          }
        ]
      },
      {
        heading: { en: "Limitation of liability", zh: "责任限制" },
        paragraphs: [
          {
            en: "QuantArenas will not be liable for any direct or indirect losses arising from the use of this site, including lost profits or trading losses. Use the site at your own risk.",
            zh: "对于因使用本站而产生的任何直接或间接损失，包括利润损失或交易亏损，QuantArenas 概不承担责任。使用本站风险自负。"
          }
        ]
      },
      {
        heading: { en: "Changes", zh: "条款变更" },
        paragraphs: [
          {
            en: "We may update these terms from time to time. Continued use of the site after changes means you accept the updated terms.",
            zh: "我们可能会不时更新这些条款。条款变更后继续使用本站，即表示你接受更新后的内容。"
          }
        ]
      }
    ]
  }
};

const FAQ_ITEMS = [
  {
    question: { en: "Is this financial advice?", zh: "这是否构成金融建议？" },
    answer: {
      en: "No. QuantArenas is a research platform. It does not provide personalized advice or recommendations, and it should not be used as the sole basis for investment decisions.",
      zh: "不是。QuantArenas 是一个研究平台。它不提供个性化建议或推荐，也不应被作为投资决策的唯一依据。"
    }
  },
  {
    question: { en: "Can I auto trade these strategies?", zh: "我可以将这些策略用于自动交易吗？" },
    answer: {
      en: "The strategies are research models and are not production ready trading systems. If you choose to implement them, you are responsible for execution, risk controls, and compliance with your broker or jurisdiction.",
      zh: "这些策略属于研究模型，并非可直接投产的交易系统。如果你选择自行实现，你需要自行负责执行、风控以及符合你的券商要求和所在司法辖区的合规规定。"
    }
  },
  {
    question: { en: "How often are rankings updated?", zh: "排名多久更新一次？" },
    answer: {
      en: "Rankings are refreshed when data and strategy runs are updated. The site is designed for daily refreshes, and the changelog records when scoring logic or strategy sets change.",
      zh: "当数据与策略运行结果更新时，排名也会随之刷新。本站按日更新进行设计，更新日志会记录评分逻辑或策略集合发生变化的时间点。"
    }
  },
  {
    question: { en: "Why do strategies fail or underperform?", zh: "为什么策略会失效或表现不佳？" },
    answer: {
      en: "Strategies can fail because market regimes change, transaction costs are higher than expected, or the original edge was overfit to a specific period. QuantArenas highlights these risks but cannot eliminate them.",
      zh: "策略可能因市场环境变化、交易成本高于预期，或原始优势仅对某一特定时期过拟合而失效。QuantArenas 会提示这些风险，但无法消除它们。"
    }
  },
  {
    question: { en: "Where does the data come from?", zh: "数据来自哪里？" },
    answer: {
      en: "Historical data is collected from public sources using the yfinance interface. The site focuses on daily adjusted close series and does not use proprietary feeds.",
      zh: "历史数据通过 yfinance 接口从公共来源采集。本站主要使用日度复权收盘价序列，不使用专有行情源。"
    }
  },
  {
    question: { en: "Do results include transaction costs?", zh: "结果是否包含交易成本？" },
    answer: {
      en: "No. The baseline results are frictionless to keep comparisons consistent. High turnover strategies will likely perform worse in live trading once costs are applied.",
      zh: "不包含。基准结果假设无摩擦成本，以保持比较的一致性。高换手策略在计入成本后，实盘表现很可能会更差。"
    }
  },
  {
    question: { en: "How can I suggest a strategy?", zh: "我如何推荐一个策略？" },
    answer: {
      en: "Email chenpeihao1997@gmail.com with the strategy name, a short description, and any references.",
      zh: "请发送邮件至 chenpeihao1997@gmail.com，并附上策略名称、简要说明以及相关参考资料。"
    }
  }
];

const RESEARCH_INDEX = {
  title: { en: "Research", zh: "研究" },
  intro: {
    en: "QuantArenas research articles explain strategy logic, market fit, and failure modes in long form. These pages are designed for reading, not for live execution.",
    zh: "QuantArenas 的研究文章以长文形式解释策略逻辑、市场适配性与失效模式。这些页面面向阅读与研究，而非实时执行。"
  },
  note: {
    en: "Each article includes narrative interpretation, a figure, and a discussion of risks to help you understand when a strategy is likely to break.",
    zh: "每篇文章都包含叙述性解读、一幅示意图以及风险讨论，帮助你理解策略在何种情况下更可能失效。"
  }
};

const RESEARCH_ARTICLES = [
  {
    "slug": "strategy-ranking-window-sensitivity",
    "title": {
      "en": "How much do strategy rankings change when you switch from one year to five?",
      "zh": "把一年回测切换到五年，策略排名会变多少？"
    },
    "summary": {
      "en": "Across ten markets, 33 of 100 one-year Sharpe top-ten places also appeared in the five-year top ten. See the matched cohorts, the most and least consistent markets, and how to reproduce the results.",
      "zh": "对照十个市场的一年期与五年期夏普排名，一年期前十的 100 个席位中，有 33 个也进入五年期前十。文章列出同组策略、差异最大的市场及复算方法。"
    },
    "date": "2026-12-02",
    "dataAsOf": "2026-12-01",
    "readTime": "5 min read",
    "category": "Backtest interpretation",
    "featured": true,
    "homeFeaturedOrder": 0,
    "tags": [
      "Rankings",
      "Sharpe ratio",
      "Lookback windows",
      "Reproducibility"
    ],
    "sections": [
      {
        "heading": {
          "en": "A leaderboard depends on its lookback",
          "zh": "榜单的结果随回看窗口而变"
        },
        "paragraphs": [
          {
            "en": "We compared the one-year and five-year published Sharpe ratios for 511 strategy–market pairs across ten markets, using a fixed snapshot through December 1, 2026. Within each market, the same strategies entered both ranks. Across the ten one-year top-ten lists, 33 of 100 places were also in their market's five-year top ten. Strategies appearing on multiple markets count once per market.",
            "zh": "我们用截至 2026 年 12 月 1 日的固定发布快照，比较十个市场共 511 个策略与市场组合的一年期和五年期夏普比率。每个市场的两张榜单都使用同一组策略。十个市场的一年期前十共有 100 个席位，其中 33 个也进入各自市场的五年期前十。同一策略出现在不同市场时，按市场分别计数。"
          },
          {
            "en": "Only DBA retained the same top-ranked strategy, SEAS-01 (Monthly Seasonality). That is a statement about this snapshot and its ranking metric.",
            "zh": "只有 DBA 的榜首相同，都是 SEAS-01（月度季节性）。这个结果只描述本期数据和所用指标。"
          }
        ]
      },
      {
        "heading": {
          "en": "Ten markets, ten separate rankings",
          "zh": "十个市场分别排名"
        },
        "paragraphs": [
          {
            "en": "Spearman rank correlation summarizes how closely the entire order agrees across windows. A value near +1 indicates similar ordering and a value near zero indicates weak agreement. The last column counts the shared members of the two top tens.",
            "zh": "Spearman 秩相关系数衡量两个窗口下整体排序的一致性。接近 +1 表示排序相近，接近零表示一致性较弱。末列统计两张榜单共同进入前十的策略数。"
          },
          {
            "en": {
              "type": "table",
              "caption": "The two windows share the same strategy cohort within each market.",
              "headers": [
                "Market",
                "Strategies",
                "Rank correlation",
                "Shared top 10"
              ],
              "rows": [
                [
                  "BTC-USD",
                  "52",
                  "0.20",
                  "3/10"
                ],
                [
                  "DBA",
                  "52",
                  "0.19",
                  "4/10"
                ],
                [
                  "DBC",
                  "54",
                  "0.38",
                  "3/10"
                ],
                [
                  "ETH-USD",
                  "51",
                  "0.41",
                  "3/10"
                ],
                [
                  "EURUSD=X",
                  "50",
                  "0.15",
                  "2/10"
                ],
                [
                  "GLD",
                  "54",
                  "0.45",
                  "5/10"
                ],
                [
                  "SLV",
                  "52",
                  "0.74",
                  "5/10"
                ],
                [
                  "SPY",
                  "51",
                  "0.10",
                  "3/10"
                ],
                [
                  "UNG",
                  "45",
                  "0.44",
                  "4/10"
                ],
                [
                  "USO",
                  "50",
                  "-0.03",
                  "1/10"
                ]
              ],
              "scrollHint": "Swipe or use the arrow keys on the table to see every column."
            },
            "zh": {
              "type": "table",
              "caption": "在每个市场内，两种窗口使用完全相同的策略组。",
              "headers": [
                "市场",
                "策略数",
                "秩相关系数",
                "共同前十"
              ],
              "rows": [
                [
                  "BTC-USD",
                  "52",
                  "0.20",
                  "3/10"
                ],
                [
                  "DBA",
                  "52",
                  "0.19",
                  "4/10"
                ],
                [
                  "DBC",
                  "54",
                  "0.38",
                  "3/10"
                ],
                [
                  "ETH-USD",
                  "51",
                  "0.41",
                  "3/10"
                ],
                [
                  "EURUSD=X",
                  "50",
                  "0.15",
                  "2/10"
                ],
                [
                  "GLD",
                  "54",
                  "0.45",
                  "5/10"
                ],
                [
                  "SLV",
                  "52",
                  "0.74",
                  "5/10"
                ],
                [
                  "SPY",
                  "51",
                  "0.10",
                  "3/10"
                ],
                [
                  "UNG",
                  "45",
                  "0.44",
                  "4/10"
                ],
                [
                  "USO",
                  "50",
                  "-0.03",
                  "1/10"
                ]
              ],
              "scrollHint": "滑动表格或聚焦后使用方向键查看所有列。"
            }
          },
          {
            "en": "Silver (SLV) had the highest rank agreement in the snapshot (ρ = 0.74), with 5 out of ten top places shared. Oil (USO) showed the lowest (ρ = -0.03), with just 1 shared place. A market with stronger agreement can still have material changes near the top.",
            "zh": "白银（SLV）的排序一致性最高（ρ = 0.74），前十重合 5 个席位。原油（USO）最低（ρ = -0.03），只有 1 个席位重合。即使整体排序相近，榜首附近仍可能有明显变化。"
          }
        ]
      },
      {
        "heading": {
          "en": "Two examples to inspect",
          "zh": "两个可以自己核对的例子"
        },
        "paragraphs": [
          {
            "en": "On SPY, MR-12 (Money Flow Index Reversion) had the highest one-year Sharpe (1.61). Its five-year Sharpe was 0.56 and it ranked 25th out of 51 matched strategies at that horizon. The five-year leader, MR-06, was third on the one-year list.",
            "zh": "在 SPY 上，MR-12（资金流量指数均值回归）的一年期夏普最高，为 1.61。它的五年期夏普为 0.56，在 51 个符合两窗口条件的策略中排第 25。五年期榜首 MR-06 在一年期排第三。"
          },
          {
            "en": "On EUR/USD, TREND-14 (Linear Regression Channel) was first over one year with Sharpe 1.36. It was 42nd out of 50 over five years, with Sharpe -0.29. On the comparison tool, hold the market and strategies fixed and change the window to inspect such shifts yourself.",
            "zh": "在欧元兑美元市场，TREND-14（线性回归通道）的一年期夏普为 1.36，位列第一。五年期夏普为 -0.29，在 50 个策略中排第 42。使用策略对比工具时，可以固定市场和策略，只换窗口来观察这类差异。"
          },
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "href": "/compare/",
                  "label": "Open strategy comparison"
                },
                {
                  "href": "/arena/",
                  "label": "See the relevant market windows in the Arena"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "href": "/zh/compare/",
                  "label": "打开策略对比"
                },
                {
                  "href": "/zh/arena/",
                  "label": "查看竞技场的市场及窗口"
                }
              ]
            }
          }
        ]
      },
      {
        "heading": {
          "en": "How the comparison was made",
          "zh": "这次比较怎么做"
        },
        "paragraphs": [
          {
            "en": "The dated publication supplies 560 single-market candidate pairs before the window checks, 56 per market. Portfolio-mode rules were excluded. A pair entered the analysis only if both published windows had a finite Sharpe and were eligible for the site's scoring. Thus a rule missing from one window was removed from both within that market. The resulting per-market cohort sizes range from 45 to 54.",
            "zh": "在窗口筛选前，这期发布数据有 560 个单市场候选组合，每个市场 56 个。组合策略不纳入。一个策略与市场组合须同时满足两个窗口都有可用的夏普数值，且两个窗口都符合站内评分条件，才能纳入分析。因此，缺少任一窗口数据的策略从该市场的两张表同时移除。各市场最终纳入的策略数为 45 至 54 个。"
          },
          {
            "en": "We ranked the published baseline Sharpe values, before applying the separate trading-cost scenarios. Tied values receive average ranks for Spearman correlation. The top-ten lists resolve an exact tie by strategy ID so each list contains ten members. Each window ends at the same observation date. The one-year period is nested inside the five-year period, so this comparison is descriptive and cannot estimate who will lead next year.",
            "zh": "我们按已发布的基准夏普值排序，未套用另行提供的交易成本情景。计算 Spearman 秩相关时，并列值使用平均名次。生成前十名单时，完全相同的数值按策略 ID 排序，保证每张名单恰好十项。两个窗口的观测截止日相同，一年期包含在五年期内，因此这是一项描述性对照，无法据此估计明年的榜首。"
          },
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "href": "/methodology/",
                  "label": "Read the backtest methodology"
                },
                {
                  "href": "/costs/",
                  "label": "Check how fee assumptions affect strategy results"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "href": "/zh/methodology/",
                  "label": "阅读回测方法论"
                },
                {
                  "href": "/zh/costs/",
                  "label": "查看费用假设对策略结果的影响"
                }
              ]
            }
          }
        ]
      },
      {
        "heading": {
          "en": "Reproduce the table",
          "zh": "复算表格"
        },
        "paragraphs": [
          {
            "en": "The frozen snapshot contains the strategy IDs, the two published Sharpe ratios for each included row, the underlying market dates, and source fingerprints. It comes from public commit f2c120a9ac65d9171278ce7f82f848a9085dfbcf. The replay script uses only Python's standard library and calculates the cohorts, ranks, overlap and correlations directly from these rows.",
            "zh": "固定快照记录纳入分析的策略 ID、两个窗口的已发布夏普比率、各市场的观测日期和来源指纹，来自公开提交 f2c120a9ac65d9171278ce7f82f848a9085dfbcf。复算脚本仅使用 Python 标准库，从这些记录计算策略组、名次、前十重合度和秩相关系数。"
          },
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "href": "/data/research/strategy-ranking-window-sensitivity/snapshot.json",
                  "label": "Download the frozen observation snapshot"
                },
                {
                  "href": "/data/research/strategy-ranking-window-sensitivity/replay.py",
                  "label": "Download the Python replay"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "href": "/data/research/strategy-ranking-window-sensitivity/snapshot.json",
                  "label": "下载固定观测快照"
                },
                {
                  "href": "/data/research/strategy-ranking-window-sensitivity/replay.py",
                  "label": "下载 Python 复算脚本"
                }
              ]
            }
          },
          {
            "en": {
              "type": "code",
              "text": "python replay.py"
            },
            "zh": {
              "type": "code",
              "text": "python replay.py"
            }
          },
          {
            "en": "For an input-level check, retrieve performance.json and strategies.json using the pinned links in the snapshot's source.files section. Save those byte-exact downloads together and run the command below. The optional source check verifies both SHA-256 fingerprints and that the frozen rows match the full published inputs.",
            "zh": "如果要检查数据来源，可通过快照中 source.files 的固定链接下载 performance.json 和 strategies.json。将原始下载文件放到同一文件夹，然后运行以下命令。此检查会比对两份输入的 SHA-256 指纹，并确认固定快照中的记录与已发布输入一致。"
          },
          {
            "en": {
              "type": "code",
              "text": "python replay.py --source-dir ./pinned-data"
            },
            "zh": {
              "type": "code",
              "text": "python replay.py --source-dir ./pinned-data"
            }
          }
        ]
      }
    ]
  },
  {
    "slug": "ea-17774-trailing-stop-tick-replay",
    "title": {
      "en": "Can a broker’s trailing-stop rule change a backtest? EA-17774 on October EUR/USD ticks",
      "zh": "券商的移动止损规则会改变回测吗？EA-17774 的十月 EUR/USD 逐笔重放"
    },
    "summary": {
      "en": "Two simulations used the same 1.59 million EUR/USD quotes and changed one order-modification rule. Both closed eight positions. The tighter rule produced six stop exits and two target exits, compared with seven and one under the other rule.",
      "zh": "两次模拟使用同样的 159 万条 EUR/USD 报价，只改了一条订单修改规则。两次都平仓 8 笔。严格规则下止损 6 笔、止盈 2 笔，另一种规则下分别为 7 笔和 1 笔。"
    },
    "date": "2026-12-01",
    "dataAsOf": "2026-10-30",
    "readTime": "5 min read",
    "category": "Execution Research",
    "featured": true,
    "homeFeaturedOrder": 1,
    "tags": [
      "MetaTrader 5",
      "EUR/USD",
      "Execution",
      "Reproducibility"
    ],
    "sections": [
      {
        "heading": {
          "en": "The test",
          "zh": "实验设计"
        },
        "paragraphs": [
          {
            "en": "Quant Arena examined Nevalyashka3_1, listed as EA-17774 in the MQL5 CodeBase. While a position is open, the EA can move its stop as price moves in its favor. Its source does not use the result of the stop-modification call to undo the sizing adjustment it may make on that tick. An execution model therefore needs an explicit rule for handling a refused amendment.",
            "zh": "Quant Arena 研究了 MQL5 CodeBase 中编号为 EA-17774 的 Nevalyashka3_1。开仓后，价格往有利方向移动时，EA 可以调整止损。源代码在那次报价上可能调整下单手数，修改止损被拒绝时也没有根据返回结果把手数改回去。因此执行模型需要明确如何处理修改失败。"
          },
          {
            "en": "We held the quotes, starting account and strategy logic fixed. The first model accepted a trailing-stop amendment even if the unchanged target was already within 20 price points of the current executable quote. The second checked that distance and refused the amendment when it was below 20 points. A five-decimal EUR/USD price point in this model is 0.00001.",
            "zh": "两次模拟使用同一组报价、初始账户和策略逻辑。第一种模型允许修改止损，即使原止盈价距当前可成交报价已经不足 20 点。第二种模型检查这个距离，少于 20 点就拒绝修改。这里用的是五位小数的 EUR/USD 报价，1 点为 0.00001。"
          }
        ]
      },
      {
        "heading": {
          "en": "Quotes and execution assumptions",
          "zh": "报价与执行假设"
        },
        "paragraphs": [
          {
            "en": "The source was Dukascopy historical EUR/USD bid and ask quotes. We checked 525 active hours and 1,813,285 quote records. Each hour’s bid open, high, low and close matched the provider’s hourly series. The first 48 active hours were reserved as pre-window data. The scored interval started at 00:00 UTC on October 5, 2026, and ended before 21:00 UTC on October 30, 2026. It used 1,588,245 quotes.",
            "zh": "数据来自 Dukascopy 的 EUR/USD 历史买卖报价。我们核验了 525 个活跃小时、1,813,285 条报价。逐笔重建的每根买价小时线开、高、低、收都和提供方的小时线对应。前 48 个活跃小时留作窗口前数据。计分区间从 2026 年 10 月 5 日 00:00 UTC 到 10 月 30 日 21:00 UTC（不含），纳入 1,588,245 条报价。"
          },
          {
            "en": "The offline model starts with USD 10,000 and 1:100 leverage on a simulated hedging account. A buy opens at the ask and a sell at the bid. Stop exits use the executable quote. Target exits use the target price when the quote reaches it. The model assumes immediate full fills and omits fees and swaps. It replays the reported spread but does not simulate liquidity or trade-server behavior.",
            "zh": "离线模型使用模拟对冲账户，初始资金 10,000 美元，杠杆 1:100。做多按卖价开仓，做空按买价开仓。止损按可成交一侧报价退出，止盈在报价到达目标时按目标价退出。模型假设立即全部成交，不扣佣金和隔夜费。模拟保留原始报价的买卖价差，没有模拟流动性或服务器行为。"
          }
        ]
      },
      {
        "heading": {
          "en": "One execution assumption changed the exit mix",
          "zh": "一条执行假设改变了退出分布"
        },
        "paragraphs": [
          {
            "en": {
              "type": "table",
              "caption": "EA-17774 simulated events, October 2026 EUR/USD",
              "headers": [
                "Rule on stop amendments",
                "Entries",
                "Exits",
                "Stops",
                "Targets",
                "Accepted updates",
                "Rejected updates"
              ],
              "rows": [
                [
                  "Allow the unchanged target",
                  "9",
                  "8",
                  "7",
                  "1",
                  "27",
                  "0"
                ],
                [
                  "Check the 20-point distance",
                  "9",
                  "8",
                  "6",
                  "2",
                  "31",
                  "79"
                ]
              ]
            },
            "zh": {
              "type": "table",
              "caption": "EA-17774 模拟事件统计，2026 年 10 月 EUR/USD",
              "headers": [
                "止损修改规则",
                "开仓",
                "平仓",
                "止损",
                "止盈",
                "修改成功",
                "修改被拒"
              ],
              "rows": [
                [
                  "允许保持原止盈价",
                  "9",
                  "8",
                  "7",
                  "1",
                  "27",
                  "0"
                ],
                [
                  "检查止盈价的 20 点距离",
                  "9",
                  "8",
                  "6",
                  "2",
                  "31",
                  "79"
                ]
              ]
            }
          },
          {
            "en": "Both simulations had one remaining open position. The strict rule rejected 79 requests, and later ticks followed a different path with the retained stop. The two runs no longer visited all the same positions and prices, so the stricter run could still record more accepted updates overall. An exit classified as a stop can also be above the entry price after the stop has trailed. The count of stop exits cannot stand in for the number of losing trades.",
            "zh": "两次模拟结束时都还有一个未平仓头寸。严格规则下有 79 次修改请求被拒，旧止损继续有效，后续报价触发的路径随之变化。因为两次模拟的后续头寸与价格路径出现差异，严格版本仍可能累计更多成功的修改。移动止损也可能在盈利区间触发，因此止损退出次数不能当作亏损笔数。"
          }
        ]
      },
      {
        "heading": {
          "en": "Reproduce the two runs",
          "zh": "复现两次模拟"
        },
        "paragraphs": [
          {
            "en": "Save both files below in the same directory. With Python 3.10 or newer, run the command from that directory. The first command uses saved original hourly files. The second downloads missing hours directly from Dukascopy. If the provider rate-limits the download, run it later with the same quote directory to reuse the verified hours. The manifest lists each compressed hour’s SHA-256 digest and identifies the exact MQL5 source archive used for this review.",
            "zh": "把下面两个文件保存到同一目录，在该目录使用 Python 3.10 或更新版本运行命令。第一行使用已经保存的原始小时文件。第二行会从 Dukascopy 下载缺少的小时文件。若遇到限流，可稍后用同一个报价目录重新运行，已核验的小时文件会继续使用。清单提供每小时压缩文件的 SHA-256 校验值，以及本次研究所用 MQL5 源码归档的指纹。"
          },
          {
            "en": {
              "type": "code",
              "text": "python replay.py --quotes eurusd-quotes\npython replay.py --quotes eurusd-quotes --fetch-missing"
            },
            "zh": {
              "type": "code",
              "text": "python replay.py --quotes eurusd-quotes\npython replay.py --quotes eurusd-quotes --fetch-missing"
            }
          },
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "href": "/data/research/ea-17774/replay.py",
                  "label": "Download the Python replay"
                },
                {
                  "href": "/data/research/ea-17774/manifest.json",
                  "label": "Download the input and result manifest"
                },
                {
                  "href": "/ea-pages/EA-17774.html",
                  "label": "Read the EA source review"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "href": "/data/research/ea-17774/replay.py",
                  "label": "下载 Python 重放程序"
                },
                {
                  "href": "/data/research/ea-17774/manifest.json",
                  "label": "下载输入及结果清单"
                },
                {
                  "href": "/ea-pages/zh/EA-17774.html",
                  "label": "查看 EA 源码审阅"
                }
              ]
            }
          },
          {
            "en": "The replay verifies the original file fingerprints and checks both event-ledger hashes against the manifest. Each branch also repeats the first 790,285 scored quotes separately and checks that its entry, exit and trailing-stop events agree with that prefix of the full run.",
            "zh": "重放程序会校验原始文件指纹，并逐一比对两种执行模型的事件账本哈希。每种模型还会单独重跑最前面的 790,285 条计分报价，确认开仓、平仓和移动止损事件与完整运行的同期记录一致。"
          }
        ]
      },
      {
        "heading": {
          "en": "What a broker test still needs to confirm",
          "zh": "券商环境仍需核验的项目"
        },
        "paragraphs": [
          {
            "en": "This one-month replay isolates the effect of an order-modification rule under two explicit models. A MetaTrader comparison would need the same source version and quote window, the broker’s contract specifications and stop rules, and trade logs that capture modification requests and return codes. Until that comparison exists, the results are simulated execution diagnostics and remain outside the EA performance ranking.",
            "zh": "这次单月重放只比较了两种明确执行模型中，一条订单修改规则所造成的差异。若要与 MetaTrader 实测比较，需要匹配源码版本和报价窗口，确认券商的合约规格及止损规则，再取得能记录修改请求和返回代码的交易日志。现有结果用于分析模拟执行差异，暂不纳入 EA 业绩排行。"
          }
        ]
      }
    ]
  },
  {
    "slug": "trading-costs-backtest-impact",
    "title": {
      "en": "Legacy cost approximation — superseded by exact recorded replay",
      "zh": "旧版成本近似——已由精确记录回放取代"
    },
    "summary": {
      "en": "Previously scheduled annualized-turnover approximation, replaced here by a current supersession note. Its old 576-result claims were not replayed by the frozen 72-scenario study and must not be read as current exact cost results.",
      "zh": "原定未来发布的年化换手成本近似，现以当前方法替代说明取代；其中旧版 576 项结果并未由固定 72 情景研究回放验证，不能当作当前精确成本结果。"
    },
    "date": "2026-11-07",
    "readTime": "3 min read",
    "category": "Legacy methodology",
    "featured": false,
    "tags": [
      "Costs",
      "Turnover",
      "Slippage"
    ],
    "sections": [
      {
        "heading": {
          "en": "Supersession note dated 7 November 2026",
          "zh": "方法替代说明：2026 年 11 月 7 日"
        },
        "paragraphs": [
          {
            "en": "The material below is retained from a previously scheduled draft using an annualized cost subtraction. It is not the current synthetic-exposure-cost-v1 daily replay, and its old figures have not been independently reproduced for the new series. References below to the slider, supported rates and all strategies being walk-forward optimized are legacy statements, not current claims. The prior 2027-01-26 date was an editorial publication schedule. We intentionally replace that scheduled approximation article with this current supersession note; the date above belongs to this note and does not imply the earlier draft had already been published.",
            "zh": "下文保留自原定未来发布、采用年化成本直接扣减的旧稿，不是当前 synthetic-exposure-cost-v1 逐日回放；旧数字未在新系列中独立复现。下文涉及滑块、支持费率及全部策略均滚动优化的说法均属旧表述，不是当前声明。原日期 2027-01-26 是编辑发布排期。现主动将该排期中的近似算法文章替换为本次方法替代说明；上方日期属于当前说明，不表示旧稿曾经发布。"
          },
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "href": "/research/exact-cost-sensitivity-frozen-pilots/",
                  "label": "Read the exact frozen cost study"
                },
                {
                  "href": "/research/cross-market-descriptive-stability/",
                  "label": "Read the separate cross-market study"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "href": "/zh/research/exact-cost-sensitivity-frozen-pilots/",
                  "label": "阅读精确固定成本研究"
                },
                {
                  "href": "/zh/research/cross-market-descriptive-stability/",
                  "label": "阅读独立跨市场研究"
                }
              ]
            }
          }
        ]
      },
      {
        "heading": {
          "en": "The test",
          "zh": "测试方式"
        },
        "paragraphs": [
          {
            "en": "We took all 576 strategy-and-market results over the five years to 3 November 2026: 72 strategies on up to 10 markets, all with walk-forward optimization. For each one we estimate the cost of trading from its turnover: every time the position changes by 100% of the account, we charge 10 basis points (0.10%). That covers commission, the bid-ask spread and some slippage, a middle-of-the-road figure for a retail trader. Large ETFs and major currency pairs can be cheaper; crypto and thinner markets usually cost more.",
            "zh": "我们取了截至 2026 年 11 月 3 日近五年的全部 576 个“策略 × 市场”结果：72 个策略，最多 10 个市场，全部用滚动前推优化。每个结果按换手估算交易成本：仓位每变动相当于账户 100% 的金额，就收 10 个基点（0.10%）。这包括佣金、买卖价差和一部分滑点，对个人交易者来说是个中间水平。大型 ETF 和主要货币对可能更便宜，加密货币和流动性差的市场通常更贵。"
          },
          {
            "en": "The cost is subtracted from the annual return. This is an approximation, but a close one at these sizes, and the same one the cost slider on every strategy page uses.",
            "zh": "成本直接从年化收益里减掉。这是近似算法，但在这个量级上误差很小，和每个策略页面上的成本滑块用的是同一种算法。"
          }
        ]
      },
      {
        "heading": {
          "en": "The typical cost: 1.2 points a year",
          "zh": "典型成本：每年 1.2 个百分点"
        },
        "paragraphs": [
          {
            "en": "The median result changed position 82 times in five years and paid about **1.2 percentage points a year** at 10 basis points. One in ten paid 2.9 points or more, and the busiest paid 6.8.",
            "zh": "中位数结果五年里调整了 82 次仓位，按 10 个基点算，每年大约要付 **1.2 个百分点**。十分之一的结果每年要付 2.9 个百分点以上，交易最频繁的要付 6.8 个百分点。"
          },
          {
            "en": "That sounds small, but most strategy returns are small too. Among the 340 results that made more than 1% a year, the cost took a median of **20%** of the return. For 60 of them (18%) it took half or more.",
            "zh": "听起来不多，但大多数策略的收益本来也不高。在年化超过 1% 的 340 个结果里，成本吃掉的收益中位数是 **20%**；其中 60 个（18%）被吃掉一半甚至更多。"
          }
        ]
      },
      {
        "heading": {
          "en": "Profitable results that stop being profitable",
          "zh": "赚钱的结果变得不赚钱"
        },
        "paragraphs": [
          {
            "en": "380 of the 576 results had a positive annual return before costs. Charging for trading turned some of them into losers:",
            "zh": "576 个结果里有 380 个扣成本前年化为正。算上交易成本后，一部分变成了亏损："
          },
          {
            "en": [
              "At 5 basis points: 34 became flat or negative",
              "At 10 basis points: 53",
              "At 20 basis points: 94",
              "At 30 basis points: 149, nearly two in five"
            ],
            "zh": [
              "5 个基点：34 个变成不赚或亏钱",
              "10 个基点：53 个",
              "20 个基点：94 个",
              "30 个基点：149 个，接近五分之二"
            ]
          },
          {
            "en": "The same happens to the results that look best. Before costs, 195 results beat simply holding the market over five years. After 10 basis points 163 still did, after 20 basis points 145, and after 30 basis points 129. On the S&P 500 the bar was already high: 2 of 62 strategies beat holding the index before costs, and only one after.",
            "zh": "看起来最好的那些结果也一样。扣成本前，有 195 个结果五年下来跑赢了直接持有；扣 10 个基点后还剩 163 个，20 个基点 145 个，30 个基点 129 个。标普 500 上门槛本来就高：扣成本前 62 个策略只有 2 个跑赢持有指数，扣成本后只剩 1 个。"
          }
        ]
      },
      {
        "heading": {
          "en": "Who pays the most",
          "zh": "谁付得最多"
        },
        "paragraphs": [
          {
            "en": "Cost depends almost entirely on how often a strategy trades. A few examples on the S&P 500 over five years:",
            "zh": "成本几乎完全取决于交易频率。看几个标普 500 上近五年的例子："
          },
          {
            "en": [
              "**TREND-17 Chandelier Exit** made 6.1% a year before costs from 119 position changes, about 3.8% after",
              "**MR-16 Connors RSI** made 7.9% a year from 152 changes, about 4.8% after",
              "**HMA-01 HMA Crossover** was already flat before costs (−0.1%) and lost about 3.9% a year after",
              "**TREND-10 Ichimoku Cloud** traded 59 times and kept 5.3% of its 6.5%"
            ],
            "zh": [
              "**TREND-17 吊灯止损**：仓位调整 119 次，扣成本前年化 6.1%，扣后约 3.8%",
              "**MR-16 康纳斯 RSI**：调整 152 次，年化 7.9%，扣后约 4.8%",
              "**HMA-01 HMA 交叉**：扣成本前就基本持平（−0.1%），扣后每年亏约 3.9%",
              "**TREND-10 一目均衡表**：只交易了 59 次，6.5% 的年化里保住了 5.3%"
            ]
          },
          {
            "en": "By family, volatility strategies traded the most (a median of 151 position changes in five years) and paid 1.7 points a year. Regime strategies paid 2.2. Trend and mean-reversion strategies paid about 1.2 each, but that hurts mean reversion far more: its median result made only 0.8% a year, so the cost was larger than the return. The cheapest strategies to run were slow allocation rules such as dual momentum and asset-class rotation, which change position only a few times a year.",
            "zh": "按类别看，波动率策略交易最频繁（五年调整仓位中位数 151 次），每年成本 1.7 个百分点；市场状态类 2.2 个百分点。趋势和均值回归都是 1.2 个百分点左右，但对均值回归伤害大得多：它的中位数结果年化只有 0.8%，成本比收益还高。运行成本最低的是双动量、资产类别轮动这类慢速配置规则，一年只调整几次仓位。"
          }
        ]
      },
      {
        "heading": {
          "en": "What to take from it",
          "zh": "结论"
        },
        "paragraphs": [
          {
            "en": [
              "Read every backtest as \"before costs\" unless it says otherwise, and check how often the strategy trades.",
              "At 10 basis points, a strategy that changes position about 30 times a year needs roughly 3 points of extra return just to break even with a version that never trades.",
              "Fast strategies on small edges are the first to disappear. Slow strategies with larger edges survive costs best.",
              "Use your own numbers. Every strategy page has a cost slider from 0 to 50 basis points."
            ],
            "zh": [
              "除非特别说明，所有回测都要当成“扣成本前”来看，并且留意策略交易有多频繁。",
              "按 10 个基点算，一年调整 30 次左右仓位的策略，每年要多赚大约 3 个百分点，才能和不交易的版本打平。",
              "靠微薄优势、交易又快的策略最先消失；交易慢、优势大的策略最扛得住成本。",
              "用你自己的成本去算。每个策略页面都有 0 到 50 个基点的成本滑块。"
            ]
          },
          {
            "en": "These are backtests, not investment advice.",
            "zh": "以上都是回测结果，不构成投资建议。"
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-03",
    "updated": "2026-11-07"
  },
  {
    "slug": "walk-forward-out-of-sample-decay",
    "title": {
      "en": "How Much of a Backtest Survives Out of Sample? Walk-Forward Results for 63 Strategies",
      "zh": "回测到了样本外还剩多少？63 个策略的滚动前推检验"
    },
    "summary": {
      "en": "We re-tuned 63 strategies on 10 markets every six months for up to 14 years and then traded the chosen settings on data they had never seen. The median Sharpe ratio fell from 0.32 on the training data to 0.19 out of sample. Trend and momentum strategies kept almost all of their edge; mean reversion lost nearly all of it. Re-tuning beat simply keeping the default settings only half the time, and the best predictor of a strategy that holds up was a parameter grid where every setting worked.",
      "zh": "我们让 63 个策略在 10 个市场上每六个月重新调一次参数，最长跑了 14 年，每次都拿选出的参数去交易它们从没见过的数据。夏普中位数从训练期的 0.32 降到了样本外的 0.19。趋势和动量策略几乎保住了全部优势，均值回归则几乎全丢了。重新调参只有一半的时候比一直用默认参数好；最能预示策略经得住考验的，是参数网格里每一组参数都有效。"
    },
    "date": "2099-12-31",
    "readTime": "4 min read",
    "category": "Methodology",
    "featured": false,
    "tags": [
      "Walk-Forward",
      "Overfitting",
      "Robustness"
    ],
    "sections": [
      {
        "heading": {
          "en": "The test",
          "zh": "测试方式"
        },
        "paragraphs": [
          {
            "en": "Quant Arena runs every strategy with walk-forward optimization. For each strategy and market we take three years of daily data, try up to nine parameter settings, keep the one that scored best, and trade it for the next six months. Then the window moves forward six months and the process repeats, typically 28 times, from January 2013 to November 2026 (bitcoin from 2017, ether from 2020).",
            "zh": "Quant Arena 上的每个策略都用滚动前推优化回测。对每个策略和市场，我们取 3 年日线数据，试最多 9 组参数，留下得分最高的一组，用它交易接下来的 6 个月；然后窗口往前挪 6 个月，再重复一遍。一般要重复 28 次，从 2013 年 1 月一直到 2026 年 11 月（比特币从 2017 年、以太坊从 2020 年开始）。"
          },
          {
            "en": "That gives two numbers for every strategy and market. The in-sample Sharpe ratio is what the chosen settings achieved on the three years they were picked on, averaged over all the re-fits. The out-of-sample Sharpe ratio is what the strategy earned in the six-month periods that followed, stitched together. This study covers the 486 strategy-and-market pairs with something to tune, from 63 strategies: most run on all 10 markets, a few only on their own portfolio basket. Nine strategies have no adjustable parameters and are left out. All figures are before trading costs.",
            "zh": "这样每个“策略 × 市场”就有两个数字。样本内夏普，是选出的参数在它被选出来的那 3 年里的表现，再对所有重新选参取平均；样本外夏普，是之后那些 6 个月拼起来、策略真正赚到的。这次研究覆盖 486 个有参数可调的“策略 × 市场”组合，来自 63 个策略：大多数在全部 10 个市场上运行，少数只在自己的组合篮子上运行。有 9 个策略没有可调参数，不在其中。所有数字都没扣交易成本。"
          }
        ]
      },
      {
        "heading": {
          "en": "The headline: about 40% of the Sharpe ratio disappears",
          "zh": "结论先说：大约 40% 的夏普没了"
        },
        "paragraphs": [
          {
            "en": "Across all 486 pairs the median in-sample Sharpe ratio was **0.32** and the median out-of-sample Sharpe ratio **0.19**. In 357 pairs (73%) the strategy did worse on new data than on the data it was tuned on, and in 91 pairs the Sharpe ratio fell by more than 0.3.",
            "zh": "486 个组合里，样本内夏普中位数是 **0.32**，样本外是 **0.19**。有 357 个组合（73%）在新数据上的表现不如调参用的数据，其中 91 个夏普掉了 0.3 以上。"
          },
          {
            "en": "Part of that drop is the cost of choosing. When you test nine settings and keep the best, the winner looks better than its true quality simply because it was the luckiest of nine. Over the full history the median setting in each grid had a Sharpe ratio of 0.18 and the best one 0.31, a gap of about the same size as the in-sample to out-of-sample drop.",
            "zh": "一部分下降是“挑选”本身的代价。从 9 组参数里挑最好的一组，赢家看起来会比它真实的水平更好，只因为它是 9 组里运气最好的。在全部历史上，每个参数网格里中位数那一组的夏普是 0.18，最好的一组是 0.31，差距和样本内到样本外的下降差不多大。"
          }
        ]
      },
      {
        "heading": {
          "en": "Trend held up, mean reversion did not",
          "zh": "趋势扛住了，均值回归没有"
        },
        "paragraphs": [
          {
            "en": "The decay was very uneven across strategy families. Median Sharpe ratio, in-sample then out of sample:",
            "zh": "不同类别的策略，衰减差别很大。夏普中位数，样本内 → 样本外："
          },
          {
            "en": [
              "Trend following (21 strategies, 201 pairs): 0.37 → **0.34**",
              "Momentum (7 strategies, 43 pairs): 0.37 → **0.35**",
              "Volatility (6 strategies, 51 pairs): 0.33 → **0.18**",
              "Mean reversion (13 strategies, 121 pairs): 0.29 → **0.03**"
            ],
            "zh": [
              "趋势跟踪（21 个策略，201 个组合）：0.37 → **0.34**",
              "动量（7 个策略，43 个组合）：0.37 → **0.35**",
              "波动率（6 个策略，51 个组合）：0.33 → **0.18**",
              "均值回归（13 个策略，121 个组合）：0.29 → **0.03**"
            ]
          },
          {
            "en": "Trend and momentum rules lost about a tenth of their in-sample Sharpe ratio. Mean-reversion rules, which buy dips and sell rallies at tuned thresholds, kept almost nothing: only 67 of their 121 pairs had a positive Sharpe ratio out of sample. A threshold that caught the reversals of the last three years tends not to catch the next ones.",
            "zh": "趋势和动量规则只丢了大约十分之一的样本内夏普。均值回归规则按调好的阈值逢低买入、逢高卖出，到了样本外几乎什么都没剩：121 个组合里只有 67 个样本外夏普为正。能抓住过去 3 年反转的阈值，往往抓不住接下来的反转。"
          }
        ]
      },
      {
        "heading": {
          "en": "Re-tuning was a coin flip",
          "zh": "重新调参就像抛硬币"
        },
        "paragraphs": [
          {
            "en": "The out-of-sample periods give a fair comparison: what if we had simply kept the default settings over the same months? The default parameters had a median out-of-sample Sharpe ratio of **0.20**, slightly higher than the re-tuned 0.19, and re-tuning won in only 248 of 486 pairs (51%).",
            "zh": "样本外的这些月份正好可以做一个公平的对比：如果同样这些月份一直用默认参数会怎样？默认参数的样本外夏普中位数是 **0.20**，比重新调参的 0.19 还略高一点；486 个组合里，重新调参只赢了 248 个（51%）。"
          },
          {
            "en": "Re-tuning helped most on oil (31 of 47 pairs) and bitcoin (32 of 47) and least on EUR/USD (17 of 47). For regime-switching and volatility strategies it hurt more often than it helped. The chosen settings also changed a lot: in a median of 8 of 28 re-fits the winning setting was different from the previous one. That is a sign the optimizer was often chasing noise.",
            "zh": "调参帮助最大的是原油（47 个里赢了 31 个）和比特币（47 个里 32 个），最小的是欧元/美元（47 个里 17 个）。对市场状态切换和波动率类策略来说，调参坏处比好处多。选出的参数也换得很勤：28 次重新选参里，中位数有 8 次换成了和上一次不同的参数。这说明优化器很多时候是在追逐噪音。"
          }
        ]
      },
      {
        "heading": {
          "en": "What predicts a strategy that holds up",
          "zh": "什么样的策略经得住考验"
        },
        "paragraphs": [
          {
            "en": "Two things did.",
            "zh": "有两样东西能看出来。"
          },
          {
            "en": "The first is the in-sample result itself. Ranking pairs by in-sample Sharpe ratio and by out-of-sample Sharpe ratio gave very similar orders (rank correlation 0.84). The 97 pairs with the highest in-sample Sharpe ratios fell from 0.94 to 0.74, but every one of them stayed positive out of sample. A strong backtest shrinks; it rarely turns into a loser.",
            "zh": "第一是样本内结果本身。按样本内夏普和样本外夏普分别排序，两个顺序非常接近（秩相关系数 0.84）。样本内夏普最高的 97 个组合，从 0.94 降到了 0.74，但每一个在样本外都还是正的。很强的回测会缩水，但很少会变成亏损。"
          },
          {
            "en": "The second is the shape of the parameter grid. Where all the settings had a positive Sharpe ratio over the full history (277 pairs), the out-of-sample median was **0.40** and 273 of the 277 stayed positive. Where only some settings worked (105 pairs), the out-of-sample median was 0.02, about zero. A strategy that only works with one particular setting is probably fitted to the past.",
            "zh": "第二是参数网格的形状。在全部历史上所有参数组夏普都为正的 277 个组合，样本外中位数是 **0.40**，277 个里有 273 个样本外仍为正。只有部分参数有效的 105 个组合，样本外中位数是 0.02，基本是 0。只在某一组特定参数下才有效的策略，多半是拟合了过去。"
          }
        ]
      },
      {
        "heading": {
          "en": "Markets",
          "zh": "分市场看"
        },
        "paragraphs": [
          {
            "en": "The decay showed up almost everywhere. On the S&P 500 the median Sharpe ratio went from 0.83 to 0.63, on gold from 0.50 to 0.37, on bitcoin from 0.97 to 0.64. EUR/USD and natural gas were negative even in sample (0.01 and −0.09) and worse out of sample. The exceptions were broad commodities and oil, where the out-of-sample median matched or slightly beat the in-sample one.",
            "zh": "几乎每个市场都有衰减。标普 500 的夏普中位数从 0.83 降到 0.63，黄金从 0.50 降到 0.37，比特币从 0.97 降到 0.64。欧元/美元和天然气连样本内都是负的（0.01 和 −0.09），样本外更差。例外是综合大宗商品和原油，样本外中位数和样本内持平，甚至略高。"
          }
        ]
      },
      {
        "heading": {
          "en": "What to take from it",
          "zh": "结论"
        },
        "paragraphs": [
          {
            "en": [
              "Expect a backtest Sharpe ratio to shrink by roughly a third to a half on new data, and by much more for tuned mean-reversion rules.",
              "Look at the whole parameter grid, not the best cell. If most nearby settings also work, the result is far more likely to last.",
              "Re-optimizing regularly is not a free improvement. Over these 14 years it did no better than leaving sensible defaults alone.",
              "Strong results usually stay positive. They just get smaller."
            ],
            "zh": [
              "回测里的夏普，到了新数据上大概会缩水三分之一到一半；调过参的均值回归规则缩水得更多。",
              "看整个参数网格，而不是最好的那一格。如果相邻的参数大多也有效，结果更有可能持续。",
              "定期重新优化不是白来的提升。在这 14 年里，它并不比一直用合理的默认参数更好。",
              "很强的结果通常还会是正的，只是会变小。"
            ]
          },
          {
            "en": "Every strategy page now shows its own out-of-sample check, with the in-sample Sharpe ratio, the out-of-sample Sharpe ratio, the default-settings comparison and the parameter grid. These are backtests, not investment advice.",
            "zh": "现在每个策略页面都有自己的“样本外检验”：样本内夏普、样本外夏普、默认参数对比和参数网格。以上都是回测结果，不构成投资建议。"
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-03"
  },
  {
    "slug": "rsi-vs-stochastic-williams-cci",
    "title": {
      "en": "RSI vs Stochastic vs Williams %R vs CCI: Six Oscillators Backtested on 10 Markets",
      "zh": "RSI、随机指标、威廉指标还是 CCI？6 个震荡指标策略在 10 个市场上的回测"
    },
    "summary": {
      "en": "Six \"buy when oversold\" strategies built on different oscillators, tested on ten markets. Plain RSI with a volatility cap was the most consistent: a positive Sharpe ratio on all ten markets over five years and a median drawdown of 10%. Connors RSI was the best on the S&P 500. Stochastic, Williams %R and CCI turned out to be close cousins that stay in the market longer, and lost 27% to 35% in the 2020 crash, against 5% for RSI.",
      "zh": "6 个基于不同震荡指标的“超卖就买”策略，在 10 个市场上回测。带波动率上限的普通 RSI 最稳：近五年在全部 10 个市场上夏普都为正，最大回撤中位数 10%。康纳斯 RSI 在标普 500 上最好。随机指标、威廉指标和 CCI 其实是近亲，持仓时间更长，2020 年暴跌时亏了 27% 到 35%，RSI 只亏了 5%。"
    },
    "date": "2099-12-31",
    "readTime": "3 min read",
    "category": "Strategy Comparison",
    "featured": false,
    "tags": [
      "Mean Reversion",
      "Oscillator",
      "RSI"
    ],
    "sections": [
      {
        "heading": {
          "en": "The six strategies",
          "zh": "6 个策略"
        },
        "paragraphs": [
          {
            "en": "All six buy when an oscillator says the market is oversold and sell when it recovers:",
            "zh": "这 6 个策略都是震荡指标显示超卖时买入、回升后卖出："
          },
          {
            "en": [
              "**MR-01 RSI Mean Reversion**: the classic RSI, with a cap that keeps it out of very volatile markets",
              "**MR-16 Connors RSI**: a composite of a short RSI, the length of the current up or down streak, and how today's move ranks against recent days",
              "**MR-10 Stochastic Oscillator Reversion**",
              "**MR-11 Williams %R Reversion**",
              "**MR-05 CCI Mean Reversion** (Commodity Channel Index)",
              "**MR-12 Money Flow Index Reversion**, which adds volume to an RSI-like reading"
            ],
            "zh": [
              "**MR-01 RSI 均值回归**：经典 RSI，加了一个波动率上限，市场太剧烈时不进场",
              "**MR-16 康纳斯 RSI**：由短周期 RSI、连涨连跌天数，以及当天涨跌在近期的排位组合而成",
              "**MR-10 随机指标回归**",
              "**MR-11 威廉指标回归**",
              "**MR-05 CCI 均值回归**（商品通道指数）",
              "**MR-12 资金流量指标回归**：在类似 RSI 的读数里加入了成交量"
            ]
          },
          {
            "en": "Each runs on ten markets (the S&P 500, gold, silver, oil, natural gas, agriculture, broad commodities, EUR/USD, bitcoin and ether) with daily data and walk-forward optimization, before trading costs unless stated. We look at the last five years and at the full history since 2010.",
            "zh": "每个策略都在 10 个市场上运行（标普 500、黄金、白银、原油、天然气、农产品、综合大宗商品、欧元/美元、比特币和以太坊），使用日线数据和滚动前推优化，除非特别说明都不计交易成本。我们分别看近五年和 2010 年以来的完整历史。"
          }
        ]
      },
      {
        "heading": {
          "en": "Five years: RSI was the most consistent",
          "zh": "近五年：RSI 最稳"
        },
        "paragraphs": [
          {
            "en": "Over the five years to November 2026, the median Sharpe ratio across the ten markets was:",
            "zh": "截至 2026 年 11 月的五年里，10 个市场的夏普中位数是："
          },
          {
            "en": [
              "RSI: 0.41, positive on all 10 markets",
              "Money Flow Index: 0.39, positive on 7",
              "Stochastic: 0.28, positive on 7",
              "CCI: 0.26, positive on 6",
              "Williams %R: 0.13, positive on 7",
              "Connors RSI: 0.09, positive on 6"
            ],
            "zh": [
              "RSI：0.41，10 个市场全部为正",
              "资金流量指标：0.39，7 个为正",
              "随机指标：0.28，7 个为正",
              "CCI：0.26，6 个为正",
              "威廉指标：0.13，7 个为正",
              "康纳斯 RSI：0.09，6 个为正"
            ]
          },
          {
            "en": "RSI also had the smallest drawdowns, a median of 10% against 18% to 25% for the stochastic-type oscillators, largely because it was in the market only 10% of the time. It had the best Sharpe ratio of the six on five markets: gold, silver, EUR/USD, natural gas and bitcoin.",
            "zh": "RSI 的回撤也最小，中位数 10%，随机指标这一类是 18% 到 25%，主要原因是 RSI 只有 10% 的时间在场内。在黄金、白银、欧元/美元、天然气和比特币这 5 个市场上，它是 6 个策略里夏普最高的。"
          }
        ]
      },
      {
        "heading": {
          "en": "The S&P 500 is a special case",
          "zh": "标普 500 是个特例"
        },
        "paragraphs": [
          {
            "en": "On the S&P 500 the ranking changes. Over the last five years Connors RSI had a Sharpe ratio of 1.03 (7.9% a year) and plain RSI 0.77 (5.2% a year), both above buy-and-hold's 0.73, though below its 11.7% a year. Since 2010 Connors RSI kept the lead with a Sharpe ratio of 0.80 and a probabilistic Sharpe ratio above 99.9%, close to holding the index (0.85) while invested only 11% of the time.",
            "zh": "到了标普 500，排名就变了。近五年康纳斯 RSI 的夏普是 1.03（年化 7.9%），普通 RSI 是 0.77（年化 5.2%），都高于买入持有的 0.73，但年化收益都不如持有的 11.7%。2010 年以来康纳斯 RSI 依然领先，夏普 0.80，概率夏普比率（PSR）超过 99.9%，只有 11% 的时间持仓，夏普却接近持有指数的 0.85。"
          },
          {
            "en": "Elsewhere Connors RSI was weak: since 2010 its median Sharpe ratio across the ten markets was slightly negative. Buying short, sharp dips has worked best on the broad stock market.",
            "zh": "在其他市场上康纳斯 RSI 表现平平：2010 年以来它在 10 个市场的夏普中位数略低于 0。抄短线急跌，在大盘股指上效果最好。"
          }
        ]
      },
      {
        "heading": {
          "en": "Three oscillators, one signal",
          "zh": "三个指标，其实是一个信号"
        },
        "paragraphs": [
          {
            "en": "Stochastic, Williams %R and CCI measure much the same thing: where today's price sits within its recent range. Their daily returns on the S&P 500 over five years were correlated at 0.71 to 0.83, against about 0.3 to 0.6 between them and RSI. They also stayed in the market longer, 26% to 44% of the time, and held on through falls.",
            "zh": "随机指标、威廉指标和 CCI 衡量的东西差不多：今天的价格处在最近区间的什么位置。近五年它们在标普 500 上的日收益相关系数在 0.71 到 0.83 之间，和 RSI 只有 0.3 到 0.6 左右。它们在场内的时间也更长，占 26% 到 44%，下跌时会一直拿着。"
          },
          {
            "en": "That showed in the COVID crash of February and March 2020, when the S&P 500 fell 33.7%: CCI lost 35.4%, Stochastic 30.4% and Williams %R 26.7%. Plain RSI lost 4.8%, thanks to its volatility cap, and Connors RSI, which exits after short bounces, gained 9.4%.",
            "zh": "这在 2020 年 2–3 月的新冠暴跌中表现得很明显：标普 500 跌了 33.7%，CCI 亏了 35.4%，随机指标亏 30.4%，威廉指标亏 26.7%。普通 RSI 靠波动率上限只亏了 4.8%，康纳斯 RSI 因为反弹一下就离场，反而赚了 9.4%。"
          }
        ]
      },
      {
        "heading": {
          "en": "Since 2010",
          "zh": "2010 年以来"
        },
        "paragraphs": [
          {
            "en": "Over the full history the picture is sobering. Across the ten markets the median Sharpe ratio was 0.13 for RSI, 0.11 for the Money Flow Index and about zero or slightly negative for the other four, with median worst drawdowns of 45% to 73%: buying dips in oil, natural gas or crypto during long declines was ruinous. None of the six beat simply holding the S&P 500, which made 13.9% a year with a Sharpe ratio of 0.85.",
            "zh": "放到完整的历史里，结果就让人清醒多了。10 个市场的夏普中位数，RSI 是 0.13，资金流量指标 0.11，其余 4 个在 0 左右甚至略低于 0；最大回撤中位数在 45% 到 73% 之间：在原油、天然气或加密货币的长期下跌里抄底，代价是毁灭性的。6 个策略都没跑赢直接持有标普 500，后者年化 13.9%，夏普 0.85。"
          }
        ]
      },
      {
        "heading": {
          "en": "Costs",
          "zh": "交易成本"
        },
        "paragraphs": [
          {
            "en": "Oscillator strategies trade often. Connors RSI averaged about 29 trades a year over the last five years, the stochastic-type oscillators 23 to 25, RSI and the Money Flow Index about 13. At 10 basis points per trade that costs roughly 2.9, 2.2 to 2.5 and 1.1 to 1.3 points a year respectively, a large share of returns that are mostly in single digits.",
            "zh": "震荡指标策略交易很频繁。近五年康纳斯 RSI 平均每年交易约 29 次，随机指标这一类 23 到 25 次，RSI 和资金流量指标大约 13 次。按每次 10 个基点算，每年的成本分别约 2.9、2.2 到 2.5 和 1.1 到 1.3 个百分点，而这些策略的收益大多只有个位数。"
          }
        ]
      },
      {
        "heading": {
          "en": "What to take from it",
          "zh": "结论"
        },
        "paragraphs": [
          {
            "en": [
              "If you use one oscillator, plain RSI with a volatility filter was the most robust across markets, and the filter mattered as much as the oscillator.",
              "Stochastic, Williams %R and CCI are close substitutes; choosing between them changes little, and all three need a way to step aside in crashes.",
              "Connors RSI is a stock-index tool. It was the best of the six on the S&P 500 and unremarkable elsewhere.",
              "Count the trades: on most markets, costs take a big bite out of oscillator strategies."
            ],
            "zh": [
              "如果只用一个震荡指标，带波动率过滤的普通 RSI 在各个市场上最稳；过滤条件和指标本身一样重要。",
              "随机指标、威廉指标和 CCI 可以互相替代，选哪个差别不大，但三者都需要在暴跌时有办法离场。",
              "康纳斯 RSI 是股指工具：在标普 500 上是 6 个策略里最好的，在别的市场上表现一般。",
              "留意交易次数：在大多数市场上，成本会吃掉震荡指标策略相当一部分收益。"
            ]
          },
          {
            "en": "Every strategy page shows these results per market, updated every trading day. These are backtests, not investment advice.",
            "zh": "每个策略页面都有分市场的结果，每个交易日更新。以上都是回测结果，不构成投资建议。"
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-03"
  },
  {
    "slug": "sell-in-may-turn-of-the-month",
    "title": {
      "en": "Sell in May and the Turn of the Month: Do Calendar Effects Still Work?",
      "zh": "“五月卖出”和月末效应还灵吗？10 个市场、16 年的回测"
    },
    "summary": {
      "en": "Two of the best-known calendar rules, tested on ten markets since 2010. On the S&P 500, \"Sell in May\" earned 7.7% a year against 13.9% for holding, and did not avoid the worst crash, which fell inside its November–April season. The turn-of-the-month rule made 5.6% a year while invested only a third of the time, with a much smaller drawdown, but it has been weak over the last five years and trades often enough for costs to eat half of it.",
      "zh": "我们在 10 个市场上回测了两条最有名的日历规则，时间从 2010 年开始。在标普 500 上，“五月卖出”年化 7.7%，直接持有是 13.9%；而且它没躲过最大的那次暴跌，因为暴跌正好发生在它持仓的 11 月到 4 月之间。月末效应规则只有三分之一的时间持仓，年化 5.6%，回撤小得多；但近五年表现很弱，而且交易频繁，成本能吃掉一半收益。"
    },
    "date": "2026-12-15",
    "readTime": "3 min read",
    "category": "Strategy Study",
    "featured": false,
    "tags": [
      "Seasonality",
      "Calendar"
    ],
    "sections": [
      {
        "heading": {
          "en": "The two rules",
          "zh": "两条规则"
        },
        "paragraphs": [
          {
            "en": [
              "**Sell in May (SEAS-01)**: own the market from November to April and hold cash from May to October. Two trades a year.",
              "**Turn of the month (CAL-01)**: own the market for roughly the last three and the first three trading days of each month and hold cash otherwise, which on the S&P 500 means about a third of all trading days."
            ],
            "zh": [
              "**五月卖出（SEAS-01）**：11 月到 4 月持有，5 月到 10 月拿现金。一年交易两次。",
              "**月末效应（CAL-01）**：每个月最后三个和开头三个交易日左右持有，其余时间拿现金。在标普 500 上，大约三分之一的交易日在场内。"
            ]
          },
          {
            "en": "Both run on ten markets from 2010 (bitcoin from 2014, ether from 2017) under the same rules as every Quant Arena strategy: daily data, signals executed on the next session, walk-forward optimization (only the turn-of-the-month rule has a setting to tune, the number of days), and no trading costs unless stated.",
            "zh": "两条规则都在 10 个市场上从 2010 年开始回测（比特币从 2014 年、以太坊从 2017 年开始），规则和 Quant Arena 上所有策略一样：日线数据，信号在下一个交易日执行，滚动前推优化（只有月末效应有一个可调的参数，就是天数），除非特别说明都不计交易成本。"
          }
        ]
      },
      {
        "heading": {
          "en": "Sell in May on the S&P 500",
          "zh": "标普 500 上的“五月卖出”"
        },
        "paragraphs": [
          {
            "en": "Since 2010 the rule earned 7.7% a year on the S&P 500, against 13.9% for simply holding, with a Sharpe ratio of 0.64 against 0.85. It did not even soften the worst fall: the COVID crash of February and March 2020 happened inside the November–April window, so the rule's worst drawdown was the same 34% as the index's.",
            "zh": "2010 年以来，这条规则在标普 500 上年化 7.7%，直接持有是 13.9%；夏普 0.64，持有是 0.85。它甚至没能减轻最大的那次下跌：2020 年 2–3 月的新冠暴跌正好落在 11 月到 4 月的持仓期里，所以它的最大回撤和指数一样，都是 34%。"
          },
          {
            "en": "The rule looked better in the early 2010s: from 2010 to 2015 it had a higher Sharpe ratio than holding (1.10 against 0.83). From 2016 onwards it fell behind on both return and risk-adjusted return.",
            "zh": "2010 年代初这条规则看起来还不错：2010 到 2015 年，它的夏普比持有更高（1.10 对 0.83）。但从 2016 年开始，不管是收益还是风险调整后的收益，它都落后了。"
          }
        ]
      },
      {
        "heading": {
          "en": "Sell in May on other markets",
          "zh": "其他市场上的“五月卖出”"
        },
        "paragraphs": [
          {
            "en": "On commodities the picture is different. Over the last five years the rule had a higher Sharpe ratio than buy-and-hold on seven of ten markets, including gold (1.02 against 0.91) and agriculture (1.02 against 0.70), and a smaller worst drawdown on all ten.",
            "zh": "大宗商品上情况不太一样。近五年里，这条规则在 10 个市场中的 7 个夏普高于买入持有，包括黄金（1.02 对 0.91）和农产品（1.02 对 0.70），而且 10 个市场的最大回撤都更小。"
          },
          {
            "en": "Over the full history since 2010, though, it beat holding on a risk-adjusted basis on only five markets, mostly by small margins: oil, EUR/USD, broad commodities, agriculture and natural gas. A pattern that comes and goes like this is more likely to be chance than a reliable seasonal force.",
            "zh": "但把时间拉长到 2010 年以来，它只在 5 个市场上风险调整后跑赢持有，而且大多领先不多：原油、欧元/美元、综合大宗商品、农产品和天然气。这种时有时无的规律，更像是巧合，而不是稳定的季节性。"
          }
        ]
      },
      {
        "heading": {
          "en": "The turn of the month",
          "zh": "月末效应"
        },
        "paragraphs": [
          {
            "en": "The turn-of-the-month rule is the stronger of the two on the S&P 500. Since 2010 it earned 5.6% a year while invested only 33% of the time, with a worst drawdown of 20.3% against 33.7% for the index, and a probabilistic Sharpe ratio of 99%: judged on its own, before adjusting for the many rules we test, very unlikely to be pure luck. It also did well on gold (Sharpe ratio 0.59 against 0.50 for holding) and on bitcoin (16.3% a year since 2014, though holding bitcoin made far more).",
            "zh": "在标普 500 上，月末效应是两条规则里更强的一条。2010 年以来，它只有 33% 的时间持仓，年化 5.6%，最大回撤 20.3%，指数是 33.7%；概率夏普比率（PSR）99%：在不考虑我们同时测试了很多规则的前提下，很难说只是运气。它在黄金上也不错（夏普 0.59，持有是 0.50），在比特币上 2014 年以来年化 16.3%（当然直接持有比特币赚得多得多）。"
          },
          {
            "en": "But it is not steady. On the S&P 500 it made 3.7% a year from 2010 to 2015 and 8.9% from 2016 to 2020, when its Sharpe ratio was slightly above buy-and-hold's. Over the last five years it made only 2.9% a year, and it lost money on seven of the other nine markets.",
            "zh": "但它并不稳定。在标普 500 上，2010–2015 年年化 3.7%，2016–2020 年 8.9%，这段时间夏普略高于持有。近五年只有年化 2.9%，在另外 9 个市场里有 7 个是亏钱的。"
          }
        ]
      },
      {
        "heading": {
          "en": "Costs",
          "zh": "交易成本"
        },
        "paragraphs": [
          {
            "en": "Calendar rules trade on a schedule, and the turn-of-the-month rule trades a lot: about 24 trades a year. At 10 basis points per trade that costs roughly 2.4 points a year, nearly half of its 5.6% on the S&P 500. Sell in May trades twice a year and costs about 0.2 points.",
            "zh": "日历规则按时间表交易，月末效应交易得很频繁：一年大约 24 次。按每次 10 个基点算，每年成本大约 2.4 个百分点，几乎是它在标普 500 上 5.6% 年化收益的一半。“五月卖出”一年只交易两次，成本大约 0.2 个百分点。"
          }
        ]
      },
      {
        "heading": {
          "en": "In a crash",
          "zh": "暴跌的时候"
        },
        "paragraphs": [
          {
            "en": "Because it is out of the market two thirds of the time, the turn-of-the-month rule sidestepped the S&P 500's three big falls: +2.8% in the fourth quarter of 2018 while the index fell 19.2%, −4.9% in the COVID crash (index −33.7%) and −0.1% in the 2022 bear market (index −24.5%). Sell in May was caught by the first two, losing 13.8% and 33.7%, and lost 13.0% in 2022.",
            "zh": "月末效应三分之二的时间都不在场内，所以躲过了标普 500 的三次大跌：2018 年四季度指数跌 19.2%，它反而赚了 2.8%；新冠暴跌指数跌 33.7%，它只亏 4.9%；2022 年熊市指数跌 24.5%，它只亏 0.1%。“五月卖出”前两次都没躲开，分别亏了 13.8% 和 33.7%，2022 年亏了 13.0%。"
          }
        ]
      },
      {
        "heading": {
          "en": "What to take from it",
          "zh": "结论"
        },
        "paragraphs": [
          {
            "en": [
              "Sell in May has not paid on the S&P 500 since the early 2010s. On commodities it has looked good lately, but not consistently.",
              "The turn-of-the-month effect on stocks is visible over 16 years, but it is uneven, and trading costs take about half of it.",
              "Both rules cut drawdowns mostly by being out of the market. A simple trend filter protected about as well in the 2020 crash (median trend-following strategy −4.7%) with fewer trades."
            ],
            "zh": [
              "“五月卖出”在标普 500 上从 2010 年代初以后就不灵了。在大宗商品上最近几年看起来不错，但并不稳定。",
              "股票上的月末效应在 16 年里确实看得到，但时强时弱，而且交易成本会吃掉大约一半。",
              "两条规则减少回撤，主要靠的是不在场内。一个简单的趋势过滤在 2020 年暴跌中保护得差不多好（趋势跟踪策略中位数 −4.7%），交易次数还更少。"
            ]
          },
          {
            "en": "Every number here is on the strategy pages for SEAS-01 and CAL-01, updated every trading day. These are backtests, not investment advice.",
            "zh": "文中所有数字都能在 SEAS-01 和 CAL-01 的策略页面上看到，每个交易日更新。以上都是回测结果，不构成投资建议。"
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-03"
  },
  {
    "slug": "trend-following-vs-mean-reversion",
    "title": {
      "en": "Trend Following vs Mean Reversion: What 381 Backtests on 10 Markets Show",
      "zh": "趋势跟踪还是均值回归？10 个市场、381 次回测的答案"
    },
    "summary": {
      "en": "We compared 24 trend-following and 15 mean-reversion strategies on ten markets over five years. Trend following had the better median Sharpe ratio on six markets, including gold, silver and bitcoin; mean reversion won on oil, broad commodities and agriculture. Mean reversion was in the market only 15% of the time and had less than half the drawdowns, but in a crash buying the dip hurt: on the S&P 500 in March 2020 it lost about four times as much as trend following.",
      "zh": "我们在 10 个市场上比较了 24 个趋势跟踪策略和 15 个均值回归策略近五年的表现。趋势跟踪在 6 个市场上夏普中位数更高，包括黄金、白银和比特币；均值回归在原油、综合大宗商品和农产品上胜出。均值回归只有 15% 的时间持仓，回撤不到趋势跟踪的一半；但遇到暴跌时，抄底很伤：2020 年 3 月的标普 500 上，它亏的差不多是趋势跟踪的四倍。"
    },
    "date": "2026-12-01",
    "readTime": "4 min read",
    "category": "Strategy Comparison",
    "featured": false,
    "tags": [
      "Trend",
      "Mean Reversion",
      "Crash"
    ],
    "sections": [
      {
        "heading": {
          "en": "The test",
          "zh": "测试方式"
        },
        "paragraphs": [
          {
            "en": "Quant Arena groups its strategies into families. Here we compare the 24 trend-following strategies (moving-average crossovers, channel breakouts, Supertrend, Ichimoku, turtle rules and similar) with the 15 mean-reversion strategies (RSI, Bollinger Bands, z-scores, Connors RSI and similar) on ten markets: the S&P 500 (SPY), gold, silver, oil, natural gas, agriculture, broad commodities, EUR/USD, bitcoin and ether. Every strategy uses daily data and walk-forward optimization, with no trading costs unless stated. The main window is the five years to 3 November 2026, which gives 240 trend-following and 141 mean-reversion results.",
            "zh": "Quant Arena 把策略分成几个大类。这次比较的是 24 个趋势跟踪策略（均线交叉、通道突破、超级趋势、一目均衡表、海龟法则等）和 15 个均值回归策略（RSI、布林带、Z 分数、康纳斯 RSI 等），市场共 10 个：标普 500（SPY）、黄金、白银、原油、天然气、农产品、综合大宗商品、欧元/美元、比特币和以太坊。所有策略都用日线数据和滚动前推优化，除非特别说明都不计交易成本。主要看截至 2026 年 11 月 3 日的近五年，一共是 240 个趋势跟踪结果和 141 个均值回归结果。"
          }
        ]
      },
      {
        "heading": {
          "en": "Market by market",
          "zh": "逐个市场看"
        },
        "paragraphs": [
          {
            "en": "Median Sharpe ratio over five years, trend following vs mean reversion:",
            "zh": "近五年的夏普中位数，趋势跟踪对均值回归："
          },
          {
            "en": [
              "Gold: 0.78 vs 0.35",
              "Silver: 0.54 vs 0.07",
              "S&P 500: 0.53 vs 0.41",
              "Bitcoin: 0.35 vs 0.12",
              "Ether: 0.20 vs 0.00",
              "EUR/USD: 0.11 vs −0.13",
              "Oil: 0.39 vs 0.85",
              "Broad commodities: 0.38 vs 0.57",
              "Agriculture: 0.39 vs 0.42",
              "Natural gas: −0.24 vs −0.12"
            ],
            "zh": [
              "黄金：0.78 对 0.35",
              "白银：0.54 对 0.07",
              "标普 500：0.53 对 0.41",
              "比特币：0.35 对 0.12",
              "以太坊：0.20 对 0.00",
              "欧元/美元：0.11 对 −0.13",
              "原油：0.39 对 0.85",
              "综合大宗商品：0.38 对 0.57",
              "农产品：0.39 对 0.42",
              "天然气：−0.24 对 −0.12"
            ]
          },
          {
            "en": "Trend following won where prices made long, one-way moves: precious metals and crypto. Mean reversion won on the commodity markets that went back and forth, oil above all, where its median Sharpe ratio of 0.85 was the best figure for either family on any market. On natural gas, which lost 35% a year, the median strategy of both families lost money.",
            "zh": "价格走出长时间单边行情的市场，趋势跟踪赢了：贵金属和加密货币都是这样。来回震荡的大宗商品市场，均值回归赢了，尤其是原油：0.85 的夏普中位数是两类策略在所有市场里最高的一个。天然气每年跌 35%，两类策略都没占到便宜。"
          }
        ]
      },
      {
        "heading": {
          "en": "Return against pain",
          "zh": "收益和回撤"
        },
        "paragraphs": [
          {
            "en": "Across all markets, the median trend-following result returned 4.0% a year with a Sharpe ratio of 0.32 and a worst drawdown of 31.6%. The median mean-reversion result returned 0.8% a year with a Sharpe ratio of 0.20 and a worst drawdown of 14.7%.",
            "zh": "把所有市场放在一起看，趋势跟踪的中位数结果是年化 4.0%、夏普 0.32、最大回撤 31.6%；均值回归的中位数结果是年化 0.8%、夏普 0.20、最大回撤 14.7%。"
          },
          {
            "en": "Most of the difference in drawdowns is time in the market. Mean-reversion rules wait for stretched prices and were invested only 15% of the time, against 49% for trend following. Both traded about 13 times a year, so costs hit them about equally: roughly 1.2 points of annual return at 10 basis points per unit traded.",
            "zh": "回撤差这么多，主要是因为持仓时间不同。均值回归要等价格偏离得够远才出手，只有 15% 的时间在场内，趋势跟踪则是 49%。两类策略每年都交易 13 次左右，所以成本的影响差不多：按每单位成交 10 个基点算，每年大约少赚 1.2 个百分点。"
          }
        ]
      },
      {
        "heading": {
          "en": "When markets crash",
          "zh": "暴跌的时候"
        },
        "paragraphs": [
          {
            "en": "The S&P 500 had three sharp sell-offs in our data: the fourth quarter of 2018 (−19.2%), the COVID crash of February and March 2020 (−33.7%) and the 2022 bear market (−24.5%). Nearly every strategy in both families lost far less than the index each time, because both spend a lot of time out of the market. But they protected in different ways.",
            "zh": "我们的数据里，标普 500 有过三次急跌：2018 年四季度（−19.2%）、2020 年 2–3 月的新冠暴跌（−33.7%）和 2022 年熊市（−24.5%）。每一次，两类策略几乎都比指数亏得少得多，因为它们本来就有很多时间不在场内。但两者的保护方式不一样。"
          },
          {
            "en": "In the COVID crash the median trend-following strategy lost 4.7%: it had already stepped aside as prices broke down. The median mean-reversion strategy lost 18.3%, because each new low looked like a bargain and triggered another buy. In the slower 2022 decline mean reversion did better: its median strategy ended flat, against −8.0% for trend following.",
            "zh": "新冠暴跌时，趋势跟踪的中位数策略只亏了 4.7%：价格跌破趋势时它已经离场了。均值回归的中位数策略亏了 18.3%，因为每一个新低看起来都像便宜货，于是一次又一次地买进。到了跌得比较慢的 2022 年，均值回归反而更好：中位数策略不赚不亏，趋势跟踪则是 −8.0%。"
          }
        ]
      },
      {
        "heading": {
          "en": "The last twelve months",
          "zh": "最近 12 个月"
        },
        "paragraphs": [
          {
            "en": "Over the year to November 2026 the picture was more one-sided: trend following had the better median Sharpe ratio on eight of ten markets. The exception that matters most is the S&P 500, where mean reversion led clearly (1.07 against 0.33) in a market that rose 11.6% with only shallow pullbacks. One year is a short sample, but it is a reminder that the better family changes with the character of the market.",
            "zh": "截至 2026 年 11 月的一年里，局面更一边倒：10 个市场中有 8 个是趋势跟踪的夏普中位数更高。最值得注意的例外是标普 500：这一年指数涨了 11.6%，回调都很浅，均值回归明显领先（1.07 对 0.33）。一年的样本很短，但它提醒我们，哪一类策略更好，会随着市场的性格而变。"
          }
        ]
      },
      {
        "heading": {
          "en": "Neither beat simply holding",
          "zh": "两类策略都很难跑赢持有"
        },
        "paragraphs": [
          {
            "en": "In absolute return both families mostly trailed buy-and-hold: 84 of 240 trend-following results (35%) and 41 of 141 mean-reversion results (29%) earned more than holding the market over five years. On five of the ten markets, simply holding had a higher Sharpe ratio than the median strategy of either family. Their value lies in how they lose, not in how much they make.",
            "zh": "论绝对收益，两类策略大多不如买入持有：近五年里，240 个趋势跟踪结果中有 84 个（35%）、141 个均值回归结果中有 41 个（29%）赚得比持有多。在 10 个市场中的 5 个，直接持有的夏普比两类策略的中位数都高。它们的价值在于怎么亏，而不是能赚多少。"
          }
        ]
      },
      {
        "heading": {
          "en": "The gap inside each family is bigger",
          "zh": "同一类策略之间的差别更大"
        },
        "paragraphs": [
          {
            "en": "The difference between the families is smaller than the difference within them. The middle half of trend-following results had Sharpe ratios between 0.05 and 0.55; for mean reversion the middle half ran from −0.06 to 0.46. 77% of trend-following results and 66% of mean-reversion results had a positive Sharpe ratio. Choosing a sound rule, and checking it on more than one market, matters more than choosing the family.",
            "zh": "两类策略之间的差距，比同一类内部的差距小。趋势跟踪中间一半结果的夏普在 0.05 到 0.55 之间；均值回归中间一半在 −0.06 到 0.46 之间。77% 的趋势跟踪结果和 66% 的均值回归结果夏普为正。选对一条靠谱的规则、并在不止一个市场上验证，比选哪一类更重要。"
          }
        ]
      },
      {
        "heading": {
          "en": "What to take from it",
          "zh": "结论"
        },
        "paragraphs": [
          {
            "en": [
              "Trend following suited markets with long one-way moves (gold, silver, crypto) and lost little in sudden crashes.",
              "Mean reversion suited choppy commodity markets and kept drawdowns small by staying out most of the time, but buying dips in a crash was costly.",
              "Neither beat simply holding on most markets. Use them to shape risk, and judge any strategy on several markets, not one."
            ],
            "zh": [
              "趋势跟踪适合有长时间单边行情的市场（黄金、白银、加密货币），突然暴跌时亏得少。",
              "均值回归适合来回震荡的大宗商品市场，大部分时间不持仓，所以回撤小；但在暴跌中抄底代价很大。",
              "两者在大多数市场上都跑不赢直接持有。用它们来控制风险，并且在多个市场上检验一个策略，而不是只看一个。"
            ]
          },
          {
            "en": "The strategy heatmap shows every strategy on every market with current data. These are backtests, not investment advice.",
            "zh": "策略热力图上有每个策略在每个市场上的最新数据。以上都是回测结果，不构成投资建议。"
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-03"
  },
  {
    "slug": "gold-trading-strategies-backtested",
    "title": {
      "en": "We Backtested 56 Trading Strategies on Gold. Only 3 Beat Simply Holding It.",
      "zh": "我们在黄金上回测了 56 个交易策略，只有 3 个跑赢了直接持有"
    },
    "summary": {
      "en": "Gold more than doubled between November 2021 and November 2026, then fell 28% from its January 2026 peak. Over those five years only three of 56 rule-based strategies earned more than simply holding the gold ETF. But 55 had smaller drawdowns, eleven had a better Sharpe ratio, and trend and volatility rules worked noticeably better on gold than on the S&P 500.",
      "zh": "2021 年 11 月到 2026 年 11 月，黄金涨了一倍多，又从 2026 年 1 月的高点跌了 28%。这五年里，56 个规则化策略只有 3 个比直接持有黄金 ETF 赚得多。但有 55 个策略的最大回撤更小，11 个的夏普比率更高；而且趋势和波动率类策略在黄金上的表现明显好于在标普 500 上。"
    },
    "date": "2026-11-17",
    "updated": "2026-12-01",
    "readTime": "4 min read",
    "category": "Market Study",
    "featured": true,
    "homeFeaturedOrder": 2,
    "tags": [
      "Gold",
      "Volatility",
      "Regime",
      "Stop Loss"
    ],
    "sections": [
      {
        "heading": {
          "en": "The test",
          "zh": "测试方式"
        },
        "paragraphs": [
          {
            "en": "Every strategy on Quant Arena runs under the same rules: daily data, signals at the close executed on the next session, walk-forward optimization that re-fits parameters on past data every six months, full allocation without leverage, and no trading costs unless stated. This study uses the 56 strategies that trade gold through GLD, the largest gold ETF, from 3 November 2021 to 3 November 2026. Buy-and-hold means owning GLD for the whole period.",
            "zh": "Quant Arena 上的每个策略都按同一套规则回测：日线数据，收盘时出信号、下一个交易日执行，用滚动前推优化每六个月只用过去的数据重新选参数，满仓、不加杠杆，除非特别说明都不计交易成本。这次看的是在 GLD（规模最大的黄金 ETF）上交易的 56 个策略，时间从 2021 年 11 月 3 日到 2026 年 11 月 3 日。“买入持有”就是这五年一直拿着 GLD。"
          }
        ]
      },
      {
        "heading": {
          "en": "Sources and how to check the result",
          "zh": "数据来源与复核方法"
        },
        "paragraphs": [
          {
            "en": "The study uses GLD daily adjusted closing prices from Yahoo Finance through yfinance. GLD is the ETF proxy here. For a benchmark check, use GLD’s November 3, 2021 and November 3, 2026 adjusted closes. Divide the end value by the start value, subtract one for total return, and annualize the ratio over the five-year window. The strategy comparison uses the same endpoints and no trading costs.",
            "zh": "本研究用 yfinance 读取 Yahoo Finance 的 GLD 日线复权收盘价。GLD 是本次使用的黄金 ETF。复核基准时，取 2021 年 11 月 3 日和 2026 年 11 月 3 日的复权收盘价，用终值除以初值，减 1 得到总收益，再按五年换算成年化收益。策略对比使用相同起止日，未扣交易成本。"
          },
          {
            "en": "The linked GLD evidence pages show current versions of the underlying strategies and their available evidence. This article preserves the November 3 research snapshot. Vendor revisions and newer walk-forward windows may change results. An archived input manifest for exact reproduction of this article’s results is unavailable.",
            "zh": "下方 GLD 证据页展示的是策略当前版本以及可查的研究材料。本文保留截至 11 月 3 日的研究快照。数据供应商修订历史报价或后续滚动窗口都可能改变结果。本文暂无可用于逐项精确复现的原始输入清单。"
          },
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "href": "/methodology/",
                  "label": "Walk-forward test methodology"
                },
                {
                  "href": "/evidence/reg-01-regime-switch/gld/",
                  "label": "GLD evidence for Regime Switch"
                },
                {
                  "href": "/evidence/risk-03-stop-loss-overlay/gld/",
                  "label": "GLD evidence for Stop Loss Overlay"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "href": "/zh/methodology/",
                  "label": "滚动前推测试方法"
                },
                {
                  "href": "/zh/evidence/reg-01-regime-switch/gld/",
                  "label": "市场状态切换策略的 GLD 证据"
                },
                {
                  "href": "/zh/evidence/risk-03-stop-loss-overlay/gld/",
                  "label": "止损叠加策略的 GLD 证据"
                }
              ]
            }
          }
        ]
      },
      {
        "heading": {
          "en": "Gold was hard to beat",
          "zh": "黄金很难跑赢"
        },
        "paragraphs": [
          {
            "en": "Holding GLD returned 117% over the five years, 16.73% a year, with a Sharpe ratio of 0.91. Most of it came late: gold rose 27% in 2024 and 64% in 2025. Only three strategies earned a higher annual return, and none by more than a percentage point:",
            "zh": "这五年直接持有 GLD 的总收益是 117%，年化 16.73%，夏普比率 0.91。大部分涨幅来得很晚：2024 年涨了 27%，2025 年涨了 64%。只有 3 个策略的年化收益更高，而且领先都不到 1 个百分点："
          },
          {
            "en": [
              "**REG-01 Regime Switch**: 17.42% a year, worst drawdown 17.7%",
              "**RISK-01 Drawdown Control**: 17.12% a year, worst drawdown 24.4%",
              "**RISK-03 Stop Loss Overlay**: 16.92% a year, worst drawdown 13.9%"
            ],
            "zh": [
              "**REG-01 市场状态切换**：年化 17.42%，最大回撤 17.7%",
              "**RISK-01 回撤控制**：年化 17.12%，最大回撤 24.4%",
              "**RISK-03 止损叠加**：年化 16.92%，最大回撤 13.9%"
            ]
          },
          {
            "en": "It is the same story as on the S&P 500, where two of 62 strategies beat buy-and-hold over the same five years. In a strong, steady rally, any rule that spends time out of the market gives up return.",
            "zh": "这和标普 500 上的情况一样：同样五年，62 个策略里只有 2 个跑赢买入持有。在一轮又强又稳的上涨里，任何会离场的规则都要少赚一些。"
          }
        ]
      },
      {
        "heading": {
          "en": "Where the strategies won: risk",
          "zh": "策略赢在风险上"
        },
        "paragraphs": [
          {
            "en": "55 of the 56 strategies had a smaller worst drawdown than holding gold, which fell 28.3% at its worst; the exception, MOM-03 52-Week High Momentum, fell 33.9%. Most of the difference comes from simply not always being invested: the median strategy was in the market 47% of the time. Eleven strategies also had a higher Sharpe ratio than buy-and-hold, meaning more return for each unit of volatility.",
            "zh": "56 个策略中有 55 个的最大回撤小于直接持有黄金（最大回撤 28.3%）；唯一的例外是 MOM-03 52 周新高动量，最大回撤 33.9%。差别主要来自它们不总在场内：中位数策略只有 47% 的时间持仓。另外有 11 个策略的夏普比率高于买入持有，也就是每承担一单位波动，赚得更多。"
          },
          {
            "en": "The best balance came from **VOL-13 Volatility Regime Strategy**: 11.4% a year with a Sharpe ratio of 1.20 and a worst drawdown of 10.5%, less than 40% of buy-and-hold's. **REG-01 Regime Switch** came closest to having both: 17.4% a year, Sharpe 1.19, worst drawdown 17.7%. **RISK-03 Stop Loss Overlay** matched gold's return with half its drawdown (13.9%).",
            "zh": "平衡得最好的是 **VOL-13 波动率状态策略**：年化 11.4%，夏普 1.20，最大回撤 10.5%，还不到买入持有的 40%。**REG-01 市场状态切换** 最接近两头兼顾：年化 17.4%，夏普 1.19，最大回撤 17.7%。**RISK-03 止损叠加** 赚到了和黄金差不多的收益，回撤只有一半（13.9%）。"
          }
        ]
      },
      {
        "heading": {
          "en": "Gold suits trend and volatility rules",
          "zh": "黄金更适合趋势和波动率策略"
        },
        "paragraphs": [
          {
            "en": "All 56 strategies also ran on the S&P 500 (SPY) over the same five years, so they can be compared directly. 33 of the 56 had a higher Sharpe ratio on gold. By family, the median Sharpe ratio on gold versus SPY was:",
            "zh": "这 56 个策略同一时间段也都在标普 500（SPY）上跑过，可以直接对比。其中 33 个在黄金上的夏普比率更高。按策略类别看，黄金和 SPY 上的夏普中位数分别是："
          },
          {
            "en": [
              "Volatility strategies: 0.98 vs 0.47",
              "Trend following: 0.78 vs 0.53",
              "Momentum: 0.69 vs 0.63",
              "Mean reversion: 0.35 vs 0.42"
            ],
            "zh": [
              "波动率策略：0.98 对 0.47",
              "趋势跟踪：0.78 对 0.53",
              "动量：0.69 对 0.63",
              "均值回归：0.35 对 0.42"
            ]
          },
          {
            "en": "Gold's gains came in long runs, the kind of market that trend and volatility-breakout rules are built for. Buying dips did not help: mean-reversion rules did slightly worse on gold than on stocks.",
            "zh": "黄金的涨幅是一段一段持续出来的，正好是趋势和波动率突破规则擅长的行情。逢低买入就没占到便宜：均值回归策略在黄金上反而比在股票上稍差。"
          }
        ]
      },
      {
        "heading": {
          "en": "The last twelve months: a 28% fall",
          "zh": "最近 12 个月：一次 28% 的下跌"
        },
        "paragraphs": [
          {
            "en": "The last year looked very different. Gold peaked on 29 January 2026, fell 28% to its low on 30 October, and ended the twelve months 2.6% lower. 41 of the 56 strategies did better than holding, and all but one had a smaller drawdown.",
            "zh": "最近一年完全是另一番景象。黄金在 2026 年 1 月 29 日见顶，到 10 月 30 日的低点跌了 28%，整整 12 个月下来跌了 2.6%。56 个策略里有 41 个比持有表现好，除了一个之外回撤都更小。"
          },
          {
            "en": "The one-year leader was **MR-01 RSI Mean Reversion**: +18.5% with a Sharpe ratio of 1.80, from 22 trades and only 9% of the time in the market. Over the full five years the same strategy made 4.8% a year on gold. Twenty-two trades is a small sample, and one-year leaders change often, so treat them with care.",
            "zh": "近一年排第一的是 **MR-01 RSI 均值回归**：收益 +18.5%，夏普 1.80，只交易了 22 次，持仓时间仅占 9%。但放到完整的五年，同一个策略在黄金上的年化只有 4.8%。22 笔交易的样本很小，一年期的冠军也经常换人，看的时候要谨慎。"
          }
        ]
      },
      {
        "heading": {
          "en": "How sure can we be?",
          "zh": "这些结果有多可靠"
        },
        "paragraphs": [
          {
            "en": "On gold, 25 of the 56 strategies have a probabilistic Sharpe ratio above 95%: judged on its own, each has a 95% or higher probability that its true Sharpe ratio is above zero. On the S&P 500 the count is 11 of 62. But once you correct for testing hundreds of strategy-and-market pairs at the same time (the deflated Sharpe ratio), none reaches 95%; the best, VOL-13, gets to 80%.",
            "zh": "在黄金上，56 个策略中有 25 个的概率夏普比率（PSR）超过 95%：单独来看，每个都有 95% 以上的把握真实夏普大于 0。在标普 500 上是 62 个中有 11 个。但如果考虑到我们同时测试了几百个“策略 × 市场”组合（Deflated Sharpe），没有一个能达到 95%，最高的 VOL-13 也只有 80%。"
          },
          {
            "en": "That is the same lesson as in our luck-adjusted study of all 72 strategies: these are promising candidates, not proven edges.",
            "zh": "这和我们对全部 72 个策略做的运气修正研究结论一样：这些是值得关注的候选，而不是被证明了的优势。"
          }
        ]
      },
      {
        "heading": {
          "en": "Before costs",
          "zh": "还没算交易成本"
        },
        "paragraphs": [
          {
            "en": "All figures are before trading costs. At an assumed 10 basis points per unit traded, the strategies above give up between 0.3 and 2 points of annual return: about 0.3 for RISK-01, 0.9 for REG-01, 1.6 for RISK-03 and 2 for VOL-13. Busier strategies pay much more: TREND-17 Chandelier Exit, with 332 trades, drops from 11.5% to roughly 4.8% a year. Every strategy page has a cost slider to try other levels.",
            "zh": "以上数字都没扣交易成本。按每单位成交 10 个基点的成本估算，上面这些策略每年要少赚 0.3 到 2 个百分点：RISK-01 约 0.3，REG-01 约 0.9，RISK-03 约 1.6，VOL-13 约 2。交易越频繁，成本越高：交易了 332 次的 TREND-17 吊灯止损，年化会从 11.5% 降到 4.8% 左右。每个策略页面都有成本滑块，可以试试别的成本水平。"
          }
        ]
      },
      {
        "heading": {
          "en": "What to take from it",
          "zh": "结论"
        },
        "paragraphs": [
          {
            "en": [
              "If you just wanted gold's return, holding it was hard to beat: 53 of 56 strategies earned less over five years.",
              "If you wanted gold with less pain, several rules cut the worst drawdown by between a third and almost two-thirds while keeping much of the return, and volatility- and regime-based rules did best.",
              "One-year winners, and any result not adjusted for multiple testing, deserve extra skepticism."
            ],
            "zh": [
              "如果只是想拿到黄金的收益，直接持有很难被超越：五年下来 56 个策略里有 53 个赚得更少。",
              "如果想少受点罪，有几个规则把最大回撤砍掉了三分之一到将近三分之二，同时保住了大部分收益，其中波动率和市场状态类策略做得最好。",
              "一年期的冠军，以及没做多重检验修正的结果，都要多打几个问号。"
            ]
          },
          {
            "en": "The gold column of the strategy heatmap and the leaderboard show the current numbers, updated every trading day. These are backtests, not investment advice.",
            "zh": "策略热力图的黄金一列和排行榜上有最新数字，每个交易日更新。以上都是回测结果，不构成投资建议。"
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-03"
  },
  {
    "slug": "luck-adjusted-sharpe-72-strategies",
    "title": {
      "en": "We Backtested 72 Strategies. After Adjusting for Luck, None Clearly Beat the Odds.",
      "zh": "我们回测了 72 个策略，扣除运气之后，没有一个能明确胜出"
    },
    "summary": {
      "en": "104 strategy-and-market combinations look statistically convincing on their own. Once you account for the fact that we tested hundreds of them at the same time, the number drops to zero. Here is what that means for reading any leaderboard, including ours.",
      "zh": "单独看，有 104 个“策略 × 市场”的结果在统计上很有说服力；可一旦考虑到我们同时测试了几百个，这个数字就变成了零。这对怎么看任何排行榜（包括我们自己的）都很重要。"
    },
    "date": "2026-11-03",
    "readTime": "3 min read",
    "category": "Methodology",
    "featured": true,
    "tags": [
      "Sharpe Ratio",
      "Overfitting",
      "Statistics"
    ],
    "sections": [
      {
        "heading": {
          "en": "The setup",
          "zh": "测试方式"
        },
        "paragraphs": [
          {
            "en": "Quant Arena runs 72 systematic strategies on up to 10 markets — US stocks (SPY), gold, silver, oil, natural gas, agriculture, broad commodities, EUR/USD, bitcoin and ether — with the same rules, the same walk-forward optimization and the same metrics. Over the last five years of data that gives 576 strategy-and-market results.",
            "zh": "Quant Arena 在最多 10 个市场上运行 72 个系统化策略：美股（SPY）、黄金、白银、原油、天然气、农产品、综合大宗商品、欧元/美元、比特币和以太坊。所有策略使用同样的规则、同样的滚动前推优化和同样的指标。近五年的数据一共给出 576 个“策略 × 市场”结果。"
          },
          {
            "en": "For each one we compute two numbers that try to answer the question \"is this edge real or luck?\":",
            "zh": "每个结果我们都算两个数，试图回答“这是真本事还是运气”："
          },
          {
            "en": [
              "The **probabilistic Sharpe ratio (PSR)**: the probability that the true Sharpe ratio is above zero, given how long and how lumpy the return history is.",
              "The **deflated Sharpe ratio (DSR)**: the same question, but against the best Sharpe ratio you would expect from luck alone when you test many strategies at once."
            ],
            "zh": [
              "**概率夏普（PSR）**：结合收益记录的长度和形状，真实夏普大于 0 的概率。",
              "**Deflated 夏普（DSR）**：同一个问题，但比较对象换成“同时测试很多策略时，单靠运气能达到的最好夏普”。"
            ]
          }
        ]
      },
      {
        "heading": {
          "en": "What the numbers say",
          "zh": "数据怎么说"
        },
        "paragraphs": [
          {
            "en": "Looked at one by one, 104 of the 576 results have a PSR above 95%. That is the kind of number that ends up in a marketing deck.",
            "zh": "逐个看，576 个结果里有 104 个的 PSR 超过 95%，这种数字很容易被写进宣传材料。"
          },
          {
            "en": "The DSR tells a different story. Not a single result clears 95%. The best is SAR-01 Parabolic SAR on EUR/USD at 91%, followed by REG-14 Volatility Regime Switch on gold (85%), MACRO-01 Cross-Asset Momentum on SPY (84%), TREND-20 Vortex Indicator on EUR/USD (83%), and MR-03 Kalman Filter Mean Reversion on broad commodities and VOL-13 Volatility Regime Strategy on gold (82% each). The median DSR across all 576 results is 23%.",
            "zh": "DSR 给出的答案完全不同：没有一个结果超过 95%。最高的是欧元/美元上的 SAR-01 抛物线 SAR（91%），其后是黄金上的 REG-14 波动率状态切换（85%）、SPY 上的 MACRO-01 跨资产动量（84%）、欧元/美元上的 TREND-20 涡旋指标（83%），以及综合大宗商品上的 MR-03 卡尔曼滤波均值回归和黄金上的 VOL-13 波动率状态策略（都是 82%）。576 个结果的 DSR 中位数只有 23%。"
          },
          {
            "en": "In plain words: if you pick the best-looking strategy after trying hundreds, a five-year Sharpe ratio of 1.2–1.5 is roughly what chance alone would hand you.",
            "zh": "说白了：试了几百个之后挑出看起来最好的那个，五年夏普 1.2 到 1.5，差不多就是运气本身能给你的水平。"
          }
        ]
      },
      {
        "heading": {
          "en": "Why this happens",
          "zh": "为什么会这样"
        },
        "paragraphs": [
          {
            "en": "Every extra strategy you test is another lottery ticket. With 60 strategies on the same market, the luckiest one will usually show a Sharpe ratio well above its true value. The DSR, introduced by Bailey and López de Prado, estimates how high that \"luckiest ticket\" should be from the spread of all the results, and only gives credit for the part above it.",
            "zh": "每多测试一个策略，就多买了一张彩票。同一个市场上有 60 个策略时，最幸运的那个，夏普通常会明显高于它的真实水平。Bailey 和 López de Prado 提出的 DSR，用所有结果的离散程度估计“最幸运的那张彩票”该有多高，只把超过这条线的部分算作真本事。"
          },
          {
            "en": "Two details in our setup make the bar higher, not lower. First, the same strategy appears on many correlated markets. Second, walk-forward optimization picks parameters from a small grid every six months, which is itself a form of testing. We count only the strategies, not the parameter sets, so if anything our DSR is still generous.",
            "zh": "我们的设置里有两点会让门槛更高而不是更低：第一，同一个策略出现在多个相关的市场上；第二，滚动前推优化每六个月从一个小参数网格里挑参数，这本身也是一种“多次测试”。我们只把策略个数算作试验次数，没有算参数组合，所以我们的 DSR 其实还偏宽松。"
          }
        ]
      },
      {
        "heading": {
          "en": "Buy-and-hold is a hard benchmark",
          "zh": "买入持有是个很难打败的基准"
        },
        "paragraphs": [
          {
            "en": "The same five years show how high the bar was. Buy-and-hold SPY returned about 13.2% a year with a Sharpe ratio of 0.81. Only 1 of the 62 strategies tested on SPY beat it on annual return, and 14 beat it on Sharpe ratio. Most timing strategies spend part of the time in cash, so they give up return in exchange for smaller drawdowns — a trade-off that can be worth it, but is not \"beating the market\".",
            "zh": "同样这五年，也能看出门槛有多高：买入持有 SPY 年化约 13.2%，夏普 0.81。在 SPY 上测试的 62 个策略里，只有 1 个年化收益超过它，14 个夏普超过它。大多数择时策略有一部分时间空仓，用更小的回撤换了更低的收益——这种交换可能值得，但它不等于“跑赢市场”。"
          }
        ]
      },
      {
        "heading": {
          "en": "How to use this when you read a leaderboard",
          "zh": "看排行榜时可以怎么用"
        },
        "paragraphs": [
          {
            "en": [
              "Treat a high Sharpe ratio as a reason to look closer, not as a conclusion. Check the DSR on the strategy page.",
              "Prefer strategies that hold up across markets and time windows. The Arena Score's robustness component uses the worst Sharpe across the 1-, 3-, 5-year and full windows for exactly this reason.",
              "Look at what a strategy was designed to do. A trend filter that halves the drawdown of buy-and-hold is doing its job even if its DSR is modest.",
              "Remember the costs. Our backtests do not subtract commissions or slippage; strategy pages show an estimate after 10 basis points."
            ],
            "zh": [
              "把高夏普当成值得细看的理由，而不是结论。去策略页看看 DSR。",
              "优先选在不同市场、不同时间窗口都站得住的策略。Arena Score 的稳健性分项用的就是 1 年、3 年、5 年和全部历史中最差的那个夏普。",
              "看策略本来想解决什么问题。一个把买入持有的回撤砍掉一半的趋势过滤，即使 DSR 不高，也是在做它该做的事。",
              "别忘了成本。我们的回测没有扣佣金和滑点；策略页给出了扣除 10 个基点后的估算。"
            ]
          }
        ]
      },
      {
        "heading": {
          "en": "What we changed",
          "zh": "我们做了什么调整"
        },
        "paragraphs": [
          {
            "en": "The deflated Sharpe ratio now appears on every strategy page next to the probabilistic Sharpe ratio, and the Arena Score uses PSR for its significance component. We would rather show an honest \"probably luck\" than a confident number that will not survive the next five years.",
            "zh": "现在每个策略页都会在概率夏普旁边显示 Deflated 夏普，Arena Score 的统计可信度分项也使用 PSR。我们宁愿诚实地告诉你“很可能是运气”，也不想给出一个下一个五年就站不住的漂亮数字。"
          }
        ]
      }
    ],
    "dataAsOf": "2026-08-14"
  },
  {
    "slug": "free-mt5-expert-advisors-backtested",
    "title": {
      "en": "We Tried to Backtest 1,063 Free MT5 Expert Advisors. Here Is What Survived.",
      "zh": "我们试着回测了 1063 个免费 MT5 EA，最后留下了什么"
    },
    "summary": {
      "en": "In this historical test, we attempted to convert 1,063 free MetaTrader 5 EAs and run them on four markets. More than half of the planned EA-market runs used entry logic the converter did not support. Of the 1,123 accepted results, about half were profitable. Only 30 EAs were profitable on all four markets in this batch.",
      "zh": "在这次历史测试中，我们尝试转换 1063 个免费 MetaTrader 5 EA，并在四个市场上运行。计划中的 EA 与市场组合有一半以上采用了转换器不支持的开仓逻辑。在 1123 项通过筛选的结果中，约一半盈利。本批次中，仅有 30 个 EA 在四个市场上都盈利。"
    },
    "date": "2026-11-03",
    "updated": "2026-12-02",
    "readTime": "3 min read",
    "category": "EA Research",
    "featured": false,
    "tags": [
      "MT5",
      "Expert Advisor",
      "Backtest",
      "Risk"
    ],
    "sections": [
      {
        "heading": {
          "en": "What we did",
          "zh": "我们做了什么"
        },
        "paragraphs": [
          {
            "en": "**Historical batch, corrected 3 November 2026:** We found 85 converted EAs with the same backtest summaries as other EAs across all markets. We excluded the 298 affected runs and recalculated the figures below. The exclusion changed the gold figures the most because most excluded runs had been profitable on gold. The figures here still describe the May 2025 to May 2026 hourly test. The current ranking links a separate archived batch and may display different results.",
            "zh": "**历史批次，2026 年 11 月 3 日修正：** 我们发现 85 个转换后的 EA 在所有市场上的回测摘要都与其他 EA 相同。我们排除了受到影响的 298 次运行，并重新计算下文的数字。被排除的运行大多在黄金上盈利，因此黄金数字变化最大。这里的数字仍对应 2025 年 5 月至 2026 年 5 月的小时线测试。当前排名链接到另外封存的批次，结果可能不同。"
          },
          {
            "en": "We selected 1,063 MQL5 CodeBase entries from a catalog of 1,515 for automated Python conversion. The planned test covered four markets: EUR/USD, GBP/USD, USD/JPY and gold, with hourly data from May 2025 to May 2026. Runs that could execute used the same modeled account: $10,000, 1:100 leverage, the EA's lot size, one order at a time, a fixed commission rule, and a stop-out below 10% of starting equity.",
            "zh": "我们从收录的 1515 个 MQL5 代码库条目中选出 1063 个尝试自动转换为 Python。计划测试覆盖 EUR/USD、GBP/USD、USD/JPY 和黄金四个市场，使用 2025 年 5 月至 2026 年 5 月的小时线。可执行的运行采用相同账户模型：1 万美元初始资金、1:100 杠杆、EA 自身的手数、一次一张订单、统一的佣金规则，以及净值跌破初始资金的 10% 时强制平仓。"
          },
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "label": "Current EA ranking and batch manifest",
                  "href": "/ea-ranking/"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "label": "当前 EA 排名和批次记录",
                  "href": "/zh/ea-ranking/"
                }
              ]
            }
          }
        ]
      },
      {
        "heading": {
          "en": "Most EAs could not be tested",
          "zh": "大多数 EA 没法测试"
        },
        "paragraphs": [
          {
            "en": "Automatic conversion is hard. Out of 4,252 EA-and-market runs:",
            "zh": "自动转换很难。4252 次“EA × 市场”运行中："
          },
          {
            "en": [
              "2,348 came from EAs whose entry logic the converter could not translate (custom indicators, unusual order handling). We label them \"not convertible yet\" instead of pretending they were tested.",
              "144 depend on a custom indicator the converter replaced with a placeholder, so they do not test the real EA.",
              "155 converted but never traded. For 112 of them we can point to the conversion bug: the fast and slow settings of a crossover were lost, a price-based indicator was asked to cross zero, lines on different scales were compared, or no entry rule survived.",
              "88 stopped with an error, and 96 traded too little or produced a flat curve.",
              "298 runs from 85 different EAs came out exactly identical to another EA's run on every market, which means the conversion lost what made them different. We no longer count them.",
              "1,123 results are reliable enough to rank."
            ],
            "zh": [
              "2348 次来自转换器无法翻译开仓逻辑的 EA（自定义指标、特殊的下单方式等）。我们把它们标为“暂不支持转换”，而不是假装测过。",
              "144 次依赖转换器无法翻译的自定义指标，回测里用了占位指标代替，测的并不是 EA 的真实逻辑。",
              "155 次转换成功但从未交易。其中 112 次能找到具体的转换错误：均线交叉的快慢参数丢失、要求基于价格的指标穿越 0、拿量纲不同的两条线比较，或者开仓规则在转换中丢了。",
              "88 次运行报错，96 次交易太少或曲线持平。",
              "还有 85 个不同的 EA、共 298 次运行，在每个市场上都和另一个 EA 的结果一模一样，说明转换丢掉了它们各自的特点，这些我们不再计入。",
              "剩下 1123 个结果足够可信，可以排名。"
            ]
          }
        ]
      },
      {
        "heading": {
          "en": "The results we trust",
          "zh": "可信的结果"
        },
        "paragraphs": [
          {
            "en": [
              "About half were profitable: 562 of 1,123. The median result was roughly zero over the year, with a median maximum drawdown of 7.8%. The typical EA had a longest losing streak of 6 trades and held a position for about a day.",
              "On the three currency pairs the typical EA went nowhere: the median result was −0.12%, and only 27 of 830 currency results made more than 10%.",
              "Gold looks better than it is. Gold rose 44% over the test year, so long-leaning systems were carried by the trend: the median gold result was +4.5% — with a median drawdown of 60%. 61 of 293 gold runs (21%) lost the whole account.",
              "Consistency was rare: of 271 EAs with reliable results on all four markets, 30 were profitable on every one.",
              "187 results had a Sharpe ratio above 1. Over a single year that is easy to reach by chance, which is why the EA Ranking also shows the recovery factor and how many markets an EA made money on."
            ],
            "zh": [
              "大约一半赚钱：1123 个里有 562 个。中位数结果一年基本是 0，最大回撤中位数 7.8%。典型的 EA 最长连亏 6 笔，平均持仓大约一天。",
              "在三个货币对上，典型的 EA 原地踏步：中位数结果是 −0.12%，830 个外汇结果里只有 27 个赚了 10% 以上。",
              "黄金的数字看起来比实际好。测试这一年黄金涨了 44%，偏多的系统是被趋势带着走的：黄金结果的中位数是 +4.5%，但回撤中位数高达 60%；293 次黄金回测里有 61 次（21%）把整个账户亏光。",
              "稳定的很少：在四个市场都有可信结果的 271 个 EA 里，只有 30 个在每个市场都盈利。",
              "187 个结果的夏普超过 1。只看一年，这个水平很容易靠运气达到，所以 EA 排行榜还展示了恢复因子和 EA 在几个品种上赚钱。"
            ]
          }
        ]
      },
      {
        "heading": {
          "en": "Categories and risk",
          "zh": "类别与风险"
        },
        "paragraphs": [
          {
            "en": "Among the 831 EAs whose source we could read, 55 add to a position after losses or open a grid, and 23 of those have no stop loss. In our backtests martingale EAs did not show the usual very high win rates (median 49%), most likely because the automatic conversion trades a fixed lot size instead of reproducing the lot multiplication. Their real-world risk is therefore higher than these numbers suggest — read the risk review on each EA page, not only the backtest.",
            "zh": "能读到源码的 831 个 EA 里，有 55 个会在亏损后加仓或铺网格，其中 23 个没有止损。在我们的回测里，马丁 EA 并没有表现出通常那种很高的胜率（中位数 49%），很可能是因为自动转换用了固定手数，没有还原加倍下注的逻辑。所以它们在真实交易中的风险比这些数字显示的更高——请看每个 EA 页面上的风险评估，而不只是回测结果。"
          }
        ]
      },
      {
        "heading": {
          "en": "How to use the EA Arena",
          "zh": "怎么用 EA 竞技场"
        },
        "paragraphs": [
          {
            "en": [
              "Treat \"not convertible yet\" as \"unknown\", not \"bad\".",
              "Look for EAs that hold up on several markets, not one spectacular result. The \"Markets\" column in the EA Ranking shows this at a glance.",
              "On gold, check the drawdown before the profit: 0.1 lot of gold on a $10,000 account is a much bigger bet than 0.1 lot of EUR/USD.",
              "Check the risk rating and the risk points before the P&L.",
              "Free code is a learning resource. If you trade an EA, test it yourself in the MT5 Strategy Tester with your broker's data and costs — and you can compare the result with the arena in the Strategy Lab."
            ],
            "zh": [
              "把“暂不支持转换”理解为“未知”，而不是“不好”。",
              "找在多个市场上都站得住的 EA，而不是某一次特别亮眼的结果。EA 排行榜里的“盈利品种”一栏一眼就能看出来。",
              "看黄金 EA 时先看回撤再看收益：1 万美元的账户做 0.1 手黄金，风险比 0.1 手欧元/美元大得多。",
              "先看风险等级和风险点，再看盈亏。",
              "免费代码是很好的学习材料。如果要实盘，请用自己券商的数据和成本在 MT5 策略测试器里重新测试——测完可以到策略实验室和竞技场的策略比一比。"
            ]
          }
        ]
      }
    ]
  },
  {
    "slug": "which-strategies-survived-2022",
    "title": {
      "en": "Which Strategies Survived 2022, and Did the Winners Keep Winning?",
      "zh": "哪些策略熬过了 2022 年？赢家后来还继续赢吗？"
    },
    "summary": {
      "en": "In calendar 2022 US stocks fell 18.2% and only 10 of 55 single-market strategies finished positive, 8 of them mean-reversion rules. In 2023 those ten all stayed positive, yet their median return was 3.7% against 14.8% for the rest, and the rank correlation between the two years was −0.58.",
      "zh": "2022 日历年美股下跌 18.2%，55 个单市场策略里只有 10 个收正，其中 8 个是均值回归规则。到 2023 年，这十个全部继续为正，但收益中位数只有 3.7%，其余策略是 14.8%，两年排名的秩相关系数为 −0.58。"
    },
    "date": "2026-11-03",
    "readTime": "5 min read",
    "category": "Market Study",
    "featured": false,
    "tags": [
      "Bear Market",
      "2022",
      "Mean Reversion",
      "Trend",
      "Persistence"
    ],
    "sections": [
      {
        "heading": {
          "en": "The question and how it was tested",
          "zh": "问题与测试方法"
        },
        "paragraphs": [
          {
            "en": "This article asks which of the site's rule-based strategies came through it with a gain, what they had in common, and whether being a 2022 winner told you anything about 2023.",
            "zh": "本文要回答的是：站内的规则型策略里，哪些在 2022 年带着盈利走了出来，它们有什么共同点，以及“2022 年的赢家”对 2023 年有没有预示作用。"
          },
          {
            "en": "The test is calendar 2022: the return from the last close of 2021 to the last close of 2022, for 55 single-market strategies on each of ten markets, 550 strategy-market series in all. The original study excluded Divergence Strategy (COMBO-03) because that version used future bars. The figures retain the original sample. The 16 portfolio strategies, which trade baskets, are counted separately. Parameters come from walk-forward selection, positions are decided at the close and earn the next day's return, and everything is before trading costs. Data runs to 2026-11-11.",
            "zh": "测试区间为 2022 日历年：从 2021 年最后一个收盘价到 2022 年最后一个收盘价。覆盖 10 个市场、每个市场 55 个单市场策略，共 550 条“策略-市场”序列。原研究排除了当时使用未来行情的 Divergence Strategy（COMBO-03）。文中数字沿用原样本。16 个投资组合类策略（交易一篮子资产）单独统计。参数由滚动前推优化选出，仓位在收盘时决定并赚取次日收益，所有结果均未扣交易成本。数据截至 2026-11-11。"
          }
        ]
      },
      {
        "heading": {
          "en": "US stocks: ten of 55 finished positive",
          "zh": "美股：55 个里 10 个收正"
        },
        "paragraphs": [
          {
            "en": "Buy-and-hold SPY lost 18.2% in 2022, with a maximum drawdown inside the year of −24.5%. Of the 55 strategies, 10 finished positive, 2 finished flat with no trades (Elder Triple Screen, TREND-19, and TRIX Reversion, MR-13) and 43 lost money. The median was −6.4%. Fifty-one lost less than holding; three lost more, and a fourth, Stop Loss Overlay, matched it to two decimals (−18.18%).",
            "zh": "2022 年买入持有 SPY 亏损 18.2%，年内最大回撤为 −24.5%。55 个策略中，10 个收正，2 个持平且没有交易（Elder Triple Screen，TREND-19；TRIX Reversion，MR-13），43 个亏损，中位数为 −6.4%。51 个亏得比持有少，3 个亏得更多，还有 1 个——Stop Loss Overlay——与持有在小数点后两位上持平（−18.18%）。"
          },
          {
            "en": "The ten winners were RSI Mean Reversion (MR-01, +11.2%), Ultimate Oscillator (MR-15, +10.4%), Linear Regression Channel (TREND-14, +9.4%), Kalman Filter Mean Reversion (MR-03, +6.2%), Stochastic Oscillator Reversion (MR-10, +5.7%), Bollinger Band Reversion (MR-02, +5.7%), Z-Score Mean Reversion (MR-06, +4.7%), Hurst-Filtered Mean Reversion (MR-07, +4.5%), Detrended Price Oscillator (MR-14, +1.7%) and MACD + RSI Filter (COMBO-02, +1.1%).",
            "zh": "十个赢家依次是：RSI Mean Reversion（MR-01，+11.2%）、Ultimate Oscillator（MR-15，+10.4%）、Linear Regression Channel（TREND-14，+9.4%）、Kalman Filter Mean Reversion（MR-03，+6.2%）、Stochastic Oscillator Reversion（MR-10，+5.7%）、Bollinger Band Reversion（MR-02，+5.7%）、Z-Score Mean Reversion（MR-06，+4.7%）、Hurst-Filtered Mean Reversion（MR-07，+4.5%）、Detrended Price Oscillator（MR-14，+1.7%）和 MACD + RSI Filter（COMBO-02，+1.1%）。"
          },
          {
            "en": "The worst were Drawdown Control (RISK-01, −24.3%), Parabolic SAR (SAR-01, −19.5%), Time-Series Momentum (MOM-01, −18.5%) and Stop Loss Overlay (RISK-03, −18.2%), the first three below holding and the fourth level with it, followed by HMA Crossover (HMA-01, −17.7%) and Williams %R Reversion (MR-11, −17.4%).",
            "zh": "表现最差的是 Drawdown Control（RISK-01，−24.3%）、Parabolic SAR（SAR-01，−19.5%）、Time-Series Momentum（MOM-01，−18.5%）和 Stop Loss Overlay（RISK-03，−18.2%），前三个低于持有，第四个与持有持平；其后是 HMA Crossover（HMA-01，−17.7%）和 Williams %R Reversion（MR-11，−17.4%）。"
          }
        ]
      },
      {
        "heading": {
          "en": "Which families held up",
          "zh": "哪些类型扛住了"
        },
        "paragraphs": [
          {
            "en": "Using the strategy tags (a strategy can carry several):",
            "zh": "按策略标签统计（一个策略可以带多个标签）："
          },
          {
            "en": [
              "**Mean Reversion:** 15 strategies, median +1.7%, 8 positive. The six that lost money included Williams %R Reversion (−17.4%) and CCI Mean Reversion (MR-05, −10.3%), so the tag is no guarantee.",
              "**Trend:** 24 strategies, median −8.0%, 1 positive (Linear Regression Channel).",
              "**Momentum:** 12 strategies, median −10.8%, 1 positive (MACD + RSI Filter).",
              "**Volatility:** 9 strategies, median −8.0%, 1 positive (Bollinger Band Reversion).",
              "**Regime:** 4 strategies, median −12.7%, none positive. **Risk Management:** 4 strategies, median −16.0%, none positive."
            ],
            "zh": [
              "**均值回归（Mean Reversion）**：15 个策略，中位数 +1.7%，8 个为正。亏钱的 6 个包括 Williams %R Reversion（−17.4%）和 CCI Mean Reversion（MR-05，−10.3%），所以这个标签并不保证什么。",
              "**趋势（Trend）**：24 个策略，中位数 −8.0%，1 个为正（Linear Regression Channel）。",
              "**动量（Momentum）**：12 个策略，中位数 −10.8%，1 个为正（MACD + RSI Filter）。",
              "**波动率（Volatility）**：9 个策略，中位数 −8.0%，1 个为正（Bollinger Band Reversion）。",
              "**市场状态（Regime）**：4 个策略，中位数 −12.7%，无一为正。**风险管理（Risk Management）**：4 个策略，中位数 −16.0%，无一为正。"
            ]
          },
          {
            "en": "Eight of the ten winners carry the Mean Reversion tag. A note on what these rules do: RSI Mean Reversion is long only on days when its 14-day RSI is below 30 and flat otherwise (it does not hold until RSI recovers), which is why it was in the market on just 13% of days.",
            "zh": "十个赢家中有 8 个带均值回归标签。顺便说明这类规则实际怎么做：RSI Mean Reversion 只在 14 日 RSI 低于 30 的那些天持有，其余时间空仓（并不会一直持有到 RSI 回升），所以它在 2022 年只有 13% 的日子在场内。"
          }
        ]
      },
      {
        "heading": {
          "en": "What the survivors had in common",
          "zh": "幸存者的共同点"
        },
        "paragraphs": [
          {
            "en": "They were rarely invested and shallow in their losses. The ten winners were in the market a median 25% of days in 2022 against 36% for the 43 losers, and nine of ten were under 50%. Their worst drawdown inside the year had a median of −8.2% (range −5.5% to −13.7%), against −13.3% for the losers and −24.5% for SPY. Across all 55 strategies the rank correlation between 2022 return and days in the market was −0.42.",
            "zh": "它们很少持仓，亏损也浅。十个赢家在 2022 年的持仓天数占比中位数为 25%，43 个亏损策略为 36%，十个里有九个低于 50%。它们年内最大回撤的中位数为 −8.2%（范围 −5.5% 到 −13.7%），亏损策略为 −13.3%，SPY 为 −24.5%。在全部 55 个策略中，2022 年收益与持仓天数占比的秩相关系数为 −0.42。"
          },
          {
            "en": "Being out of the market was not enough. Twenty strategies were invested under 25% of days and only five of them finished positive; their median return was −3.1%. The one winner that was heavily invested, Linear Regression Channel, was in the market 65% of days, and its code lets it go short: it was short on 33% of days in 2022. It is the only one of the 55 US-stock strategies besides Crisis Alpha (TAIL-01) that took short positions that year.",
            "zh": "但光是少持仓还不够。有 20 个策略的持仓天数占比低于 25%，其中只有 5 个收正，它们的收益中位数是 −3.1%。唯一重仓的赢家是 Linear Regression Channel，持仓 65% 的日子，而它的代码允许做空：2022 年有 33% 的日子是空头。2022 年在 55 个美股策略中，除它之外只有 Crisis Alpha（TAIL-01）持有过空头仓位。"
          }
        ]
      },
      {
        "heading": {
          "en": "Other markets: 2022 was a commodity year",
          "zh": "其他市场：2022 是大宗商品年"
        },
        "paragraphs": [
          {
            "en": "Across all ten markets 231 of 550 series finished positive. The split follows the market, not the rule:",
            "zh": "10 个市场合计，550 条序列中有 231 条收正。分化跟着市场走，而不是跟着规则走："
          },
          {
            "en": [
              "Where holding rose (oil +29.0%, broad commodities +19.3%, natural gas +12.9%, agriculture +2.5%, silver +2.4%), 168 of 275 series were positive.",
              "Where holding fell (US stocks −18.2%, EUR/USD −5.9%, gold −0.8%, bitcoin −64.3%, ether −67.5%), only 63 of 275 were."
            ],
            "zh": [
              "持有上涨的市场（原油 +29.0%、综合大宗商品 +19.3%、天然气 +12.9%、农产品 +2.5%、白银 +2.4%），275 条序列中有 168 条为正。",
              "持有下跌的市场（美股 −18.2%、欧元/美元 −5.9%、黄金 −0.8%、比特币 −64.3%、以太坊 −67.5%），275 条里只有 63 条为正。"
            ]
          },
          {
            "en": "Bitcoin was the starkest case: all 55 strategies lost less than holding, but only four finished positive, while on ether 11 did. No single family dominated outside US stocks: mean reversion was positive in 63 of 150 series (median −0.9%) and trend in 100 of 240 (median −1.0%). Of the 16 portfolio strategies, 6 finished positive, led by Dual Momentum (MOM-02, +29.0%), Hierarchical Risk Parity (PORT-05, +20.4%) and FX Carry (CARRY-01, +20.2%).",
            "zh": "比特币最极端：55 个策略全部亏得比持有少，但只有 4 个收正，以太坊上则有 11 个。美股之外没有哪一类明显占优：均值回归类 150 条序列中 63 条为正（中位数 −0.9%），趋势类 240 条中 100 条为正（中位数 −1.0%）。16 个投资组合类策略中有 6 个收正，领先的是 Dual Momentum（MOM-02，+29.0%）、Hierarchical Risk Parity（PORT-05，+20.4%）和 FX Carry（CARRY-01，+20.2%）。"
          }
        ]
      },
      {
        "heading": {
          "en": "Did 2022's winners keep winning in 2023?",
          "zh": "2022 年的赢家在 2023 年继续赢了吗？"
        },
        "paragraphs": [
          {
            "en": "They did not, on any measure we tried. SPY rose 26.2% in 2023 and 51 of the 55 US-stock strategies were positive. All ten 2022 winners were positive again, but none beat holding, and their median return was 3.7% against 14.8% for the other 45. The ten worst of 2022 returned a median 17.1% in 2023. Only one of the 2022 top ten finished in the top half of the 2023 ranking, and their median 2023 rank was 45 out of 55. The Spearman rank correlation between the two years was −0.58.",
            "zh": "不论怎么算，都没有。2023 年 SPY 上涨 26.2%，55 个美股策略中有 51 个为正。2022 年的十个赢家这一年也都为正，但没有一个跑赢持有，收益中位数是 3.7%，其余 45 个是 14.8%。2022 年最差的十个策略在 2023 年的收益中位数为 17.1%。2022 年前十名里只有一个在 2023 年排进前一半，它们 2023 年排名的中位数是 55 个中的第 45 名。两年之间的 Spearman 秩相关系数为 −0.58。"
          },
          {
            "en": "The other nine markets are less clear-cut but lean the same way. Across all ten markets the correlation was positive on only three, ranging from −0.58 to 0.21. Pooling all markets, 103 of the 231 strategies that made money in 2022 were positive in 2023 (median −0.4%), against 207 of the 319 others (median +4.1%).",
            "zh": "其余九个市场没有这么清晰，但倾向相同：10 个市场里只有 3 个相关系数为正，范围在 −0.58 到 0.21 之间。把所有市场合并来看，2022 年赚钱的 231 条序列中有 103 条在 2023 年为正（中位数 −0.4%），其余 319 条中有 207 条为正（中位数 +4.1%）。"
          }
        ]
      },
      {
        "heading": {
          "en": "What this does not show",
          "zh": "这些数字没有说明什么"
        },
        "paragraphs": [
          {
            "en": "One year is one observation per strategy, and market conditions produced much of it: the same rules scored very differently across markets. The negative correlation is a statement about these two years, not a law. Samples are small in places (only four winners on bitcoin), the winners were in the market a median 25% of days, so each result rests on a limited number of trading days, and none of this includes trading costs.",
            "zh": "一年对每个策略来说只是一个观察值，而且很大一部分来自市场环境：同样的规则在不同市场上的表现差别很大。负相关说的是这两年的情况，而不是什么规律。有些样本很小（比特币上只有 4 个赢家）；赢家的持仓天数占比中位数只有 25%，所以每个结果只建立在有限的几个交易日上；而且以上全部未计入交易成本。"
          }
        ]
      },
      {
        "heading": {
          "en": "Takeaways",
          "zh": "要点"
        },
        "paragraphs": [
          {
            "en": [
              "In calendar 2022, 10 of 55 US-stock strategies made money; 8 were mean-reversion rules that were in the market a quarter of the time.",
              "Low exposure and shallow drawdowns marked the survivors, but only 5 of the 20 strategies invested under a quarter of the days finished positive.",
              "Across markets the result depended on the market: 168 of 275 series were positive where holding rose, 63 of 275 where it fell.",
              "2022's winners were mostly 2023's laggards: the rank correlation was −0.58 on US stocks and positive on only three of ten markets.",
              "Read single-year rankings as a description of that year."
            ],
            "zh": [
              "2022 日历年，55 个美股策略中有 10 个赚钱；其中 8 个是均值回归规则，约四分之一的时间在场内。",
              "幸存者的特征是低持仓、浅回撤，但持仓天数占比低于 25% 的 20 个策略里，也只有 5 个收正。",
              "跨市场看，结果取决于市场：持有上涨的市场里 275 条序列有 168 条为正，持有下跌的市场里是 275 条有 63 条。",
              "2022 年的赢家多半是 2023 年的落后者：美股上的秩相关系数为 −0.58，10 个市场里只有 3 个为正。",
              "单一年份的排名，只能当作对那一年的描述来读。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12"
  },
  {
    "slug": "why-martingale-and-grid-eas-blow-up",
    "title": {
      "en": "Why Martingale and Grid EAs Blow Up: What 831 Free MT5 EAs and Their Losing Streaks Show",
      "zh": "马丁格尔和网格 EA 为什么会爆仓：831 个免费 MT5 EA 的代码和连亏记录告诉你"
    },
    "summary": {
      "en": "Of the free MT5 EAs that add to losing positions or open a grid, 42% have no stop loss in their code. Losing streaks of six to eight trades are normal, and that is where doubling the position runs out of money.",
      "zh": "会亏损加仓或铺网格的免费 MT5 EA 里，42% 的代码里没有止损。而连亏 6 到 8 笔很正常，这恰恰是加倍下注把钱耗光的地方。"
    },
    "date": "2026-11-03",
    "readTime": "3 min read",
    "category": "EA Research",
    "featured": false,
    "tags": [
      "Martingale",
      "Grid",
      "Expert Advisor",
      "Risk"
    ],
    "sections": [
      {
        "heading": {
          "en": "What the code shows",
          "zh": "代码里能看到什么"
        },
        "paragraphs": [
          {
            "en": "We used an AI model to extract the trading rules from the source of free MT5 EAs. For 831 of them the source could be read. We looked for two things: does the EA add to its position after a loss or open a grid, and does it have a stop loss or trailing stop?",
            "zh": "我们用 AI 从免费 MT5 EA 的源码里提取交易规则，其中 831 个能读到源码。我们看两件事：它会不会在亏损后加仓或铺网格，以及有没有止损或移动止损。"
          },
          {
            "en": [
              "55 of the 831 (7%) add after losses or open a grid. 23 of these 55 (42%) have no stop loss.",
              "Of the other 776, 107 (14%) have no stop loss."
            ],
            "zh": [
              "831 个里有 55 个（7%）会在亏损后加仓或铺网格，其中 23 个（42%）没有止损。",
              "其余 776 个里，没有止损的有 107 个（14%）。"
            ]
          },
          {
            "en": "So the EAs that most need a limit on losses are the ones that most often have none. The extraction can be wrong for a single EA, so read the source before you use one.",
            "zh": "也就是说，最需要限制亏损的 EA，反而最常没有止损。提取结果对单个 EA 可能有误，用之前请自己看一遍源码。"
          }
        ]
      },
      {
        "heading": {
          "en": "How a martingale works — and fails",
          "zh": "马丁格尔怎么运作，又怎么失败"
        },
        "paragraphs": [
          {
            "en": "A martingale EA increases the position after every loss, usually doubling it, so that one win recovers everything lost before. Most of the time this works, which is why these EAs show high win rates and smooth equity curves. The problem is the losing streak. If the first trade risks 0.5% of the account and every loss doubles the next position:",
            "zh": "马丁格尔 EA 每亏一次就加大仓位，通常是翻倍，指望赢一次就把之前亏的全部赚回来。大多数时候这确实管用，所以这类 EA 胜率很高、权益曲线很平滑。问题出在连续亏损上。假设第一笔交易承担账户 0.5% 的风险，每亏一次下一笔仓位翻倍："
          },
          {
            "en": [
              "after 4 losses in a row the account is down 7.5%;",
              "after 6 losses, 31.5%;",
              "after 7 losses, 63.5%;",
              "the eighth trade alone would then risk 64% of the starting balance, with only 36.5% left. One more loss and the account is gone."
            ],
            "zh": [
              "连亏 4 笔，账户亏 7.5%；",
              "连亏 6 笔，亏 31.5%；",
              "连亏 7 笔，亏 63.5%；",
              "这时第八笔单子本身就要承担初始资金 64% 的风险，而账户只剩 36.5%。再亏一次，账户就没了。"
            ]
          }
        ]
      },
      {
        "heading": {
          "en": "How common are long losing streaks?",
          "zh": "连亏有多常见？"
        },
        "paragraphs": [
          {
            "en": "We looked at the longest losing streak in 1,095 of our Python backtests of EAs (not MT5 results) that made at least 20 trades over one year of hourly data (May 2025 to May 2026). The median longest streak was 6 losses. More than a fifth of them (22.5%) had 8 or more losses in a row, and 5.2% had 10 or more. These are ordinary EAs, not martingales — they simply show how often a run of losses happens. For a doubling martingale, a streak that is unremarkable for a normal EA is fatal.",
            "zh": "我们统计了 1095 个 EA 的 Python 回测（不是 MT5 结果；2025 年 5 月至 2026 年 5 月一年的小时线数据、至少 20 笔交易）里的最长连亏。中位数是 6 笔；超过五分之一（22.5%）的回测出现过连亏 8 笔或更多，5.2% 出现过 10 笔或更多。这些都是普通 EA，不是马丁格尔——它们只是说明连续亏损有多常见。对普通 EA 来说平平无奇的一段连亏，对翻倍加仓的马丁格尔就是致命的。"
          }
        ]
      },
      {
        "heading": {
          "en": "Grids: the same problem in a trend",
          "zh": "网格：遇到趋势是同一个问题"
        },
        "paragraphs": [
          {
            "en": "A grid EA places orders at fixed price steps and adds positions as price moves against it, expecting it to come back. In a range that works. In a trend the positions pile up: over our test year gold rose from about $3,280 to $4,730, so a grid adding one short position every $20 would have opened more than 70 of them, all losing at once. Without a maximum number of positions or a stop for the whole basket, nothing limits that loss.",
            "zh": "网格 EA 按固定价格间隔挂单，价格逆向移动时不断加仓，等着价格回来。在震荡行情里这行得通；遇到趋势，仓位就会越堆越多。我们测试的这一年里，黄金从大约 3280 美元涨到 4730 美元，一个每涨 20 美元加一张空单的网格，会开出 70 多张空单，而且全部同时亏损。如果没有最大仓位数、也没有整体止损，这个亏损就没有上限。"
          }
        ]
      },
      {
        "heading": {
          "en": "Why our backtests understate the risk",
          "zh": "为什么我们的回测低估了风险"
        },
        "paragraphs": [
          {
            "en": "Our automatic conversion trades a fixed lot size, so it does not reproduce lot doubling or unlimited grid levels. That is why martingale EAs in our backtests show ordinary results (median win rate 49%) instead of the typical \"95% wins, then a wipe-out\". Treat their backtest numbers as a lower bound on risk and read the risk review on each EA page.",
            "zh": "我们的自动转换按固定手数交易，没有还原加倍下注和无限加网格的逻辑。所以马丁格尔 EA 在我们的回测里表现得很普通（胜率中位数 49%），而不是典型的“95% 都赢，然后一次爆仓”。请把它们的回测数字当作风险的下限，并且一定要看每个 EA 页面上的风险评估。"
          }
        ]
      },
      {
        "heading": {
          "en": "Before you run one",
          "zh": "真要用之前"
        },
        "paragraphs": [
          {
            "en": [
              "Check the maximum lot multiplier and the maximum number of grid levels. If there is no cap, the worst case is the whole account.",
              "Work out how many losses in a row your account can absorb at the EA's settings, and compare it with the losing streaks above.",
              "Look for a stop for the whole basket of positions, not just per trade.",
              "Test in the MT5 Strategy Tester over several years, including fast trends — one quiet year will make almost any martingale look good."
            ],
            "zh": [
              "查清楚最大加倍倍数和最多加几层网格。如果没有上限，最坏情况就是整个账户。",
              "按 EA 的参数算一算，你的账户能扛住连亏几笔，再和上面的连亏数据比一比。",
              "看有没有针对整组持仓的止损，而不只是单笔止损。",
              "在 MT5 策略测试器里测好几年的数据，一定要包含快速单边行情——只测一年平静的行情，几乎任何马丁都会看起来不错。"
            ]
          }
        ]
      }
    ]
  },
  {
    "slug": "moving-average-strategies-bitcoin",
    "title": {
      "en": "Do Moving-Average Strategies Beat Buy-and-Hold on Bitcoin?",
      "zh": "均线策略在比特币上能跑赢买入持有吗？"
    },
    "summary": {
      "en": "Over the last five years six moving-average systems all had a shallower maximum drawdown than holding bitcoin (−36.7% to −51.2% against −75.9%), and four beat its 2.6% annual return. Over the full history since September 2014 only one of six beat holding on return (MACD, 59.0% against 52.0%).",
      "zh": "近五年，六个均线系统的最大回撤都比持有比特币浅（−36.7% 到 −51.2%，持有为 −75.9%），其中四个的年化收益高于持有的 2.6%。但看 2014 年 9 月以来的完整历史，六个里只有一个在收益上赢过持有（MACD，59.0% 对 52.0%）。"
    },
    "date": "2026-11-03",
    "readTime": "6 min read",
    "category": "Trend Following",
    "featured": false,
    "tags": [
      "Bitcoin",
      "Ether",
      "Moving Average",
      "Trend",
      "Drawdown"
    ],
    "sections": [
      {
        "heading": {
          "en": "Six rules built on moving averages",
          "zh": "六条以均线为基础的规则"
        },
        "paragraphs": [
          {
            "en": "The moving-average family on the site is larger than its name suggests. Six long-only systems are pure moving-average rules, all tested on daily bitcoin and ether data, before trading costs:",
            "zh": "站内的均线策略家族比名字看上去要大。其中六个纯均线规则都是只做多，在比特币和以太坊的日线数据上回测，均未扣交易成本："
          },
          {
            "en": [
              "**Dual Moving Average (TREND-05):** long while the 50-day simple average is above the 200-day.",
              "**Triple Moving Average (TREND-13):** long when the 50, 100 and 200-day averages are stacked in order, flat when they stack the other way, and it holds its previous position when they are mixed.",
              "**Kaufman Adaptive Moving Average (TREND-11):** long when price is above an adaptive average that speeds up in clean trends and slows in chop, and the average is rising.",
              "**HMA Crossover (HMA-01):** long while a 9-day Hull average is above a 21-day Hull average.",
              "**MACD Strategy (TREND-12):** long while the 12/26-day exponential-average difference is above its own 9-day average.",
              "**Trend + Macro Filter (EVENT-01):** the 50/200 rule of TREND-05, but forced flat on the first three trading days of every month. The code has no economic calendar; that is what \"macro filter\" means here."
            ],
            "zh": [
              "**Dual Moving Average（TREND-05）**：50 日简单均线在 200 日均线之上时持有。",
              "**Triple Moving Average（TREND-13）**：50、100、200 日均线依次多头排列时做多，反向排列时空仓，排列混乱时保持原仓位。",
              "**Kaufman Adaptive Moving Average（TREND-11）**：价格在自适应均线之上且该均线上行时做多；这条均线在趋势干净时加快、在震荡时放慢。",
              "**HMA Crossover（HMA-01）**：9 日 Hull 均线在 21 日 Hull 均线之上时持有。",
              "**MACD Strategy（TREND-12）**：12/26 日指数均线之差高于其自身 9 日均线时持有。",
              "**Trend + Macro Filter（EVENT-01）**：规则与 TREND-05 的 50/200 相同，但每个月前三个交易日强制空仓。代码里并没有经济日历，这里所谓“宏观过滤”指的就是这个。"
            ]
          },
          {
            "en": "Three more use a moving average inside a larger rule: MACD + RSI Filter (COMBO-02), Regime Switch (REG-01, price above its 200-day average and 60-day volatility under 25%) and Trend + Mean Reversion Hybrid (COMBO-04, buys RSI dips above the 200-day average). Walk-forward selection retunes the settings of five of the six pure rules (3 to 6 distinct settings across the bitcoin folds); TREND-05 and REG-01 have no tunable parameters and always run as described. Bitcoin data starts on 2014-09-17 and the first walk-forward test period on 2017-09-17; ether starts on 2017-11-09, first test period 2020-11-09.",
            "zh": "另有三个策略把均线嵌在更大的规则里：MACD + RSI Filter（COMBO-02）、Regime Switch（REG-01，价格在 200 日均线之上且 60 日波动率低于 25%）和 Trend + Mean Reversion Hybrid（COMBO-04，在 200 日均线之上买入 RSI 回落）。滚动前推优化会重新选择六个纯规则中五个的参数（比特币各个折里出现 3 到 6 种不同设置）；TREND-05 和 REG-01 没有可调参数，始终按上述规则运行。比特币数据从 2014-09-17 开始，第一个前推测试期从 2017-09-17 开始；以太坊数据从 2017-11-09 开始，第一个测试期从 2020-11-09 开始。"
          }
        ]
      },
      {
        "heading": {
          "en": "The last five years: a bear market at the start",
          "zh": "近五年：一开始就是熊市"
        },
        "paragraphs": [
          {
            "en": "The five-year window starts on 2021-11-11, three days after bitcoin's November 2021 high. Buy-and-hold made 2.6% a year with a Sharpe ratio of 0.25 and a maximum drawdown of −75.9%.",
            "zh": "五年窗口从 2021-11-11 开始，距离比特币 2021 年 11 月的高点只有三天。买入持有的年化收益为 2.6%，夏普比率 0.25，最大回撤 −75.9%。"
          },
          {
            "en": "Four of the six systems beat that return: MACD (10.6%), Trend + Macro Filter (9.8%), HMA Crossover (5.8%) and Dual Moving Average (3.2%). Triple MA (0.6%) and the Kaufman system (−0.6%) did not. All six had a shallower maximum drawdown, from −36.7% (Trend + Macro Filter) to −51.2% (HMA Crossover), while being in the market 40% to 53% of days. Only three of six had a better Sharpe ratio than holding.",
            "zh": "六个系统中有四个跑赢了这个收益：MACD（10.6%）、Trend + Macro Filter（9.8%）、HMA Crossover（5.8%）和 Dual Moving Average（3.2%）。Triple MA（0.6%）和 Kaufman 系统（−0.6%）没有。六个系统的最大回撤都比持有浅，从 −36.7%（Trend + Macro Filter）到 −51.2%（HMA Crossover），持仓天数占 40% 到 53%。夏普比率高于持有的只有三个。"
          },
          {
            "en": "Two things stand out. The systems cut the drawdown by 24.7 to 39.2 percentage points, yet a drawdown of −36.7% to −51.2% is still a deep hole. And the filtered relatives did better still on risk: Trend + Mean Reversion Hybrid (COMBO-04) had a −26.8% drawdown and 4.7% a year, but was in the market only 11.5% of days.",
            "zh": "有两点值得注意。系统把回撤缩小了 24.7 到 39.2 个百分点，但 −36.7% 到 −51.2% 的回撤依然是个很深的坑。而带过滤条件的近亲在风险上做得更好：Trend + Mean Reversion Hybrid（COMBO-04）最大回撤 −26.8%，年化 4.7%，但只有 11.5% 的日子在场内。"
          }
        ]
      },
      {
        "heading": {
          "en": "The full history reverses the picture",
          "zh": "完整历史反转了结论"
        },
        "paragraphs": [
          {
            "en": "Since 2014-09-17 (12.2 years) buy-and-hold bitcoin compounded at 52.0% a year with a −83.4% maximum drawdown and a Sharpe ratio of 0.80. Only MACD beat it on return, at 59.0%. The others ran from 44.5% (Trend + Macro Filter) to 49.5% (Dual Moving Average), with 43% to 58% of days in the market.",
            "zh": "自 2014-09-17 起（12.2 年），买入持有比特币年化 52.0%，最大回撤 −83.4%，夏普比率 0.80。收益上只有 MACD 超过它，为 59.0%。其余几个在 44.5%（Trend + Macro Filter）到 49.5%（Dual Moving Average）之间，持仓天数占 43% 到 58%。"
          },
          {
            "en": "All six beat holding on Sharpe ratio (0.82 to 1.05) and all six had a shallower drawdown, but the shallowest was still −56.1% (Kaufman) and the deepest −73.7% (Trend + Macro Filter). The three filtered relatives gave up most of the return: 15.8% for MACD + RSI Filter, 4.9% for the Hybrid and 3.8% for Regime Switch, which was in the market 3.4% of days.",
            "zh": "六个系统的夏普比率（0.82 到 1.05）都高于持有，最大回撤也都更浅，但最浅的仍有 −56.1%（Kaufman），最深的是 −73.7%（Trend + Macro Filter）。三个带过滤的近亲放弃了大部分收益：MACD + RSI Filter 为 15.8%，Hybrid 为 4.9%，Regime Switch 为 3.8%，后者只有 3.4% 的日子在场内。"
          },
          {
            "en": "The fast systems trade a great deal. Over the full history, the HMA Crossover changed position 652 times (53.7 a year), the Kaufman system 470 and MACD 314, against 21 for the dual and triple averages (1.7 a year). Each change costs money that these results leave out.",
            "zh": "快速系统交易得很频繁。整个历史里，HMA Crossover 换仓 652 次（每年 53.7 次），Kaufman 系统 470 次，MACD 314 次，而双均线和三均线只有 21 次（每年 1.7 次）。每一次换仓都有成本，而这些结果并未计入。"
          }
        ]
      },
      {
        "heading": {
          "en": "Year by year",
          "zh": "逐年来看"
        },
        "paragraphs": [
          {
            "en": "Holding bitcoin rose in eight of the eleven full calendar years from 2015 to 2025 and fell in 2018, 2022 and 2025. Across the six systems and those eleven years:",
            "zh": "2015 到 2025 这十一个完整日历年里，持有比特币有八年上涨，2018、2022 和 2025 年下跌。把六个系统和这十一年放在一起看："
          },
          {
            "en": [
              "In the eight up years a system beat holding in 8 of 48 system-years. In 2017 holding gained 1,368.9% and the median system 1,142.5%; in 2020 it was 303.2% against 121.0% and none of the six beat holding; in 2023, 155.4% against 45.8%.",
              "In the three down years a system beat holding in 14 of 18 system-years, but none of the 18 made money. In 2018 holding lost 73.6% and the median system 30.0%; in 2022 holding lost 64.3% and the median system 28.9%; in 2025 holding lost 6.3% and the median system 8.6%, with only two of six doing better than holding."
            ],
            "zh": [
              "在八个上涨年里，系统跑赢持有的次数是 48 个“系统年”中的 8 个。2017 年持有涨 1,368.9%，系统中位数为 1,142.5%；2020 年是 303.2% 对 121.0%，六个系统无一跑赢持有；2023 年是 155.4% 对 45.8%。",
              "在三个下跌年里，系统跑赢持有的次数是 18 个“系统年”中的 14 个，但 18 个全部没有赚钱。2018 年持有亏 73.6%，系统中位数亏 30.0%；2022 年持有亏 64.3%，系统中位数亏 28.9%；2025 年持有亏 6.3%，系统中位数亏 8.6%，六个里只有两个好于持有。"
            ]
          },
          {
            "en": "In 2026 through 2026-11-11, holding is down 15.5% and the median system down 9.0%, with five of six ahead of holding. The trade is the same every time: less in the up years, less lost in the down years. Whether it pays depends on how many of each the sample contains.",
            "zh": "2026 年截至 2026-11-11，持有下跌 15.5%，系统中位数下跌 9.0%，六个里有五个领先于持有。交易的内容每次都一样：上涨年少赚，下跌年少亏。值不值得，取决于样本里这两种年份各有多少。"
          }
        ]
      },
      {
        "heading": {
          "en": "The 2022 crypto bear market",
          "zh": "2022 年的加密熊市"
        },
        "paragraphs": [
          {
            "en": "Measured peak to trough (2021-11-08 to 2022-11-21, 378 days), bitcoin fell 76.6%. None of the nine systems made money in that window. Losses ran from −27.2% (Trend + Macro Filter) to −52.3% (HMA Crossover), median −46.3% for the six pure rules, with 18% to 53% of days in the market.",
            "zh": "从高点到低谷（2021-11-08 至 2022-11-21，378 天），比特币下跌 76.6%。九个系统在这个区间里没有一个赚钱。亏损从 −27.2%（Trend + Macro Filter）到 −52.3%（HMA Crossover），六个纯规则的中位数为 −46.3%，持仓天数占 18% 到 53%。"
          },
          {
            "en": "The calendar year looks much kinder: holding lost 64.3% in 2022 and the six systems lost between 6.9% (Dual Moving Average) and 42.8% (Kaufman). The gap is timing. From the peak to the end of 2021 bitcoin fell 31.5%, and the dual and triple averages fell the same 31.5%, so they had not stepped aside yet. They then lost only 6.9% and 18.1% from 2022-01-01 to the trough. The faster systems, MACD and HMA, lost 15.8% and 22.2% before year end and a further 39.1% and 38.7% afterwards, and were in the market 52% and 53% of days in the bear window.",
            "zh": "按日历年看就温和得多：2022 年持有亏 64.3%，六个系统亏损在 6.9%（Dual Moving Average）到 42.8%（Kaufman）之间。差别在于时点。从高点到 2021 年底，比特币下跌 31.5%，双均线和三均线也同样下跌 31.5%，说明它们当时还没有离场。此后从 2022-01-01 到低谷，它们只分别亏了 6.9% 和 18.1%。较快的 MACD 和 HMA 在年底前分别亏了 15.8% 和 22.2%，之后又分别亏了 39.1% 和 38.7%，在这段熊市里的持仓天数占 52% 和 53%。"
          }
        ]
      },
      {
        "heading": {
          "en": "Ether: the same pattern, a harsher sample",
          "zh": "以太坊：同样的规律，更苛刻的样本"
        },
        "paragraphs": [
          {
            "en": "Ether data covers 9.0 years from 2017-11-09. Holding made 22.9% a year over the full period with a −94.0% maximum drawdown, and −15.4% a year over five years (−79.0% drawdown). Four of six systems beat holding over the full period (HMA Crossover 43.7%, Kaufman 32.2%, MACD 31.7%, Triple MA 23.1%) and all six had a shallower drawdown, from −59.7% to −78.9%.",
            "zh": "以太坊数据从 2017-11-09 起共 9.0 年。持有的完整期年化为 22.9%，最大回撤 −94.0%；近五年年化 −15.4%（最大回撤 −79.0%）。完整期里六个系统中有四个跑赢持有（HMA Crossover 43.7%、Kaufman 32.2%、MACD 31.7%、Triple MA 23.1%），六个的回撤都更浅，在 −59.7% 到 −78.9% 之间。"
          },
          {
            "en": "Over five years five of six beat holding, but only two had a positive return: MACD at 3.9% and HMA Crossover at 1.6%. In the 2022 bear (2021-11-08 to 2022-06-18, −79.4%) the six lost between 22.5% (Kaufman) and 47.6% (HMA Crossover). Across the four down years from 2018 to 2025, systems beat holding in 18 of 24 system-years, yet made money in only 8; MACD gained 14.0% in calendar 2022.",
            "zh": "近五年六个里有五个跑赢持有，但只有两个收益为正：MACD 的 3.9% 和 HMA Crossover 的 1.6%。在 2022 年的熊市里（2021-11-08 至 2022-06-18，−79.4%），六个系统亏损在 22.5%（Kaufman）到 47.6%（HMA Crossover）之间。2018 到 2025 年的四个下跌年里，系统在 24 个“系统年”中有 18 个好于持有，但只有 8 个赚钱；MACD 在 2022 日历年里赚了 14.0%。"
          }
        ]
      },
      {
        "heading": {
          "en": "What the numbers cannot tell you",
          "zh": "这些数字说明不了什么"
        },
        "paragraphs": [
          {
            "en": "Bitcoin has only 12.2 years of data, so every conclusion rests on a handful of episodes: the 2017 and 2020 rallies and the 2018 and 2022 crashes. The 2014 and 2026 figures are partial years, and the ether systems were in the market on average only 13% of days in 2017 (from 9 November) and 22% in 2018. Results are before trading costs and the faster systems trade often. Daily returns of these systems correlate 0.61 to 0.81 with holding, so they behave more like a partial holding than like an independent bet.",
            "zh": "比特币只有 12.2 年的数据，所以每个结论都依赖少数几段行情：2017 年和 2020 年的上涨，以及 2018 年和 2022 年的暴跌。2014 年和 2026 年是不完整的年份，以太坊系统在 2017 年（从 11 月 9 日起）平均只有 13% 的日子在场内，2018 年为 22%。结果均未扣交易成本，而快速系统交易频繁。这些系统的日收益与持有的相关系数为 0.61 到 0.81，所以它们更像是一份部分持仓，而不是一个独立的押注。"
          }
        ]
      },
      {
        "heading": {
          "en": "Takeaways",
          "zh": "要点"
        },
        "paragraphs": [
          {
            "en": [
              "Over five years the six systems cut maximum drawdown by 24.7 to 39.2 percentage points against holding and four beat its return; over the full history only MACD beat the return.",
              "The systems lag in the up years and lose less in the down years; whether they win over a window depends on how many bull years it holds.",
              "The slow 50/200 averages matched holding through the first leg of the 2022 fall and only protected the rest; MACD and HMA were in the market about half the days of the bear window and lost more.",
              "Filtered variants (Hybrid, Regime Switch) traded return for very small exposure and should be read as different products.",
              "Ether follows the same pattern with deeper holes."
            ],
            "zh": [
              "近五年，六个系统相对持有把最大回撤缩小了 24.7 到 39.2 个百分点，四个跑赢了持有的收益；完整历史里只有 MACD 在收益上胜出。",
              "系统在上涨年落后，在下跌年少亏；在某个窗口里能否胜出，取决于这段时间里有多少个牛市年。",
              "50/200 的慢均线在 2022 年下跌的第一段与持有同步，只保护了其后的部分；MACD 和 HMA 在熊市区间里约有一半的日子在场内，亏得更多。",
              "带过滤的变体（Hybrid、Regime Switch）以极低的持仓换来了较低的收益，应当当作另一类产品来看。",
              "以太坊呈现同样的规律，只是坑更深。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12"
  },
  {
    "slug": "turtle-trading-2021-2026",
    "title": {
      "en": "Does Turtle Trading Still Work? Ten Markets, 2021–2026",
      "zh": "海龟交易法还管用吗？10 个市场、2021–2026"
    },
    "summary": {
      "en": "Over the five years to November 2026 the 20/10 Turtle breakout (TURTLE-01) made 6.0% a year on US stocks against 11.9% for holding, with a smaller drawdown (-13.3% against -24.5%). It beat holding on return on four of ten markets, and the slower Donchian Breakout (TREND-02) had the higher return and Sharpe ratio on eight.",
      "zh": "在截至 2026 年 11 月的五年里，20/10 海龟突破（TURTLE-01）在美股上年化 6.0%，持有为 11.9%，但回撤更小（-13.3%，持有为 -24.5%）。它在 10 个市场中的 4 个跑赢了持有的收益，而较慢的唐奇安突破（TREND-02）在其中 8 个市场上收益和夏普都更高。"
    },
    "date": "2026-11-03",
    "updated": "2026-11-17",
    "readTime": "6 min read",
    "category": "Trend Following",
    "featured": false,
    "tags": [
      "Turtle Trading",
      "Donchian",
      "Breakout",
      "Trend"
    ],
    "sections": [
      {
        "heading": {
          "en": "The rules as coded",
          "zh": "代码里的规则"
        },
        "paragraphs": [
          {
            "en": "Turtle Trading (TURTLE-01) works on daily closing prices. It goes long when the close is above the highest close of the previous 20 days, and goes flat when the close is below the lowest close of the previous 10 days. Otherwise it keeps its position. It is long only, always fully invested when long, and does not add to winners. The strategy page mentions position sizing by risk; the code does not do it. The original Turtle system of the 1980s also sold short and added to positions, and this version does neither.",
            "zh": "海龟交易法（TURTLE-01）使用日收盘价。收盘价高于前 20 天最高收盘价时做多，低于前 10 天最低收盘价时转为空仓，其余时间保持原有仓位。它只做多，持仓时满仓，不加仓。策略页面提到按风险定仓位，代码里没有。上世纪 80 年代的原版海龟系统还会做空和加仓，这个版本两者都没有。"
          },
          {
            "en": "In the walk-forward test the entry window was chosen from 16, 20 and 24 days and the exit window from 8, 10 and 12, re-selected every six months. Donchian Breakout (TREND-02) goes long above the highest close of the previous 55 sessions and goes to cash below the lowest close of the previous 20 sessions. Those windows are fixed. The tested code uses a full position or cash. ATR sizing, a trade limit and a trailing stop appeared in an earlier description. Results exclude trading costs, and each entry and exit counts as one trade.",
            "zh": "在滚动前推测试中，入场窗口从 16、20、24 天中选取，离场窗口从 8、10、12 天中选取，每六个月重新选一次。唐奇安突破（TREND-02）在收盘价高于前 55 个交易日的最高收盘价时做多，低于前 20 个交易日的最低收盘价时转为现金。这两个窗口固定。回测代码采用满仓或空仓，ATR 仓位、交易数量限制和移动止损曾出现在旧版说明里。结果未扣交易成本，每次入场和离场各计一笔。"
          }
        ]
      },
      {
        "heading": {
          "en": "Five years against the full history",
          "zh": "五年对比完整历史"
        },
        "paragraphs": [
          {
            "en": "Over the five years to 11 November 2026 TURTLE-01 had a positive annual return on 7 of 10 markets (not on silver, natural gas or ether) and a positive Sharpe ratio on 9. Against holding it earned a higher return on 4 markets (natural gas, EUR/USD, bitcoin and ether), a higher Sharpe ratio on 2 (EUR/USD and bitcoin) and a smaller maximum drawdown on 8 (not oil or broad commodities). On US stocks it made 6.0% a year with a Sharpe of 0.63 and a -13.3% drawdown; holding made 11.9%, 0.74 and -24.5%.",
            "zh": "在截至 2026 年 11 月 11 日的五年里，TURTLE-01 在 10 个市场中的 7 个年化收益为正（白银、天然气和以太坊为负），9 个市场夏普为正。与持有相比，它在 4 个市场上收益更高（天然气、欧元/美元、比特币和以太坊），在 2 个市场上夏普更高（欧元/美元和比特币），在 8 个市场上最大回撤更小（原油和综合大宗商品除外）。美股上它年化 6.0%，夏普 0.63，回撤 -13.3%；持有为 11.9%、0.74 和 -24.5%。"
          },
          {
            "en": "Compared with its own full history, the last five years were better on only three markets. Gold made 6.4% a year against 3.8%, agriculture 1.5% against 0.5% and EUR/USD 0.3% against -1.3%. On the others the recent record is weaker, and the gap is widest in crypto: bitcoin 8.0% a year (Sharpe 0.34) against 54.1% (1.05) since 2014, and ether -4.1% against 43.9% since 2017. Silver went from 4.5% to -1.0% and natural gas from -13.6% to -21.9%. Over the full history the rule beat holding on return on 6 markets and had a smaller drawdown on 9.",
            "zh": "与自己的完整历史相比，最近五年只有三个市场更好。黄金年化 6.4%，完整历史是 3.8%；农产品 1.5% 对 0.5%；欧元/美元 0.3% 对 -1.3%。其他市场近期表现更弱，差距最大的是加密货币：比特币年化 8.0%（夏普 0.34），自 2014 年以来为 54.1%（1.05）；以太坊 -4.1%，自 2017 年以来为 43.9%。白银从 4.5% 变成 -1.0%，天然气从 -13.6% 变成 -21.9%。完整历史上，这个规则在 6 个市场收益高于持有，在 9 个市场回撤更小。"
          }
        ]
      },
      {
        "heading": {
          "en": "Year by year, 2022 to 2026",
          "zh": "逐年表现，2022 到 2026"
        },
        "paragraphs": [
          {
            "en": "The calendar years show why the five-year number is modest. For each year, the median market return is given for Turtle, Donchian and holding.",
            "zh": "逐年情况说明了五年数字为什么偏低。下面每一年给出的是各市场收益的中位数，依次是海龟、唐奇安和持有。"
          },
          {
            "en": [
              "**2022:** -4.2%, +3.4% and +0.8%. Turtle beat holding on 5 of 10 markets; it made 32.4% on natural gas and lost 46.4% on bitcoin (holding lost 64.3%). US stocks: -5.6% against -18.2% for holding.",
              "**2023:** +0.5%, +1.2% and +5.7%. It beat holding on 3 of 10. Bitcoin made 64.8% against 155.4% for holding; US stocks 17.7% against 26.2%.",
              "**2024:** +3.5%, +10.4% and +22.9%. It beat holding on 2 of 10. US stocks made 6.3% against 24.9%.",
              "**2025:** +7.3%, +4.5% and +3.8%. It beat holding on 2 of 10. Silver made 56.6% against 144.7%.",
              "**2026 to 11 November:** +1.9%, +2.3% and -6.4%. It beat holding on 6 of 10; oil was its best market at 45.5% (holding 104.6%)."
            ],
            "zh": [
              "**2022 年：**-4.2%、+3.4% 和 +0.8%。海龟在 10 个市场中的 5 个跑赢持有；天然气上赚了 32.4%，比特币上亏了 46.4%（持有亏 64.3%）。美股：-5.6%，持有为 -18.2%。",
              "**2023 年：**+0.5%、+1.2% 和 +5.7%。10 个市场中有 3 个跑赢持有。比特币赚了 64.8%，持有是 155.4%；美股 17.7%，持有是 26.2%。",
              "**2024 年：**+3.5%、+10.4% 和 +22.9%。10 个市场中有 2 个跑赢持有。美股赚了 6.3%，持有是 24.9%。",
              "**2025 年：**+7.3%、+4.5% 和 +3.8%。10 个市场中有 2 个跑赢持有。白银赚了 56.6%，持有是 144.7%。",
              "**2026 年到 11 月 11 日：**+1.9%、+2.3% 和 -6.4%。10 个市场中有 6 个跑赢持有；原油是它最好的市场，赚了 45.5%（持有为 104.6%）。"
            ]
          },
          {
            "en": "In the 12 calendar years 2010 to 2021, Turtle beat holding in 57 of 109 market-years (the first years of bitcoin and ether are partial). In 2022 to 2026 it did so in 18 of 50. Rising markets, where holding earned its keep, were the hardest comparison.",
            "zh": "2010 年到 2021 年的 12 个自然年里，海龟在 109 个市场年（比特币和以太坊的首年不完整）中的 57 个跑赢了持有；2022 到 2026 年是 50 个中的 18 个。持有收益丰厚的上涨市场，是最难比的。"
          }
        ]
      },
      {
        "heading": {
          "en": "Where the breakouts failed",
          "zh": "突破失败的地方"
        },
        "paragraphs": [
          {
            "en": "We split each market's five-year record into round trips, from entry to exit. TURTLE-01 closed 340 of them and 36% made money. Winners averaged +8.8% and lasted a median 24 days; losers averaged -4.2% and lasted a median 8 days, and 208 of the 218 losers were over within 20 days. The win rate was lowest on natural gas (23%), bitcoin (29%), agriculture (30%) and silver (31%) and highest on gold and EUR/USD (48% each). This is the usual breakout trade: many small losses, few large gains.",
            "zh": "我们把每个市场的五年记录拆成一次次从入场到离场的往返交易。TURTLE-01 完成了 340 次，其中 36% 盈利。盈利交易平均 +8.8%，持续中位数 24 天；亏损交易平均 -4.2%，持续中位数 8 天，218 笔亏损中有 208 笔在 20 天内结束。胜率最低的是天然气（23%）、比特币（29%）、农产品（30%）和白银（31%），最高的是黄金和欧元/美元（各 48%）。这是典型的突破交易：很多笔小亏，少数几笔大赚。"
          },
          {
            "en": "The worst single trades were short, sharp reversals: natural gas lost 21.1% in 10 days in March 2023, ether 15.6% in 10 days in December 2021 and silver 15.1% in 16 days in May to June 2026.",
            "zh": "最糟的几笔都是又短又急的反转：天然气 2023 年 3 月 10 天亏了 21.1%，以太坊 2021 年 12 月 10 天亏了 15.6%，白银 2026 年 5 月到 6 月 16 天亏了 15.1%。"
          },
          {
            "en": "Oil shows what whipsaws cost. From 8 March 2022 to 1 October 2025 TURTLE-01 fell 51.9%, while oil itself fell 14.4% over the same dates; Donchian fell 24.7%. On natural gas, TURTLE-01 lost 85.0% between 6 June 2022 and 1 October 2026, the fund lost 92.0% and Donchian 65.4%. On silver, after the 2025 rally, TURTLE-01 fell 45.5% between 28 January and 18 August 2026, almost exactly the 45.6% fall in the metal.",
            "zh": "原油说明了反复洗盘的代价。从 2022 年 3 月 8 日到 2025 年 10 月 1 日，TURTLE-01 下跌 51.9%，而同一时期原油本身只跌了 14.4%；唐奇安下跌 24.7%。天然气上，TURTLE-01 在 2022 年 6 月 6 日到 2026 年 10 月 1 日之间亏了 85.0%，基金亏了 92.0%，唐奇安亏了 65.4%。白银在 2025 年上涨之后，TURTLE-01 在 2026 年 1 月 28 日到 8 月 18 日下跌 45.5%，与白银本身 45.6% 的跌幅几乎一样。"
          }
        ]
      },
      {
        "heading": {
          "en": "The 2022 bear market",
          "zh": "2022 年熊市"
        },
        "paragraphs": [
          {
            "en": "Between 3 January and 12 October 2022 US stocks fell 24.5%. TURTLE-01 lost 9.7% on US stocks, and Donchian 8.7%. Turtle finished positive on only 3 of 10 markets: natural gas +51.2%, broad commodities +13.1% and oil +4.3%. Donchian was positive on 5: oil +37.3%, broad commodities +28.9%, natural gas +8.8%, agriculture +2.6% and gold +1.9%. Both lost on bitcoin, Turtle 37.9% and Donchian 26.4% against 58.8% for holding. The slower rule caught more of the oil and broad-commodity trends; the faster one caught more of natural gas.",
            "zh": "2022 年 1 月 3 日到 10 月 12 日，美股下跌 24.5%。TURTLE-01 在美股上亏了 9.7%，唐奇安亏了 8.7%。海龟只在 10 个市场中的 3 个为正：天然气 +51.2%、综合大宗商品 +13.1% 和原油 +4.3%。唐奇安在 5 个市场为正：原油 +37.3%，综合大宗商品 +28.9%，天然气 +8.8%，农产品 +2.6%，黄金 +1.9%。两者在比特币上都亏了，海龟 37.9%，唐奇安 26.4%，持有是 58.8%。较慢的规则抓住了更多原油和综合大宗商品的趋势；较快的规则抓住了更多天然气的行情。"
          }
        ]
      },
      {
        "heading": {
          "en": "Against Donchian Breakout",
          "zh": "与唐奇安突破对比"
        },
        "paragraphs": [
          {
            "en": "Donchian traded far less: 258 trades over five years across the ten markets against 675 for Turtle, and was invested on 36% of days on average against 41%. It beat holding's Sharpe ratio on 6 markets (silver, natural gas, broad commodities, EUR/USD, bitcoin and ether), against 2 for Turtle, and had a smaller drawdown than holding on 9 of 10. Turtle beat Donchian on return and Sharpe on only two markets, US stocks and EUR/USD. Donchian's round trips were fewer but bigger: 132 closed, a 41% win rate, winners +16.1% over a median 58 days and losers -5.7% over 17.",
            "zh": "唐奇安的交易少得多：十个市场五年共 258 笔，海龟是 675 笔；平均持仓日占比为 36%，海龟是 41%。它在 6 个市场上夏普高于持有（白银、天然气、综合大宗商品、欧元/美元、比特币和以太坊），海龟只有 2 个；在 10 个市场中的 9 个回撤小于持有。海龟只在美股和欧元/美元两个市场上收益和夏普都超过唐奇安。唐奇安的往返交易更少但更大：共 132 次，胜率 41%，盈利交易 +16.1%、中位数持续 58 天，亏损交易 -5.7%、持续 17 天。"
          },
          {
            "en": "Over the full history the order changes in crypto. Turtle made 54.1% a year on bitcoin (Sharpe 1.05, drawdown -63.4%) against 48.2% (0.98, -56.9%) for Donchian, and 43.9% on ether against 32.7%. Turtle also led on US stocks, 6.7% against 4.4%.",
            "zh": "放到完整历史上，加密货币里的排序反过来了。海龟在比特币上年化 54.1%（夏普 1.05，回撤 -63.4%），唐奇安是 48.2%（0.98，-56.9%）；以太坊上海龟 43.9%，唐奇安 32.7%。海龟在美股上也领先，6.7% 对 4.4%。"
          }
        ]
      },
      {
        "heading": {
          "en": "What the numbers cannot tell you",
          "zh": "这些数字说明不了什么"
        },
        "paragraphs": [
          {
            "en": "Most of these samples are small: on US stocks, TURTLE-01 closed 29 round trips in five years. The probabilistic Sharpe ratio on US stocks was 0.92 for Turtle and 0.85 for Donchian; the deflated Sharpe ratio, which allows for the number of strategies compared, was 0.48 and 0.34. Neither is close to a conventional 0.95. Costs matter more for the faster rule: at the site's assumption of 10 basis points per unit of turnover, the average drag over the ten markets was 1.2% a year for Turtle and 0.5% for Donchian. Both are long-only on closing prices with no position sizing, so the results say little about the original multi-market system.",
            "zh": "多数样本很小：在美股上，TURTLE-01 五年只完成了 29 次往返交易。美股上海龟的概率夏普比率是 0.92，唐奇安是 0.85；考虑了比较策略数量的折算夏普比率分别是 0.48 和 0.34，都离常用的 0.95 很远。成本对更快的规则影响更大：按网站每单位换手 10 个基点的假设，十个市场平均每年的成本拖累，海龟是 1.2%，唐奇安是 0.5%。两者都只做多、使用收盘价、没有仓位管理，所以这些结果并不能说明原版多市场系统的表现。"
          }
        ]
      },
      {
        "heading": {
          "en": "Takeaways",
          "zh": "几点结论"
        },
        "paragraphs": [
          {
            "en": [
              "On a single market, breakouts rarely beat holding on return: Turtle did on 4 of 10 markets over five years, and Donchian on 4.",
              "The benefit is drawdown: Turtle's was smaller on 8 of 10 markets and Donchian's on 9.",
              "The faster 20/10 rule made 340 round trips in five years and won 36% of them; the 55/20 rule made 132 and won 41%, with bigger winners.",
              "The last five years were weaker than the full history for Turtle on seven of ten markets, with the widest gap in crypto."
            ],
            "zh": [
              "在单一市场上，突破系统很少在收益上跑赢持有：近五年海龟在 10 个市场中的 4 个做到了，唐奇安也是 4 个。",
              "它的价值在回撤：海龟在 8 个市场上回撤更小，唐奇安在 9 个。",
              "较快的 20/10 规则五年里完成了 340 次往返交易，赢了其中 36%；55/20 规则完成了 132 次，赢了 41%，盈利交易更大。",
              "海龟最近五年在十个市场中的七个都弱于完整历史，差距最大的是加密货币。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12"
  },
  {
    "slug": "macd-vs-macd-rsi-filter",
    "title": {
      "en": "Does an RSI Filter Improve MACD? A Ten-Market Backtest",
      "zh": "RSI 过滤能改进 MACD 吗？10 个市场回测"
    },
    "summary": {
      "en": "Adding an RSI filter to a MACD crossover (COMBO-02 against TREND-12) cut trades on all ten markets and the five-year maximum drawdown on nine, but raised the Sharpe ratio on only six. The filter kept the strategy invested on 33% of days instead of 50%, and it cost the most return on bitcoin.",
      "zh": "给 MACD 交叉加上 RSI 过滤（COMBO-02 对比 TREND-12）后，10 个市场的交易次数都减少了，近五年最大回撤在 9 个市场上变小，但夏普只在 6 个市场上提高。过滤让策略的持仓日从 50% 降到 33%，在比特币上让出的收益最多。"
    },
    "date": "2026-11-03",
    "readTime": "6 min read",
    "category": "Trend Following",
    "featured": false,
    "tags": [
      "MACD",
      "RSI",
      "Filter",
      "Trend"
    ],
    "sections": [
      {
        "heading": {
          "en": "Two rules, read from the code",
          "zh": "从代码读出的两套规则"
        },
        "paragraphs": [
          {
            "en": "MACD Strategy (TREND-12) is long whenever the MACD line (by default the 12-day exponential average minus the 26-day one) is above its 9-day signal line, and flat otherwise. It checks that state every day and always holds 100% or nothing.",
            "zh": "MACD 策略（TREND-12）在 MACD 线（默认为 12 日指数均线减 26 日指数均线）高于 9 日信号线时持有多头，否则空仓。它每天检查这个状态，仓位只有 100% 或零。"
          },
          {
            "en": "MACD + RSI Filter (COMBO-02) uses the same lines but adds three RSI rules. It enters when MACD crosses above the signal line and RSI is below 70, or when MACD is already above the signal line and RSI is below 30. It exits on a cross down, when RSI rises above 80, or when MACD is below the signal line and RSI is above 70. After an RSI exit while MACD is still bullish, the way back in is the next cross up (or RSI falling below 30 while MACD is bullish). This RSI uses exponential smoothing with a span of 14 days, which is not the Wilder smoothing many charting tools use.",
            "zh": "MACD + RSI 过滤（COMBO-02）用同样的两条线，再加三条 RSI 规则。入场条件有两种：MACD 上穿信号线且 RSI 低于 70；或者 MACD 已在信号线之上而 RSI 低于 30。离场条件有三种：MACD 下穿、RSI 升到 80 以上，或者 MACD 在信号线之下而 RSI 高于 70。因 RSI 离场而 MACD 仍然看多时，重新入场要等下一次上穿（或者 MACD 看多时 RSI 跌到 30 以下）。这里的 RSI 用的是跨度为 14 天的指数平滑，不是许多看盘软件用的 Wilder 平滑。"
          },
          {
            "en": "The strategy page also says sell signals are ignored when RSI is oversold. The code has no such rule: a cross down always exits. In the walk-forward test TREND-12 chose its fast and slow lengths from 10, 12 and 14 and 21, 26 and 31 days; COMBO-02 chose the fast length (10, 12 or 14) and the RSI length (11, 14 or 17), with the 70, 30 and 80 thresholds fixed. Results are before trading costs, and a position decided at the close of day t earns the return of day t+1.",
            "zh": "策略页面还说，RSI 超卖时会忽略卖出信号。代码里没有这条规则：MACD 下穿一定会离场。在滚动前推测试中，TREND-12 从 10、12、14 天中选快线，从 21、26、31 天中选慢线；COMBO-02 选快线长度（10、12 或 14）和 RSI 长度（11、14 或 17），70、30、80 三个阈值固定不变。所有结果均未扣交易成本，收盘时决定的仓位获得下一个交易日的收益。"
          }
        ]
      },
      {
        "heading": {
          "en": "What the filter changes",
          "zh": "过滤改变了什么"
        },
        "paragraphs": [
          {
            "en": "Over the five years to 11 November 2026, TREND-12 was invested on 50% of days on average across the ten markets and COMBO-02 on 33%. TREND-12 made 1,179 trades in total and COMBO-02 971, 18% fewer (the site counts each entry and each exit as a trade); on every market the filter traded less, by between 10% and 29%.",
            "zh": "在截至 2026 年 11 月 11 日的五年里，十个市场平均，TREND-12 有 50% 的交易日持仓，COMBO-02 为 33%。TREND-12 总共交易 1,179 次，COMBO-02 为 971 次，少了 18%（网站把每次入场和每次离场各算一笔）；每个市场上过滤都让交易减少，幅度在 10% 到 29% 之间。"
          },
          {
            "en": "The days it removed are the ones where MACD was long and the filter was flat, and their value depends on the market. On US stocks that was 15% of days, and the asset fell 5.8% on them. On natural gas it was 12% of days, with a 67.2% fall. On silver it was 26% of days, with a 37.7% gain; on bitcoin 18% of days and a 66.0% gain; on ether 16% of days and a 39.9% gain. On the strongest trends, the filter sat out days that carried much of the gain.",
            "zh": "被过滤掉的是 MACD 持多而过滤版空仓的那些日子，它们的价值因市场而异。美股上这类日子占 15%，期间资产下跌 5.8%。天然气占 12%，期间下跌 67.2%。白银占 26%，期间上涨 37.7%；比特币占 18%，上涨 66.0%；以太坊占 16%，上涨 39.9%。在趋势最强的市场上，过滤版错过了贡献大部分涨幅的那些日子。"
          }
        ]
      },
      {
        "heading": {
          "en": "Five-year results on ten markets",
          "zh": "十个市场的五年结果"
        },
        "paragraphs": [
          {
            "en": "Over the five years the filter had the higher Sharpe ratio on six markets and the smaller maximum drawdown on nine.",
            "zh": "五年里，过滤版在 6 个市场上夏普更高，在 9 个市场上最大回撤更小。"
          },
          {
            "en": [
              "**Sharpe improved:** US stocks (0.32 to 0.51), gold (0.40 to 0.49), natural gas (-0.49 to -0.13), broad commodities (0.44 to 0.62), agriculture (0.24 to 0.59) and EUR/USD (-0.18 to 0.06).",
              "**Sharpe fell:** silver (0.55 to 0.37), oil (-0.12 to -0.23), bitcoin (0.39 to 0.11) and ether (0.26 to 0.13).",
              "**Drawdown:** silver -46.7% to -28.1%, broad commodities -30.7% to -17.0%, gold -23.6% to -13.1%, US stocks -17.1% to -12.3%. The exception was EUR/USD, -10.1% to -11.3%.",
              "**Annual return:** higher with the filter on six markets. The largest losses were bitcoin (10.6% to 0.1% a year), silver (11.3% to 4.4%) and ether (3.9% to -2.0%); the largest gain was natural gas (-29.0% to -11.4%)."
            ],
            "zh": [
              "**夏普提高：**美股（0.32 到 0.51）、黄金（0.40 到 0.49）、天然气（-0.49 到 -0.13）、综合大宗商品（0.44 到 0.62）、农产品（0.24 到 0.59）和欧元/美元（-0.18 到 0.06）。",
              "**夏普下降：**白银（0.55 到 0.37）、原油（-0.12 到 -0.23）、比特币（0.39 到 0.11）和以太坊（0.26 到 0.13）。",
              "**回撤：**白银 -46.7% 到 -28.1%，综合大宗商品 -30.7% 到 -17.0%，黄金 -23.6% 到 -13.1%，美股 -17.1% 到 -12.3%。例外是欧元/美元，从 -10.1% 变为 -11.3%。",
              "**年化收益：**过滤版在 6 个市场更高。损失最大的是比特币（年化 10.6% 降到 0.1%）、白银（11.3% 到 4.4%）和以太坊（3.9% 到 -2.0%）；提高最多的是天然气（-29.0% 到 -11.4%）。"
            ]
          },
          {
            "en": "Neither version was a good substitute for holding. TREND-12 beat holding's Sharpe on 2 of 10 markets and COMBO-02 on 3. On US stocks they made 2.8% and 4.4% a year against 11.9% for holding (Sharpe 0.74).",
            "zh": "两个版本都不能替代持有。TREND-12 在 10 个市场中有 2 个夏普高于持有，COMBO-02 有 3 个。美股上两者年化分别是 2.8% 和 4.4%，持有为 11.9%（夏普 0.74）。"
          }
        ]
      },
      {
        "heading": {
          "en": "The full period",
          "zh": "完整历史"
        },
        "paragraphs": [
          {
            "en": "Over the full history (since January 2010 for US stocks, September 2014 for bitcoin and November 2017 for ether) the picture is similar but not identical. The filter again raised the Sharpe ratio on six markets (US stocks, oil, natural gas, broad commodities, agriculture and EUR/USD) and lowered it on gold, silver, bitcoin and ether. It reduced the maximum drawdown on eight, not on oil or agriculture. Total trades fell from 3,448 to 2,804.",
            "zh": "看完整历史（美股自 2010 年 1 月，比特币自 2014 年 9 月，以太坊自 2017 年 11 月），结论相近但不完全相同。过滤版同样在 6 个市场提高了夏普（美股、原油、天然气、综合大宗商品、农产品和欧元/美元），在黄金、白银、比特币和以太坊上降低了夏普。它在 8 个市场上降低了最大回撤，原油和农产品除外。总交易次数从 3,448 次降到 2,804 次。"
          },
          {
            "en": "Bitcoin shows the price of the filter. Over the full history TREND-12 made 59.0% a year with a Sharpe of 1.05 and a -57.9% drawdown, against 52.0%, 0.80 and -83.4% for holding. COMBO-02 made 15.8% with a Sharpe of 0.52 and a -45.9% drawdown. On US stocks the filter was better: 6.2% a year, Sharpe 0.72 and a -14.9% drawdown, against 5.8%, 0.63 and -17.1% for MACD alone.",
            "zh": "比特币最能说明过滤的代价。完整历史上 TREND-12 年化 59.0%，夏普 1.05，回撤 -57.9%；持有为 52.0%、0.80 和 -83.4%。COMBO-02 年化 15.8%，夏普 0.52，回撤 -45.9%。美股上过滤版更好：年化 6.2%，夏普 0.72，回撤 -14.9%，单用 MACD 为 5.8%、0.63 和 -17.1%。"
          }
        ]
      },
      {
        "heading": {
          "en": "The years it helped and hurt",
          "zh": "过滤有帮助和有伤害的年份"
        },
        "paragraphs": [
          {
            "en": "We compared each strategy's calendar-year return on each market for the 16 full years from 2010 to 2025 (147 market-years). The filter did better in 71 of them and worse in 76; the median difference was -0.4 percentage points. It was ahead on a majority of markets in only 6 of the 16 years.",
            "zh": "我们比较了 2010 年到 2025 年共 16 个完整年份、每个市场各策略的自然年收益（共 147 个市场年）。过滤版有 71 个更好，76 个更差，差值的中位数是 -0.4 个百分点。16 个年份里，只有 6 年它在多数市场上领先。"
          },
          {
            "en": "The year it helped most was 2022. The filter beat plain MACD on 8 of 10 markets, with a median gain of 4.0 points: the median market lost 8.3% under MACD and gained 1.6% with the filter. US stocks went from -7.7% to +1.1%, gold from -6.4% to +2.2%, silver from -9.0% to +5.5% and natural gas from -17.6% to +5.8%. The next-best years were 2015 (better on 7 of 9 markets) and 2010.",
            "zh": "帮助最大的一年是 2022 年。过滤版在 10 个市场中的 8 个胜过普通 MACD，中位数领先 4.0 个百分点：中位数市场在 MACD 下亏损 8.3%，在过滤版下赚 1.6%。美股从 -7.7% 变为 +1.1%，黄金从 -6.4% 到 +2.2%，白银从 -9.0% 到 +5.5%，天然气从 -17.6% 到 +5.8%。其次是 2015 年（9 个市场中 7 个更好）和 2010 年。"
          },
          {
            "en": "The years it hurt most were 2021 (better on only 4 of 10 markets; median -5.4 points) and 2020 (3 of 10; median -3.8). The largest single losses were in crypto: bitcoin returned 916.0% in 2017 under MACD and 78.1% with the filter, and in 2020 192.8% against 86.2%. The years 2010 to 2012 come before the first walk-forward fold for the ETFs and use default parameters.",
            "zh": "伤害最大的年份是 2021 年（10 个市场中只有 4 个更好，中位数 -5.4 个百分点）和 2020 年（3 个，中位数 -3.8）。单项最大的损失在加密货币：比特币 2017 年在 MACD 下上涨 916.0%，加了过滤是 78.1%；2020 年分别是 192.8% 和 86.2%。2010 到 2012 年处在 ETF 第一次滚动前推之前，使用的是默认参数。"
          }
        ]
      },
      {
        "heading": {
          "en": "A drawdown, and what the numbers cannot tell you",
          "zh": "一次回撤，以及数字说明不了什么"
        },
        "paragraphs": [
          {
            "en": "MACD's worst five-year drawdown on silver was -46.7%, from 28 January to 16 July 2026. Over the same dates the filter lost 23.6%, and silver itself fell 52.3%. In that stretch the filter worked as intended. It cost silver 6.9 points of annual return over the five years.",
            "zh": "MACD 在白银上近五年最糟的回撤是 -46.7%，从 2026 年 1 月 28 日到 7 月 16 日。同一时期过滤版亏损 23.6%，白银本身下跌 52.3%。在这一段里，过滤发挥了应有的作用。但五年里它让白银的年化收益少了 6.9 个百分点。"
          },
          {
            "en": "The evidence is thin. On US stocks the probabilistic Sharpe ratio was 0.76 for TREND-12 and 0.87 for COMBO-02; the deflated Sharpe ratio, which allows for the number of strategies compared, was 0.22 and 0.37. A difference of 0.1 to 0.2 in the Sharpe ratio over five years should not be read as skill. Both systems were also re-fitted every six months, so the comparison is between two adaptive procedures, not two fixed rules. At the site's cost assumption of 10 basis points per unit of turnover, the average drag over the ten markets was 2.2% a year for TREND-12 and 1.8% for COMBO-02, so costs would widen the gap a little in the filter's favour.",
            "zh": "证据不算充分。美股上 TREND-12 的概率夏普比率是 0.76，COMBO-02 是 0.87；考虑了比较策略数量的折算夏普比率分别是 0.22 和 0.37。五年里 0.1 到 0.2 的夏普差异不应被解读为能力。两套系统每六个月还会重新拟合参数，所以比较的是两种自适应流程，而不是两条固定规则。按网站每单位换手 10 个基点的成本假设，十个市场的平均成本拖累是 TREND-12 每年 2.2%，COMBO-02 为 1.8%，所以计入成本后差距会略微向过滤版倾斜。"
          }
        ]
      },
      {
        "heading": {
          "en": "Takeaways",
          "zh": "几点结论"
        },
        "paragraphs": [
          {
            "en": [
              "The RSI filter is mostly an exit and entry rule that keeps MACD out of fast, overbought moves: 33% of days invested instead of 50%, and 18% fewer trades.",
              "It cut the five-year maximum drawdown on 9 of 10 markets and raised the Sharpe ratio on 6, so it is a risk reducer more than a return booster.",
              "It helped most in 2022 and hurt most in crypto-led years such as 2017 and 2020; across 147 market-years it was close to a coin flip.",
              "Bitcoin paid the most for the filter (10.6% a year over five years against 0.1%), and silver and ether also gave up return."
            ],
            "zh": [
              "RSI 过滤本质上是一套让 MACD 避开又快又超买行情的入场和离场规则：持仓日从 50% 降到 33%，交易次数少了 18%。",
              "它让近五年最大回撤在 10 个市场中的 9 个变小，夏普在 6 个市场提高，所以更像降风险工具，而不是提收益工具。",
              "它在 2022 年帮助最大，在 2017 年、2020 年这类加密货币主导的年份伤害最大；放到 147 个市场年里，结果接近抛硬币。",
              "比特币为这个过滤付出的代价最大（五年年化 10.6% 降到 0.1%），白银和以太坊也让出了收益。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12"
  },
  {
    "slug": "how-to-read-drawdown-ulcer-index-rolling-sharpe",
    "title": {
      "en": "Same Max Drawdown, Different Pain: Ulcer Index and Rolling Sharpe",
      "zh": "最大回撤相同，煎熬程度不同：Ulcer 指数与滚动夏普"
    },
    "summary": {
      "en": "On US stocks over the last five years, Z-Score Mean Reversion and Volatility Breakout both had a maximum drawdown of about 10% (−10.4% and −10.1%), yet one spent at most 224 days below its previous high and the other 1,006, and their Ulcer indexes were 1.3% and 5.4%.",
      "zh": "近五年美股上，Z-Score Mean Reversion 和 Volatility Breakout 的最大回撤都在 10% 左右（−10.4% 和 −10.1%），但一个最长只有 224 天处于前高之下，另一个是 1,006 天，两者的 Ulcer 指数分别为 1.3% 和 5.4%。"
    },
    "date": "2026-11-03",
    "readTime": "5 min read",
    "category": "Methodology",
    "featured": false,
    "tags": [
      "Drawdown",
      "Ulcer Index",
      "Sharpe Ratio",
      "Risk"
    ],
    "sections": [
      {
        "heading": {
          "en": "Four numbers, four different questions",
          "zh": "四个数字，四个不同的问题"
        },
        "paragraphs": [
          {
            "en": "Most strategy tables lead with one risk number, the maximum drawdown. This guide uses real pairs of strategies from the arena to show what that number misses and what to read next to it. All figures are from backtests before trading costs, over the five-year window that starts on 2021-11-11 and ends on 2026-11-11.",
            "zh": "大多数策略表格都把最大回撤放在风险指标的第一位。本文用竞技场里的真实策略对子，说明这个数字漏掉了什么，以及该和它一起看什么。所有数字都来自未扣交易成本的回测，区间为从 2021-11-11 到 2026-11-11 的五年窗口。"
          },
          {
            "en": [
              "**Maximum drawdown:** the deepest fall from a previous peak to a later low.",
              "**Time under water:** the longest stretch, in calendar days, spent below a previous peak. The site also shows the share of days spent below one.",
              "**Ulcer Index:** the root mean square of the daily drawdown from the running peak, so it grows with both depth and duration.",
              "**Rolling Sharpe:** the Sharpe ratio recomputed over a moving 252-day window, so you see how it changed instead of one average."
            ],
            "zh": [
              "**最大回撤**：从前高到之后最低点的最深跌幅。",
              "**水下时间**：处于前高之下的最长一段时间，以日历日计算。站内也会显示处于前高之下的天数占比。",
              "**Ulcer 指数**：每日相对运行前高的回撤的均方根，因此深度和时长都会推高它。",
              "**滚动夏普**：在 252 天的移动窗口上重新计算的夏普比率，你看到的是它如何变化，而不是一个平均值。"
            ]
          }
        ]
      },
      {
        "heading": {
          "en": "Maximum drawdown: depth and nothing else",
          "zh": "最大回撤：只有深度"
        },
        "paragraphs": [
          {
            "en": "Maximum drawdown is one episode. It says how far the worst fall went, not how long it lasted, how often the strategy was below a high, or whether it recovered. Buy-and-hold SPY had a −24.5% maximum drawdown in this window and a Sharpe ratio of 0.74.",
            "zh": "最大回撤只是一次事件。它告诉你最糟的一次下跌有多深，却不说明持续了多久、策略有多少时间处在前高之下，也不说明有没有恢复。在这个窗口里，买入持有 SPY 的最大回撤是 −24.5%，夏普比率 0.74。"
          },
          {
            "en": "Take two strategies on SPY. Z-Score Mean Reversion (MR-06) had a maximum drawdown of −10.4% and Volatility Breakout (VOL-01) −10.1%. Of 53 strategies with meaningful trading on SPY, they ranked 11th and 10th by drawdown: next to each other on any leaderboard. They also spent almost the same share of time in the market, 14.0% of days against 14.4%. So neither depth nor exposure separates them.",
            "zh": "看 SPY 上的两个策略。Z-Score Mean Reversion（MR-06）的最大回撤为 −10.4%，Volatility Breakout（VOL-01）为 −10.1%。在 SPY 上有实际交易的 53 个策略里，它们按回撤排第 11 和第 10，在任何排行榜上都紧挨着。它们的持仓时间占比也几乎一样：14.0% 的日子对 14.4%。所以无论是深度还是仓位，都无法把它们区分开。"
          }
        ]
      },
      {
        "heading": {
          "en": "Time under water: 224 days against 1,006",
          "zh": "水下时间：224 天对 1,006 天"
        },
        "paragraphs": [
          {
            "en": "The dates do. Z-Score Mean Reversion peaked on 2025-02-28, fell to its low on 2025-04-08 (39 days) and made a new high on 2025-10-13. Its longest stretch below a previous peak ran from 2025-03-03 to 2025-10-13: 224 days. Over the whole window it was below a previous high on 29% of days.",
            "zh": "区分它们的是日期。Z-Score Mean Reversion 在 2025-02-28 见顶，2025-04-08 跌到低点（39 天），2025-10-13 创出新高。它最长的一段处于前高之下的时间从 2025-03-03 到 2025-10-13，共 224 天。整个窗口里，它有 29% 的日子低于此前高点。"
          },
          {
            "en": "Volatility Breakout peaked on 2021-11-16, hit its low on 2022-06-27 (223 days later) and did not make a new high until 2024-08-19. That stretch, from 2021-11-17 to 2024-08-19, lasted 1,006 days, almost three years, and it was below a previous high on 99% of all days. The first fall was the same size; the second kept it below a high 4.5 times as long. Annual return followed: 8.0% against 1.1%.",
            "zh": "Volatility Breakout 在 2021-11-16 见顶，2022-06-27 到达低点（223 天后），直到 2024-08-19 才创出新高。这一段从 2021-11-17 到 2024-08-19，持续了 1,006 天，将近三年，窗口内有 99% 的日子都低于此前高点。第一次下跌的幅度相同，第二个策略待在前高之下的时间却是前者的 4.5 倍。年化收益也一致地反映了这一点：8.0% 对 1.1%。"
          },
          {
            "en": "Being underwater most of the time is normal here: the median SPY strategy was below a previous high on 91% of days, and 36 of 53 were below one on more than 90% of days. Against that, 29% is unusual.",
            "zh": "这里大部分时间处在水下是常态：SPY 上的策略中位数有 91% 的日子低于前高，53 个里有 36 个超过 90% 的日子低于前高。相比之下，29% 就很少见了。"
          }
        ]
      },
      {
        "heading": {
          "en": "The Ulcer Index puts depth and duration in one number",
          "zh": "Ulcer 指数把深度和时长放进一个数字"
        },
        "paragraphs": [
          {
            "en": "For each day, take the percentage the equity is below its running peak, square it, average over the window and take the square root. A day 10% down counts four times as much as a day 5% down, and a long stretch counts for every day of it. That is why a strategy that hovers 3% to 5% below its high for years can score worse than one that dropped 10% once and recovered.",
            "zh": "对每一天，取权益低于运行前高的百分比，平方，在窗口内求平均，再开方。回撤 10% 的一天，权重是回撤 5% 的一天的四倍，而长时间的低迷每一天都会被计入。所以，一个多年徘徊在前高之下 3% 到 5% 的策略，得分可能比一次性下跌 10% 然后恢复的策略更差。"
          },
          {
            "en": "Here the Ulcer Index was 1.3% for Z-Score Mean Reversion and 5.4% for Volatility Breakout: 4.2 times higher for the same maximum drawdown. The ranks tell the same story: by drawdown they were 11th and 10th of 53, by Ulcer Index 2nd and 22nd.",
            "zh": "在这里，Z-Score Mean Reversion 的 Ulcer 指数是 1.3%，Volatility Breakout 是 5.4%：最大回撤相同，指数却高出 4.2 倍。排名也说明同一件事：按回撤，它们分别排第 11 和第 10（共 53 个）；按 Ulcer 指数，则是第 2 和第 22。"
          },
          {
            "en": "The two measures usually agree: the rank correlation of maximum drawdown and Ulcer Index across the 53 strategies is 0.87. Large gaps are the exception, not the rule. Among strategy pairs on the same market and window whose maximum drawdowns were within one percentage point of each other (790 pairs over five years), 33 had Ulcer Indexes at least twice apart and 157 had longest stretches below a high at least twice apart.",
            "zh": "这两个指标通常是一致的：53 个策略里，最大回撤与 Ulcer 指数的秩相关系数为 0.87。差距这么大的情形是例外，而不是常态。在同一市场、同一窗口、最大回撤相差不到一个百分点的策略对子里（五年窗口共 790 对），有 33 对的 Ulcer 指数相差至少两倍，有 157 对处于前高之下的最长时间相差至少两倍。"
          }
        ]
      },
      {
        "heading": {
          "en": "Two more pairs",
          "zh": "另外两组对子"
        },
        "paragraphs": [
          {
            "en": "**Gold:** CCI Mean Reversion (MR-05) and Regime Switch (REG-01, long while the price is above its 200-day average and 60-day volatility is under 25%) had maximum drawdowns of −17.0% and −17.7%. Regime Switch made 16.8% a year against 4.5%, and still had the higher Ulcer Index (9.2% against 3.5%): its fall ran from 2022-03-08 to 2022-12-22 and it needed until 2024-04-03 to recover, 756 days under water. Return and Ulcer Index measure different things, and a good number on the first does not buy the second.",
            "zh": "**黄金：**CCI Mean Reversion（MR-05）和 Regime Switch（REG-01，价格在 200 日均线之上且 60 日波动率低于 25% 时持有）的最大回撤分别为 −17.0% 和 −17.7%。Regime Switch 年化 16.8%，对比 4.5%，但 Ulcer 指数仍然更高（9.2% 对 3.5%）：它的那次下跌从 2022-03-08 持续到 2022-12-22，直到 2024-04-03 才恢复，共 756 天处于水下。收益和 Ulcer 指数衡量的是不同的东西，前者好看并不能换来后者好看。"
          },
          {
            "en": "**Oil:** Stochastic Oscillator Reversion (MR-10) and Trend + Mean Reversion Hybrid (COMBO-04) had maximum drawdowns of −28.7% and −27.8%, both in the same 28 days, from 2026-06-03 to 2026-07-01. MR-10 had recovered by 2026-10-01. The Hybrid had been below a previous high for 1,435 days (2022-06-29 to 2026-06-03) before that fall and is still below its peak on 2026-11-11. Ulcer Index: 5.9% against 14.1%; annual return: 21.6% against −2.1%.",
            "zh": "**原油：**Stochastic Oscillator Reversion（MR-10）和 Trend + Mean Reversion Hybrid（COMBO-04）的最大回撤分别为 −28.7% 和 −27.8%，都发生在同样的 28 天里（2026-06-03 到 2026-07-01）。MR-10 在 2026-10-01 已经恢复。Hybrid 在这次下跌之前已经有 1,435 天（2022-06-29 到 2026-06-03）处于前高之下，到 2026-11-11 仍然在前高之下。Ulcer 指数：5.9% 对 14.1%；年化收益：21.6% 对 −2.1%。"
          }
        ]
      },
      {
        "heading": {
          "en": "Rolling Sharpe: one ratio, many periods",
          "zh": "滚动夏普：一个比率，多个时期"
        },
        "paragraphs": [
          {
            "en": "A Sharpe ratio averages over a whole window, and the window decides. On SPY, Volatility Breakout's Sharpe ratio was 1.31 over one year, 0.76 over three, 0.21 over five and 0.09 over its full history; Z-Score Mean Reversion's was 1.53, 0.84, 0.89 and 0.44. Judged on one year alone the two look alike. The rolling 252-day Sharpe shows why they are not: Z-Score Mean Reversion's stayed between 0.01 and 1.89 and was positive on every day; Volatility Breakout's ranged from −1.52 (2025-11-13) to 2.69 (2026-10-15) and was positive on 59% of days.",
            "zh": "夏普比率是对整个窗口取平均，窗口选哪一段决定了结果。在 SPY 上，Volatility Breakout 的夏普比率一年期为 1.31，三年期 0.76，五年期 0.21，全部历史 0.09；Z-Score Mean Reversion 分别是 1.53、0.84、0.89 和 0.44。只看一年，两者很像。252 日滚动夏普说明了它们为什么不一样：Z-Score Mean Reversion 的滚动夏普始终在 0.01 到 1.89 之间，每一天都为正；Volatility Breakout 的则从 −1.52（2025-11-13）到 2.69（2026-10-15），有 59% 的日子为正。"
          },
          {
            "en": "Rolling Sharpe also catches a slump the average hides. CCI Mean Reversion on gold has a five-year Sharpe of 0.52 but a one-year Sharpe of −0.72: its rolling value was at its low of −0.83 on 2026-11-03, the day its open drawdown bottomed.",
            "zh": "滚动夏普还能抓住被平均数掩盖的低迷。黄金上的 CCI Mean Reversion 五年夏普为 0.52，但一年夏普是 −0.72：它的滚动值在 2026-11-03 降到 −0.83 的低点，正是它那次尚未结束的回撤触底的那天。"
          }
        ]
      },
      {
        "heading": {
          "en": "What these measures cannot tell you",
          "zh": "这些指标没法告诉你的事"
        },
        "paragraphs": [
          {
            "en": "Every figure depends on its window. The five-year window opens on 2021-11-11, so a drawdown can start in its first days (Volatility Breakout's peak is on 2021-11-16), and a drawdown that is still open (CCI Mean Reversion on gold, the Hybrid on oil) counts as unfinished. All of it is backtested, before trading costs, with walk-forward parameters. A single max drawdown or rolling Sharpe is also one path out of many: on the site the 90% bootstrap range shows how much deeper the worst fall could have been.",
            "zh": "每个数字都取决于窗口。五年窗口从 2021-11-11 开始，所以回撤可能在最初几天就开始（Volatility Breakout 的高点在 2021-11-16），尚未结束的回撤（黄金上的 CCI Mean Reversion、原油上的 Hybrid）也只能算作未完成。所有结果都是回测、未扣交易成本，并使用滚动前推优化的参数。单一的最大回撤或滚动夏普也只是众多可能路径中的一条：站内提供的 90% 自助法区间，可以看出最糟的一次下跌本来可能有多深。"
          }
        ]
      },
      {
        "heading": {
          "en": "A short checklist",
          "zh": "一份简短的核对清单"
        },
        "paragraphs": [
          {
            "en": [
              "Read maximum drawdown together with the longest stretch below a high and the Ulcer Index.",
              "When two strategies have similar drawdowns, compare their Ulcer Indexes: a ratio of 2 or more means a different experience.",
              "A Sharpe ratio that is similar over one, three and five years says more than one with a single good window.",
              "Look at the rolling Sharpe chart for the last year before trusting the long-run number.",
              "Ask how long you could watch a strategy sit below its high, and compare that with its longest stretch."
            ],
            "zh": [
              "把最大回撤、处于前高之下的最长时间和 Ulcer 指数放在一起看。",
              "两个策略的回撤相近时，比较它们的 Ulcer 指数：相差 2 倍或以上，意味着完全不同的体验。",
              "一年、三年、五年夏普大致相近，比只有一个窗口特别好看的夏普更能说明问题。",
              "在相信长期数字之前，先看最近一年的滚动夏普图。",
              "问问自己，能忍受看着一个策略待在前高之下多久，再和它的最长水下时间对照。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12"
  },
  {
    "slug": "keltner-vs-bollinger",
    "title": {
      "en": "Keltner Breakout vs Bollinger Reversion: Ten Markets Compared",
      "zh": "Keltner 突破与 Bollinger 回归：十个市场的对比"
    },
    "summary": {
      "en": "A Keltner Channel breakout and a Bollinger Band reversion rule were never in the market on the same day across ten markets (0 overlapping days out of 4,648 for the reversion rule). Over five years each had the better Sharpe ratio on five markets; over the full history the breakout was ahead on all ten.",
      "zh": "Keltner 通道突破和 Bollinger 带均值回归这两条规则，在十个市场上从未在同一天同时持仓（回归规则的 4,648 个持仓日里重叠 0 天）。近五年各自在五个市场上夏普更高；看完整历史，突破规则在十个市场上全部领先。"
    },
    "date": "2026-11-03",
    "readTime": "6 min read",
    "category": "Mean Reversion",
    "featured": false,
    "tags": [
      "Keltner Channel",
      "Bollinger Bands",
      "Breakout",
      "Mean Reversion"
    ],
    "sections": [
      {
        "heading": {
          "en": "Two bands, two opposite bets",
          "zh": "两条通道，两种相反的押注"
        },
        "paragraphs": [
          {
            "en": "Both strategies draw a volatility envelope around a 20-day average, and both are long-only on the site. They disagree about what a touch of the envelope means.",
            "zh": "两个策略都在 20 日均线周围画出波动率通道，站内也都只做多。它们对“触及通道边缘”的理解正好相反。"
          },
          {
            "en": [
              "**Keltner Channel Breakout (KC-01):** the midline is a 20-day exponential average and the bands sit 2 times the ATR above and below it, where the ATR is a 20-day simple average of the true range. It goes long when the close is above the upper band and exits when the close drops below the midline.",
              "**Bollinger Band Reversion (MR-02):** the midline is a 20-day simple average and the bands sit 2 standard deviations away. It buys when the close is at or below the lower band and the bandwidth is above its own 20-day average. It exits when the close returns to the midline, after 10 days, or if the close is more than 3% under the lower band."
            ],
            "zh": [
              "**Keltner Channel Breakout（KC-01）**：中轴是 20 日指数均线，上下轨在中轴之上、之下各 2 倍 ATR，这里的 ATR 是真实波幅的 20 日简单平均。收盘价站上上轨时做多，收盘价跌回中轴之下时离场。",
              "**Bollinger Band Reversion（MR-02）**：中轴是 20 日简单均线，上下轨距离中轴 2 个标准差。收盘价触及或跌破下轨、且带宽高于自身 20 日均值时买入；收盘价回到中轴、持有满 10 天，或收盘价比下轨低 3% 以上时离场。"
            ]
          },
          {
            "en": "Walk-forward selection retunes the windows: on US stocks the breakout used 6 distinct settings and the reversion rule 7, starting from the first test period in January 2013. All results below are before trading costs, for five years (from 2021-11-11 to 2026-11-11) and for each market's full history, which begins in 2010 for most markets, September 2014 for bitcoin and November 2017 for ether.",
            "zh": "滚动前推优化会重新选择窗口长度：在美股上，突破规则用过 6 种不同设置，回归规则用过 7 种，第一个测试期从 2013 年 1 月开始。下面所有结果都未扣交易成本，分别统计近五年（2021-11-11 至 2026-11-11）和各市场的完整历史；完整历史对大多数市场始于 2010 年，比特币始于 2014 年 9 月，以太坊始于 2017 年 11 月。"
          }
        ]
      },
      {
        "heading": {
          "en": "They never hold at the same time",
          "zh": "它们从不同时持仓"
        },
        "paragraphs": [
          {
            "en": "Pooled across the ten markets, the reversion rule was long on 4,648 days and the breakout on 10,582. On none of them were both long. That follows from the rules: the breakout enters only above its upper band and leaves when the close falls under its midline, while the reversion rule enters only at the lower band of its own envelope. The consequence is that the correlation of their daily returns is zero for practical purposes: between −0.001 and 0.000 on every market, in both windows.",
            "zh": "十个市场合计，回归规则持仓 4,648 天，突破规则持仓 10,582 天，没有任何一天两者同时持仓。这是规则决定的：突破规则只在价格站上上轨时才进场、跌破中轴就离场，而回归规则只在自己通道的下轨进场。结果是两者日收益的相关系数在实际意义上为零：每个市场、两个窗口下都在 −0.001 到 0.000 之间。"
          },
          {
            "en": "That is not diversification in the usual sense. Zero correlation here comes from taking turns, not from independent information. Days in market also differ: the breakout was invested a median 27% of days over five years (13% to 35% across markets), the reversion rule 10% (7% to 15%).",
            "zh": "这并不是通常意义上的分散化。这里的零相关来自“轮流上场”，而不是来自相互独立的信息。持仓天数也不同：近五年突破规则的持仓天数占比中位数为 27%（各市场在 13% 到 35% 之间），回归规则为 10%（7% 到 15%）。"
          }
        ]
      },
      {
        "heading": {
          "en": "Five years: a clean five-five split",
          "zh": "近五年：五比五"
        },
        "paragraphs": [
          {
            "en": "By Sharpe ratio the breakout won on US stocks (0.69 against 0.42), gold (0.60 against 0.18), silver (0.39 against −0.10), bitcoin (0.55 against −0.12) and ether (0.23 against 0.16). Its best case was bitcoin at 14.6% a year against 2.6% for holding, with a −32.9% maximum drawdown against −75.9%.",
            "zh": "按夏普比率，突破规则赢下了美股（0.69 对 0.42）、黄金（0.60 对 0.18）、白银（0.39 对 −0.10）、比特币（0.55 对 −0.12）和以太坊（0.23 对 0.16）。它最好的一例是比特币：年化 14.6%，持有为 2.6%，最大回撤 −32.9%，持有为 −75.9%。"
          },
          {
            "en": "The reversion rule won on oil (0.74 against 0.26), natural gas (0.08 against −0.72), broad commodities (0.81 against 0.27), agriculture (0.50 against −0.12) and EUR/USD (0.28 against −0.36). On oil it made 8.9% a year with a −13.0% drawdown and was long 12% of days; on natural gas the breakout lost 24.4% a year with an −80.9% drawdown while the reversion rule broke even.",
            "zh": "回归规则赢下了原油（0.74 对 0.26）、天然气（0.08 对 −0.72）、综合大宗商品（0.81 对 0.27）、农产品（0.50 对 −0.12）和欧元/美元（0.28 对 −0.36）。在原油上它年化 8.9%，最大回撤 −13.0%，持仓天数占 12%；在天然气上，突破规则年化亏损 24.4%、最大回撤 −80.9%，而回归规则基本持平（0.0%）。"
          },
          {
            "en": "Neither beat buy-and-hold on return in more than three of ten markets. On US stocks, where holding made 11.9% a year with a Sharpe ratio of 0.74 and a −24.5% drawdown, the breakout made 4.5% (0.69, −8.5%) and the reversion rule 3.3% (0.42, −9.0%).",
            "zh": "两者在十个市场里，收益跑赢买入持有的都不超过三个。在美股上，持有年化 11.9%、夏普 0.74、最大回撤 −24.5%，突破规则年化 4.5%（0.69，−8.5%），回归规则年化 3.3%（0.42，−9.0%）。"
          }
        ]
      },
      {
        "heading": {
          "en": "Full history: the breakout wins all ten",
          "zh": "完整历史：突破规则十战全胜"
        },
        "paragraphs": [
          {
            "en": "Over the full history the picture is lopsided. The breakout had the higher Sharpe ratio on all ten markets, median 0.39 against 0.11 for the reversion rule. It beat holding on return in eight markets, the reversion rule in three, and both had a shallower drawdown than holding on all ten.",
            "zh": "看完整历史，结果一边倒。突破规则在十个市场上夏普全部更高，中位数 0.39，回归规则为 0.11。它在八个市场上收益跑赢持有，回归规则是三个；两者的最大回撤在十个市场上都比持有更浅。"
          },
          {
            "en": "The breakout's best results were bitcoin (53.8% a year, Sharpe 1.13, −45.5% drawdown, against 52.0%, 0.80 and −83.4% for holding) and ether (32.4%, 0.69 against 22.9%, 0.56). The reversion rule's best Sharpe was 0.35, on US stocks, where it made 2.8% a year and the breakout 3.1% with a Sharpe of 0.51. The breakout had a negative return on three markets (oil, natural gas, EUR/USD) and the reversion rule on four (silver, oil, natural gas, EUR/USD).",
            "zh": "突破规则最好的成绩是比特币（年化 53.8%，夏普 1.13，最大回撤 −45.5%；持有为 52.0%、0.80、−83.4%）和以太坊（32.4%，0.69；持有为 22.9%，0.56）。回归规则夏普最高的是美股，只有 0.35，年化 2.8%，同一市场上突破规则年化 3.1%、夏普 0.51。突破规则在三个市场收益为负（原油、天然气、欧元/美元），回归规则在四个（白银、原油、天然气、欧元/美元）。"
          },
          {
            "en": "Counting calendar years, with each market's first partial year skipped, the breakout beat the reversion rule in 86 of 149 market-years, the reversion rule in 63.",
            "zh": "按日历年计算（每个市场跳过第一个不完整年份），突破规则在 149 个“市场-年份”中赢了 86 个，回归规则赢了 63 个。"
          }
        ]
      },
      {
        "heading": {
          "en": "A bad stretch: 2022",
          "zh": "一段糟糕的行情：2022"
        },
        "paragraphs": [
          {
            "en": "In 2022 the split came back: the breakout was ahead in five markets and the reversion rule in five; the breakout finished positive on five and the reversion rule on six. On US stocks, down 18.2%, the breakout lost 4.1% and the reversion rule gained 5.7%. On natural gas the reversion rule gained 19.8% and the breakout lost 24.2%. On ether, down 67.5%, the breakout made 11.0% and the reversion rule lost 32.3%.",
            "zh": "2022 年两者的分化又出现了：突破规则在五个市场领先，回归规则也是五个；突破规则在五个市场收正，回归规则在六个。美股下跌 18.2%，突破规则亏 4.1%，回归规则赚 5.7%。天然气上回归规则赚 19.8%，突破规则亏 24.2%。以太坊下跌 67.5%，突破规则赚 11.0%，回归规则亏 32.3%。"
          }
        ]
      },
      {
        "heading": {
          "en": "What a 50/50 mix did",
          "zh": "五五对半混合的结果"
        },
        "paragraphs": [
          {
            "en": "Because the two never overlap, a daily-rebalanced 50/50 mix is simply half the capital working in each. It rarely beat both parents. Over five years the mix had a Sharpe ratio above both strategies on only three markets (US stocks, gold, ether) and above the weaker one on all ten. Over the full history it beat both on three (US stocks, broad commodities, agriculture), and its maximum drawdown was shallower than both on nine of ten.",
            "zh": "由于两者从不重叠，每日再平衡的五五混合其实就是一半资金各用在一边。它很少同时胜过两个“父本”。近五年里，混合的夏普比率只在三个市场（美股、黄金、以太坊）高于两者，在全部十个市场高于较弱的那个；完整历史里，它在三个市场（美股、综合大宗商品、农产品）胜过两者，最大回撤则在十个市场中的九个比两者都浅。"
          },
          {
            "en": "The best case was US stocks over five years: 4.1% a year, Sharpe 0.75 and a −5.8% drawdown, against 4.5%, 0.69, −8.5% for the breakout and 3.3%, 0.42, −9.0% for the reversion rule. The cost shows up on markets where one side dominated: on bitcoin over the full history the mix made 28.5% a year at a Sharpe of 1.00 and a −40.2% drawdown, against 53.8%, 1.13 and −45.5% for the breakout alone.",
            "zh": "最好的例子是近五年的美股：年化 4.1%，夏普 0.75，最大回撤 −5.8%；突破规则为 4.5%、0.69、−8.5%，回归规则为 3.3%、0.42、−9.0%。代价体现在一边明显占优的市场上：完整历史中的比特币，混合年化 28.5%、夏普 1.00、最大回撤 −40.2%，而单独的突破规则是 53.8%、1.13、−45.5%。"
          }
        ]
      },
      {
        "heading": {
          "en": "How sure can we be?",
          "zh": "这些结论有多可靠？"
        },
        "paragraphs": [
          {
            "en": "Not very. None of the 20 five-year results (two strategies, ten markets) has a deflated Sharpe ratio above 95%, and none of the 20 full-history results does either. The highest are the breakout on US stocks over five years (52.9%) and on bitcoin over the full history (82.6%). The 90% bootstrap range for the breakout's five-year return on US stocks is −0.2% to 9.7% a year, and for the reversion rule −1.0% to 7.8%; on bitcoin the breakout's range is −6.9% to 40.6%. Windows are short and few markets are independent, so read the split as a pattern, not a proof.",
            "zh": "不太可靠。20 个近五年结果（两个策略、十个市场）没有一个的缩水夏普（Deflated Sharpe）超过 95%，20 个完整历史结果也没有。最高的两个是近五年美股上的突破规则（52.9%）和完整历史比特币上的突破规则（82.6%）。突破规则在美股上近五年收益的 90% 自助法区间为每年 −0.2% 到 9.7%，回归规则为 −1.0% 到 7.8%；比特币上突破规则的区间是 −6.9% 到 40.6%。窗口很短，真正独立的市场也不多，所以这个分化只能当作一种规律的迹象，而不是证明。"
          }
        ]
      },
      {
        "heading": {
          "en": "Takeaways",
          "zh": "要点"
        },
        "paragraphs": [
          {
            "en": [
              "The two rules are mirror images that never trade on the same day; their zero correlation is mechanical.",
              "Over five years each won five markets by Sharpe ratio; over the full history the breakout won all ten.",
              "A 50/50 mix beat both parents on Sharpe in only three markets per window, and had a shallower drawdown than both on nine of ten markets over the full history but only three over five years.",
              "Neither reliably beat buy-and-hold on return; the breakout's edge in this sample is a shallower drawdown than holding (all ten markets over the full history) and large gains on crypto.",
              "Over five years reversion looked best where the breakout did worst (oil, natural gas, agriculture), so the market matters as much as the band."
            ],
            "zh": [
              "这两条规则像镜像，从不在同一天交易；它们的零相关是机械造成的。",
              "近五年各自按夏普赢下五个市场；完整历史里突破规则赢下全部十个。",
              "五五混合每个窗口里只在三个市场的夏普上胜过两个父本，完整历史里最大回撤在十个市场中的九个比两者都浅，近五年只有三个。",
              "两者都没有稳定跑赢买入持有的收益；这段样本里突破规则的优势是回撤比持有更浅（完整历史十个市场全部如此）以及在加密货币上的大幅收益。",
              "近五年回归规则在突破规则表现最差的地方最好（原油、天然气、农产品），所以选市场和选通道同样重要。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12",
    "figure": {
      "title": {
        "en": "Channel Comparison",
        "zh": "通道对比"
      },
      "caption": {
        "en": "Keltner Channels (Blue) are smoother and use ATR; Bollinger Bands (Red) are reactive and use Standard Deviation.",
        "zh": "肯特纳通道（蓝色）更平滑，基于 ATR 构建；布林带（红色）反应更敏捷，基于标准差计算。"
      },
      "svg": "<svg viewBox=\"0 0 640 240\" role=\"img\" aria-label=\"Channel comparison\">\n  <rect x=\"0\" y=\"0\" width=\"640\" height=\"240\" fill=\"#f8f1e8\" />\n  <path d=\"M40,120 Q160,80 280,120 T520,120\" fill=\"none\" stroke=\"#5b554d\" stroke-width=\"2\" />\n  <path d=\"M40,90 Q160,50 280,90 T520,90\" fill=\"none\" stroke=\"#1f6f78\" stroke-width=\"2\" stroke-dasharray=\"4\" />\n  <path d=\"M40,150 Q160,110 280,150 T520,150\" fill=\"none\" stroke=\"#1f6f78\" stroke-width=\"2\" stroke-dasharray=\"4\" />\n  <path d=\"M40,80 Q160,30 280,80 T520,80\" fill=\"none\" stroke=\"#e16b3a\" stroke-width=\"2\" />\n  <path d=\"M40,160 Q160,130 280,160 T520,160\" fill=\"none\" stroke=\"#e16b3a\" stroke-width=\"2\" />\n  <text x=\"540\" y=\"90\" fill=\"#1f6f78\" font-size=\"10\">Keltner</text>\n  <text x=\"540\" y=\"80\" fill=\"#e16b3a\" font-size=\"10\">Bollinger</text>\n</svg>"
    }
  },
  {
    "slug": "ema-crossover-strategy",
    "title": {
      "en": "EMA Crossover Strategy: Reading Trend With Two Clocks",
      "zh": "EMA 交叉策略：用两只时钟读取趋势"
    },
    "summary": {
      "en": "An in depth look at why exponential moving average crossovers persist, how to interpret their backtests, and when trend signals fail.",
      "zh": "深入解析指数移动平均线交叉为何长期有效、应如何解读其回测，以及趋势信号何时会失效。"
    },
    "date": "2026-01-13",
    "readTime": "12 min read",
    "category": "Trend Following",
    "featured": true,
    "tags": [
      "Trend",
      "Moving Average"
    ],
    "figure": {
      "title": {
        "en": "EMA crossover signal sketch",
        "zh": "EMA 交叉信号示意图"
      },
      "caption": {
        "en": "A simplified illustration of price (teal) with fast and slow EMAs (orange and gray).",
        "zh": "价格（青绿色）与快、慢 EMA（橙色与灰色）的简化示意图。"
      },
      "svg": "<svg viewBox=\"0 0 640 240\" role=\"img\" aria-label=\"EMA crossover sketch\">\n  <rect x=\"0\" y=\"0\" width=\"640\" height=\"240\" fill=\"#f8f1e8\" />\n  <g stroke=\"#d8cbbd\" stroke-width=\"1\">\n    <line x1=\"40\" y1=\"40\" x2=\"600\" y2=\"40\" />\n    <line x1=\"40\" y1=\"80\" x2=\"600\" y2=\"80\" />\n    <line x1=\"40\" y1=\"120\" x2=\"600\" y2=\"120\" />\n    <line x1=\"40\" y1=\"160\" x2=\"600\" y2=\"160\" />\n    <line x1=\"40\" y1=\"200\" x2=\"600\" y2=\"200\" />\n  </g>\n  <polyline fill=\"none\" stroke=\"#1f6f78\" stroke-width=\"3\" points=\"40,170 90,150 140,160 190,120 240,110 290,90 340,100 390,70 440,60 490,80 540,50 600,70\" />\n  <polyline fill=\"none\" stroke=\"#e16b3a\" stroke-width=\"2.5\" points=\"40,180 90,165 140,150 190,135 240,120 290,110 340,105 390,95 440,85 490,80 540,75 600,80\" />\n  <polyline fill=\"none\" stroke=\"#7c7c7c\" stroke-width=\"2\" points=\"40,190 90,180 140,170 190,155 240,140 290,130 340,125 390,120 440,115 490,110 540,105 600,100\" />\n  <circle cx=\"240\" cy=\"120\" r=\"5\" fill=\"#e16b3a\" />\n  <circle cx=\"240\" cy=\"140\" r=\"5\" fill=\"#7c7c7c\" />\n  <text x=\"40\" y=\"30\" fill=\"#5b554d\" font-size=\"12\">Price</text>\n</svg>"
    },
    "sections": [
      {
        "heading": {
          "en": "Why EMA crossovers persist",
          "zh": "为何 EMA 交叉长期存在"
        },
        "paragraphs": [
          {
            "en": "The exponential moving average crossover exists because markets rarely move in straight lines. Prices drift, pause, and then continue, and traders need a simple way to decide whether a move is noise or a trend that is worth following. An EMA smooths recent prices while keeping more weight on the latest data, so it reacts faster than a simple average. By comparing a fast EMA to a slow EMA, the strategy asks a single question: is short term momentum strong enough to outrun the long term baseline? The answer is often good enough to keep traders aligned with the dominant move without overfitting to daily noise.",
            "zh": "指数移动平均线交叉之所以长期有效，是因为市场很少沿直线运行。价格会漂移、停顿，再继续推进，交易者需要一种简单方式来判断当前波动究竟只是噪音，还是值得跟随的趋势。EMA 在平滑近期价格的同时，对最新数据赋予更高权重，因此反应快于简单均线。通过比较快线与慢线，策略本质上只在回答一个问题：短期动能是否足以跑赢长期基准？很多时候，这个答案已足够让交易者跟上主导趋势，而不必对日常噪音过度拟合。"
          },
          {
            "en": "EMA crossovers are also popular because they are easy to explain. A two line rule can be implemented across equities, FX, or commodities with minimal changes, which makes it a natural benchmark for trend systems. The simplicity hides an important idea: the crossover is not a prediction, it is a filter. It allows a trader to say no during choppy regimes and yes during clean directional moves. That filter, not the entry precision, is what keeps the strategy alive across decades.",
            "zh": "EMA 交叉之所以广受欢迎，还因为它极易解释。一套双均线规则只需极少调整，就能应用到股票、外汇和商品市场，因此天然适合作为趋势系统的基准模型。这种简洁性背后隐藏着一个关键点：交叉不是预测工具，而是过滤器。它帮助交易者在震荡市场中选择观望，在方向清晰的行情中选择参与。真正让这一策略跨越数十年仍然存活的，不是入场精度，而是这种过滤机制。"
          }
        ]
      },
      {
        "heading": {
          "en": "Signal mechanics without the math overload",
          "zh": "不过度数学化的信号机制"
        },
        "paragraphs": [
          {
            "en": "A classic EMA crossover uses a fast window such as 20 days and a slow window such as 100 or 200 days. The fast EMA reacts to recent price changes while the slow EMA defines the longer term regime. When the fast line rises above the slow line, the strategy goes long. When it falls below, the strategy exits or goes short depending on the design. This creates a small number of trades, each one attempting to capture a multi week or multi month trend.",
            "zh": "经典 EMA 交叉通常采用 20 日等较快窗口与 100 日或 200 日等较慢窗口。快 EMA 对近期价格变化反应更快，慢 EMA 则用于界定更长期的市场状态。当快线向上穿越慢线时，策略做多；当快线跌破慢线时，则根据设计选择平仓或反手做空。这样的规则会生成较少但更聚焦的交易，每一笔都试图捕捉数周乃至数月的趋势。"
          },
          {
            "en": "Because EMAs emphasize recent data, the crossover often occurs after a trend has already started. That delay is intentional. The strategy gives up the first part of a move in exchange for avoiding many false starts. In practice, the choice of windows controls the trade off between responsiveness and stability. Short windows increase turnover and whipsaws, while longer windows increase delay but may improve trend quality.",
            "zh": "由于 EMA 更重视近期数据，交叉往往发生在趋势已经启动之后。这种滞后是有意为之。策略愿意放弃一段行情起步阶段，以换取减少大量假启动信号。在实务中，窗口长度决定了“响应速度”与“稳定性”之间的权衡。较短窗口会提高换手并带来更多反复震荡，较长窗口则会增加滞后，但往往能提升趋势质量。"
          }
        ]
      },
      {
        "heading": {
          "en": "Market fit and regime behavior",
          "zh": "市场适配性与市场状态表现"
        },
        "paragraphs": [
          {
            "en": "EMA crossovers are most effective in markets that exhibit sustained directional moves. Equity indices and macro driven commodities often fit this profile because they trend in response to economic cycles, risk appetite, and policy shifts. The strategy can also work in FX pairs when a clear rate differential or risk regime exists, but it tends to be more sensitive to sudden reversals and central bank surprises.",
            "zh": "EMA 交叉在持续单边运行的市场中最为有效。股票指数与受宏观因素驱动的商品通常符合这一特征，因为它们会随经济周期、风险偏好和政策变化形成趋势。当汇率差异或风险环境较为明确时，该策略在外汇品种中也能发挥作用，但对突发反转和央行意外事件通常更为敏感。"
          },
          {
            "en": "In sideways markets the crossover struggles. Range bound regimes generate frequent cross signals with little follow through, leading to a series of small losses. That is why a crossover strategy typically looks best over long horizons that include both trends and noise. The long horizon allows a few large winners to outweigh the smaller whipsaws.",
            "zh": "在横盘市场中，交叉策略往往表现艰难。区间震荡会产生频繁交叉，但后续延续性很差，最终形成一连串小亏损。因此，交叉策略通常只有在同时覆盖趋势与噪音的长周期回测中，表现才更有说服力。拉长周期后，少数大赢家才有机会覆盖大量小幅震荡损失。"
          }
        ]
      },
      {
        "heading": {
          "en": "How to read backtests",
          "zh": "如何解读回测"
        },
        "paragraphs": [
          {
            "en": "Backtests for EMA crossovers often show a stair step equity curve. Long flat periods are followed by sharp gains during trend phases, then giveback during choppy markets. This is not a bug. It reflects the reality that trend following pays only when trends exist. When evaluating results, focus on the distribution of trade outcomes rather than the average trade. A small number of big winners often drives total return.",
            "zh": "EMA 交叉策略的回测净值曲线常呈现“台阶状”。长时间横盘之后，趋势阶段出现快速拉升，随后又在震荡市场中回吐部分收益。这并不是缺陷，而是趋势跟随的真实特征：只有当趋势存在时，策略才会获得报酬。评估结果时，应更多关注交易结果的分布，而不是单笔平均收益。总体回报往往由少数几笔大赢家驱动。"
          },
          {
            "en": "Look at drawdown depth and duration. A crossover may show acceptable long term return but still experience a multi year drawdown if the market stays range bound or reverses sharply. Also compare trade counts and turnover. If a parameter set produces too many trades, it may be too sensitive and may not survive real world costs.",
            "zh": "还应重点观察回撤深度与回撤持续时间。某一组交叉参数即便长期收益尚可，如果市场长期震荡或急剧反转，仍可能经历持续数年的回撤。同时也要比较交易次数与换手率。若某组参数产生过多交易，往往意味着系统过于敏感，未必能承受真实世界中的交易成本。"
          }
        ]
      },
      {
        "heading": {
          "en": "Risk and failure modes",
          "zh": "风险与失效模式"
        },
        "paragraphs": [
          {
            "en": "The primary risk is whipsaw. When price oscillates around the slow EMA, the strategy flips positions and suffers a series of small losses. Another risk is gap risk. Because trades are executed on the next session, a sudden overnight gap can create a much worse entry or exit than expected. The model is also exposed to crash risk because it remains long during trends and exits only after a reversal is confirmed.",
            "zh": "核心风险是反复震荡带来的 whipsaw。当价格围绕慢 EMA 来回摆动时，策略会频繁翻转仓位并承受连续小亏损。另一个风险是跳空风险。由于交易在下一交易时段执行，隔夜跳空可能导致远差于预期的入场或出场价格。该模型还暴露于崩跌风险之下，因为它在趋势中持续持有，只有在反转被确认后才退出。"
          },
          {
            "en": "Parameter sensitivity is another weakness. A crossover that looks perfect on a specific historical window can fail out of sample if the chosen windows fit that period too tightly. Walk forward tests and multiple window evaluations help, but they do not eliminate the risk of overfitting. Risk overlays such as stop losses or volatility filters can reduce drawdowns, but they may also cut the biggest winners.",
            "zh": "参数敏感性也是其弱点之一。某组交叉参数在特定历史窗口中看似完美，但若窗口选择对该时期拟合过紧，样本外表现可能迅速失效。滚动前瞻测试和多窗口评估虽然有帮助，但并不能彻底消除过拟合风险。止损或波动率过滤等风险覆盖层可以降低回撤，但也可能同时截断那些最重要的大盈利交易。"
          }
        ]
      },
      {
        "heading": {
          "en": "How it differs from other trend rules",
          "zh": "它与其他趋势规则有何不同"
        },
        "paragraphs": [
          {
            "en": "Compared to Donchian breakouts, EMA crossovers react to average price rather than to extreme highs or lows. This makes them smoother but sometimes slower to catch sudden breakouts. Compared to Keltner or Bollinger channel systems, EMA crossovers ignore volatility expansion and focus purely on direction. That makes them simpler but less adaptive to volatility regimes.",
            "zh": "与唐奇安突破相比，EMA 交叉关注的是平均价格变化，而不是极端高点或低点，因此通常更平滑，但在应对突发突破时有时会更慢。与肯特纳或布林带通道系统相比，EMA 交叉忽略波动率扩张，只聚焦方向本身。这使它更简单，但对不同波动率环境的适应性较弱。"
          },
          {
            "en": "Adaptive moving averages such as KAMA aim to adjust their speed based on market efficiency. They can outperform a fixed EMA in some regimes, but they are harder to interpret and tune. The EMA crossover remains a baseline because it is transparent and robust across assets. It is a useful reference point when testing more complex trend systems.",
            "zh": "像 KAMA 这样的自适应移动平均线试图根据市场效率动态调整响应速度。在某些市场状态下，它们可能优于固定 EMA，但解释和调参都更复杂。EMA 交叉之所以仍被视为基准，是因为它足够透明，并能在多类资产上保持稳健。在测试更复杂的趋势系统时，它是一个非常有价值的参考起点。"
          }
        ]
      },
      {
        "heading": {
          "en": "Practical variations and portfolio use",
          "zh": "实务变体与组合中的角色"
        },
        "paragraphs": [
          {
            "en": "Researchers often adapt EMA lengths to the instrument. FX pairs may respond better to faster averages, while equity indices may benefit from slower settings that filter out noise. Other variations require the fast EMA to be rising, or the price to be above a longer trend filter, before entering. These small additions can reduce whipsaws without changing the core logic.",
            "zh": "研究者通常会根据标的调整 EMA 长度。外汇货币对可能更适合较快均线，而股票指数则可能更受益于能过滤噪音的较慢参数。其他常见变体包括要求快 EMA 本身正在上行，或要求价格位于更长期趋势过滤器上方后才允许入场。这些小幅调整能在不改变核心逻辑的前提下减少反复震荡。"
          },
          {
            "en": "In diversified portfolios, EMA crossovers are usually one sleeve among others. Trend exposure can be sized by volatility or capped by correlation so that one regime does not dominate risk. Pairing trend systems with mean reversion or carry models can smooth returns and reduce long drawdown stretches. The crossover works best when it is allowed to do one job: capture trends when they appear.",
            "zh": "在分散化投资组合中，EMA 交叉通常只是其中一个策略分层。趋势敞口可以按波动率分配，或通过相关性上限进行约束，以避免单一市场状态主导组合风险。将趋势系统与均值回归或 carry 模型配合，往往有助于平滑收益并缩短长期回撤阶段。EMA 交叉最适合承担一项清晰任务：当趋势出现时负责捕捉它。"
          },
          {
            "en": "A practical workflow is to treat the crossover as a regime filter and then apply more refined entries within that regime. For example, a trader might only take pullback entries when the fast EMA stays above the slow EMA. This preserves the trend bias while allowing more precise timing, and it can reduce the frustration of late entries without changing the underlying philosophy.",
            "zh": "一种实用流程是先把交叉视为市场状态过滤器，再在该状态内叠加更精细的入场规则。例如，交易者可以仅在快 EMA 位于慢 EMA 上方时做回调买入。这样既保留了趋势偏向，又能获得更精确的择时，同时减少“追得太晚”的挫败感，而无需改变策略的底层哲学。"
          }
        ]
      }
    ]
  },
  {
    "slug": "parabolic-sar-strategy",
    "title": {
      "en": "Parabolic SAR vs Supertrend: Which Trailing Stop Did Better?",
      "zh": "抛物线 SAR 对比 Supertrend：哪种移动止损表现更好？"
    },
    "summary": {
      "en": "Parabolic SAR (SAR-01) earned a positive annual return on eight of nine markets over its full history, before trading costs. On most of them its maximum drawdown was deeper than Supertrend's (SUPER-01). EUR/USD is left out here: its result came from a data error.",
      "zh": "在未扣交易成本的前提下，抛物线 SAR（SAR-01）在 9 个市场的完整历史中有 8 个年化收益为正，但在其中大多数市场上，最大回撤比 Supertrend（SUPER-01）更深。这里没算欧元/美元，它原来的结果来自一处数据错误。"
    },
    "date": "2026-01-13",
    "readTime": "5 min read",
    "category": "Trend Following",
    "featured": true,
    "tags": [
      "Parabolic SAR",
      "Supertrend",
      "Trailing Stop",
      "Trend"
    ],
    "sections": [
      {
        "heading": {
          "en": "What the rule does",
          "zh": "规则是什么"
        },
        "paragraphs": [
          {
            "en": "Parabolic SAR (SAR-01) keeps a stop below price that creeps upward every day. It starts with an acceleration factor of 0.02, adds 0.02 each time the trend makes a new high, and caps it at 0.20, so the stop moves faster the longer a trend runs. When the day's low touches the stop, the system flips.",
            "zh": "抛物线 SAR（SAR-01）在价格下方维持一条每天向上靠拢的止损线。加速因子从 0.02 起步，趋势每创新高就加 0.02，上限 0.20，所以趋势走得越久，止损线移动得越快。当天最低价触及止损线时，系统翻转。"
          },
          {
            "en": "On this site it is long only: an up-trend means fully invested and a down-trend means cash. It reads each day's high and low, decides at the close, and earns the following day's return. Everything here is before trading costs. The last five years run to 2026-11-11; the full period starts on 2010-01-04 for most markets, 2014-09-17 for bitcoin and 2017-11-09 for ether.",
            "zh": "在本站它只做多：上升趋势满仓，下降趋势空仓。它读取每天的最高价和最低价，在收盘时做决定，赚取下一个交易日的收益。以下全部为未扣交易成本的结果。近五年截至 2026-11-11；完整区间对多数市场从 2010-01-04 开始，比特币从 2014-09-17，以太坊从 2017-11-09。"
          }
        ]
      },
      {
        "heading": {
          "en": "Why it might work",
          "zh": "为什么可能有效"
        },
        "paragraphs": [
          {
            "en": "The idea is that the longer a move runs, the closer the stop sits to price, so a profit is locked in before a reversal can take it all back. The price is paid in sideways markets, where the stop keeps getting touched. Across the ten markets the system made 3,491 entries since 2010, against 1,973 for Supertrend, and it stayed in the market on a median of 51% of days (range 43% to 62%).",
            "zh": "它的想法是：行情走得越久，止损线离价格越近，利润在反转吞掉之前就已锁定。代价出现在横盘市场里，止损线会被反复触及。10 个市场自 2010 年以来共产生 3,491 次入场，Supertrend 为 1,973 次；它在中位数 51% 的交易日持仓（范围 43% 到 62%）。"
          },
          {
            "en": "The first three years of each market use the default settings above. After that the parameters are re-picked every six months from a small grid around them.",
            "zh": "每个市场的前三年使用上述默认参数；之后每六个月在默认值附近的一小组参数里重新挑选。"
          }
        ]
      },
      {
        "heading": {
          "en": "Ten markets, two windows",
          "zh": "十个市场，两个窗口"
        },
        "paragraphs": [
          {
            "en": "Each line gives CAGR / Sharpe / maximum drawdown for the last five years, then for the full period.",
            "zh": "每行依次为年化收益 / 夏普 / 最大回撤，先是近五年，然后是完整区间。"
          },
          {
            "en": [
              "**US stocks:** 1.2% / 0.17 / −22.7%; full 5.1% / 0.53 / −24.3%. In the market 62% of days.",
              "**Gold:** 12.7% / 0.93 / −26.6%; full 6.7% / 0.60 / −26.6%. 53%.",
              "**Silver:** 12.1% / 0.57 / −45.9%; full 8.1% / 0.46 / −45.9%. 50%.",
              "**Oil:** 3.0% / 0.25 / −62.8%; full 5.0% / 0.32 / −62.8%. 53%.",
              "**Natural gas:** −29.3% / −0.61 / −88.2%; full −17.6% / −0.41 / −96.2%. 43%.",
              "**Broad commodities:** 4.7% / 0.41 / −33.2%; full 4.3% / 0.41 / −33.2%. 52%.",
              "**Agriculture:** 4.0% / 0.46 / −18.9%; full 1.7% / 0.23 / −28.7%. 49%.",
              "**EUR/USD:** 7.0% / 1.21 / −3.1%; full 7.1% / 1.17 / −10.8%. 48%.",
              "**Bitcoin:** −7.3% / −0.05 / −61.4%; full 40.0% / 0.81 / −71.4%. 53%.",
              "**Ether:** −5.9% / 0.08 / −69.3%; full 42.5% / 0.75 / −69.3%. 50%."
            ],
            "zh": [
              "**美股：**1.2% / 0.17 / −22.7%；完整区间 5.1% / 0.53 / −24.3%。持仓天数占 62%。",
              "**黄金：**12.7% / 0.93 / −26.6%；完整区间 6.7% / 0.60 / −26.6%。53%。",
              "**白银：**12.1% / 0.57 / −45.9%；完整区间 8.1% / 0.46 / −45.9%。50%。",
              "**原油：**3.0% / 0.25 / −62.8%；完整区间 5.0% / 0.32 / −62.8%。53%。",
              "**天然气：**−29.3% / −0.61 / −88.2%；完整区间 −17.6% / −0.41 / −96.2%。43%。",
              "**综合大宗商品：**4.7% / 0.41 / −33.2%；完整区间 4.3% / 0.41 / −33.2%。52%。",
              "**农产品：**4.0% / 0.46 / −18.9%；完整区间 1.7% / 0.23 / −28.7%。49%。",
              "**欧元/美元：**7.0% / 1.21 / −3.1%；完整区间 7.1% / 1.17 / −10.8%。48%。",
              "**比特币：**−7.3% / −0.05 / −61.4%；完整区间 40.0% / 0.81 / −71.4%。53%。",
              "**以太坊：**−5.9% / 0.08 / −69.3%；完整区间 42.5% / 0.75 / −69.3%。50%。"
            ]
          }
        ]
      },
      {
        "heading": {
          "en": "Best and worst",
          "zh": "最好与最差"
        },
        "paragraphs": [
          {
            "en": "EUR/USD was the best market on both windows, and the only one where the five-year maximum drawdown stayed in single digits. Natural gas was the worst on both: a 96.2% maximum drawdown over the full period. Seven markets had a positive annual return over the last five years and nine over the full period.",
            "zh": "欧元/美元在两个窗口中都是表现最好的市场，也是唯一一个近五年最大回撤保持在个位数的市场。天然气在两个窗口中都最差：完整区间最大回撤达 96.2%。近五年有 7 个市场年化收益为正，完整区间有 9 个。"
          },
          {
            "en": "The crypto numbers show how much the window matters. Bitcoin and ether made 40.0% and 42.5% a year over their full histories but lost money over the last five years. A drawdown of 71.4% on bitcoin is what that full-period figure cost.",
            "zh": "加密货币的数字说明了窗口选择有多重要。比特币和以太坊在完整历史中年化 40.0% 和 42.5%，但近五年都是亏的。比特币完整区间的最大回撤为 71.4%，这就是那个收益数字的代价。"
          }
        ]
      },
      {
        "heading": {
          "en": "The worst calendar year in each market",
          "zh": "每个市场的最差日历年"
        },
        "paragraphs": [
          {
            "en": "Taking each market's worst full calendar year, SAR lost less than the market in nine of ten and lost money in nine of ten. The exception was US stocks in 2022: the market fell 18.2% and the system fell 19.5%, being in the market on 49% of days that year.",
            "zh": "取每个市场自己最差的完整日历年，SAR 在 10 个市场中有 9 个亏得比市场少，同样有 9 个市场出现亏损。例外是 2022 年的美股：市场下跌 18.2%，系统下跌 19.5%，那一年它的持仓天数占 49%。"
          },
          {
            "en": "The best cases were deep one-way falls. In oil's 2020 (the market fell 67.8%) the system gained 9.4%; in silver's 2013 (−36.3%) it lost 6.7%; in gold's 2013 (−28.3%) it lost 12.6%; in bitcoin's 2018 (−73.6%) it lost 14.7%. In natural gas's 2023 (−64.0%) it still lost 50.3%: a stop that is touched often cannot protect a market that keeps bouncing.",
            "zh": "最好的几例是单边深跌。原油 2020 年（市场下跌 67.8%）系统盈利 9.4%；白银 2013 年（−36.3%）亏 6.7%；黄金 2013 年（−28.3%）亏 12.6%；比特币 2018 年（−73.6%）亏 14.7%。天然气 2023 年（−64.0%）它仍亏了 50.3%：止损线被频繁触及，保护不了一个不断反弹的市场。"
          }
        ]
      },
      {
        "heading": {
          "en": "Against Supertrend",
          "zh": "与 Supertrend 对比"
        },
        "paragraphs": [
          {
            "en": "Supertrend (SUPER-01) is the closest relative: also long only, also a flipping stop, but built from a smoothed average true range (EMA span 10, multiplier 2.5) around the day's midpoint, and it flips only when the close crosses the band. On a given day the two agree on whether to hold or not on a median 78% of days.",
            "zh": "Supertrend（SUPER-01）是最接近的同类：同样只做多，同样是翻转式止损，但它用平滑后的真实波幅均值（EMA 跨度 10，倍数 2.5）围绕当天中价构建通道，并且只在收盘价穿越通道时才翻转。两者在持仓与否的判断上，中位数有 78% 的交易日一致。"
          },
          {
            "en": "Sharpe is close to a coin flip: SAR was higher on five markets over five years and on four over the full period, although its mean Sharpe was higher in both (0.34 vs 0.25, and 0.49 vs 0.38), pulled up by EUR/USD and gold. Drawdown is where Supertrend wins: shallower on nine of ten markets in five years and eight of ten in the full period (mean −36.7% vs −43.2% over five years).",
            "zh": "夏普几乎是五五开：近五年 SAR 在 5 个市场更高，完整区间在 4 个市场更高，不过两个窗口里它的平均夏普都更高（0.34 对 0.25，以及 0.49 对 0.38），主要由欧元/美元和黄金拉高。回撤方面 Supertrend 占优：近五年有 9 个市场更浅，完整区间有 8 个（近五年平均 −36.7% 对 −43.2%）。"
          },
          {
            "en": "In those same years Supertrend did better than the market in all ten. On US stocks in 2022 it fell 5.1% against SAR's 19.5%. But SAR did better in only four of ten of those years, and the two disagreed sharply on ether in 2018, which was inside the default-settings period: Supertrend gained 47.8% in the year the market fell 82.4%, including 30.3% in January alone.",
            "zh": "同样在这些年份里，Supertrend 在全部 10 个市场都跑赢了市场。2022 年美股它下跌 5.1%，而 SAR 为 19.5%。不过 SAR 只在 10 个最差年份中的 4 个里表现更好；两者在 2018 年的以太坊上分歧最大，那一年处于默认参数阶段：市场下跌 82.4%，Supertrend 却盈利 47.8%，其中仅 1 月份就贡献了 30.3%。"
          }
        ]
      },
      {
        "heading": {
          "en": "Where it fails",
          "zh": "它在哪里失效"
        },
        "paragraphs": [
          {
            "en": "Whipsaw is the cost of a close stop. With 3,491 entries, even small trading costs would take a bite that this backtest does not show. The numbers also cannot say that a good full-period result will repeat; they mix very different stretches, and the 2018 ether gain above includes a single 30.3% month.",
            "zh": "被频繁触及的止损，代价是反复来回。3,491 次入场意味着即使很小的交易成本也会明显侵蚀收益，而这个回测并未体现。这些数字也不能说明一个不错的完整区间结果会重复出现；它们混合了截然不同的行情，上面 2018 年以太坊的收益包含 1 月份单月 30.3% 的涨幅。"
          },
          {
            "en": "Both systems here are long only, so none of the results say anything about shorting a down-trend. Natural gas shows what that leaves: it was out of the market on more than half the days, and still had a 96.2% maximum drawdown.",
            "zh": "这里的两个系统都只做多，所以结果完全不能说明做空下跌趋势会怎样。天然气就是例子：它超过一半的交易日不持仓，但最大回撤仍达 96.2%。"
          }
        ]
      },
      {
        "heading": {
          "en": "Takeaways",
          "zh": "几点结论"
        },
        "paragraphs": [
          {
            "en": [
              "SAR is a faster, more active stop than Supertrend: more entries, deeper drawdowns, similar Sharpe.",
              "On the ten markets, EUR/USD and gold suited it best; natural gas, bitcoin and ether over five years did not.",
              "It softened most calendar-year falls (nine of ten), but not by enough to avoid losses (nine of ten still lost).",
              "Backtested, before trading costs; the first three years of each market use default settings, not walk-forward choices."
            ],
            "zh": [
              "SAR 是比 Supertrend 更快、更活跃的止损：入场更多，回撤更深，夏普相近。",
              "在这十个市场里，欧元/美元和黄金最适合它；天然气以及近五年的比特币、以太坊则不适合。",
              "它缓和了大多数日历年的下跌（10 个中的 9 个），但不足以避免亏损（仍有 9 个亏损）。",
              "回测结果未扣交易成本；每个市场前三年使用默认参数，而不是滚动前推的选择。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12",
    "figure": {
      "title": {
        "en": "Parabolic SAR stop trail",
        "zh": "抛物线 SAR 止损轨迹"
      },
      "caption": {
        "en": "Dots represent the SAR level trailing price as the trend accelerates.",
        "zh": "圆点表示随着趋势加速而不断贴近价格的 SAR 水平。"
      },
      "svg": "<svg viewBox=\"0 0 640 240\" role=\"img\" aria-label=\"Parabolic SAR sketch\">\n  <rect x=\"0\" y=\"0\" width=\"640\" height=\"240\" fill=\"#f8f1e8\" />\n  <g stroke=\"#d8cbbd\" stroke-width=\"1\">\n    <line x1=\"40\" y1=\"40\" x2=\"600\" y2=\"40\" />\n    <line x1=\"40\" y1=\"80\" x2=\"600\" y2=\"80\" />\n    <line x1=\"40\" y1=\"120\" x2=\"600\" y2=\"120\" />\n    <line x1=\"40\" y1=\"160\" x2=\"600\" y2=\"160\" />\n    <line x1=\"40\" y1=\"200\" x2=\"600\" y2=\"200\" />\n  </g>\n  <polyline fill=\"none\" stroke=\"#1f6f78\" stroke-width=\"3\" points=\"40,180 90,165 140,150 190,135 240,120 290,100 340,90 390,80 440,75 490,70 540,65 600,70\" />\n  <g fill=\"#e16b3a\">\n    <circle cx=\"60\" cy=\"195\" r=\"4\" />\n    <circle cx=\"110\" cy=\"185\" r=\"4\" />\n    <circle cx=\"160\" cy=\"175\" r=\"4\" />\n    <circle cx=\"210\" cy=\"160\" r=\"4\" />\n    <circle cx=\"260\" cy=\"145\" r=\"4\" />\n    <circle cx=\"310\" cy=\"125\" r=\"4\" />\n    <circle cx=\"360\" cy=\"110\" r=\"4\" />\n    <circle cx=\"410\" cy=\"100\" r=\"4\" />\n    <circle cx=\"460\" cy=\"95\" r=\"4\" />\n    <circle cx=\"510\" cy=\"90\" r=\"4\" />\n  </g>\n</svg>"
    }
  },
  {
    "slug": "volatility-breakout",
    "title": {
      "en": "Does a Volatility Breakout Strategy Work? A Ten-Market Test",
      "zh": "波动率突破策略有效吗？10 个市场回测"
    },
    "summary": {
      "en": "Volatility Breakout (VOL-01) buys after an unusually large up day and sells at the first down day, so it was invested on only 14% of days on US stocks over five years: 1.1% a year against 11.9% for holding, with a 10.1% maximum drawdown instead of 24.5%. Keltner Channel Breakout (KC-01) stayed in the market about twice as long and traded far less.",
      "zh": "波动率突破（VOL-01）在出现异常大涨的一天之后买入，遇到第一个下跌日就卖出，所以近五年在美股上只有 14% 的交易日持仓：年化 1.1%，持有只有 11.9%，最大回撤 10.1%，持有则是 24.5%。肯特纳通道突破（KC-01）的持仓时间约为它的两倍，交易次数则少得多。"
    },
    "date": "2026-01-13",
    "readTime": "6 min read",
    "category": "Trend Following",
    "featured": true,
    "tags": [
      "Volatility Breakout",
      "Keltner Channel",
      "Breakout",
      "Backtest"
    ],
    "sections": [
      {
        "heading": {
          "en": "What the rule does, from the code",
          "zh": "从代码看规则"
        },
        "paragraphs": [
          {
            "en": "Volatility Breakout (VOL-01) looks at one number each day: the close-to-close return. It also computes the standard deviation of the last 20 daily returns. If today's return is above 1.5 times that standard deviation, the strategy is long tomorrow. If it is not, and today's return is negative, the strategy is flat. Otherwise it keeps yesterday's position.",
            "zh": "波动率突破（VOL-01）每天只看一个数：收盘到收盘的收益率，同时计算最近 20 个日收益率的标准差。如果今天的收益率高于该标准差的 1.5 倍，明天持有多头；如果没有，且今天收益率为负，就空仓；其余情况保持昨天的仓位。"
          },
          {
            "en": "That is the whole rule. The strategy page mentions an ATR threshold, smaller positions in high volatility and a stop after a 10% drawdown; the code has none of them. It uses the standard deviation of returns, a fixed 100% position and no stop. It also exposes no parameters, so the walk-forward step used on the other strategies has nothing to choose here: every fold of the log on all ten markets uses the same empty configuration. All figures below are before trading costs, with a position decided at the close of day t earning the return of day t+1.",
            "zh": "规则就是这些。策略页面提到了 ATR 阈值、高波动时缩小仓位和回撤 10% 后停止交易，但代码里一样都没有：它用的是收益率标准差，固定满仓，没有止损。它也没有可调参数，所以其他策略使用的滚动前推步骤在这里无事可做：十个市场的日志里每一折用的都是同一个空配置。以下所有数字均未扣交易成本，收盘时决定的仓位获得下一个交易日的收益。"
          }
        ]
      },
      {
        "heading": {
          "en": "How it actually behaves",
          "zh": "它实际上怎么交易"
        },
        "paragraphs": [
          {
            "en": "Because any down day switches the strategy off, it is almost never invested. Averaged over the ten markets for the full history, it held a position on 12.4% of days. The average holding period was 2.1 days, 47% of all holds lasted a single day and the longest was 11 days.",
            "zh": "因为任何一个下跌日都会让策略离场，它几乎总是空仓。在十个市场的完整历史上取平均，它只有 12.4% 的交易日持仓。平均持仓 2.1 天，47% 的持仓只持续了一天，最长的一次是 11 天。"
          },
          {
            "en": "The implied bet is that a big up day is followed by another non-negative day. The data are mixed. On US stocks there were 320 trigger days, and the next day was up 51.9% of the time, against 55.2% for all days; the average next-day return was -0.10%, against +0.06% for all days. On silver the average next day after a trigger was +0.29% (all days +0.04%), on oil +0.25% (all days +0.01%), and on natural gas -0.34% (all days -0.07%). Follow-through depends on the market, and it was not there on US stocks.",
            "zh": "它隐含的赌注是：大涨之后的下一天不会下跌。数据的结论并不一致。美股上共有 320 个触发日，下一天上涨的比例为 51.9%，而所有交易日为 55.2%；触发后次日平均收益为 -0.10%，所有交易日为 +0.06%。白银触发后次日平均 +0.29%（所有交易日 +0.04%），原油 +0.25%（所有交易日 +0.01%），天然气 -0.34%（所有交易日 -0.07%）。大涨之后有没有惯性取决于具体市场，在美股上没有。"
          }
        ]
      },
      {
        "heading": {
          "en": "Results across ten markets",
          "zh": "10 个市场的结果"
        },
        "paragraphs": [
          {
            "en": "Over the five years to 11 November 2026, and before costs, Volatility Breakout had a positive Sharpe ratio on 8 of 10 markets but beat the Sharpe ratio of simply holding on only two:",
            "zh": "在截至 2026 年 11 月 11 日的五年里，未扣成本，波动率突破在 10 个市场中有 8 个夏普为正，但只在两个市场上夏普高于单纯持有："
          },
          {
            "en": [
              "**Silver:** 9.4% a year, Sharpe 0.78, maximum drawdown -15.1%, against 14.8%, 0.56 and -57.8% for holding.",
              "**Ether:** 7.1% a year, Sharpe 0.34, maximum drawdown -36.6%, while holding lost 15.4% a year with a -79.0% drawdown.",
              "**US stocks:** 1.1% a year, Sharpe 0.21, drawdown -10.1%, against 11.9%, 0.74 and -24.5%.",
              "**Natural gas:** -21.7% a year, Sharpe -0.79, drawdown -80.0%, although holding did worse (-31.6% a year)."
            ],
            "zh": [
              "**白银：**年化 9.4%，夏普 0.78，最大回撤 -15.1%；持有为 14.8%、0.56 和 -57.8%。",
              "**以太坊：**年化 7.1%，夏普 0.34，最大回撤 -36.6%；持有年化亏损 15.4%，回撤 -79.0%。",
              "**美股：**年化 1.1%，夏普 0.21，回撤 -10.1%；持有为 11.9%、0.74 和 -24.5%。",
              "**天然气：**年化 -21.7%，夏普 -0.79，回撤 -80.0%，不过持有更差（年化 -31.6%）。"
            ]
          },
          {
            "en": "The drawdown was smaller than holding's on all 10 markets, but that is largely arithmetic: a strategy that is invested one day in eight cannot lose much in a fall. Over the full period (since January 2010 for US stocks, September 2014 for bitcoin and November 2017 for ether) it beat holding's Sharpe on 5 of 10 markets. Ether returned 22.8% a year with a -37.8% drawdown, level with holding's 22.9% but with a -94.0% drawdown for the holder; bitcoin returned 17.1% a year against 52.0% for holding.",
            "zh": "10 个市场的最大回撤都比持有小，但这在很大程度上只是算术问题：一个八天里只有一天持仓的策略，在下跌中本来就亏不了多少。看完整历史（美股自 2010 年 1 月，比特币自 2014 年 9 月，以太坊自 2017 年 11 月），它的夏普在 10 个市场中有 5 个高于持有。以太坊年化 22.8%，回撤 -37.8%，与持有的 22.9% 持平，但持有者要承受 -94.0% 的回撤；比特币年化 17.1%，持有则是 52.0%。"
          }
        ]
      },
      {
        "heading": {
          "en": "A bad stretch, and a good one",
          "zh": "最糟的一段，和最好的一段"
        },
        "paragraphs": [
          {
            "en": "The worst stretch was natural gas. From the peak on 18 April 2022 to the trough on 11 August 2026 the strategy fell 80.0%; holding the fund over the same dates fell 90.7%. It was invested on only 101 of those 1,083 trading days, consistent with an average next-day return of -0.34% after a trigger on this market.",
            "zh": "最糟的一段是天然气。从 2022 年 4 月 18 日的高点到 2026 年 8 月 11 日的低点，策略下跌 80.0%；同一时期持有这只基金下跌 90.7%。在这 1,083 个交易日里它只有 101 天持仓，这与它在该市场触发后次日平均 -0.34% 的表现一致。"
          },
          {
            "en": "The best stretch for its drawdown profile was 2022 (3 January to 12 October). US stocks fell 24.5% and Volatility Breakout gained 0.3%. On bitcoin it lost 16.4% while holding lost 58.8%, and on ether it gained 15.6% while holding lost 65.6%. The same flatness cost it in rising markets: on oil it made 5.3% while holding made 29.4%, and on natural gas 8.5% against 73.1%.",
            "zh": "回撤表现最好的一段是 2022 年（1 月 3 日到 10 月 12 日）。美股下跌 24.5%，波动率突破上涨 0.3%。比特币上它亏损 16.4%，持有亏损 58.8%；以太坊上它上涨 15.6%，持有亏损 65.6%。同样的空仓也让它错过了上涨：原油上它赚了 5.3%，持有赚了 29.4%；天然气上是 8.5% 对 73.1%。"
          }
        ]
      },
      {
        "heading": {
          "en": "Keltner Channel Breakout, the slower relative",
          "zh": "肯特纳通道突破，更慢的对照"
        },
        "paragraphs": [
          {
            "en": "Keltner Channel Breakout (KC-01) works on a different timescale. It builds a channel from an exponential moving average of the close, plus and minus 2.0 times the average true range. It goes long when the close is above the upper band and exits when the close falls below the middle line (or below the lower band). It is long only. In the walk-forward test the moving-average and ATR lengths were chosen from 16, 20 and 24 days; the multiplier stayed at 2.0.",
            "zh": "肯特纳通道突破（KC-01）的时间尺度不同。它用收盘价的指数移动平均线加减 2.0 倍平均真实波幅构造通道，收盘价高于上轨时做多，跌破中线（或下轨）时离场，只做多。在滚动前推测试中，均线和 ATR 的周期在 16、20、24 天中选择，倍数固定为 2.0。"
          },
          {
            "en": "The two behave very differently. Averaged over the ten markets, KC-01 was invested 26% of days over five years against 12% for VOL-01, and made 44 trades per market against 166 (the site counts each entry and each exit as a trade). On Sharpe ratio the quick rule was ahead on 6 of 10 markets over five years, and the slow one on 6 of 10 over the full history (VOL-01 led on 4). KC-01 beat holding's Sharpe on 7 markets over the full period, against 5 for VOL-01.",
            "zh": "两者表现差异很大。在十个市场上平均，近五年 KC-01 有 26% 的交易日持仓，VOL-01 为 12%；每个市场的交易次数分别是 44 次和 166 次（网站把每次入场和每次离场各算一笔）。夏普方面，近五年快的规则在 10 个市场中有 6 个领先，而完整历史上慢的规则领先 6 个（VOL-01 领先 4 个）。完整区间内，KC-01 在 7 个市场上夏普高于持有，VOL-01 为 5 个。"
          },
          {
            "en": "On bitcoin KC-01 made 14.6% a year over five years, with a -32.9% drawdown, against 2.6% and -75.9% for holding; over the full period it made 53.8% a year with a Sharpe ratio of 1.13 and a -45.5% drawdown. On US stocks it made 4.5% a year with an 8.5% drawdown (Sharpe 0.69). It is not a safe harbour: its drawdown was not smaller than holding's on oil, broad commodities or agriculture, and in 2022 it lost 24.2% on natural gas while holding gained 73.1%.",
            "zh": "比特币上，KC-01 近五年年化 14.6%，回撤 -32.9%，持有为 2.6% 和 -75.9%；完整区间年化 53.8%，夏普 1.13，回撤 -45.5%。美股上它年化 4.5%，回撤 8.5%（夏普 0.69）。但它并非避风港：在原油、综合大宗商品和农产品上它的回撤并不比持有小，2022 年在天然气上亏损 24.2%，持有却赚了 73.1%。"
          }
        ]
      },
      {
        "heading": {
          "en": "What the numbers cannot tell you",
          "zh": "这些数字说明不了什么"
        },
        "paragraphs": [
          {
            "en": "The most important caveat is cost. The site's cost-drag estimate assumes 10 basis points per unit of turnover. On US stocks that comes to 3.1% a year for VOL-01, more than its 1.1% return, against 0.7% for KC-01. A strategy that makes 166 trades per market in five years, on average, needs a large edge per trade, and these results do not include that cost.",
            "zh": "最重要的限制是成本。网站的成本拖累估算假设每单位换手 10 个基点。在美股上，这相当于 VOL-01 每年 3.1%，比它 1.1% 的收益还高，而 KC-01 为 0.7%。平均每个市场五年交易 166 次的策略，每笔交易都需要有足够大的优势，而这些结果没有扣除这部分成本。"
          },
          {
            "en": "Statistical confidence is also thin. The probabilistic Sharpe ratio (the chance that the true Sharpe is above zero) was 0.97 for VOL-01 on silver and 0.83 on ether. After adjusting for how many strategies the site compares, the deflated Sharpe ratio fell to 0.55 and 0.27. The best-looking results are small samples of a strategy that is mostly in cash, and a different five-year window could rank the markets differently.",
            "zh": "统计上的把握同样不足。概率夏普比率（真实夏普大于零的概率）在白银上为 0.97，以太坊上为 0.83；按网站比较的策略数量做调整后，折算夏普比率降到 0.55 和 0.27。最亮眼的结果来自一个大部分时间空仓的策略的小样本，换一个五年窗口，市场的排序可能就不同了。"
          }
        ]
      },
      {
        "heading": {
          "en": "Takeaways",
          "zh": "几点结论"
        },
        "paragraphs": [
          {
            "en": [
              "Volatility Breakout (VOL-01) is a one-to-two-day bet on follow-through after a big up day; it was invested on about 12% of days and held 2.1 days on average.",
              "Its low drawdown mostly reflects being out of the market, not skill at avoiding losses: it also gave up the strong rallies of 2022.",
              "Follow-through after a big up day is market-specific: positive on silver and oil, negative on US stocks and natural gas.",
              "Keltner Channel Breakout (KC-01) is slower, trades about a quarter as often and did better on bitcoin, but its drawdown protection is less consistent.",
              "Trading costs would erase much of the quicker rule's return; check the cost assumption before drawing conclusions."
            ],
            "zh": [
              "波动率突破（VOL-01）是押大涨之后一两天惯性的策略；约 12% 的交易日持仓，平均持有 2.1 天。",
              "它回撤小，主要是因为大部分时间在场外，而不是擅长躲开亏损：2022 年的大幅上涨它同样错过了。",
              "大涨之后的惯性因市场而异：白银和原油为正，美股和天然气为负。",
              "肯特纳通道突破（KC-01）更慢，交易次数约为前者的四分之一，在比特币上表现更好，但回撤保护不够稳定。",
              "交易成本会吃掉快规则的大部分收益；下结论之前先看成本假设。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12",
    "figure": {
      "title": {
        "en": "Volatility breakout channel",
        "zh": "波动率突破通道"
      },
      "caption": {
        "en": "A simplified channel shows how price expansion can trigger a breakout entry.",
        "zh": "简化通道示意价格扩张如何触发突破入场。"
      },
      "svg": "<svg viewBox=\"0 0 640 240\" role=\"img\" aria-label=\"Volatility breakout sketch\">\n  <rect x=\"0\" y=\"0\" width=\"640\" height=\"240\" fill=\"#f8f1e8\" />\n  <rect x=\"60\" y=\"70\" width=\"520\" height=\"100\" fill=\"none\" stroke=\"#7c7c7c\" stroke-width=\"2\" stroke-dasharray=\"6 6\" />\n  <polyline fill=\"none\" stroke=\"#1f6f78\" stroke-width=\"3\" points=\"60,160 120,150 180,145 240,140 300,135 360,130 420,120 480,90 540,60 600,70\" />\n  <circle cx=\"540\" cy=\"60\" r=\"6\" fill=\"#e16b3a\" />\n</svg>"
    }
  },
  {
    "slug": "donchian-turtle-breakout",
    "title": {
      "en": "Donchian 55/20 vs Turtle 20/10: A Ten-Market Backtest",
      "zh": "Donchian 55/20 对比 Turtle 20/10：十个市场回测"
    },
    "summary": {
      "en": "Before trading costs, the slow Donchian Breakout (TREND-02, 55-day high in, 20-day low out) made 774 entries across ten markets against 1,979 for Turtle Trading (TURTLE-01, 20/10), and had the higher full-period Sharpe ratio on seven of the ten markets (mean 0.38 vs 0.34). Over the last five years the gap was wider: 0.41 vs 0.21.",
      "zh": "在未扣交易成本的前提下，较慢的 Donchian Breakout（TREND-02，突破 55 日高点入场、跌破 20 日低点离场）在十个市场共入场 774 次，Turtle Trading（TURTLE-01，20/10）为 1,979 次；完整区间里 Donchian 在 10 个市场中有 7 个夏普更高（平均 0.38 对 0.34）。近五年差距更大：0.41 对 0.21。"
    },
    "date": "2026-01-20",
    "updated": "2026-11-17",
    "readTime": "6 min read",
    "category": "Trend Following",
    "featured": false,
    "tags": [
      "Donchian",
      "Turtle Trading",
      "Breakout",
      "Trend"
    ],
    "sections": [
      {
        "heading": {
          "en": "The two rules, from the code",
          "zh": "代码里的两条规则"
        },
        "paragraphs": [
          {
            "en": "**Donchian Breakout (TREND-02)** goes long when the close is above the highest close of the previous 55 days, and goes to cash when the close is below the lowest close of the previous 20 days. Between the two signals it holds whatever it held before. **Turtle Trading (TURTLE-01)** is the same logic with entry and exit windows of 20 and 10 days.",
            "zh": "**Donchian Breakout（TREND-02）**在收盘价高于前 55 天最高收盘价时做多，在收盘价低于前 20 天最低收盘价时转为现金。两个信号之间保持原有仓位。**Turtle Trading（TURTLE-01）**逻辑相同，只是入场和离场窗口分别为 20 天和 10 天。"
          },
          {
            "en": "Both backtests use closing prices and hold either a full long position or cash. ATR sizing and stops appeared in earlier strategy descriptions. Donchian uses fixed 55/20 windows. Turtle's windows are re-chosen every six months from a grid around 20 and 10 (entry 16 to 24, exit 8 to 12), after an initial three years on 20/10.",
            "zh": "两条回测规则都使用收盘价，仓位为满仓做多或持有现金。ATR 仓位管理和止损曾出现在旧版策略说明里。Donchian 始终使用固定的 55/20 窗口。Turtle 最初三年使用 20/10，此后每六个月重选一次（入场 16 到 24，离场 8 到 12）。"
          },
          {
            "en": "Results are before trading costs, for the last five years to 2026-11-11 and for the full period (2010-01-04 for most markets, 2014-09-17 for bitcoin, 2017-11-09 for ether).",
            "zh": "结果均未扣交易成本，统计近五年（截至 2026-11-11）和完整区间（多数市场从 2010-01-04 起，比特币 2014-09-17，以太坊 2017-11-09）。"
          }
        ]
      },
      {
        "heading": {
          "en": "Ten markets, two windows",
          "zh": "十个市场，两个窗口"
        },
        "paragraphs": [
          {
            "en": "Each line gives CAGR / Sharpe / maximum drawdown for the last five years, then the full period, for Donchian and then Turtle, followed by the share of days in the market for each.",
            "zh": "每行依次为年化收益 / 夏普 / 最大回撤，先是近五年，再是完整区间，先 Donchian 后 Turtle，最后是两者的持仓天数占比。"
          },
          {
            "en": [
              "**US stocks:** Donchian 3.6% / 0.47 / −17.6%, full 4.4% / 0.55 / −17.8%; Turtle 6.0% / 0.63 / −13.3%, full 6.7% / 0.78 / −13.3%. In the market 54% and 55% of days.",
              "**Gold:** Donchian 9.3% / 0.71 / −14.1%, full 4.6% / 0.46 / −27.3%; Turtle 6.4% / 0.53 / −14.4%, full 3.8% / 0.39 / −23.0%. 36% and 41%.",
              "**Silver:** Donchian 11.7% / 0.57 / −36.8%, full 5.8% / 0.38 / −45.1%; Turtle −1.0% / 0.11 / −45.5%, full 4.5% / 0.32 / −48.8%. 30% and 36%.",
              "**Oil:** Donchian 14.5% / 0.66 / −32.3%, full 4.3% / 0.32 / −35.5%; Turtle 2.7% / 0.23 / −51.9%, full 2.7% / 0.23 / −51.9%. 33% and 39%.",
              "**Natural gas:** Donchian −10.4% / −0.16 / −65.4%, full −7.9% / −0.19 / −77.4%; Turtle −21.9% / −0.42 / −85.0%, full −13.6% / −0.34 / −91.6%. 20% and 32%.",
              "**Broad commodities:** Donchian 9.7% / 0.79 / −22.5%, full 3.6% / 0.40 / −29.4%; Turtle 2.6% / 0.27 / −31.6%, full 2.7% / 0.31 / −31.6%. 34% and 40%.",
              "**Agriculture:** Donchian 2.6% / 0.35 / −17.8%, full 2.4% / 0.36 / −17.8%; Turtle 1.5% / 0.22 / −15.1%, full 0.5% / 0.11 / −25.4%. 28% and 36%.",
              "**EUR/USD:** Donchian −0.0% / 0.01 / −8.1%, full −0.9% / −0.19 / −24.3%; Turtle 0.3% / 0.08 / −9.6%, full −1.3% / −0.24 / −36.2%. 26% and 33%.",
              "**Bitcoin:** Donchian 9.4% / 0.39 / −36.2%, full 48.2% / 0.98 / −56.9%; Turtle 8.0% / 0.34 / −55.0%, full 54.1% / 1.05 / −63.4%. 37% and 41%.",
              "**Ether:** Donchian 6.8% / 0.31 / −34.4%, full 32.7% / 0.70 / −56.2%; Turtle −4.1% / 0.07 / −52.0%, full 43.9% / 0.79 / −52.0%. 33% and 38%."
            ],
            "zh": [
              "**美股：**Donchian 3.6% / 0.47 / −17.6%，完整区间 4.4% / 0.55 / −17.8%；Turtle 6.0% / 0.63 / −13.3%，完整区间 6.7% / 0.78 / −13.3%。持仓天数占 54% 和 55%。",
              "**黄金：**Donchian 9.3% / 0.71 / −14.1%，完整区间 4.6% / 0.46 / −27.3%；Turtle 6.4% / 0.53 / −14.4%，完整区间 3.8% / 0.39 / −23.0%。36% 和 41%。",
              "**白银：**Donchian 11.7% / 0.57 / −36.8%，完整区间 5.8% / 0.38 / −45.1%；Turtle −1.0% / 0.11 / −45.5%，完整区间 4.5% / 0.32 / −48.8%。30% 和 36%。",
              "**原油：**Donchian 14.5% / 0.66 / −32.3%，完整区间 4.3% / 0.32 / −35.5%；Turtle 2.7% / 0.23 / −51.9%，完整区间 2.7% / 0.23 / −51.9%。33% 和 39%。",
              "**天然气：**Donchian −10.4% / −0.16 / −65.4%，完整区间 −7.9% / −0.19 / −77.4%；Turtle −21.9% / −0.42 / −85.0%，完整区间 −13.6% / −0.34 / −91.6%。20% 和 32%。",
              "**综合大宗商品：**Donchian 9.7% / 0.79 / −22.5%，完整区间 3.6% / 0.40 / −29.4%；Turtle 2.6% / 0.27 / −31.6%，完整区间 2.7% / 0.31 / −31.6%。34% 和 40%。",
              "**农产品：**Donchian 2.6% / 0.35 / −17.8%，完整区间 2.4% / 0.36 / −17.8%；Turtle 1.5% / 0.22 / −15.1%，完整区间 0.5% / 0.11 / −25.4%。28% 和 36%。",
              "**欧元/美元：**Donchian −0.0% / 0.01 / −8.1%，完整区间 −0.9% / −0.19 / −24.3%；Turtle 0.3% / 0.08 / −9.6%，完整区间 −1.3% / −0.24 / −36.2%。26% 和 33%。",
              "**比特币：**Donchian 9.4% / 0.39 / −36.2%，完整区间 48.2% / 0.98 / −56.9%；Turtle 8.0% / 0.34 / −55.0%，完整区间 54.1% / 1.05 / −63.4%。37% 和 41%。",
              "**以太坊：**Donchian 6.8% / 0.31 / −34.4%，完整区间 32.7% / 0.70 / −56.2%；Turtle −4.1% / 0.07 / −52.0%，完整区间 43.9% / 0.79 / −52.0%。33% 和 38%。"
            ]
          }
        ]
      },
      {
        "heading": {
          "en": "Best, worst and the head-to-head",
          "zh": "最好、最差与直接对比"
        },
        "paragraphs": [
          {
            "en": "Donchian's best market was broad commodities over five years (Sharpe 0.79) and bitcoin over the full period (0.98). Its worst was natural gas over five years and EUR/USD over the full period. Turtle's best were US stocks over five years (0.63 Sharpe, only a 13.3% drawdown) and bitcoin over the full period (1.05); its worst was natural gas on both windows (−13.6% a year and a 91.6% drawdown over the full period).",
            "zh": "Donchian 最好的市场，近五年是综合大宗商品（夏普 0.79），完整区间是比特币（0.98）；最差的是近五年的天然气和完整区间的欧元/美元。Turtle 最好的是近五年的美股（夏普 0.63，回撤仅 13.3%）和完整区间的比特币（1.05）；最差的是天然气，两个窗口皆然（完整区间年化 −13.6%，回撤 91.6%）。"
          },
          {
            "en": "Donchian had the higher five-year Sharpe on eight of ten markets (mean 0.41 vs 0.21) and the shallower drawdown on eight (mean −28.5% vs −37.3%). Over the full period those counts were seven and seven, and the means 0.38 vs 0.34 and −38.8% vs −43.7%. Turtle's wins were on US stocks, bitcoin and ether over the full period. Eight markets had a positive annual return for Donchian on both windows; for Turtle it was seven over five years and eight over the full period.",
            "zh": "近五年 Donchian 夏普在 10 个市场中有 8 个更高（平均 0.41 对 0.21），回撤有 8 个更浅（平均 −28.5% 对 −37.3%）。完整区间这两个数字都是 7 个，平均分别为 0.38 对 0.34 和 −38.8% 对 −43.7%。Turtle 在完整区间的胜场是美股、比特币和以太坊。Donchian 在两个窗口里都有 8 个市场年化为正；Turtle 近五年为 7 个，完整区间为 8 个。"
          }
        ]
      },
      {
        "heading": {
          "en": "Time in the market",
          "zh": "持仓时间"
        },
        "paragraphs": [
          {
            "en": "The slow rule spends much less time invested. Donchian was in the market on a median 33% of days (range 20% to 54%) against Turtle's 38% (32% to 55%). Dividing days in the market by entries gives roughly 17.7 days per holding for Donchian and 8.3 for Turtle on average. On a given day they agree on being in or out a median 77% of the time.",
            "zh": "慢速规则的持仓时间明显更少。Donchian 的持仓天数占比中位数为 33%（范围 20% 到 54%），Turtle 为 38%（32% 到 55%）。用持仓天数除以入场次数，平均每次持仓大约 Donchian 17.7 天，Turtle 8.3 天。两者在“持仓还是空仓”上，中位数有 77% 的交易日一致。"
          },
          {
            "en": "The two systems also differ in how they behave once a trend ends. A 20-day exit stays in a falling market for a long time, while a 10-day exit gets out sooner, at the price of more whipsaw.",
            "zh": "两个系统在趋势结束后的表现也不同。20 日离场在下跌的市场里会停留很久，10 日离场则出场更早，代价是更多的来回折腾。"
          }
        ]
      },
      {
        "heading": {
          "en": "The worst calendar year in each market",
          "zh": "每个市场的最差日历年"
        },
        "paragraphs": [
          {
            "en": "In each market's worst full calendar year, both beat the market in every case, and the market fell an average of 42.8% in those years. Donchian averaged −10.2% and lost money in nine of ten; Turtle averaged −3.3% and lost money in seven of ten.",
            "zh": "在每个市场自己最差的完整日历年里，两者无一例外都跑赢了市场，这些年份里市场平均下跌 42.8%。Donchian 平均为 −10.2%，10 个中有 9 个亏损；Turtle 平均为 −3.3%，10 个中有 7 个亏损。"
          },
          {
            "en": "US stocks in 2022 shows the exit speed. The market fell 18.2%. Donchian was invested on only 14% of days that year and still lost 12.3%; Turtle, invested on 38% of days, lost 5.6%. Gold in 2013 (−28.3%) cost Donchian 5.7% and Turtle 4.5%, with Donchian in the market on 5% of days. Oil in 2020 (−67.8%) was good for both: Donchian gained 7.8% and Turtle 34.0%. Natural gas in 2023 (−64.0%) was not: −25.6% and −49.4%. On ether in 2018 (−82.4%), Turtle gained 39.3% while Donchian lost 21.0%; that year falls in the default-settings period of Turtle's walk-forward run.",
            "zh": "2022 年的美股说明了离场速度的差别。市场下跌 18.2%，Donchian 那一年只有 14% 的交易日持仓，却仍亏了 12.3%；Turtle 持仓 38% 的交易日，亏 5.6%。2013 年的黄金（−28.3%）让 Donchian 亏 5.7%，Turtle 亏 4.5%，Donchian 当年只有 5% 的交易日持仓。2020 年的原油（−67.8%）对两者都有利：Donchian 盈利 7.8%，Turtle 盈利 34.0%。2023 年的天然气（−64.0%）则不然：−25.6% 和 −49.4%。2018 年的以太坊（−82.4%），Turtle 盈利 39.3%，Donchian 亏 21.0%；那一年处于 Turtle 滚动前推的默认参数阶段。"
          }
        ]
      },
      {
        "heading": {
          "en": "Where breakouts fail",
          "zh": "突破策略在哪里失效"
        },
        "paragraphs": [
          {
            "en": "Breakouts need price to make a new high before they act. In a market that drifts, they buy near the top of a range and sell near the bottom of the next. EUR/USD shows it: neither system had a positive annual return over the full period (−0.9% and −1.3%), and natural gas lost money on both windows for both.",
            "zh": "突破策略要等价格创出新高才行动。在来回漂移的市场里，它们在区间上沿附近买入，在下一个区间的下沿附近卖出。欧元/美元就是例子：完整区间两个系统年化都不是正的（−0.9% 和 −1.3%），天然气在两个窗口里两者也都亏钱。"
          },
          {
            "en": "The numbers also leave things out. Turtle made 1,979 entries and Donchian 774, and no trading costs are included. A long-only version also says nothing about the short side that the original Turtle system traded. Bitcoin and ether results come from short histories, so they rest on few market cycles.",
            "zh": "这些数字也有遗漏。Turtle 入场 1,979 次，Donchian 774 次，而结果不含任何交易成本。只做多的版本也说明不了原始海龟系统交易的空头那一侧。比特币和以太坊的结果来自较短的历史，所以只覆盖很少的市场周期。"
          }
        ]
      },
      {
        "heading": {
          "en": "Takeaways",
          "zh": "几点结论"
        },
        "paragraphs": [
          {
            "en": [
              "The slower 55/20 rule held up better than 20/10 on risk-adjusted terms on most markets, and traded about 39% as often (774 vs 1,979 entries).",
              "Turtle's faster exit limited the damage in US stocks in 2022 and in oil in 2020, but did worse in natural gas in 2023 and EUR/USD in 2014.",
              "Both are far less than fully invested (medians 33% and 38% of days), so they trail a rising market in return terms.",
              "Neither adds position sizing or stops: the backtest is a plain in-or-out system, before trading costs."
            ],
            "zh": [
              "较慢的 55/20 规则在大多数市场上风险调整后表现好于 20/10，而且交易次数只有后者的大约 39%（774 次对 1,979 次）。",
              "Turtle 更快的离场在 2022 年美股和 2020 年原油上限制了损失，但在 2023 年的天然气和 2014 年的欧元/美元上表现更差。",
              "两者都远非满仓（持仓天数中位数 33% 和 38%），所以在上涨市场里收益上会落后。",
              "两者都没有仓位管理或止损：回测只是一个简单的“持仓或空仓”系统，且未扣交易成本。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12",
    "figure": {
      "title": {
        "en": "Donchian breakout channel",
        "zh": "唐奇安突破通道"
      },
      "caption": {
        "en": "Price pushes above the recent channel to trigger a breakout entry.",
        "zh": "价格向上突破近期通道，从而触发突破入场。"
      },
      "svg": "<svg viewBox=\"0 0 640 240\" role=\"img\" aria-label=\"Donchian breakout sketch\">\n  <rect x=\"0\" y=\"0\" width=\"640\" height=\"240\" fill=\"#f8f1e8\" />\n  <rect x=\"70\" y=\"70\" width=\"500\" height=\"100\" fill=\"none\" stroke=\"#7c7c7c\" stroke-width=\"2\" stroke-dasharray=\"6 6\" />\n  <polyline fill=\"none\" stroke=\"#1f6f78\" stroke-width=\"3\" points=\"70,160 120,150 170,140 220,145 270,130 320,120 370,110 420,95 470,85 520,70 570,60\" />\n  <circle cx=\"520\" cy=\"70\" r=\"6\" fill=\"#e16b3a\" />\n</svg>"
    }
  },
  {
    "slug": "supertrend-atr-trailing-stop",
    "title": {
      "en": "Supertrend vs ATR Trailing Stop vs Chandelier Exit: Backtested",
      "zh": "Supertrend、ATR 移动止损与 Chandelier Exit 回测对比"
    },
    "summary": {
      "en": "Supertrend (SUPER-01), the ATR trailing stop (RISK-04) and Chandelier Exit (TREND-17) ended with almost the same average full-period Sharpe ratio (0.38, 0.41 and 0.40) before trading costs, but they entered the market 1,973, 4,852 and 8,320 times. Much of the difference is how quickly each one re-enters after an exit.",
      "zh": "在未扣交易成本的前提下，Supertrend（SUPER-01）、ATR 移动止损（RISK-04）和 Chandelier Exit（TREND-17）完整区间的平均夏普几乎一样（0.38、0.41 和 0.40），但入场次数分别是 1,973、4,852 和 8,320 次。差别很大程度上在于它们离场后重新入场的速度。"
    },
    "date": "2026-01-20",
    "readTime": "6 min read",
    "category": "Trend Following",
    "featured": false,
    "tags": [
      "Supertrend",
      "ATR",
      "Trailing Stop",
      "Chandelier Exit"
    ],
    "sections": [
      {
        "heading": {
          "en": "Three stops, one idea",
          "zh": "三种止损，同一个思路"
        },
        "paragraphs": [
          {
            "en": "All three follow a price with a stop set a few average daily ranges below it, and leave the market when the close falls through. All three are long only here: when stopped out they hold cash, not a short. Results are before trading costs, for the last five years to 2026-11-11 and the full period (2010-01-04 for most markets, 2014-09-17 for bitcoin, 2017-11-09 for ether).",
            "zh": "三者都是跟随价格，在价格下方若干个平均日波幅处放一条止损线，收盘跌破就离场。在本站三者都只做多：被止损后持有现金，而不是做空。结果均未扣交易成本，统计近五年（截至 2026-11-11）和完整区间（多数市场从 2010-01-04 起，比特币 2014-09-17，以太坊 2017-11-09）。"
          },
          {
            "en": "The differences are in the details. They decide how often each one trades.",
            "zh": "区别在细节里，而细节决定了它们交易的频率。"
          }
        ]
      },
      {
        "heading": {
          "en": "What each rule actually does",
          "zh": "每条规则实际做了什么"
        },
        "paragraphs": [
          {
            "en": "**Supertrend (SUPER-01)** reads real daily highs, lows and closes. It builds a band around the day's midpoint, 2.5 times a smoothed average true range (exponential average, span 10). The lower band can only rise. The system leaves when the close drops below it and comes back only when the close breaks above the upper band.",
            "zh": "**Supertrend（SUPER-01）**使用真实的日最高价、最低价和收盘价。它围绕当天的中价建立通道，宽度为平滑后平均真实波幅（指数平均，跨度 10）的 2.5 倍。下轨只升不降。收盘跌破下轨离场，收盘突破上轨才重新入场。"
          },
          {
            "en": "**ATR trailing stop (RISK-04)** enters whenever the close is above its 20-day average. The stop is the highest close since entry minus 2.5 times \"ATR\", and it only moves up. The code's ATR is a close-to-close version: the 14-day simple average of the absolute change from one close to the next, with no highs, lows or gaps. A day's true range is never smaller than that move, so this version measures a smaller range and the stop tends to sit tighter. After an exit it can re-enter the next day if the close is back above the average.",
            "zh": "**ATR 移动止损（RISK-04）**只要收盘价高于 20 日均线就入场。止损价为入场后最高收盘价减去 2.5 倍“ATR”，并且只上移不下移。代码里的 ATR 是收盘到收盘的版本：相邻两个收盘价之差绝对值的 14 日简单平均，不含最高价、最低价和跳空。某一天的真实波幅不会小于这个涨跌幅，所以这个版本衡量出的波幅更小，止损线往往也更近。离场后，只要收盘价重新站上均线，第二天就可以再入场。"
          },
          {
            "en": "**Chandelier Exit (TREND-17)** uses the same close-to-close ATR over 22 days. The stop is the 22-day highest close minus 3 times that ATR. It re-enters when the close rises above the 22-day lowest close plus 3 ATR, a low bar, which fits its 8,320 entries.",
            "zh": "**Chandelier Exit（TREND-17）**同样使用 22 日的收盘到收盘 ATR。止损价为 22 日最高收盘价减去 3 倍该 ATR。当收盘价升到 22 日最低收盘价加 3 倍 ATR 之上时重新入场，门槛很低，这与它 8,320 次入场相符。"
          }
        ]
      },
      {
        "heading": {
          "en": "Ten markets, two windows",
          "zh": "十个市场，两个窗口"
        },
        "paragraphs": [
          {
            "en": "Each line gives CAGR / Sharpe / maximum drawdown, for the last five years and then the full period, for Supertrend and the ATR stop, with the share of days in the market.",
            "zh": "每行依次为年化收益 / 夏普 / 最大回撤，先是近五年，再是完整区间，分别给出 Supertrend 和 ATR 止损，最后是持仓天数占比。"
          },
          {
            "en": [
              "**US stocks:** Supertrend 4.0% / 0.45 / −10.9%, full 7.8% / 0.85 / −12.7%; ATR stop 4.4% / 0.46 / −14.8%, full 6.8% / 0.68 / −26.2%. In the market 60% and 68% of days.",
              "**Gold:** Supertrend 9.2% / 0.72 / −17.5%, full 4.4% / 0.42 / −23.4%; ATR stop 10.0% / 0.70 / −19.8%, full 5.2% / 0.46 / −29.9%. 52% and 59%.",
              "**Silver:** Supertrend 11.8% / 0.56 / −39.9%, full 8.2% / 0.46 / −40.5%; ATR stop 13.8% / 0.61 / −39.6%, full 8.2% / 0.46 / −40.9%. 50% and 53%.",
              "**Oil:** Supertrend 5.3% / 0.33 / −49.2%, full 3.7% / 0.27 / −49.8%; ATR stop 7.0% / 0.37 / −50.2%, full 1.6% / 0.19 / −57.6%. 51% and 57%.",
              "**Natural gas:** Supertrend −18.9% / −0.28 / −80.6%, full −15.3% / −0.33 / −94.2%; ATR stop −16.7% / −0.16 / −81.0%, full −11.3% / −0.16 / −89.5%. 44% and 47%.",
              "**Broad commodities:** Supertrend 3.8% / 0.35 / −29.1%, full 4.4% / 0.43 / −29.1%; ATR stop 8.4% / 0.62 / −16.9%, full 5.7% / 0.51 / −29.7%. 49% and 57%.",
              "**Agriculture:** Supertrend 2.1% / 0.27 / −16.4%, full −0.0% / 0.04 / −33.4%; ATR stop 4.1% / 0.45 / −15.9%, full 1.2% / 0.17 / −41.8%. 49% and 54%.",
              "**EUR/USD:** Supertrend −3.0% / −0.55 / −15.5%, full −1.5% / −0.23 / −34.7%; ATR stop 0.6% / 0.09 / −9.6%, full −1.2% / −0.17 / −35.5%. 45% and 50%.",
              "**Bitcoin:** Supertrend 6.7% / 0.30 / −52.9%, full 45.0% / 0.89 / −59.6%; ATR stop 4.4% / 0.25 / −52.6%, full 64.5% / 1.09 / −61.1%. 50% and 57%.",
              "**Ether:** Supertrend 6.9% / 0.31 / −55.0%, full 69.5% / 1.00 / −55.0%; ATR stop 14.5% / 0.44 / −42.5%, full 61.3% / 0.91 / −68.7%. 48% and 53%."
            ],
            "zh": [
              "**美股：**Supertrend 4.0% / 0.45 / −10.9%，完整区间 7.8% / 0.85 / −12.7%；ATR 止损 4.4% / 0.46 / −14.8%，完整区间 6.8% / 0.68 / −26.2%。持仓天数占 60% 和 68%。",
              "**黄金：**Supertrend 9.2% / 0.72 / −17.5%，完整区间 4.4% / 0.42 / −23.4%；ATR 止损 10.0% / 0.70 / −19.8%，完整区间 5.2% / 0.46 / −29.9%。52% 和 59%。",
              "**白银：**Supertrend 11.8% / 0.56 / −39.9%，完整区间 8.2% / 0.46 / −40.5%；ATR 止损 13.8% / 0.61 / −39.6%，完整区间 8.2% / 0.46 / −40.9%。50% 和 53%。",
              "**原油：**Supertrend 5.3% / 0.33 / −49.2%，完整区间 3.7% / 0.27 / −49.8%；ATR 止损 7.0% / 0.37 / −50.2%，完整区间 1.6% / 0.19 / −57.6%。51% 和 57%。",
              "**天然气：**Supertrend −18.9% / −0.28 / −80.6%，完整区间 −15.3% / −0.33 / −94.2%；ATR 止损 −16.7% / −0.16 / −81.0%，完整区间 −11.3% / −0.16 / −89.5%。44% 和 47%。",
              "**综合大宗商品：**Supertrend 3.8% / 0.35 / −29.1%，完整区间 4.4% / 0.43 / −29.1%；ATR 止损 8.4% / 0.62 / −16.9%，完整区间 5.7% / 0.51 / −29.7%。49% 和 57%。",
              "**农产品：**Supertrend 2.1% / 0.27 / −16.4%，完整区间 −0.0% / 0.04 / −33.4%；ATR 止损 4.1% / 0.45 / −15.9%，完整区间 1.2% / 0.17 / −41.8%。49% 和 54%。",
              "**欧元/美元：**Supertrend −3.0% / −0.55 / −15.5%，完整区间 −1.5% / −0.23 / −34.7%；ATR 止损 0.6% / 0.09 / −9.6%，完整区间 −1.2% / −0.17 / −35.5%。45% 和 50%。",
              "**比特币：**Supertrend 6.7% / 0.30 / −52.9%，完整区间 45.0% / 0.89 / −59.6%；ATR 止损 4.4% / 0.25 / −52.6%，完整区间 64.5% / 1.09 / −61.1%。50% 和 57%。",
              "**以太坊：**Supertrend 6.9% / 0.31 / −55.0%，完整区间 69.5% / 1.00 / −55.0%；ATR 止损 14.5% / 0.44 / −42.5%，完整区间 61.3% / 0.91 / −68.7%。48% 和 53%。"
            ]
          }
        ]
      },
      {
        "heading": {
          "en": "Best, worst and the three-way tally",
          "zh": "最好、最差与三者对比"
        },
        "paragraphs": [
          {
            "en": "Supertrend's best market was gold over five years and ether over the full period (Sharpe 1.00); its worst were EUR/USD over five years and natural gas over the full period (−15.3% a year, −94.2% drawdown). The ATR stop's best were gold over five years and bitcoin over the full period (Sharpe 1.09); its worst were natural gas and EUR/USD respectively. Supertrend had a positive annual return on eight markets over five years and seven over the full period; the ATR stop on nine and eight.",
            "zh": "Supertrend 表现最好的市场，近五年是黄金，完整区间是以太坊（夏普 1.00）；最差的是近五年的欧元/美元和完整区间的天然气（年化 −15.3%，回撤 −94.2%）。ATR 止损最好的是近五年的黄金和完整区间的比特币（夏普 1.09），最差的分别是天然气和欧元/美元。Supertrend 近五年有 8 个市场年化为正，完整区间有 7 个；ATR 止损分别是 9 个和 8 个。"
          },
          {
            "en": "Head to head, the ATR stop had the higher five-year Sharpe on eight of ten markets (mean 0.38 vs 0.25), but over the full period the gap shrank to 0.41 vs 0.38, with Supertrend ahead on four. Supertrend's edge was drawdown: shallower on nine of ten markets over the full period (mean −43.2% vs −48.1%). Chandelier had a five-year mean Sharpe of 0.42 and a full-period mean of 0.40.",
            "zh": "直接对比，ATR 止损近五年夏普在 10 个市场中有 8 个更高（平均 0.38 对 0.25），但完整区间差距缩小到 0.41 对 0.38，Supertrend 在 4 个市场领先。Supertrend 的优势是回撤：完整区间有 9 个市场更浅（平均 −43.2% 对 −48.1%）。Chandelier 近五年平均夏普 0.42，完整区间平均 0.40。"
          }
        ]
      },
      {
        "heading": {
          "en": "Why the trade counts differ so much",
          "zh": "为什么交易次数差这么多"
        },
        "paragraphs": [
          {
            "en": "Across the ten markets, entries since 2010 were 1,973 for Supertrend, 4,852 for the ATR stop and 8,320 for Chandelier. Dividing days in the market by entries gives roughly 10.9 days per holding for Supertrend, 4.8 for the ATR stop and 2.7 for Chandelier on average. On gold, Chandelier made 954 entries.",
            "zh": "10 个市场自 2010 年以来的入场次数：Supertrend 为 1,973，ATR 止损为 4,852，Chandelier 为 8,320。用持仓天数除以入场次数，平均每次持仓大约 Supertrend 10.9 天、ATR 止损 4.8 天、Chandelier 2.7 天。仅黄金一个市场，Chandelier 就入场了 954 次。"
          },
          {
            "en": "The reason is the re-entry rule. Supertrend needs a close above a band that sits 2.5 ATR above the midpoint. The other two re-enter on a lower bar, so a stop-out is often followed by another entry within days. On a given day Supertrend and the ATR stop agree on being in or out a median 81% of the time; the ATR stop and Chandelier agree 87%.",
            "zh": "原因在于重新入场的规则。Supertrend 需要收盘价突破一条位于中价上方 2.5 倍 ATR 的通道；另外两个重新入场的门槛更低，所以止损之后几天内再次入场很常见。Supertrend 与 ATR 止损在“持仓还是空仓”上，中位数有 81% 的交易日一致；ATR 止损和 Chandelier 的一致比例是 87%。"
          }
        ]
      },
      {
        "heading": {
          "en": "The worst calendar year in each market",
          "zh": "每个市场的最差日历年"
        },
        "paragraphs": [
          {
            "en": "In each market's worst full calendar year, all three beat the market in every case; the average market fell 42.8% in those years against average results of −10.0% for Supertrend, −15.9% for the ATR stop and −3.0% for Chandelier. On US stocks in 2022, when the market fell 18.2%, they lost 5.1%, 4.6% and 2.8%.",
            "zh": "在每个市场自己最差的完整日历年里，三者无一例外都跑赢了市场；这些年份里市场平均下跌 42.8%，而 Supertrend、ATR 止损和 Chandelier 的平均结果分别是 −10.0%、−15.9% 和 −3.0%。美股 2022 年市场下跌 18.2%，三者分别亏 5.1%、4.6% 和 2.8%。"
          },
          {
            "en": "Oil in 2020 (−67.8%) shows the spread: the ATR stop gained 2.4%, Chandelier 12.4% and Supertrend lost 28.2%. Natural gas in 2023 (−64.0%) hurt all three: −42.7%, −52.3% and −17.4%. Ether in 2018 (−82.4%) is the odd one: Supertrend gained 47.8% and Chandelier 40.8%, while the ATR stop lost 38.2%. That year falls in each market's first three years, which use default parameters, and Supertrend's gain includes 30.3% in January alone.",
            "zh": "2020 年的原油（−67.8%）展示了差距：ATR 止损盈利 2.4%，Chandelier 盈利 12.4%，Supertrend 却亏 28.2%。2023 年的天然气（−64.0%）对三者都不友好：−42.7%、−52.3% 和 −17.4%。2018 年的以太坊（−82.4%）最特别：Supertrend 盈利 47.8%，Chandelier 盈利 40.8%，ATR 止损却亏 38.2%。这一年处于每个市场前三年的默认参数阶段，且 Supertrend 的收益中仅 1 月份就有 30.3%。"
          }
        ]
      },
      {
        "heading": {
          "en": "What the numbers cannot tell you",
          "zh": "这些数字说明不了什么"
        },
        "paragraphs": [
          {
            "en": "Costs are the first caveat. The ATR stop and Chandelier trade far more often than Supertrend (4,852 and 8,320 entries against 1,973), and none of that friction is in these results. Average holdings of 4.8 and 2.7 days also mean these two behave less like trailing a trend and more like a fast filter.",
            "zh": "首先是成本。ATR 止损和 Chandelier 的交易远比 Supertrend 频繁（入场 4,852 次和 8,320 次，对比 1,973 次），而这些摩擦都不在结果里。平均持仓 4.8 天和 2.7 天，也意味着这两个更像快速过滤器，而不是跟随趋势。"
          },
          {
            "en": "The second is that three very similar-looking results on average can hide large differences by market, and bitcoin and ether have short histories, starting 2014-09-17 and 2017-11-09. None of this is a promise of what the next stretch will show.",
            "zh": "其次，三个看上去平均水平非常接近的结果，在不同市场上可能差别很大；比特币和以太坊的历史也不长，分别始于 2014-09-17 和 2017-11-09。这些都不能保证下一段行情会怎样。"
          }
        ]
      },
      {
        "heading": {
          "en": "Takeaways",
          "zh": "几点结论"
        },
        "paragraphs": [
          {
            "en": [
              "Average Sharpe was nearly identical across the three stops; the differences are in trading frequency and drawdown.",
              "Supertrend traded least and had a shallower full-period drawdown than the ATR stop on nine of ten markets.",
              "The ATR stop's \"ATR\" is a close-to-close version, which makes its stop tighter and its trading faster.",
              "All three cut the loss in each market's worst calendar year, but still lost money in most of them."
            ],
            "zh": [
              "三种止损的平均夏普几乎一样，差别在于交易频率和回撤。",
              "Supertrend 交易最少，完整区间回撤在 10 个市场中有 9 个比 ATR 止损更浅。",
              "ATR 止损里的“ATR”是收盘到收盘的版本，所以它的止损线更近、交易更快。",
              "三者在各市场最差日历年里都减少了亏损，但多数情况下仍然亏钱。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12",
    "figure": {
      "title": {
        "en": "Supertrend band and flip",
        "zh": "Supertrend 带与翻转"
      },
      "caption": {
        "en": "ATR based bands trail price and flip when the trend changes.",
        "zh": "基于 ATR 的带状结构跟随价格，并在趋势变化时翻转。"
      },
      "svg": "<svg viewBox=\"0 0 640 240\" role=\"img\" aria-label=\"Supertrend sketch\">\n  <rect x=\"0\" y=\"0\" width=\"640\" height=\"240\" fill=\"#f8f1e8\" />\n  <polyline fill=\"none\" stroke=\"#7c7c7c\" stroke-width=\"2\" points=\"60,170 120,155 180,150 240,140 300,130 360,120 420,115 480,120 540,110 600,100\" />\n  <polyline fill=\"none\" stroke=\"#1f6f78\" stroke-width=\"2.5\" points=\"60,150 120,135 180,128 240,118 300,108 360,100 420,98 480,105 540,95 600,88\" />\n  <polyline fill=\"none\" stroke=\"#e16b3a\" stroke-width=\"2.5\" points=\"60,190 120,175 180,170 240,160 300,150 360,140 420,138 480,145 540,135 600,125\" />\n  <circle cx=\"480\" cy=\"120\" r=\"6\" fill=\"#e16b3a\" />\n</svg>"
    }
  },
  {
    "slug": "ichimoku-cloud-strategy",
    "title": {
      "en": "Ichimoku Cloud vs a 50/200 Moving Average: Ten-Market Test",
      "zh": "Ichimoku 云图对比 50/200 均线：十个市场回测"
    },
    "summary": {
      "en": "Before trading costs, the Ichimoku Cloud (TREND-10) as coded here had a higher full-period Sharpe ratio than the 50/200 Dual Moving Average (TREND-05) on six of ten markets and a shallower maximum drawdown on eight (mean −39.4% vs −50.4%), but it made 1,460 entries against 218.",
      "zh": "在未扣交易成本的前提下，按本站代码实现的 Ichimoku Cloud（TREND-10）在完整区间里 10 个市场中有 6 个夏普高于 50/200 双均线（TREND-05），8 个的最大回撤更浅（平均 −39.4% 对 −50.4%），但入场次数为 1,460 次，双均线只有 218 次。"
    },
    "date": "2026-01-20",
    "readTime": "5 min read",
    "category": "Trend Following",
    "featured": false,
    "tags": [
      "Ichimoku",
      "Moving Average",
      "Cloud",
      "Trend"
    ],
    "sections": [
      {
        "heading": {
          "en": "What the code does",
          "zh": "代码实际做了什么"
        },
        "paragraphs": [
          {
            "en": "Ichimoku Kinko Hyo was devised by Goichi Hosoda in 1930s Japan and is normally drawn from daily highs, lows and closes. The version on this site uses closes only: every \"high\" and \"low\" in the formulas is replaced by the close. The Tenkan line is therefore the midpoint of the highest and lowest close of the last 9 days, the Kijun line the same over 26 days, and the two cloud edges are built from the Tenkan/Kijun midpoint and from the 52-day midpoint, both shifted 26 days forward.",
            "zh": "一目均衡表（Ichimoku Kinko Hyo）由细田悟一（Goichi Hosoda）在 1930 年代的日本提出，通常基于日最高价、最低价和收盘价绘制。本站的版本只使用收盘价：公式里所有的“最高价”和“最低价”都被收盘价替代。因此转换线（Tenkan）是最近 9 天最高收盘价与最低收盘价的中点，基准线（Kijun）是 26 天的同样计算，云图的两条边分别由转换线和基准线的中点、以及 52 天中点构成，并且都向前平移 26 天。"
          },
          {
            "en": "The rule: go long when the close is above the top of the cloud and Tenkan is above Kijun. Go to cash when the close falls below the bottom of the cloud or Tenkan is no longer above Kijun. If the close is inside the cloud with Tenkan above Kijun, it keeps its previous position. The Chikou (lagging) line is computed but not used, and it is long only. The first 78 days are flat while the lines warm up.",
            "zh": "规则是：收盘价在云图上沿之上且转换线高于基准线时做多；收盘价跌到云图下沿之下，或转换线不再高于基准线时转为现金；如果收盘价在云图之内而转换线仍高于基准线，则维持原有仓位。滞后线（Chikou）虽然被计算出来，但没有使用，策略只做多。最初 78 天用于指标预热，保持空仓。"
          },
          {
            "en": "The 9 and 26 are re-chosen every six months from a grid around them (Tenkan 7 to 11, Kijun 21 to 31), after an initial three years on the defaults. Results are before trading costs, for the last five years to 2026-11-11 and for the full period (2010-01-04 for most markets, 2014-09-17 for bitcoin, 2017-11-09 for ether).",
            "zh": "9 和 26 每六个月在其附近的一组参数里重新挑选（转换线 7 到 11，基准线 21 到 31），最初三年使用默认值。结果均未扣交易成本，统计近五年（截至 2026-11-11）和完整区间（多数市场从 2010-01-04 起，比特币 2014-09-17，以太坊 2017-11-09）。"
          }
        ]
      },
      {
        "heading": {
          "en": "Ten markets, two windows",
          "zh": "十个市场，两个窗口"
        },
        "paragraphs": [
          {
            "en": "Each line gives CAGR / Sharpe / maximum drawdown for the last five years, then the full period, and the share of days in the market (days with a non-zero return).",
            "zh": "每行依次为年化收益 / 夏普 / 最大回撤，先是近五年，再是完整区间，以及持仓天数占比（收益非零的天数）。"
          },
          {
            "en": [
              "**US stocks:** 6.3% / 0.71 / −9.7%; full 6.1% / 0.68 / −15.1%. In the market 60% of days.",
              "**Gold:** 12.2% / 0.90 / −13.9%; full 6.9% / 0.65 / −17.4%. 40%.",
              "**Silver:** 11.6% / 0.57 / −36.8%; full 7.9% / 0.48 / −40.4%. 33%.",
              "**Oil:** 7.1% / 0.39 / −42.0%; full 4.2% / 0.31 / −42.0%. 39%.",
              "**Natural gas:** −15.9% / −0.31 / −73.9%; full −11.6% / −0.32 / −88.1%. 24%.",
              "**Broad commodities:** 3.9% / 0.35 / −33.8%; full 2.5% / 0.29 / −33.8%. 40%.",
              "**Agriculture:** 2.0% / 0.27 / −19.1%; full 1.8% / 0.26 / −21.9%. 35%.",
              "**EUR/USD:** 0.9% / 0.22 / −8.8%; full −1.0% / −0.18 / −32.0%. 33%.",
              "**Bitcoin:** 10.1% / 0.40 / −41.4%; full 60.0% / 1.11 / −48.5%. 41%.",
              "**Ether:** 1.4% / 0.19 / −55.0%; full 40.1% / 0.79 / −55.0%. 34%."
            ],
            "zh": [
              "**美股：**6.3% / 0.71 / −9.7%；完整区间 6.1% / 0.68 / −15.1%。持仓天数占 60%。",
              "**黄金：**12.2% / 0.90 / −13.9%；完整区间 6.9% / 0.65 / −17.4%。40%。",
              "**白银：**11.6% / 0.57 / −36.8%；完整区间 7.9% / 0.48 / −40.4%。33%。",
              "**原油：**7.1% / 0.39 / −42.0%；完整区间 4.2% / 0.31 / −42.0%。39%。",
              "**天然气：**−15.9% / −0.31 / −73.9%；完整区间 −11.6% / −0.32 / −88.1%。24%。",
              "**综合大宗商品：**3.9% / 0.35 / −33.8%；完整区间 2.5% / 0.29 / −33.8%。40%。",
              "**农产品：**2.0% / 0.27 / −19.1%；完整区间 1.8% / 0.26 / −21.9%。35%。",
              "**欧元/美元：**0.9% / 0.22 / −8.8%；完整区间 −1.0% / −0.18 / −32.0%。33%。",
              "**比特币：**10.1% / 0.40 / −41.4%；完整区间 60.0% / 1.11 / −48.5%。41%。",
              "**以太坊：**1.4% / 0.19 / −55.0%；完整区间 40.1% / 0.79 / −55.0%。34%。"
            ]
          }
        ]
      },
      {
        "heading": {
          "en": "Best and worst",
          "zh": "最好与最差"
        },
        "paragraphs": [
          {
            "en": "Gold was the best market over five years (Sharpe 0.90, drawdown 13.9%) and bitcoin over the full period (1.11, at a 48.5% drawdown). Natural gas was the worst on both windows: −15.9% a year over five years and −11.6% with an 88.1% drawdown over the full period. Nine markets had a positive annual return over five years and eight over the full period.",
            "zh": "黄金是近五年表现最好的市场（夏普 0.90，回撤 13.9%），比特币是完整区间最好的（1.11，回撤 48.5%）。天然气在两个窗口中都最差：近五年年化 −15.9%，完整区间年化 −11.6%，回撤 88.1%。近五年有 9 个市场年化为正，完整区间有 8 个。"
          },
          {
            "en": "The system was invested on a median 37% of days (range 24% to 60%). On US stocks, where a buy-and-hold investor is always in, it was in the market 60% of days with a 15.1% full-period drawdown.",
            "zh": "系统的持仓天数占比中位数为 37%（范围 24% 到 60%）。美股上，买入持有者始终在场，而它只有 60% 的交易日持仓，完整区间回撤为 15.1%。"
          }
        ]
      },
      {
        "heading": {
          "en": "The worst calendar year in each market",
          "zh": "每个市场的最差日历年"
        },
        "paragraphs": [
          {
            "en": "In each market's worst full calendar year the system lost less than the market in all ten, and lost money in nine. The market fell an average of 42.8% in those years; Ichimoku averaged −6.1%.",
            "zh": "在每个市场自己最差的完整日历年里，系统在 10 个市场中全部亏得比市场少，其中 9 个仍然亏损。这些年份里市场平均下跌 42.8%，Ichimoku 平均为 −6.1%。"
          },
          {
            "en": "The cases: US stocks in 2022, market −18.2%, Ichimoku −5.9% (in the market on 26% of days). Gold in 2013 (−28.3%): −4.6%, in the market 9% of days. Silver in 2013 (−36.3%): −1.9%. Oil in 2020 (−67.8%): a gain of 3.8%. Bitcoin in 2018 (−73.6%): −26.0%, in the market 10% of days. Natural gas in 2023 (−64.0%) cost it 16.6%. Ether's 2018 (−82.4%) cost only 5.0%, but that year sits inside the first three years of the history, and the system needed 78 days of warm-up.",
            "zh": "具体来看：2022 年美股，市场 −18.2%，Ichimoku −5.9%（持仓 26% 的交易日）。2013 年黄金（−28.3%）：−4.6%，持仓 9% 的交易日。2013 年白银（−36.3%）：−1.9%。2020 年原油（−67.8%）：盈利 3.8%。2018 年比特币（−73.6%）：−26.0%，持仓 10% 的交易日。2023 年天然气（−64.0%）亏了 16.6%。2018 年的以太坊（−82.4%）只亏 5.0%，但那一年处于历史的前三年内，而且系统需要 78 天预热。"
          }
        ]
      },
      {
        "heading": {
          "en": "Against a 50/200 moving average",
          "zh": "对比 50/200 均线"
        },
        "paragraphs": [
          {
            "en": "Dual Moving Average (TREND-05) goes long when the 50-day average is above the 200-day, and is in cash otherwise. It has no other filter in the code, despite its description, and no adjustable settings. It is far slower: 218 entries across ten markets against Ichimoku's 1,460, about 101.3 days per holding on average against 11.0. It was in the market on a median 48% of days (24% to 80%). On a given day the two agree on being in or out a median 62% of the time.",
            "zh": "双均线（Dual Moving Average，TREND-05）在 50 日均线高于 200 日均线时做多，否则空仓。尽管策略描述不止于此，代码里没有其他过滤条件，也没有可调参数。它慢得多：10 个市场共入场 218 次，Ichimoku 为 1,460 次；平均每次持仓约 101.3 天，Ichimoku 为 11.0 天。它的持仓天数占比中位数为 48%（24% 到 80%）。两者在“持仓还是空仓”上，中位数有 62% 的交易日一致。"
          },
          {
            "en": "Sharpe was close: Ichimoku was higher on six of ten markets in both windows, with means of 0.37 vs 0.35 over five years and 0.41 vs 0.34 over the full period. Ichimoku's edge was drawdown: shallower on seven markets over five years and eight over the full period. On US stocks, the moving average earned more (9.6% vs 6.3% over five years, 9.2% vs 6.1% over the full period) with a deeper drawdown (−33.7% vs −15.1% over the full period). Both are long only.",
            "zh": "夏普相近：两个窗口里 Ichimoku 都在 10 个市场中的 6 个更高，平均值近五年为 0.37 对 0.35，完整区间为 0.41 对 0.34。Ichimoku 的优势在回撤：近五年有 7 个市场更浅，完整区间有 8 个。美股上，均线赚得更多（近五年 9.6% 对 6.3%，完整区间 9.2% 对 6.1%），但回撤更深（完整区间 −33.7% 对 −15.1%）。两者都只做多。"
          },
          {
            "en": "In their worst calendar years, Ichimoku did better on six of ten markets (mean −6.1% vs −10.0%). The moving average stayed entirely in cash in three: natural gas in 2023, agriculture in 2015 and ether in 2018, though ether's case is partly the 200 days of data it needs before it can signal. In bitcoin's 2018 it lost 51.3% against Ichimoku's 26.0%.",
            "zh": "在各自最差的日历年里，Ichimoku 在 10 个市场中有 6 个表现更好（平均 −6.1% 对 −10.0%）。双均线有三次整年空仓：2023 年的天然气、2015 年的农产品和 2018 年的以太坊，不过以太坊这一例部分是因为它需要 200 天数据才能发出信号。2018 年比特币上它亏了 51.3%，Ichimoku 为 26.0%。"
          }
        ]
      },
      {
        "heading": {
          "en": "Where it fails",
          "zh": "它在哪里失效"
        },
        "paragraphs": [
          {
            "en": "Replacing highs and lows with closes changes the indicator, so these results should not be read as a test of Ichimoku as usually drawn on a candlestick chart. Natural gas and EUR/USD show what a market without a lasting trend does to it: 148 and 158 entries, and negative annual returns over the full period (−11.6% and −1.0%).",
            "zh": "用收盘价替代最高价和最低价改变了这个指标，所以这些结果不应被当作对蜡烛图上常见画法的 Ichimoku 的检验。天然气和欧元/美元显示了没有持续趋势的市场会怎样：分别入场 148 次和 158 次，完整区间年化收益为负（−11.6% 和 −1.0%）。"
          },
          {
            "en": "Costs matter here. The 1,460 entries are about 6.7 times the moving average's, and none of that is in the numbers. Bitcoin and ether histories are short, so their full-period figures rest on few cycles, and the first three years of each market run on default settings rather than walk-forward ones.",
            "zh": "成本在这里很重要。1,460 次入场约是双均线的 6.7 倍，而这些都不在数字里。比特币和以太坊的历史较短，完整区间数字只覆盖很少的周期；每个市场的前三年也使用默认参数，而不是滚动前推的选择。"
          }
        ]
      },
      {
        "heading": {
          "en": "Takeaways",
          "zh": "几点结论"
        },
        "paragraphs": [
          {
            "en": [
              "Coded on closes only, Ichimoku was a faster, shallower-drawdown relative of a 50/200 cross, not a different signal; both are long only.",
              "It was in the market a median 37% of days and kept the worst calendar year to −6.1% on average, against −42.8% for the markets.",
              "The simple 50/200 cross made about 15% as many entries and earned more on US stocks, at a deeper drawdown.",
              "Natural gas and EUR/USD were the markets where neither system worked on the full period."
            ],
            "zh": [
              "只用收盘价实现的 Ichimoku，是 50/200 交叉的一个更快、回撤更浅的近亲，而不是一个完全不同的信号；两者都只做多。",
              "它的持仓天数占比中位数为 37%，各市场最差日历年的平均损失为 −6.1%，而市场本身是 −42.8%。",
              "简单的 50/200 交叉的入场次数约为前者的 15%，在美股上赚得更多，但回撤更深。",
              "天然气和欧元/美元是两个系统在完整区间都没能奏效的市场。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12",
    "figure": {
      "title": {
        "en": "Ichimoku cloud regime",
        "zh": "一目云图的市场状态"
      },
      "caption": {
        "en": "The cloud highlights support and resistance zones while price signals trend direction.",
        "zh": "云层突出显示支撑与阻力区间，而价格位置则指示趋势方向。"
      },
      "svg": "<svg viewBox=\"0 0 640 240\" role=\"img\" aria-label=\"Ichimoku cloud sketch\">\n  <rect x=\"0\" y=\"0\" width=\"640\" height=\"240\" fill=\"#f8f1e8\" />\n  <polygon points=\"60,140 160,130 260,135 360,125 460,115 560,120 560,160 460,170 360,165 260,175 160,170 60,180\" fill=\"#d9e7d0\" />\n  <polyline fill=\"none\" stroke=\"#1f6f78\" stroke-width=\"3\" points=\"60,160 120,150 180,145 240,135 300,120 360,110 420,105 480,100 540,95 600,90\" />\n  <polyline fill=\"none\" stroke=\"#e16b3a\" stroke-width=\"2\" points=\"60,130 120,125 180,120 240,118 300,115 360,112 420,110 480,108 540,106 600,104\" />\n</svg>"
    }
  },
  {
    "slug": "rsi-mean-reversion",
    "title": {
      "en": "Does Buying When RSI Is Below 30 Work? A Ten-Market Backtest",
      "zh": "RSI 低于 30 就买入有效吗？10 个市场回测"
    },
    "summary": {
      "en": "RSI Mean Reversion (MR-01) is long only on days when RSI is below 30; the code never holds a position until RSI recovers. That left it invested on 5.9% of days on US stocks over five years, with a 5.2% annual return and a 7.2% maximum drawdown, against 11.9% and 24.5% for holding.",
      "zh": "RSI 均值回归（MR-01）只在 RSI 低于 30 的当天持有多头，代码里并不会一直持有到 RSI 回升。因此它近五年在美股上只有 5.9% 的交易日持仓，年化 5.2%，最大回撤 7.2%；持有的数字是 11.9% 和 24.5%。"
    },
    "date": "2026-01-19",
    "readTime": "6 min read",
    "category": "Mean Reversion",
    "featured": false,
    "tags": [
      "RSI",
      "Mean Reversion",
      "Connors RSI",
      "Bollinger Bands"
    ],
    "sections": [
      {
        "heading": {
          "en": "The rule as coded",
          "zh": "代码里的规则"
        },
        "paragraphs": [
          {
            "en": "RSI Mean Reversion (MR-01) computes a 14-day RSI from simple averages of the daily gains and losses. On any day when that RSI is below 30, the position for the next day is long, at 100%. On every other day the position is zero.",
            "zh": "RSI 均值回归（MR-01）用日涨跌幅的简单平均计算 14 日 RSI。只要某天的 RSI 低于 30，次日就持有 100% 多头；其余日子仓位为零。"
          },
          {
            "en": "The strategy page describes a different rule: buy when RSI is below 30 and volatility is low, then exit when RSI rises above 50. The code has no memory and no volatility filter. It does contain a line that sets the position to zero when RSI is above 50, but a day with RSI above 50 is already flat, so that line never changes anything. The strategy is therefore long only while RSI is still below 30, and it steps out as soon as RSI ticks back to 30 or higher. It has no parameters, so the walk-forward step has nothing to choose. All results here are before trading costs, and a position decided at the close of day t earns the return of day t+1.",
            "zh": "策略页面描述的是另一套规则：RSI 低于 30 且波动率较低时买入，RSI 升到 50 以上再卖出。代码没有记忆，也没有波动率过滤。代码里确实有一行“RSI 高于 50 就把仓位设为零”，但 RSI 高于 50 的那天本来就空仓，这一行从未改变任何结果。所以策略只在 RSI 仍低于 30 时持仓，RSI 一回到 30 以上就离场。它没有可调参数，滚动前推无从选择。所有结果均未扣交易成本，收盘时决定的仓位获得下一个交易日的收益。"
          }
        ]
      },
      {
        "heading": {
          "en": "How few days it is invested",
          "zh": "持仓的日子有多少"
        },
        "paragraphs": [
          {
            "en": "On US stocks RSI was below 30 on only 4.6% of days over the full history. That produced 78 entries, averaging 2.5 days each, and 41% of them lasted a single day. On the other nine markets RSI was below 30 on between 10.1% (bitcoin) and 16.3% (natural gas) of days. Pooled across the ten markets, the average holding period was 4.0 days, 37% of holds lasted one day and the longest was 38 days. Over the last five years the average share of days invested was 9.7%.",
            "zh": "美股在完整历史中只有 4.6% 的交易日 RSI 低于 30，共产生 78 次入场，平均每次 2.5 天，其中 41% 只持续一天。其他九个市场里，RSI 低于 30 的交易日占比从 10.1%（比特币）到 16.3%（天然气）不等。十个市场合并，平均持仓 4.0 天，37% 的持仓只有一天，最长 38 天。近五年平均持仓日占比为 9.7%。"
          },
          {
            "en": "For comparison, we also ran the rule the description implies: buy below 30 and hold until RSI is above 50. This is not a strategy the site tests, and it is our own calculation. On US stocks it would have held for 12.2 days on average and been invested on 18% of days over five years, returning 4.8% a year with a Sharpe ratio of 0.48 and a -12.9% maximum drawdown. The coded rule did better on all three: 5.2%, 0.77 and -7.2%.",
            "zh": "作为对照，我们还计算了描述里暗示的规则：低于 30 买入，持有到 RSI 高于 50。这不是网站测试的策略，是我们自己的计算。在美股上，它平均持有 12.2 天，近五年有 18% 的交易日持仓，年化 4.8%，夏普 0.48，最大回撤 -12.9%。代码里的规则在三项上都更好：5.2%、0.77 和 -7.2%。"
          }
        ]
      },
      {
        "heading": {
          "en": "Results across ten markets",
          "zh": "10 个市场的结果"
        },
        "paragraphs": [
          {
            "en": "Over the five years to 11 November 2026, and before costs, the coded rule had a positive Sharpe ratio and a positive annual return on all 10 markets, beat the Sharpe ratio of holding on 7 (US stocks, gold, oil, natural gas, EUR/USD, bitcoin and ether), and had a smaller maximum drawdown than holding on all 10.",
            "zh": "在截至 2026 年 11 月 11 日的五年里，未扣成本，代码里的规则在全部 10 个市场上夏普和年化收益都为正，其中 7 个市场夏普高于持有（美股、黄金、原油、天然气、欧元/美元、比特币和以太坊），10 个市场的最大回撤都比持有小。"
          },
          {
            "en": [
              "**Oil:** 9.1% a year, Sharpe 0.99, maximum drawdown -8.4%, against 20.3%, 0.68 and -36.2% for holding.",
              "**Gold:** 4.8% a year, Sharpe 0.91, drawdown -6.0%, against 16.0%, 0.87 and -28.3%.",
              "**Ether:** 12.2% a year, Sharpe 0.46, drawdown -38.0%, while holding lost 15.4% a year.",
              "**Broad commodities and agriculture:** the weakest, at 0.1% and 0.6% a year."
            ],
            "zh": [
              "**原油：**年化 9.1%，夏普 0.99，最大回撤 -8.4%；持有为 20.3%、0.68 和 -36.2%。",
              "**黄金：**年化 4.8%，夏普 0.91，回撤 -6.0%；持有为 16.0%、0.87 和 -28.3%。",
              "**以太坊：**年化 12.2%，夏普 0.46，回撤 -38.0%；持有年化亏损 15.4%。",
              "**综合大宗商品和农产品：**最弱，年化分别是 0.1% 和 0.6%。"
            ]
          },
          {
            "en": "Much of the five-year appeal is the small drawdown, and the longer record is much weaker. Over the full period (from January 2010 for US stocks, September 2014 for bitcoin and November 2017 for ether) the Sharpe ratio was positive on only 6 of 10 markets and above holding's on 2. US stocks returned 3.5% a year with a Sharpe of 0.51 and a -12.3% drawdown, against 13.9%, 0.85 and -33.7%. Bitcoin returned 5.9% a year against 52.0% for holding.",
            "zh": "近五年的吸引力很大一部分来自回撤小，而更长的记录要弱得多。看完整区间（美股自 2010 年 1 月，比特币自 2014 年 9 月，以太坊自 2017 年 11 月），夏普只在 10 个市场中的 6 个为正，只在 2 个市场高于持有。美股年化 3.5%，夏普 0.51，回撤 -12.3%；持有为 13.9%、0.85 和 -33.7%。比特币年化 5.9%，持有为 52.0%。"
          }
        ]
      },
      {
        "heading": {
          "en": "A bad stretch: oil, 2014 to 2020",
          "zh": "糟糕的一段：原油，2014 到 2020 年"
        },
        "paragraphs": [
          {
            "en": "The worst drawdown was on oil. From the peak on 12 May 2014 to the trough on 28 April 2020 the strategy fell 77.5%; holding the fund over the same dates fell 94.2%. It was invested on 291 of those 1,502 trading days.",
            "zh": "最大的回撤出现在原油上。从 2014 年 5 月 12 日的高点到 2020 年 4 月 28 日的低点，策略下跌 77.5%；同一时期持有这只基金下跌 94.2%。在这 1,502 个交易日里，它只有 291 天持仓。"
          },
          {
            "en": "In sharp crashes, buying oversold readings early is costly. In the 2020 sell-off (19 February to 23 March) the strategy lost 4.8% on US stocks, against 33.7% for holding, and 25.3% on bitcoin, against 33.4%. In 2022 (3 January to 12 October) it gained 8.9% on US stocks while holding lost 24.5%, and gained 11.7% on bitcoin while holding lost 58.8%. A rule that is invested one day in ten can look very different depending on whether the few days it chooses fall in a crash.",
            "zh": "在急剧下跌中，过早买入超卖读数代价很高。2020 年的暴跌（2 月 19 日到 3 月 23 日）里，策略在美股上亏损 4.8%，持有亏损 33.7%；在比特币上亏损 25.3%，持有亏损 33.4%。2022 年（1 月 3 日到 10 月 12 日），它在美股上赚了 8.9%，持有亏损 24.5%；在比特币上赚了 11.7%，持有亏损 58.8%。一个十天里只持仓一天的规则，结果取决于它选中的那几天是否恰好落在暴跌里。"
          }
        ]
      },
      {
        "heading": {
          "en": "Connors RSI and Bollinger Band Reversion, which do hold",
          "zh": "真正会持仓的 Connors RSI 和布林带回归"
        },
        "paragraphs": [
          {
            "en": "Connors RSI (MR-16) averages a 3-day RSI, an RSI of the up/down streak length and a percentile rank of the daily return over 100 days. It buys when that composite is below 10 and exits when it is above 50 or after 10 days. Bollinger Band Reversion (MR-02) buys when the close is at or below the lower band and the bands are wider than their 20-day average, and exits at the middle band, after a maximum holding period, or on a stop 3% below the lower band.",
            "zh": "Connors RSI（MR-16）把 3 日 RSI、连涨连跌天数的 RSI 以及日收益率在 100 天内的百分位排名取平均，综合值低于 10 买入，高于 50 或持有满 10 天卖出。布林带回归（MR-02）在收盘价触及或跌破下轨、且带宽大于其 20 日均值时买入，在回到中轨、达到最长持仓期，或跌破下轨 3% 的止损线时卖出。"
          },
          {
            "en": "Their holding behaviour differs. Pooled over the ten markets, Connors RSI held 2.3 days on average (the maximum is 10) and Bollinger Band Reversion 8.0 days, with only 6% of its holds lasting one day. Over five years the average number of trades per market (each entry and each exit counts as one) was 80 for MR-01, 156 for Connors RSI and 38 for Bollinger Band Reversion; the share of days invested was 9.7%, 12.8% and 10.6%.",
            "zh": "它们的持仓行为不同。十个市场合并，Connors RSI 平均持有 2.3 天（上限 10 天），布林带回归 8.0 天，只有 6% 的持仓仅持续一天。近五年每个市场的平均交易次数（每次入场和每次离场各算一笔），MR-01 是 80 次，Connors RSI 是 156 次，布林带回归是 38 次；持仓日占比分别为 9.7%、12.8% 和 10.6%。"
          },
          {
            "en": "On US stocks over five years Connors RSI was the strongest of the three: 7.9% a year, Sharpe 1.03, drawdown -7.6%, against 5.2%, 0.77 and -7.2% for MR-01 and 3.3%, 0.42 and -9.0% for Bollinger Band Reversion. Across all ten markets it was weaker: a positive Sharpe on 6, against 10 for MR-01 and 8 for Bollinger Band Reversion. At the site's cost assumption of 10 basis points per unit of turnover, Connors RSI costs 3.0% a year on US stocks, against 1.2% for MR-01 and 0.7% for Bollinger Band Reversion.",
            "zh": "近五年在美股上，Connors RSI 是三者中最强的：年化 7.9%，夏普 1.03，回撤 -7.6%；MR-01 是 5.2%、0.77 和 -7.2%，布林带回归是 3.3%、0.42 和 -9.0%。但放到十个市场上它更弱：夏普为正的有 6 个，MR-01 是 10 个，布林带回归是 8 个。按网站每单位换手 10 个基点的成本假设，Connors RSI 在美股上每年成本 3.0%，MR-01 是 1.2%，布林带回归是 0.7%。"
          }
        ]
      },
      {
        "heading": {
          "en": "What the numbers cannot tell you",
          "zh": "这些数字说明不了什么"
        },
        "paragraphs": [
          {
            "en": "Small samples dominate. MR-01 made 60 trades on US stocks in five years, counting each entry and each exit, which is about 30 round trips. The probabilistic Sharpe ratio (the probability that the true Sharpe is above zero) was 0.99 for US stocks, but the deflated Sharpe ratio, which adjusts for the number of strategies compared, was 0.63. The five-year window was also kinder than the full history, in which the result on oil was a loss of 3.2% a year.",
            "zh": "样本很小。MR-01 近五年在美股上只交易了 60 次（入场和离场各算一次），约 30 个来回。概率夏普比率（真实夏普大于零的概率）在美股上是 0.99，但按比较的策略数量调整的折算夏普比率只有 0.63。近五年的窗口也比完整历史友好：完整区间里它在原油上年化亏损 3.2%。"
          },
          {
            "en": "The site's ranking also treats such a strategy awkwardly. The Arena Score only counts a strategy with a non-zero return on at least 5% of days, and on the full-period US stocks cohort MR-01 was invested on 4.6%, so its score there is 0.0. On the five-year window, with 5.9% invested, the same strategy scores 77.34. A rule that is rarely invested can post a small drawdown simply by being absent.",
            "zh": "网站的排名也很难处理这类策略。Arena Score 只计入至少 5% 的交易日收益不为零的策略，而在完整区间的美股组里，MR-01 只有 4.6% 的日子持仓，所以得分为 0.0；在持仓 5.9% 的近五年窗口里，同一个策略得分是 77.34。一个很少持仓的规则，单靠“不在场”就可以得到很小的回撤。"
          }
        ]
      },
      {
        "heading": {
          "en": "Takeaways",
          "zh": "几点结论"
        },
        "paragraphs": [
          {
            "en": [
              "MR-01 is a rebound bet on days when RSI is below 30. The code never holds a position until RSI recovers to 50, whatever the strategy page says.",
              "It was invested on about 10% of days over five years, so its small drawdowns say more about time in cash than about timing.",
              "The five-year record is better than the full history: positive Sharpe on 10 markets in five years but 6 in the full period.",
              "The two relatives that hold positions behave differently: Connors RSI trades about twice as often and had the best US stock result of the three, but a positive Sharpe on only 6 markets; Bollinger Band Reversion trades least."
            ],
            "zh": [
              "MR-01 是 RSI 低于 30 当天的反弹押注。无论策略页面怎么写，代码从不持有到 RSI 回升至 50。",
              "近五年它约有 10% 的交易日持仓，所以回撤小更多说明它大部分时间空仓，而不是择时能力强。",
              "近五年的记录好于完整历史：五年里 10 个市场夏普为正，完整区间只有 6 个。",
              "两个真正持仓的同类策略表现不同：Connors RSI 交易频率约为它的两倍，在美股上表现是三者中最好，但只有 6 个市场夏普为正；布林带回归交易最少。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12",
    "figure": {
      "title": {
        "en": "RSI band with mean reversion zones",
        "zh": "带有均值回归区间的 RSI 波段"
      },
      "caption": {
        "en": "A simplified view of RSI oscillating between oversold and overbought bands.",
        "zh": "RSI 在超卖与超买区间之间摆动的简化示意图。"
      },
      "svg": "<svg viewBox=\"0 0 640 240\" role=\"img\" aria-label=\"RSI mean reversion sketch\">\n  <rect x=\"0\" y=\"0\" width=\"640\" height=\"240\" fill=\"#f8f1e8\" />\n  <rect x=\"60\" y=\"50\" width=\"520\" height=\"140\" fill=\"none\" stroke=\"#d8cbbd\" stroke-width=\"2\" />\n  <line x1=\"60\" y1=\"90\" x2=\"580\" y2=\"90\" stroke=\"#e16b3a\" stroke-width=\"2\" stroke-dasharray=\"6 6\" />\n  <line x1=\"60\" y1=\"150\" x2=\"580\" y2=\"150\" stroke=\"#1f6f78\" stroke-width=\"2\" stroke-dasharray=\"6 6\" />\n  <polyline fill=\"none\" stroke=\"#4b4e6d\" stroke-width=\"3\" points=\"60,140 110,160 160,170 210,150 260,130 310,110 360,95 410,120 460,145 510,155 560,135 580,120\" />\n  <text x=\"60\" y=\"40\" fill=\"#5b554d\" font-size=\"12\">RSI</text>\n  <text x=\"590\" y=\"95\" fill=\"#e16b3a\" font-size=\"12\">70</text>\n  <text x=\"590\" y=\"155\" fill=\"#1f6f78\" font-size=\"12\">30</text>\n</svg>"
    }
  },
  {
    "slug": "how-quantarenas-ranks-strategies",
    "title": {
      "en": "How the Arena Score Ranks Trading Strategies (and What It Misses)",
      "zh": "Arena Score 如何给交易策略排名？它看不到什么"
    },
    "summary": {
      "en": "The Arena Score ranks each strategy by percentile within its own market and window, using five weighted components. On US stocks over five years it moves 7 of 59 strategies by more than 10 places compared with ranking by return, but only 1 compared with ranking by Sharpe ratio, and none of 525 five-year results clears a deflated Sharpe ratio of 0.95.",
      "zh": "Arena Score 在每个市场、每个窗口内按百分位给策略排名，由五个加权分项组成。在美股近五年里，与按收益排名相比，它让 59 个策略中的 7 个名次变化超过 10 位，与按夏普排名相比只有 1 个；而 525 个五年结果中，没有一个的折算夏普比率超过 0.95。"
    },
    "date": "2026-01-13",
    "readTime": "6 min read",
    "category": "Methodology",
    "featured": false,
    "tags": [
      "Arena Score",
      "Methodology",
      "Sharpe Ratio",
      "Deflated Sharpe"
    ],
    "sections": [
      {
        "heading": {
          "en": "A rank among peers, not a grade",
          "zh": "同类之间的名次，而不是绝对评分"
        },
        "paragraphs": [
          {
            "en": "The Arena Score is calculated separately for every market and every time window (1 month, 3 months, 6 months, 1 year, 3 years, 5 years and the full history). Within one market and window, each strategy is compared with all the others. Each metric is turned into a percentile from 0 to 100, with the lowest value at 0, the highest at 100 and ties sharing their average rank.",
            "zh": "Arena Score 对每个市场、每个时间窗口（1 个月、3 个月、6 个月、1 年、3 年、5 年和全部历史）分别计算。在同一个市场、同一个窗口内，每个策略和其余所有策略比较。每个指标被换算成 0 到 100 的百分位，最低值为 0，最高值为 100，并列者取平均名次。"
          },
          {
            "en": "Two consequences follow. A score says where a strategy stands among its peers, not how good it is in absolute terms. And a strategy that was in the market, meaning it had a non-zero return, on fewer than 5% of days in that window is not ranked at all and gets a score of 0. On US stocks over five years, two strategies were left out for that reason.",
            "zh": "由此有两点。分数只说明策略在同类中的位置，不说明它在绝对意义上有多好。其次，如果某个策略在该窗口内持仓（收益不为零）的交易日不足 5%，它根本不参与排名，得分为 0。美股近五年里有两个策略因此被排除。"
          }
        ]
      },
      {
        "heading": {
          "en": "The five components",
          "zh": "五个分项"
        },
        "paragraphs": [
          {
            "en": "The score is a weighted average of five parts:",
            "zh": "分数是五个部分的加权平均："
          },
          {
            "en": [
              "**Return quality, 30%:** the average of the percentiles for the Sharpe ratio and the Sortino ratio. Both use daily returns, annualised, with a risk-free rate of zero; Sortino divides by the deviation of losing days only.",
              "**Drawdown control, 25%:** the average of the percentiles for the Calmar ratio (annual return divided by the maximum drawdown) and the Ulcer index (the root-mean-square drawdown, where lower is better).",
              "**Consistency, 20%:** the average of the percentiles for the share of calendar months with a gain and the share of days spent below a previous equity peak (lower is better).",
              "**Robustness, 15%:** the percentile of the worst Sharpe ratio among the 1-year, 3-year, 5-year and full-history windows. The same number is used whichever window is being ranked.",
              "**Significance, 10%:** the probabilistic Sharpe ratio times 100. This is the only part that is not a percentile."
            ],
            "zh": [
              "**收益质量，30%：**夏普比率和索提诺比率百分位的平均值。两者都用年化的日收益率，无风险利率为零；索提诺只用亏损日的波动做分母。",
              "**回撤控制，25%：**卡玛比率（年化收益除以最大回撤）和 Ulcer 指数（回撤的均方根，越低越好）百分位的平均值。",
              "**稳定性，20%：**正收益月份占比和处于前期净值高点以下的天数占比（越低越好）百分位的平均值。",
              "**稳健性，15%：**1 年、3 年、5 年和全部历史四个窗口中最差的夏普比率的百分位。无论排的是哪个窗口，这个数字都相同。",
              "**统计可信度，10%：**概率夏普比率乘以 100。这是唯一不是百分位的部分。"
            ]
          },
          {
            "en": "If a part cannot be computed, for example because a window is too short, the weights of the remaining parts are rescaled. There are no caps and no explicit penalties apart from the 5% rule, and trading costs are not in the score. We recomputed the score from the stored metrics: the result matches exactly for US stocks over five years and is within 0.93 points in all 40 cohorts of the 1-, 3- and 5-year and full-history windows.",
            "zh": "如果某个分项无法计算，比如窗口太短，其余分项的权重会按比例放大。除了 5% 规则之外，没有封顶，也没有明确的惩罚项，交易成本也不在分数里。我们用已存储的指标重新计算了分数：美股近五年的结果完全一致，1 年、3 年、5 年和全部历史四个窗口共 40 组比较中，误差都在 0.93 分以内。"
          }
        ]
      },
      {
        "heading": {
          "en": "The older formula that still picks parameters",
          "zh": "仍用于选择参数的旧公式"
        },
        "paragraphs": [
          {
            "en": "An earlier linear score is still in the code: 40 times Sharpe, plus 20 times Sortino, plus 10 times Calmar, plus 100 times the annual return, minus 50 times the absolute maximum drawdown, clipped to the range 0 to 100. It is stored as the version-1 score, and it is the formula the walk-forward step uses to choose parameters. Each fold picks the setting with the best old-style score over the previous 3 years and trades it for the next 6 months.",
            "zh": "代码里还保留着早期的线性评分：40 乘以夏普，加 20 乘以索提诺，加 10 乘以卡玛，加 100 乘以年化收益，减 50 乘以最大回撤的绝对值，结果限制在 0 到 100 之间。它被存为第一版得分，滚动前推步骤用它来选择参数：每一折在过去 3 年里选出旧评分最高的参数，再交易接下来的 6 个月。"
          },
          {
            "en": "For ranking, the two versions agree closely: the rank correlation between them on US stocks over five years is 0.96. They disagree at the top. The older formula puts Cross-Asset Momentum (MACRO-01) first; the current one puts Connors RSI (MR-16) first.",
            "zh": "用于排名时，两个版本相当一致：美股近五年两者的排名相关系数是 0.96。分歧在榜首：旧公式把跨资产动量（MACRO-01）排第一，现在的公式则是 Connors RSI（MR-16）。"
          }
        ]
      },
      {
        "heading": {
          "en": "Score, return and Sharpe compared on US stocks",
          "zh": "美股上的得分、收益和夏普对比"
        },
        "paragraphs": [
          {
            "en": "We ranked the 59 US stock strategies that the score ranks over the last five years, before trading costs.",
            "zh": "我们把近五年里参与排名的 59 个美股策略分别按三种方式排序，未扣交易成本。"
          },
          {
            "en": [
              "**By Arena Score:** Connors RSI (MR-16), Trend + Macro Filter (EVENT-01), Cross-Asset Momentum (MACRO-01), Multi-Factor Composite (FACTOR-05), Z-Score Mean Reversion (MR-06).",
              "**By annual return:** Cross-Asset Momentum (11.3%), Multi-Factor Composite (10.6%), Trend + Macro Filter (10.0%), Triple Moving Average (TREND-13, 10.0%), Dual Moving Average (TREND-05, 9.6%).",
              "**By Sharpe ratio:** Cross-Asset Momentum (1.06), Connors RSI (1.03), Trend + Macro Filter (0.93), Z-Score Mean Reversion (0.89), Accelerating Momentum (MOM-10, 0.83)."
            ],
            "zh": [
              "**按 Arena Score：**Connors RSI（MR-16）、趋势加宏观过滤（EVENT-01）、跨资产动量（MACRO-01）、多因子综合（FACTOR-05）、Z-Score 均值回归（MR-06）。",
              "**按年化收益：**跨资产动量（11.3%）、多因子综合（10.6%）、趋势加宏观过滤（10.0%）、三重移动平均（TREND-13，10.0%）、双均线（TREND-05，9.6%）。",
              "**按夏普比率：**跨资产动量（1.06）、Connors RSI（1.03）、趋势加宏观过滤（0.93）、Z-Score 均值回归（0.89）、加速动量（MOM-10，0.83）。"
            ]
          },
          {
            "en": "The top five by score shares 3 names with the top five by return and 4 with the top five by Sharpe. Seven strategies change rank by more than 10 places between score and return; only one does between score and Sharpe. Across all ten markets over five years the counts are 41 of 525 against return and 8 of 525 against Sharpe. The first-place strategy by score is also first by return in 5 of 10 markets and first by Sharpe in 3.",
            "zh": "按得分的前五名与按收益的前五名有 3 个重合，与按夏普的前五名有 4 个重合。得分和收益之间有 7 个策略的名次相差超过 10 位；得分和夏普之间只有 1 个。放到十个市场的五年窗口里，数字分别是 525 个中的 41 个（对收益）和 8 个（对夏普）。按得分排第一的策略，在 10 个市场中有 5 个同时是收益第一，有 3 个同时是夏普第一。"
          },
          {
            "en": "The winner on score, Connors RSI, was invested on 12% of days, earned 7.9% a year (13th by return) with a Sharpe ratio of 1.03 and a maximum drawdown of -7.6%. RSI Mean Reversion (MR-01) ranks 27th by return but 9th by score: 5.2% a year, a -7.2% drawdown and 5.9% of days invested. In this cohort the score behaves like a Sharpe ranking with extra weight on drawdown and consistency, which lifts low-exposure strategies such as Connors RSI and RSI Mean Reversion.",
            "zh": "得分第一的 Connors RSI 只有 12% 的交易日持仓，年化 7.9%（按收益排第 13），夏普 1.03，最大回撤 -7.6%。RSI 均值回归（MR-01）按收益排第 27，按得分排第 9：年化 5.2%，回撤 -7.2%，持仓日占比 5.9%。在这一组里，这个分数的表现就像夏普排名再加上回撤和稳定性的权重，因此抬高了 Connors RSI 和 RSI 均值回归这类持仓很少的策略。"
          }
        ]
      },
      {
        "heading": {
          "en": "How many results clear a luck threshold",
          "zh": "有多少结果能越过“运气”门槛"
        },
        "paragraphs": [
          {
            "en": "The probabilistic Sharpe ratio (PSR) is the probability that the true Sharpe ratio is above zero, adjusted for the skew and kurtosis of the returns. The deflated Sharpe ratio (DSR) raises the bar: it tests the Sharpe ratio against the best result expected by chance from N skill-less strategies, where N is the number of strategies compared in the same market and window (in the code, the cohort size).",
            "zh": "概率夏普比率（PSR）是真实夏普大于零的概率，并按收益的偏度和峰度做了调整。折算夏普比率（DSR）门槛更高：它把夏普与 N 个没有技能的策略中预期能靠运气得到的最好结果相比，N 是同一市场、同一窗口里参与比较的策略数量。"
          },
          {
            "en": "Over five years, 58 of the 525 ranked strategy and market results (11%) have a PSR above 0.95. None has a DSR above 0.95, and 61 have a DSR above 0.5. The median PSR is 0.77 and the median DSR 0.18. The highest DSR is Vortex Indicator (TREND-20) on EUR/USD at 0.86. Over the full history, 166 results (32%) have a PSR above 0.95 and exactly one has a DSR above 0.95: Parabolic SAR (SAR-01) on EUR/USD, at 0.99. Of the 44 five-year results that scored 80 or more, none clears 0.95 on DSR.",
            "zh": "近五年，525 个进入排名的策略与市场组合中，有 58 个（11%）PSR 高于 0.95。没有一个 DSR 高于 0.95，有 61 个 DSR 高于 0.5。PSR 的中位数是 0.77，DSR 的中位数是 0.18。最高的 DSR 是欧元/美元上的涡旋指标（TREND-20），为 0.86。在完整历史上，有 166 个结果（32%）PSR 高于 0.95，恰好有一个 DSR 高于 0.95：欧元/美元上的抛物线 SAR（SAR-01），为 0.99。五年窗口里得分在 80 以上的 44 个结果中，没有一个 DSR 能超过 0.95。"
          },
          {
            "en": "On US stocks the five highest-scoring strategies all have a PSR above 0.95 and none has a DSR above 0.95, and the same is true of the top five by return and by Sharpe. Treating every strategy in the cohort as an independent trial is a strict assumption when many are variants of one idea, so the DSR may be too severe; but a high score is clearly not evidence of skill.",
            "zh": "在美股上，得分最高的五个策略 PSR 全部高于 0.95，DSR 没有一个高于 0.95，按收益和按夏普的前五名也是如此。把同一组里的每个策略都当作独立试验，在许多策略是同一思路的变体时是个严格的假设，所以 DSR 可能偏严；但高分显然不等于有能力的证据。"
          }
        ]
      },
      {
        "heading": {
          "en": "What the score cannot tell you",
          "zh": "分数看不到的东西"
        },
        "paragraphs": [
          {
            "en": [
              "**It is relative.** On natural gas over five years only 3 of 50 ranked strategies had a positive annual return. The top score, 86.02, went to RSI Mean Reversion (MR-01), which earned 2.7% a year with a -46.3% drawdown; holding lost 31.6% a year with a -93.3% drawdown.",
              "**It depends on the window.** On US stocks, Trend + Macro Filter is second over five years and 27th over the full history; Z-Score Mean Reversion falls from fifth to 38th. Only 3 of the top 5 stay in the top 10 (rank correlation between the two windows: 0.73).",
              "**It ignores costs.** At the site's assumption of 10 basis points per unit of turnover, Connors RSI would give up 3.0% a year on US stocks against its 7.9% return, and Cross-Asset Momentum, with 1,253 trades (entries plus exits), 2.7% against 11.3%.",
              "**It is not significance.** Significance is only 10% of the weight."
            ],
            "zh": [
              "**它是相对的。**天然气近五年，50 个参与排名的策略里只有 3 个年化收益为正。最高分 86.02 给了 RSI 均值回归（MR-01），它年化 2.7%，回撤 -46.3%；持有则年化亏损 31.6%，回撤 -93.3%。",
              "**它取决于窗口。**在美股上，趋势加宏观过滤近五年排第 2，完整历史排第 27；Z-Score 均值回归从第 5 掉到第 38。前五名中只有 3 个仍在前十（两个窗口的排名相关系数：0.73）。",
              "**它不含成本。**按网站每单位换手 10 个基点的假设，Connors RSI 在美股上每年要付出 3.0%，而它的收益是 7.9%；跨资产动量交易 1,253 次（入场加离场），每年 2.7%，收益是 11.3%。",
              "**它不等于统计显著。**统计可信度在权重里只占 10%。"
            ]
          }
        ]
      },
      {
        "heading": {
          "en": "Takeaways",
          "zh": "几点结论"
        },
        "paragraphs": [
          {
            "en": [
              "The Arena Score is a weighted percentile rank: 30% quality, 25% drawdown control, 20% consistency, 15% robustness, 10% significance, within one market and window.",
              "It is close to a Sharpe ranking (1 of 59 strategies moves by more than 10 places) and far from a return ranking (7 of 59).",
              "Use it to shortlist, then check the deflated Sharpe ratio, the time in market, the trade count and a second window.",
              "With a luck-adjusted test, almost nothing clears the bar over five years: none of 525 results does."
            ],
            "zh": [
              "Arena Score 是加权百分位排名：质量 30%、回撤控制 25%、稳定性 20%、稳健性 15%、统计可信度 10%，限定在同一个市场和窗口内。",
              "它很接近夏普排名（59 个策略中 1 个名次变化超过 10 位），离收益排名较远（59 个中 7 个）。",
              "用它来初筛，再看折算夏普、持仓时间、交易次数，并换一个窗口验证。",
              "用扣除运气的检验来看，近五年几乎没有结果能过关：525 个中一个也没有。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12",
    "figure": {
      "title": {
        "en": "Arena Score components",
        "zh": "Arena Score 的组成"
      },
      "caption": {
        "en": "The score balances return and risk to avoid single metric bias.",
        "zh": "该评分在收益与风险之间取得平衡，以避免单一指标偏差。"
      },
      "svg": "<svg viewBox=\"0 0 640 240\" role=\"img\" aria-label=\"Arena score components\">\n  <rect x=\"0\" y=\"0\" width=\"640\" height=\"240\" fill=\"#f8f1e8\" />\n  <rect x=\"80\" y=\"60\" width=\"80\" height=\"120\" fill=\"#1f6f78\" />\n  <rect x=\"200\" y=\"90\" width=\"80\" height=\"90\" fill=\"#e16b3a\" />\n  <rect x=\"320\" y=\"80\" width=\"80\" height=\"100\" fill=\"#3d6e4e\" />\n  <rect x=\"440\" y=\"70\" width=\"80\" height=\"110\" fill=\"#7c7c7c\" />\n  <text x=\"90\" y=\"200\" fill=\"#5b554d\" font-size=\"12\">CAGR</text>\n  <text x=\"205\" y=\"200\" fill=\"#5b554d\" font-size=\"12\">Sharpe</text>\n  <text x=\"325\" y=\"200\" fill=\"#5b554d\" font-size=\"12\">Sortino</text>\n  <text x=\"445\" y=\"200\" fill=\"#5b554d\" font-size=\"12\">Calmar</text>\n</svg>"
    }
  },
  {
    "slug": "200-day-moving-average-rule-tested",
    "title": {
      "en": "Does the 200-Day Moving Average Rule Work? Ten Markets Tested",
      "zh": "200 日均线规则有效吗？10 个市场实测"
    },
    "summary": {
      "en": "Holding only while price is above its 200-day average had a smaller maximum drawdown than buy-and-hold in all ten markets and a higher Sharpe ratio in nine, but it trailed on return in US stocks, gold and bitcoin and switched 1,140 times in total, before costs.",
      "zh": "只在价格位于 200 日均线之上时持有，在 10 个市场里最大回撤都比买入持有小，9 个市场夏普更高；但在美股、黄金和比特币上收益落后，而且合计切换了 1,140 次（未扣交易成本）。"
    },
    "date": "2026-11-12",
    "updated": "2026-12-01",
    "readTime": "5 min read",
    "category": "Trend Following",
    "featured": true,
    "homeFeaturedOrder": 3,
    "tags": [
      "200-Day Moving Average",
      "Trend",
      "Drawdown",
      "Whipsaw"
    ],
    "sections": [
      {
        "heading": {
          "en": "The rule",
          "zh": "规则"
        },
        "paragraphs": [
          {
            "en": "The saying is that you should own a market only while its price is above its 200-day moving average and step aside when it is below. The claim checker turns this into a mechanical rule: when a day closes above the 200-day simple average, hold the market from the next day; when a day closes below it, hold cash from the next day. Cash earns nothing, there is no stop-loss, and trading costs are not included.",
            "zh": "这句老话是：价格在 200 日均线之上才持有，跌到均线之下就离场。Claim Checker 把它写成机械规则：某天收盘高于 200 日简单均线，次日起持有该市场；某天收盘低于均线，次日起持有现金。现金不计收益，没有止损，也不含交易成本。"
          },
          {
            "en": "The only variant in the claims data is the same rule with a 1% band, which needs a close more than 1% above the average to buy and more than 1% below to sell. A 10-month average variant is not in the claims data and was not tested. The site's Faber TAA (MOM-05) applies a 200-day test once a month across a four-market portfolio; it is not part of this comparison.",
            "zh": "声明数据里唯一的变体是同一规则加 1% 缓冲带：收盘高出均线 1% 以上才买入，低于均线 1% 以上才卖出。声明数据里没有 10 个月均线的变体，所以没有测试。本站的 Faber TAA（MOM-05）是每月在四个市场的组合上用 200 日均线做一次判断，不属于这次比较。"
          }
        ]
      },
      {
        "heading": {
          "en": "How it was tested",
          "zh": "怎么测的"
        },
        "paragraphs": [
          {
            "en": "The rule was run on US stocks, gold, silver, oil, natural gas, broad commodities, agriculture, EUR/USD, bitcoin and ether, using daily closes up to 2026-11-11. A position decided at the close of day t earns the return of day t+1, and the average on day t uses closes up to day t only. After the 200-day warm-up the tested periods start on 2010-10-18 for most markets, 2010-10-07 for EUR/USD, 2015-04-04 for bitcoin and 2018-05-27 for ether.",
            "zh": "规则在美股、黄金、白银、原油、天然气、综合大宗商品、农产品、欧元/美元、比特币和以太坊上运行，使用截至 2026-11-11 的日线收盘价。第 t 日收盘做出的持仓赚取第 t+1 日的收益，第 t 日的均线只用到第 t 日为止的收盘价。扣除 200 日预热期后，大多数市场的测试从 2010-10-18 开始，欧元/美元从 2010-10-07，比特币从 2015-04-04，以太坊从 2018-05-27。"
          },
          {
            "en": "The checker counts the rule as working only if it cuts the maximum drawdown by at least a quarter and improves the Sharpe ratio, in the full period and in both halves of it. The switch counts, whipsaw years and worst-stretch figures below were computed for this article from the same data and the same convention.",
            "zh": "检验器只有在规则把最大回撤至少缩小四分之一、同时夏普比率更高，并且在完整区间及前后两半都成立时，才算它有效。下文的切换次数、反复被洗出的年份和最糟阶段的数字，是为本文用同一份数据、同一套约定算出来的。"
          }
        ]
      },
      {
        "heading": {
          "en": "How to repeat the rule",
          "zh": "怎样复算这条规则"
        },
        "paragraphs": [
          {
            "en": "Use daily adjusted closes from the same market and compute the trailing mean of 200 observed closes, including the current close. Start in cash. Set the next session’s holding to 100% above the mean or 0% below it, and keep the previous holding when the close equals the mean. For the 1% band, switch in only above 101% of the average and switch out only below 99%. Apply the holding to the following close-to-close return.",
            "zh": "使用同一标的的日线复权收盘价，计入当日收盘价计算最近 200 根日线的均值。起初持有现金。价格高于均线时，下个交易日满仓，低于均线时空仓，恰好等于均线时保持原仓位。采用 1% 缓冲带的变体时，超过均线的 101% 才进场，低于 99% 才退出。用该仓位乘以下一期收盘到收盘的收益率。"
          },
          {
            "en": "Rebase both the resulting equity curve and the buy-and-hold benchmark at the same first evaluated date. Compare annualized return, maximum drawdown and Sharpe ratio over matching samples. The linked Claim Checker continues to refresh. Its latest numbers may differ from this article’s November 11, 2026 snapshot.",
            "zh": "在同一个首个评价日将资金曲线和买入持有基准设为同一起点。在相同样本上比较年化收益、最大回撤和夏普比率。下方 Claim Checker 会继续刷新，最新数值可能和本文截至 2026 年 11 月 11 日的快照不同。"
          },
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "href": "/claims/price-above-200-day-ma/",
                  "label": "Inspect the rule and latest per-market results"
                },
                {
                  "href": "/methodology/",
                  "label": "Read the data and accounting methodology"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "href": "/zh/claims/price-above-200-day-ma/",
                  "label": "查看规则与各市场的最新结果"
                },
                {
                  "href": "/zh/methodology/",
                  "label": "查看数据来源与回测计算方法"
                }
              ]
            }
          }
        ]
      },
      {
        "heading": {
          "en": "Return, drawdown and time in the market",
          "zh": "收益、回撤与在场时间"
        },
        "paragraphs": [
          {
            "en": "Against buy-and-hold over the same dates, the rule had a smaller maximum drawdown in all 10 markets, at least a quarter smaller in 7, a higher Sharpe ratio in 9 and a higher annual return in 7. It was in the market between 25% of days (natural gas) and 85% (US stocks).",
            "zh": "和同一区间的买入持有相比，规则在全部 10 个市场里最大回撤更小，其中 7 个至少小四分之一，9 个夏普更高，7 个年化收益更高。它在场内的时间占比从 25%（天然气）到 85%（美股）不等。"
          },
          {
            "en": [
              "**US stocks:** 10.6% a year against 14.3%, Sharpe 0.92 against 0.87, maximum drawdown -19.8% against -33.7%, in the market 85% of days.",
              "**Gold:** 5.4% against 6.4% a year, drawdown -33.5% against -45.6%, in the market 61% of days.",
              "**Bitcoin (from 2015-04-04):** 59.0% against 63.1% a year, drawdown -69.9% against -83.4%, in the market 61% of days.",
              "**Ether (from 2018-05-27):** 40.0% against 16.3% a year, drawdown -70.9% against -86.4%.",
              "**Agriculture:** 3.0% against 0.4% a year, drawdown -31.3% against -61.9%, in the market 47% of days.",
              "**Natural gas:** -7.2% against -23.2% a year, in the market 25% of days."
            ],
            "zh": [
              "**美股：** 年化 10.6%，买入持有 14.3%；夏普 0.92 对 0.87；最大回撤 -19.8% 对 -33.7%；85% 的交易日在场内。",
              "**黄金：** 年化 5.4%，买入持有 6.4%；回撤 -33.5% 对 -45.6%；61% 的交易日在场内。",
              "**比特币（自 2015-04-04）：** 年化 59.0%，买入持有 63.1%；回撤 -69.9% 对 -83.4%；61% 的交易日在场内。",
              "**以太坊（自 2018-05-27）：** 年化 40.0%，买入持有 16.3%；回撤 -70.9% 对 -86.4%。",
              "**农产品：** 年化 3.0%，买入持有 0.4%；回撤 -31.3% 对 -61.9%；47% 的交易日在场内。",
              "**天然气：** 年化 -7.2%，买入持有 -23.2%；25% 的交易日在场内。"
            ]
          },
          {
            "en": "The three return shortfalls are US stocks, gold and bitcoin. The rule's largest gains over buy-and-hold are in markets where holding did badly or lost money, such as natural gas and agriculture.",
            "zh": "收益落后的三个市场是美股、黄金和比特币。规则相对买入持有收获最大的，是持有本身表现很差甚至亏钱的市场，例如天然气和农产品。"
          }
        ]
      },
      {
        "heading": {
          "en": "The worst stretch for buy-and-hold",
          "zh": "买入持有最糟的一段"
        },
        "paragraphs": [
          {
            "en": "For each market, take the peak-to-trough fall that gave buy-and-hold its maximum drawdown and ask what the rule did over the same dates. In US stocks that was 2020-02-19 to 2020-03-23: buy-and-hold lost 33.7%, the rule lost 17.4%. It first went flat on 2020-02-28 and was long on only 8 of the 23 trading days.",
            "zh": "对每个市场，取让买入持有出现最大回撤的那段高点到低点，看规则在同样日期里做了什么。美股是 2020-02-19 至 2020-03-23：买入持有亏 33.7%，规则亏 17.4%。它在 2020-02-28 首次转为空仓，23 个交易日里只有 8 天持多。"
          },
          {
            "en": "EUR/USD, from 2011-04-29 to 2022-09-28, fell 35.4% for buy-and-hold against 2.3% for the rule. Broad commodities, from 2011-04-08 to 2020-04-27, fell 66.1% against 25.9%. The rule lost less than buy-and-hold in that window in all 10 markets. Bitcoin in calendar 2022 is the extreme case: the rule was in cash all year with no switches, returning 0.0% against -64.3% for buy-and-hold.",
            "zh": "欧元/美元在 2011-04-29 至 2022-09-28，买入持有跌 35.4%，规则只跌 2.3%。综合大宗商品在 2011-04-08 至 2020-04-27，买入持有跌 66.1%，规则跌 25.9%。在这个窗口里，10 个市场中规则亏得都比买入持有少。比特币 2022 自然年是极端例子：规则全年持有现金、没有切换，收益 0.0%，买入持有 -64.3%。"
          }
        ]
      },
      {
        "heading": {
          "en": "The price of switching",
          "zh": "切换的代价"
        },
        "paragraphs": [
          {
            "en": "Across the ten markets the rule changed position 1,140 times, from 46 for ether to 185 for oil. In 107 of 149 market-years (years with at least 200 days of data) it switched four or more times, and in 63 of those it earned less than buy-and-hold. These are what traders call whipsaws: a close just above the average, a close just below, and a loss each way.",
            "zh": "10 个市场合计，规则变换了 1,140 次仓位，以太坊最少 46 次，原油最多 185 次。在 149 个市场年（至少有 200 个交易日数据的年份）中，有 107 个切换了 4 次或更多，其中 63 个收益低于买入持有。这就是交易者说的反复被洗：收盘刚好在均线上方，再收到下方，每个来回都亏一点。"
          },
          {
            "en": "US stocks show it year by year. In 2011 the rule switched 12 times and returned -9.1% against +1.9%; in 2015 it switched 8 times and returned -4.4% against +1.2%. In four years (2013, 2017, 2021 and 2024) it never switched and matched buy-and-hold exactly. In 2019 and 2023 it was in and out and earned 16.6% and 15.4% against 31.2% and 26.2%. None of this includes spread, commission or slippage, which would be paid on every one of those 1,140 switches.",
            "zh": "美股逐年看最清楚。2011 年规则切换了 12 次，收益 -9.1%，买入持有 +1.9%；2015 年切换 8 次，收益 -4.4%，买入持有 +1.2%。有四年（2013、2017、2021 和 2024）一次都没切换，与买入持有完全一致。2019 年和 2023 年，它进进出出，收益是 16.6% 和 15.4%，买入持有是 31.2% 和 26.2%。以上都没有计入点差、佣金和滑点，而这 1,140 次切换每一次都要付。"
          }
        ]
      },
      {
        "heading": {
          "en": "Does a band fix it?",
          "zh": "加缓冲带能解决吗？"
        },
        "paragraphs": [
          {
            "en": "The 1% band halves the trading: 556 switches in total instead of 1,140. But the benefit shrinks too. The band version beat buy-and-hold on annual return in 6 markets instead of 7, on Sharpe in 6 instead of 9, and cut the drawdown by a quarter in 6 instead of 7. US stocks fell to 9.5% a year with Sharpe 0.83, below buy-and-hold's 0.87.",
            "zh": "1% 缓冲带把交易减半：合计 556 次切换，而不是 1,140 次。但好处也随之缩水。带缓冲的版本在年化收益上跑赢买入持有的市场有 6 个（原来是 7 个），夏普上有 6 个（原来是 9 个），把回撤缩小四分之一的有 6 个（原来是 7 个）。美股降到年化 9.5%，夏普 0.83，低于买入持有的 0.87。"
          },
          {
            "en": "By the checker's rules the plain rule is \"partly\" holding, with 3 markets clearly passing (natural gas, agriculture and EUR/USD), and the band version is \"does not hold\", with 1. A band avoids some false signals but also enters and exits later, and on these ten histories that trade-off did not pay.",
            "zh": "按检验器的规则，普通版本是“部分成立”，明确通过的市场有 3 个（天然气、农产品和欧元/美元）；缓冲带版本是“不成立”，通过 1 个。缓冲带躲开了一部分假信号，但进出场也更晚，在这 10 段历史里，这种取舍并不划算。"
          }
        ]
      },
      {
        "heading": {
          "en": "What the numbers cannot tell you",
          "zh": "这些数字说明不了什么"
        },
        "paragraphs": [
          {
            "en": "The three clear passes are all markets where buy-and-hold was poor (natural gas -23.2% a year, EUR/USD -1.4%, agriculture 0.4%). In US stocks the rule's edge is concentrated in a few episodes: in the first half of the sample (2010-10-18 to 2018-10-26) its drawdown was -17.0% against -18.6% and its Sharpe 0.91 against 0.92, essentially no difference; its drawdown advantage appears in the second half (-19.8% against -33.7%), which contains the 2020 crash.",
            "zh": "三个明确通过的，全是买入持有表现很差的市场（天然气年化 -23.2%，欧元/美元 -1.4%，农产品 0.4%）。在美股上，规则的优势集中在少数几段行情：样本前半段（2010-10-18 至 2018-10-26）它的回撤是 -17.0%，买入持有 -18.6%，夏普 0.91 对 0.92，基本没有区别；回撤上的优势出现在后半段（-19.8% 对 -33.7%），而后半段包含了 2020 年的暴跌。"
          },
          {
            "en": "Each market is one price path, with 38 entries for bitcoin and 23 for ether. Results depend on a few crash episodes, the periods start in 2010 or later, and the ten markets are not independent of one another. Everything is before costs.",
            "zh": "每个市场只是一条价格路径，比特币只有 38 次入场，以太坊 23 次。结果依赖少数几次暴跌，区间最早从 2010 年开始，十个市场之间也并不独立。所有数字均未扣成本。"
          }
        ]
      },
      {
        "heading": {
          "en": "Takeaways",
          "zh": "几点结论"
        },
        "paragraphs": [
          {
            "en": [
              "The 200-day rule's reliable effect in this test was smaller drawdowns (all 10 markets), not higher returns (7 of 10, with US stocks, gold and bitcoin behind).",
              "Its price was 1,140 switches and 63 whipsaw market-years out of 149; costs are not included.",
              "A 1% band halved the trading but lost much of the benefit, so reducing whipsaws is not free."
            ],
            "zh": [
              "在这次测试里，200 日规则可靠的作用是缩小回撤（10 个市场全部），而不是提高收益（10 个里有 7 个，美股、黄金和比特币落后）。",
              "它的代价是 1,140 次切换，以及 149 个市场年里有 63 个被反复洗出；成本尚未计入。",
              "1% 缓冲带把交易减半，却丢掉了不少好处，所以减少反复被洗并不是免费的。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12"
  },
  {
    "slug": "buy-the-dip-tested",
    "title": {
      "en": "Does Buying the Dip Work? Four Dip Rules on Ten Markets",
      "zh": "抄底有用吗？4 种抄底规则在 10 个市场的实测"
    },
    "summary": {
      "en": "After a fall of 3% or more in five days, inside an uptrend, the average 21-day return was +1.0% against +0.7% on all days (medians over nine markets, 2010-2026): higher in 8 of 9 markets but statistically clear in only one, and the worst case, US stocks on 2020-02-24, lost 24.1% over the next 21 days.",
      "zh": "在上升趋势中，5 日跌幅达到 3% 以上之后，未来 21 日的平均收益是 +1.0%，全部交易日是 +0.7%（9 个市场的中位数，2010–2026）：9 个市场中有 8 个高于平均，但统计上清晰的只有 1 个；最糟的一次是 2020-02-24 的美股，之后 21 日亏了 24.1%。"
    },
    "date": "2026-11-12",
    "readTime": "5 min read",
    "category": "Mean Reversion",
    "featured": false,
    "tags": [
      "Buy the Dip",
      "RSI",
      "Mean Reversion",
      "Event Study"
    ],
    "sections": [
      {
        "heading": {
          "en": "One saying, four ways to test it",
          "zh": "一句老话，四种测法"
        },
        "paragraphs": [
          {
            "en": "\"Buy the dip\" has no single definition, so the claim checker tests several. The main one is a fall of 3% or more over five trading days while the close is still above its 200-day average. Three related sayings are tested alongside it: three down closes in a row, RSI(14) below 30, and a 20-day fall of 10% or more below the 200-day average (the \"falling knife\"). A fifth idea, buying when the drawdown from the peak reaches -20%, was also run.",
            "zh": "“抄底”没有统一的定义，所以 Claim Checker 测了几种。主要的一种是：收盘价仍在 200 日均线之上，5 个交易日内下跌 3% 以上。另外三句相关的说法一起测试：连续三天收跌、RSI(14) 低于 30，以及 20 日跌幅达到 10% 以上且在 200 日均线之下（“接飞刀”）。还跑了第五种思路：从高点回撤达到 -20% 时买入。"
          },
          {
            "en": "Each is an event study on ten markets: US stocks, gold, silver, oil, natural gas, broad commodities, agriculture, EUR/USD, bitcoin and ether. Daily closes run from 2010-01-04 to 2026-11-11, with bitcoin from 2014-09-17 and ether from 2017-11-09. Everything is measured before trading costs.",
            "zh": "每一种都是在 10 个市场上做事件研究：美股、黄金、白银、原油、天然气、综合大宗商品、农产品、欧元/美元、比特币和以太坊。日线收盘价从 2010-01-04 到 2026-11-11，比特币从 2014-09-17 开始，以太坊从 2017-11-09 开始。所有结果均未扣交易成本。"
          }
        ]
      },
      {
        "heading": {
          "en": "The main test",
          "zh": "主要测试"
        },
        "paragraphs": [
          {
            "en": "When the signal appears at a close, the test records the return over the next 21 trading days. Events must be at least 21 trading days apart, so that one slump is not counted many times, and the result is compared with the average 21-day return of the same market on all days. That comparison matters: it removes the fact that most of these markets rose over the period.",
            "zh": "信号在某天收盘出现后，记录接下来 21 个交易日的收益。事件之间至少间隔 21 个交易日，避免同一轮下跌被重复计算，然后与同一市场所有交易日的平均 21 日收益比较。这个比较很重要，因为它剔除了这些市场在样本期内大多上涨这一事实。"
          },
          {
            "en": "Across the nine markets with enough events (436 events in total), the median 21-day return after the signal was +1.0% against +0.7% on all days. It was above the market's own average in 8 of 9 markets, and statistically clear, with at least 20 events and the same sign in both halves of the history, in 1.",
            "zh": "在事件足够多的 9 个市场（共 436 次事件）中，信号之后 21 日收益的中位数是 +1.0%，全部交易日是 +0.7%。高于本市场自身平均的有 8 个，统计上清晰（至少 20 次事件，且前后两半历史方向一致）的有 1 个。"
          },
          {
            "en": [
              "**US stocks (38 events):** +2.1% against +1.2%; 71% of events positive against 69% of all windows.",
              "**Broad commodities (39 events):** +2.1% against +0.4%, 74% positive against 54%. This is the one clear result.",
              "**Bitcoin (82 events) and ether (56 events):** +5.1% against +4.0% and +4.4% against +3.6%.",
              "**Silver (56 events) and oil (60 events):** no different from usual, +0.9% against +0.9% and +0.3% against +0.3%.",
              "**Agriculture (24 events):** +0.1% against +0.2%, the only market below its average."
            ],
            "zh": [
              "**美股（38 次事件）：** +2.1%，全部交易日 +1.2%；71% 的事件为正，全部窗口为 69%。",
              "**综合大宗商品（39 次事件）：** +2.1%，全部交易日 +0.4%；74% 为正，全部为 54%。这是唯一清晰的结果。",
              "**比特币（82 次事件）和以太坊（56 次事件）：** 分别为 +5.1% 对 +4.0%，以及 +4.4% 对 +3.6%。",
              "**白银（56 次事件）和原油（60 次事件）：** 与平时没有区别，分别为 +0.9% 对 +0.9% 和 +0.3% 对 +0.3%。",
              "**农产品（24 次事件）：** +0.1% 对 +0.2%，是唯一低于自身平均的市场。"
            ]
          },
          {
            "en": "EUR/USD had only 4 events and could not be judged.",
            "zh": "欧元/美元只有 4 次事件，无法判断。"
          }
        ]
      },
      {
        "heading": {
          "en": "The same fall below the 200-day average",
          "zh": "同样的下跌，但在 200 日均线之下"
        },
        "paragraphs": [
          {
            "en": "The same 3% five-day fall, but with the close below the 200-day average, looks very different. Across 10 markets and 609 events the median was +0.4% against +0.5% on all days; it was above the market's average in 4 markets and below in 6, with none clear and stable. For crypto the gap was large: bitcoin +1.7% against +4.0% (68 events) and ether +0.5% against +3.6% (62 events).",
            "zh": "同样是 5 日跌 3%，但收盘在 200 日均线之下，结果就很不一样。10 个市场、609 次事件，中位数是 +0.4%，全部交易日是 +0.5%；高于自身平均的有 4 个市场，低于的有 6 个，没有一个清晰且稳定。加密货币的差距很大：比特币 +1.7% 对 +4.0%（68 次事件），以太坊 +0.5% 对 +3.6%（62 次事件）。"
          },
          {
            "en": "EUR/USD was the exception, +1.3% against -0.1% with a t-statistic of 2.72 over 17 events, but it did not hold in both halves of the history, so the checker does not count it. The trend filter is doing some work, though a sample of this size cannot say how much.",
            "zh": "欧元/美元是例外：+1.3% 对 -0.1%，17 次事件，t 值 2.72，但它在前后两半历史中没有同时成立，所以检验器不计入。趋势过滤确实起了一些作用，但这个样本量说不清作用有多大。"
          }
        ]
      },
      {
        "heading": {
          "en": "Three other dip rules",
          "zh": "另外三种抄底规则"
        },
        "paragraphs": [
          {
            "en": "**Three down closes in a row,** measured over the next 3 days (2,580 events, ten markets): the median was 0.0% against +0.1% on all days, above usual in only 3 markets. In gold (234 events) and silver (230 events) the result was clearly worse than usual, at -0.1% and -0.4% against +0.1% for both.",
            "zh": "**连续三天收跌**，看之后 3 天（10 个市场共 2,580 次事件）：中位数是 0.0%，全部交易日是 +0.1%，只有 3 个市场高于平时。黄金（234 次事件）和白银（230 次事件）明显比平时更差，分别是 -0.1% 和 -0.4%，而两者的全部交易日均值都是 +0.1%。"
          },
          {
            "en": "**RSI(14) below 30,** measured over 10 days (441 events): the median was +0.1% against +0.2%, split 5 markets above and 5 below. US stocks looked good at +1.9% against +0.6% (22 events), bitcoin too at +3.4% against +1.8% (48 events), but oil was -2.1% against +0.1% (55 events) and ether -2.1% against +1.6% (32 events). Nothing was clear.",
            "zh": "**RSI(14) 低于 30**，看之后 10 天（441 次事件）：中位数 +0.1%，全部交易日 +0.2%，5 个市场高于、5 个低于。美股看上去不错，+1.9% 对 +0.6%（22 次事件），比特币也是，+3.4% 对 +1.8%（48 次事件）；但原油是 -2.1% 对 +0.1%（55 次事件），以太坊是 -2.1% 对 +1.6%（32 次事件）。没有一个清晰的结果。"
          },
          {
            "en": "**The falling knife** (a 20-day fall of 10% or more below the 200-day average, 21-day return) is the opposite saying. Across the six markets with enough events (253 events) the median was -0.7% against +0.7%, lower than usual in 5 of 6, but none clear. Ether was -1.0% against +3.6% (46 events). Buying when the drawdown reached -20% produced at most 9 events in any market, too few to judge.",
            "zh": "**接飞刀**（20 日跌幅达到 10% 以上且在 200 日均线之下，看 21 日收益）是相反的说法。事件足够的 6 个市场（253 次事件）中位数是 -0.7%，全部交易日是 +0.7%，6 个中有 5 个低于平时，但没有一个清晰。以太坊是 -1.0% 对 +3.6%（46 次事件）。回撤达到 -20% 时买入，任何市场最多只有 9 次事件，太少，无法判断。"
          }
        ]
      },
      {
        "heading": {
          "en": "The worst stretches for dip buyers",
          "zh": "抄底者最糟的阶段"
        },
        "paragraphs": [
          {
            "en": "Averages hide the bad cases. The largest loss after a signal in US stocks came on 2020-02-24, the first dip signal of the pandemic fall, which was followed by -24.1% over 21 trading days, while the market fell 33.7% from 2020-02-19 to 2020-03-23. The next three signals in 2020 returned +5.2%, +2.7% and +11.3%.",
            "zh": "平均数会掩盖坏的情况。美股信号之后亏损最大的一次出现在 2020-02-24，是疫情下跌中的第一个抄底信号，之后 21 个交易日亏了 24.1%，而市场在 2020-02-19 至 2020-03-23 总共跌了 33.7%。2020 年接下来的三个信号分别是 +5.2%、+2.7% 和 +11.3%。"
          },
          {
            "en": "Bitcoin's worst event was 2020-02-26, at -40.6%. Averaged over each market's five worst events, the next 21 days lost 26.9% in bitcoin, 27.4% in ether, 23.4% in natural gas (worst: -31.9% on 2022-05-31) and 8.8% in US stocks. The share of events followed by a loss was 29% in US stocks and 26% in broad commodities, but 53% in oil, 54% in agriculture and 57% in natural gas.",
            "zh": "比特币最糟的一次是 2020-02-26，-40.6%。把每个市场最差的五次事件取平均，之后 21 天比特币亏 26.9%，以太坊亏 27.4%，天然气亏 23.4%（最差一次是 2022-05-31 的 -31.9%），美股亏 8.8%。信号之后出现亏损的事件占比，美股是 29%，综合大宗商品是 26%，而原油是 53%，农产品 54%，天然气 57%。"
          }
        ]
      },
      {
        "heading": {
          "en": "A dip-buying strategy on the site",
          "zh": "本站的一个抄底策略"
        },
        "paragraphs": [
          {
            "en": "The nearest site strategy is RSI Mean Reversion (MR-01). Its code holds the market only on days when the 14-day RSI, calculated with simple averages, is below 30; it does not wait for RSI to recover. Over the full stored history, which for US stocks starts in 2010, it was in the market between 4.6% of days (US stocks) and 16.1% (natural gas). Its Sharpe ratio was above buy-and-hold in only 2 of 10 markets, natural gas and agriculture.",
            "zh": "本站最接近的策略是 RSI Mean Reversion（MR-01）。它的代码只在 14 日 RSI（用简单平均计算）低于 30 的那些天持有，并不会等 RSI 回升再离场。在完整的存档历史（美股从 2010 年开始）中，它在场内的天数占比从 4.6%（美股）到 16.1%（天然气）。它的夏普只在 10 个市场中的 2 个高于买入持有：天然气和农产品。"
          },
          {
            "en": "In US stocks it earned 3.5% a year against 13.9% for buy-and-hold, with a maximum drawdown of -12.3% against -33.7%. Mostly sitting in cash lowers risk, but it also gives up the return of a market that mostly rose.",
            "zh": "在美股上，它年化 3.5%，买入持有 13.9%，最大回撤 -12.3% 对 -33.7%。大部分时间持有现金降低了风险，但也放弃了一个大多数时间在上涨的市场的收益。"
          }
        ]
      },
      {
        "heading": {
          "en": "What the numbers cannot tell you",
          "zh": "这些数字说明不了什么"
        },
        "paragraphs": [
          {
            "en": "The main test and the falling-knife test are rated \"partly\" by the checker, the three-down-days and RSI tests \"does not hold\", and the -20% drawdown test is too small to judge. One clear result among nine markets is within what chance can produce when this many tests are run. The period 2010-2026 includes long rises in US stocks, crypto and gold, which flatters any rule that buys.",
            "zh": "检验器把主要测试和“接飞刀”测试评为“部分成立”，连续三天收跌和 RSI 两项评为“不成立”，-20% 回撤那项样本太小，无法判断。测试这么多次，9 个市场里出现 1 个清晰的结果，在偶然可以产生的范围内。2010–2026 这段时间里美股、加密货币和黄金都有长期上涨，这会让任何买入规则看起来更好。"
          },
          {
            "en": "Events from one slump are not independent. The 2020 and 2022 sell-offs account for several of the worst outcomes. All figures are before costs, and the \"dip\" is defined at the close, so no intraday entry is assumed.",
            "zh": "同一轮下跌里的事件并不独立。2020 年和 2022 年的下跌贡献了好几个最糟的结果。所有数字均未扣成本，“抄底”以收盘价定义，不假设盘中入场。"
          }
        ]
      },
      {
        "heading": {
          "en": "Takeaways",
          "zh": "几点结论"
        },
        "paragraphs": [
          {
            "en": [
              "A 3% five-day fall in an uptrend was followed by a slightly better-than-usual month in 8 of 9 markets (+1.0% against +0.7% median), but only broad commodities were clear.",
              "The same fall below the 200-day average, three down closes in a row and RSI below 30 did not beat the usual return.",
              "The worst outcomes were large (-24.1% in US stocks, -40.6% in bitcoin), so the average is a poor guide to a single trade."
            ],
            "zh": [
              "上升趋势中 5 日跌 3%，之后一个月比平时略好的有 9 个市场中的 8 个（中位数 +1.0% 对 +0.7%），但只有综合大宗商品是清晰的。",
              "在 200 日均线之下的同样下跌、连续三天收跌和 RSI 低于 30，都没有跑赢平时的收益。",
              "最糟的结果很大（美股 -24.1%，比特币 -40.6%），所以平均数不能当作单笔交易的参考。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12"
  },
  {
    "slug": "covid-crash-2020-strategies-replayed",
    "title": {
      "en": "How Did 61 Strategies Handle the 2020 COVID Crash on US Stocks?",
      "zh": "61 个策略如何度过 2020 年新冠暴跌？美股回放"
    },
    "summary": {
      "en": "In the site's replay of 19 February to 23 March 2020, US stocks (SPY) fell 33.7%. Only 3 of 61 strategies made money, though 58 did better than buy-and-hold, but 38 were flat at the low and just 3 recaptured half of the 39.9% rebound that followed.",
      "zh": "在站内对 2020 年 2 月 19 日到 3 月 23 日的回放中，美股（SPY）下跌 33.7%。61 个策略里只有 3 个赚钱，58 个表现好于买入持有，但低点时有 38 个空仓，只有 3 个抓到了随后 39.9% 反弹的一半以上。"
    },
    "date": "2026-11-12",
    "readTime": "6 min read",
    "category": "Market Study",
    "featured": false,
    "tags": [
      "COVID Crash",
      "Drawdown",
      "Event Study",
      "Trend Following"
    ],
    "sections": [
      {
        "heading": {
          "en": "The question and the window",
          "zh": "问题与时间窗口"
        },
        "paragraphs": [
          {
            "en": "The site's event library defines the COVID-19 crash as a decline in SPY from 19 February to 23 March 2020. The data confirm the dates exactly: SPY fell 33.7% in 23 trading days, and its worst single day, 16 March, was -10.9%, the 18th trading day after the peak. The first close 10% below the peak came on 27 February, only 6 trading days in.",
            "zh": "站内事件库把新冠暴跌定义为 SPY 从 2020 年 2 月 19 日到 3 月 23 日的下跌。数据验证了这两个日期：SPY 在 23 个交易日里下跌 33.7%，单日最大跌幅出现在 3 月 16 日，为 -10.9%，是高点之后的第 18 个交易日。收盘价第一次比高点低 10% 是 2 月 27 日，只过了 6 个交易日。"
          },
          {
            "en": "This article replays every strategy with SPY history over that window and asks four things: how many were already out before the worst of it, how deep each family's drawdown was, who was back in for the rebound, and what the same dates look like on gold and bitcoin. Results are walk-forward backtests on daily data, before trading costs. The November 12 replay excluded COMBO-03 because that version used future bars. This article retains the original 61-strategy SPY sample and its results.",
            "zh": "本文把有 SPY 历史的所有策略放进这个窗口回放，回答四个问题：有多少策略在最糟的阶段之前已经离场，各类策略的回撤有多深，谁在反弹时重新入场，以及同一时间窗口放到黄金和比特币上是什么样子。结果来自日线数据的滚动前推回测，未计交易成本。11 月 12 日的回放排除了当时使用未来行情的 COMBO-03。本文保留原先的 61 个 SPY 策略样本及其结果。"
          }
        ]
      },
      {
        "heading": {
          "en": "How the replay is measured",
          "zh": "回放是怎么衡量的"
        },
        "paragraphs": [
          {
            "en": "A strategy's return over the window is the change in its equity curve from the first to the last day. \"In the market going in\" is inferred, not recorded: the strategy's equity moved on at least one of the last three sessions up to the window start. \"Rebound\" means the 63 trading days after the low, the same window the site's event pages use. Families come from the strategy tags, and a strategy is counted in the first family that matches, in the order trend, momentum, mean reversion, volatility, other.",
            "zh": "策略在窗口内的收益，是净值曲线从第一天到最后一天的变化。“起点时在场内”是推断出来的，不是记录：窗口起点之前最近三个交易日里，策略净值至少动过一次。“反弹”指低点之后的 63 个交易日，与站内事件页使用的窗口相同。策略类别来自策略标签，按趋势、动量、均值回归、波动率、其他的顺序，归入第一个匹配的类别。"
          },
          {
            "en": "I added two checkpoints with the same in-the-market test: the first close 10% below the peak (27 February) and the close before the worst day (13 March). Everything below is one event on one market, so treat it as a case study, not a statistical result.",
            "zh": "我另外加了两个检查点，用同样的在场判断：收盘价第一次比高点低 10% 的那天（2 月 27 日），以及单日最大跌幅前一天的收盘（3 月 13 日）。以下全部是一个市场上的一次事件，应当当作个案研究，而不是统计结论。"
          }
        ]
      },
      {
        "heading": {
          "en": "Who was already out",
          "zh": "谁已经离场"
        },
        "paragraphs": [
          {
            "en": "Going in, 37 of the 61 strategies were in the market and 24 were out or flat. By the 27 February checkpoint, 25 were out, and 16 of the 37 that started in had already left. By 13 March, the close before the worst day, 30 were out and 22 of the original 37 had left.",
            "zh": "起点时，61 个策略里 37 个在场内，24 个空仓或离场。到 2 月 27 日这个检查点，25 个已离场，起点在场内的 37 个里有 16 个已经走了。到 3 月 13 日，也就是最大单日跌幅的前一天，30 个离场，原来的 37 个里有 22 个已经走了。"
          },
          {
            "en": "The outcome was lopsided. 58 of 61 did better than SPY's 33.7% fall, the median strategy lost 7.6%, and its median drawdown inside the window was 8.7%. 26 strategies lost less than 5% or gained. Three finished with a gain: Linear Regression Channel (TREND-14, +33.9%), Crisis Alpha (TAIL-01, +25.7%), which in the code is short-only in high volatility, and Connors RSI (MR-16, +9.4%). Three more ended exactly flat: ADX Trend Filter (ADX-01), Elder Triple Screen (TREND-19) and Hurst-Filtered Mean Reversion (MR-07). The last of these computes no Hurst exponent, only a z-score with a low-volatility filter. At the other end, 17 lost more than 20%, and the worst, CCI Mean Reversion (MR-05), lost 35.4%, slightly more than SPY itself.",
            "zh": "结果高度不均。61 个里有 58 个表现好于 SPY 的 33.7% 跌幅，中位数策略亏 7.6%，窗口内的回撤中位数是 8.7%。26 个策略亏损不到 5% 或者赚了钱。有三个策略收益为正：线性回归通道（Linear Regression Channel，TREND-14，+33.9%）、Crisis Alpha（TAIL-01，+25.7%，代码里只在高波动时做空），以及 Connors RSI（MR-16，+9.4%）。另外三个收益恰好为零：ADX Trend Filter（ADX-01）、Elder Triple Screen（TREND-19）和 Hurst-Filtered Mean Reversion（MR-07）。最后这个策略并不计算 Hurst 指数，只是 z-score 加低波动率过滤。另一端，17 个亏损超过 20%，最差的 CCI Mean Reversion（MR-05）亏了 35.4%，比 SPY 本身还略多。"
          }
        ]
      },
      {
        "heading": {
          "en": "How deep each family fell",
          "zh": "各类策略的回撤有多深"
        },
        "paragraphs": [
          {
            "en": "Median window return and median drawdown inside the window, with the number of strategies in each family:",
            "zh": "各类别的窗口收益中位数和窗口内回撤中位数，括号里是该类的策略数量："
          },
          {
            "en": [
              "Trend (24 strategies): -4.7% and -6.1%; 4 were out going in; worst drawdown -33.7%.",
              "Volatility (6): -6.7% and -6.7%; 2 out going in.",
              "Other, including regime and tail-risk rules (12): -8.3% and -13.5%; 3 out going in.",
              "Momentum (4): -12.1% and -14.5%; 1 out going in.",
              "Mean reversion (15): -18.3% and -19.6%; 14 out going in; worst drawdown -35.4%."
            ],
            "zh": [
              "趋势（24 个）：-4.7% 和 -6.1%；起点时有 4 个在场外；最差回撤 -33.7%。",
              "波动率（6 个）：-6.7% 和 -6.7%；起点时 2 个在场外。",
              "其他，包括状态识别和尾部风险规则（12 个）：-8.3% 和 -13.5%；起点时 3 个在场外。",
              "动量（4 个）：-12.1% 和 -14.5%；起点时 1 个在场外。",
              "均值回归（15 个）：-18.3% 和 -19.6%；起点时 14 个在场外；最差回撤 -35.4%。"
            ]
          },
          {
            "en": "Two things stand out. Trend strategies were mostly in on 19 February (20 of 24) yet lost the least: 15 of those 20 had left by 13 March. Mean reversion shows the opposite pattern. 14 of 15 were out at the start, yet this family lost the most, and 9 of 15 were holding at the low. Being out going in did not protect them: with 9 of 15 holding at the low, their entries evidently triggered during the fall.",
            "zh": "有两点值得注意。趋势策略在 2 月 19 日大多在场内（24 个里 20 个），亏得却最少：这 20 个里有 15 个在 3 月 13 日之前已经离场。均值回归正好相反：15 个里 14 个起点时在场外，这一类却亏得最多，低点时还有 9 个持仓。起点时在场外并没有保护它们：低点时 15 个里有 9 个持仓，说明它们的入场信号显然是在下跌过程中触发的。"
          }
        ]
      },
      {
        "heading": {
          "en": "Who re-entered in time",
          "zh": "谁赶上了反弹"
        },
        "paragraphs": [
          {
            "en": "At the low, 23 strategies were in the market and 38 were flat. By 10 sessions later, 8 of the 38 had re-entered; by 21 sessions, 20 had, and 18 were still flat. Over the next 63 sessions, the median of those that re-entered by 21 sessions gained 9.8%, the median of those still flat gained 0.0%, and the median of those already holding at the low gained 12.2%. SPY gained 39.9%.",
            "zh": "低点时，23 个策略在场内，38 个空仓。10 个交易日后，这 38 个里有 8 个重新入场；21 个交易日后有 20 个，仍有 18 个空仓。之后的 63 个交易日里，21 个交易日内重新入场的策略收益中位数是 9.8%，仍然空仓的是 0.0%，低点时就持仓的是 12.2%。SPY 涨了 39.9%。"
          },
          {
            "en": "So nobody caught the rebound. 3 strategies captured at least half of it (Kalman Filter Mean Reversion MR-03, Monthly Seasonality SEAS-01 and Triple Moving Average TREND-13), and two of those, SEAS-01 and TREND-13, had lost 33.7% on the way down, the same as SPY, so they had effectively stayed fully invested. 24 captured between a quarter and a half, and 34 captured under a quarter, including 8 that made exactly nothing and 7 that lost money. Only 1 beat the market's rebound. The trend family had 1 of 24 above half and 15 under a quarter.",
            "zh": "所以没有人真正抓住这轮反弹。只有 3 个策略抓到了至少一半（Kalman Filter Mean Reversion MR-03、Monthly Seasonality SEAS-01 和 Triple Moving Average TREND-13），其中 SEAS-01 和 TREND-13 下跌时已经亏了 33.7%，与 SPY 相同，等于一直满仓。24 个抓到四分之一到一半，34 个不到四分之一，其中 8 个一分没赚，7 个还亏了钱。只有 1 个跑赢了市场的反弹。趋势类 24 个里 1 个超过一半，15 个不到四分之一。"
          },
          {
            "en": "The two best crash performers paid for it: TREND-14 went from +33.9% to -16.4% in the 63 sessions after the low, and TAIL-01 from +25.7% to -27.9%. Measured from the peak to 63 sessions after the low, SPY was down 7.2%; 38 of 61 strategies beat that, with a median of -3.0%.",
            "zh": "两个危机期间表现最好的策略付出了代价：TREND-14 在低点后的 63 个交易日里从 +33.9% 变成 -16.4%，TAIL-01 从 +25.7% 变成 -27.9%。从高点算到低点后 63 个交易日，SPY 是 -7.2%；61 个策略里 38 个比这个好，中位数是 -3.0%。"
          }
        ]
      },
      {
        "heading": {
          "en": "The same replay on gold and bitcoin",
          "zh": "同样的回放放到黄金和比特币上"
        },
        "paragraphs": [
          {
            "en": "Same calendar dates, 55 strategies on each market (COMBO-03 again excluded).",
            "zh": "日期相同，每个市场 55 个策略（同样排除 COMBO-03）。"
          },
          {
            "en": "Gold fell only 3.6% over the window, though its drawdown inside it reached 12.5%, and it rose 12.8% over the next 63 sessions. 34 strategies were in going in and 21 out. 13 made money, the median lost 3.6%, nobody lost more than 8.7%, and only 29 of 55 lost less than buy-and-hold. The trend family's median was -6.1%, worse than gold itself, while mean reversion's median was +1.1% with 13 of 14 out at the start. 23 of 34 flat-at-the-low strategies re-entered within 21 sessions; 18 of 55 captured half or more of gold's rebound, and 3 beat it.",
            "zh": "黄金在窗口内只跌了 3.6%，不过窗口内的回撤达到 12.5%，之后 63 个交易日上涨 12.8%。起点时 34 个策略在场内，21 个在场外。13 个赚了钱，中位数亏 3.6%，没有人亏超过 8.7%，55 个里只有 29 个亏得比买入持有少。趋势类的中位数是 -6.1%，比黄金本身还差；均值回归类的中位数是 +1.1%，起点时 14 个里有 13 个在场外。低点时空仓的 34 个里有 23 个在 21 个交易日内重新入场；55 个里有 18 个抓到了黄金反弹的一半以上，3 个跑赢了反弹。"
          },
          {
            "en": "Bitcoin fell 33.4% over the window with a drawdown inside it of 49.9%, then rose 38.8% over the next 63 sessions. 31 were in going in and 24 out; only 22 were in before SPY's worst day. 7 made money (TREND-14 +24.0%, Volatility Regime Strategy VOL-13 +23.4%, TAIL-01 +18.8% led), the median lost 5.8%, 16 lost more than 20% and the worst lost 40.8%. Mean reversion again fared worst (median -24.7%, 11 of 14 out going in). Re-entry mattered more here: the 11 of 30 flat-at-the-low strategies that re-entered within 21 sessions gained a median 22.1% afterwards, against 0.0% for those still flat. 14 of 55 captured half or more of the rebound and none beat it.",
            "zh": "比特币在窗口内下跌 33.4%，窗口内的回撤达 49.9%，随后 63 个交易日上涨 38.8%。起点时 31 个在场内，24 个在场外；SPY 最大单日跌幅之前只有 22 个在场内。7 个赚了钱（TREND-14 +24.0%、Volatility Regime Strategy VOL-13 +23.4%、TAIL-01 +18.8% 居前），中位数亏 5.8%，16 个亏超过 20%，最差的亏了 40.8%。均值回归类再次表现最差（中位数 -24.7%，14 个里 11 个起点时在场外）。这里重新入场更重要：低点时空仓的 30 个里，21 个交易日内重新入场的 11 个，之后的收益中位数是 22.1%，仍然空仓的是 0.0%。55 个里 14 个抓到了反弹的一半以上，没有一个跑赢反弹。"
          }
        ]
      },
      {
        "heading": {
          "en": "What the numbers cannot tell you",
          "zh": "这些数字说明不了什么"
        },
        "paragraphs": [
          {
            "en": "This is one event on one set of dates, set by the site rather than chosen by each strategy. A different start, a few days earlier or later, would change which strategies count as in the market. The in-the-market test is inferred from equity moves, and a strategy that holds a position that happens not to move would be misread. Family medians hide wide ranges inside families: the trend family contains both the best result and several that lost the full 33.7%. And the replay uses walk-forward results with no trading costs.",
            "zh": "这只是一个事件、一组日期，而且日期由站内设定，而不是每个策略自己选的。起点早几天或晚几天，就会改变哪些策略算在场内。“在场”是靠净值变化推断的，持仓但净值恰好没有变动的策略会被误判。类别中位数掩盖了类内的巨大差异：趋势类里既有最好的结果，也有几个亏了整整 33.7% 的。另外，回放用的是滚动前推结果，不含交易成本。"
          }
        ]
      },
      {
        "heading": {
          "en": "Takeaways",
          "zh": "要点"
        },
        "paragraphs": [
          {
            "en": [
              "On SPY, 58 of 61 strategies did better than buy-and-hold in the window, but only 3 gained and median loss was 7.6%.",
              "Family matters: trend lost a median 4.7%, mean reversion 18.3%, even though 14 of 15 mean-reversion strategies were out at the start.",
              "Leaving early cost the rebound: 38 strategies were flat at the low, and only 3 recaptured half of the 39.9% bounce.",
              "The best crash results were followed by the worst rebounds (TREND-14, TAIL-01).",
              "On gold the same rules protected less than on stocks (29 of 55 beat buy-and-hold); on bitcoin the drawdown inside the window was 49.9%, deeper than the 33.4% end-to-end figure."
            ],
            "zh": [
              "在 SPY 上，61 个策略里 58 个窗口内表现好于买入持有，但只有 3 个赚钱，亏损中位数是 7.6%。",
              "类别差异很大：趋势类中位数亏 4.7%，均值回归类亏 18.3%，尽管 15 个均值回归策略里 14 个起点时在场外。",
              "提前离场损失了反弹：低点时 38 个策略空仓，只有 3 个抓到了 39.9% 反弹的一半。",
              "危机中最好的结果之后是最差的反弹表现（TREND-14、TAIL-01）。",
              "在黄金上，同样的规则保护更少（55 个里 29 个跑赢买入持有）；在比特币上，窗口内回撤达 49.9%，比首尾 33.4% 的跌幅更深。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12"
  },
  {
    "slug": "famous-portfolios-replicated",
    "title": {
      "en": "60/40, All Weather, Dual Momentum: 22 Famous Rules Replicated",
      "zh": "60/40、全天候、双动量：22 个著名组合与规则的复刻"
    },
    "summary": {
      "en": "Replicated on the site's markets since 2010, the best return per unit of drawdown among the 22 famous portfolios and rules came from a Stage 2 trend rule (0.89), but without its bitcoin slot it falls to 0.39. The fixed-weight 60/40-style, All Weather-style and 90/10 mixes all landed at 0.41 to 0.42, the same as holding SPY.",
      "zh": "把 22 个著名组合与规则放到站内的市场上，从 2010 年起复刻，每单位回撤换来的收益最高的是一个 Stage 2 趋势规则（0.89），但去掉它的比特币仓位后降到 0.39。60/40 式、全天候式和 90/10 式的固定权重组合都落在 0.41 到 0.42，与持有 SPY 相同。"
    },
    "date": "2026-11-12",
    "readTime": "6 min read",
    "category": "Market Study",
    "featured": false,
    "tags": [
      "Asset Allocation",
      "60/40",
      "All Weather",
      "Dual Momentum"
    ],
    "sections": [
      {
        "heading": {
          "en": "The question",
          "zh": "问题"
        },
        "paragraphs": [
          {
            "en": "Famous portfolios are usually quoted with their original ingredients: bonds, futures, stock selection, leverage. The site only trades ten markets (SPY, gold, silver, oil, natural gas, broad commodities, agriculture, EUR/USD, bitcoin, ether) and has no bond market. So what do these portfolios look like once they are rebuilt from what is available?",
            "zh": "著名组合通常连同原始成分一起被引用：债券、期货、选股、杠杆。站内只交易十个市场（SPY、黄金、白银、原油、天然气、综合大宗商品、农产品、欧元/美元、比特币、以太坊），没有债券市场。那么，用现有材料重建之后，这些组合会是什么样子？"
          },
          {
            "en": "The site's data file defines 22 of them. Each is run as a fixed-weight allocation or as a daily rule on SPY or on several markets, before trading costs, with positions decided at the close earning the next day's return. The fixed-weight mixes built on SPY start on 4 January 2010 (16.9 years, 4,241 days); the rule sets start when their first signal is valid, from 2010 to April 2015. Results run to 11 November 2026.",
            "zh": "站内的数据文件定义了其中 22 个。每个要么按固定权重配置，要么按每日规则运行在 SPY 或多个市场上，未计交易成本，收盘时决定的仓位获得次日收益。以 SPY 为基础的固定权重组合从 2010 年 1 月 4 日开始（16.9 年，4,241 个交易日）；规则类组合从第一个有效信号开始，起点在 2010 年到 2015 年 4 月之间。结果截至 2026 年 11 月 11 日。"
          }
        ]
      },
      {
        "heading": {
          "en": "How each was adapted",
          "zh": "各自是怎么改造的"
        },
        "paragraphs": [
          {
            "en": "The site labels every replication. Five are \"full\": Connors RSI(2) (the site's RSI(2) pullback rule on SPY), a 100% SPY buy-and-hold, bitcoin buy-and-hold, the Halloween rule (SPY from the end of October to the end of April, cash otherwise) and a turn-of-the-month rule. Fourteen are \"adapted\": 60/40, All Weather, Permanent Portfolio, Golden Butterfly, Buffett 90/10, Faber's 10-month rule, a one-leg dual momentum, both Turtle systems, O'Neil's new-high rule, Weinstein's Stage 2, Clenow's trend rule, 12-month time-series momentum and 10% volatility targeting. Three are \"interpretation\", meaning the site's own reading of a loosely specified method: Livermore, a 200-day average attributed to Paul Tudor Jones, and the Mayer multiple on bitcoin.",
            "zh": "站内给每个复刻都打了标签。5 个是“完整”（full）：Connors RSI(2)（站内在 SPY 上的 RSI(2) 回撤规则）、100% SPY 买入持有、比特币买入持有、万圣节规则（10 月底到次年 4 月底持有 SPY，其余时间持有现金）以及月初月末规则。14 个是“改造”（adapted）：60/40、全天候、永久组合、金蝴蝶、巴菲特 90/10、Faber 的 10 个月规则、单腿双动量、两个海龟系统、O'Neil 的新高规则、Weinstein 的 Stage 2、Clenow 的趋势规则、12 个月时间序列动量和 10% 目标波动率。3 个是“解读”（interpretation），指站内对说法含糊的方法所做的自己的理解：Livermore、归于 Paul Tudor Jones 的 200 日均线规则，以及比特币的 Mayer 倍数。"
          },
          {
            "en": "All descriptions are as defined on the site. Two kinds of adaptation matter most. First, bonds become cash earning 0%: 40% of the 60/40 mix, 55% of All Weather, 50% of Permanent Portfolio, 40% of Golden Butterfly and 10% of Buffett 90/10. Second, futures strategies are rebuilt on ten ETF, FX and crypto markets with long-only positions and a fixed slot per market, instead of volatility-based sizing.",
            "zh": "所有描述都以站内的定义为准。最重要的改造有两类。第一，债券换成收益为 0% 的现金：60/40 里占 40%，全天候占 55%，永久组合占 50%，金蝴蝶占 40%，巴菲特 90/10 占 10%。第二，期货策略被重建到十个 ETF、外汇和加密市场上，只做多，每个市场固定一份仓位，而不是按波动率定仓。"
          }
        ]
      },
      {
        "heading": {
          "en": "The fixed-weight mixes",
          "zh": "固定权重组合"
        },
        "paragraphs": [
          {
            "en": "Each is rebalanced at the last close of every year; figures are annualised return (CAGR), volatility, maximum drawdown and worst calendar year, 2010 to 2026, with 16 full years:",
            "zh": "每个组合在每年最后一个交易日收盘时再平衡；数字依次是年化收益（CAGR）、波动率、最大回撤和最差日历年，区间 2010 到 2026 年，共 16 个完整年份："
          },
          {
            "en": [
              "60/40-style (60% SPY, 40% cash): 8.5%, 10.1%, -20.6%, -10.9%.",
              "All Weather-style (30% SPY, 7.5% gold, 7.5% broad commodities, 55% cash): 5.3%, 5.9%, -12.5%, -4.1%.",
              "Permanent Portfolio-style (25% SPY, 25% gold, 50% cash): 5.8%, 6.3%, -10.3%, -4.7%.",
              "Golden Butterfly-style (40% SPY, 20% gold, 40% cash): 7.5%, 7.7%, -14.6%, -7.4%.",
              "Buffett 90/10-style (90% SPY, 10% cash): 12.6%, 15.3%, -30.5%, -16.4%.",
              "SPY buy-and-hold: 13.9%, 17.0%, -33.7%, -18.2%."
            ],
            "zh": [
              "60/40 式（60% SPY，40% 现金）：8.5%、10.1%、-20.6%、-10.9%。",
              "全天候式（30% SPY、7.5% 黄金、7.5% 综合大宗商品、55% 现金）：5.3%、5.9%、-12.5%、-4.1%。",
              "永久组合式（25% SPY、25% 黄金、50% 现金）：5.8%、6.3%、-10.3%、-4.7%。",
              "金蝴蝶式（40% SPY、20% 黄金、40% 现金）：7.5%、7.7%、-14.6%、-7.4%。",
              "巴菲特 90/10 式（90% SPY，10% 现金）：12.6%、15.3%、-30.5%、-16.4%。",
              "SPY 买入持有：13.9%、17.0%、-33.7%、-18.2%。"
            ]
          },
          {
            "en": "In every case the worst year was 2022. These are dilutions of SPY with cash and gold, so smaller drawdowns mostly reflect how much of the portfolio sat in cash.",
            "zh": "每个组合最差的一年都是 2022 年。这些组合本质上是把 SPY 用现金和黄金稀释，回撤变小主要反映的是现金占了多少。"
          }
        ]
      },
      {
        "heading": {
          "en": "The rule sets",
          "zh": "规则类组合"
        },
        "paragraphs": [
          {
            "en": "Rules on one market: the one-leg dual momentum (SPY or cash on a positive 12-month return, from January 2011) returned 10.8% with a -33.7% drawdown, the same as SPY, so it did not avoid the 2020 crash. The 200-day average rule returned 10.6% with a -19.8% drawdown and a -14.9% worst year. The 10% volatility target returned 9.6% with -12.8%. Connors RSI(2) was invested only 11.9% of the time on average and returned 4.3% (-14.7%). The Halloween rule returned 7.8% (-33.7%) and the turn-of-the-month rule 3.3% (-13.8%).",
            "zh": "单一市场规则：单腿双动量（12 个月收益为正则持有 SPY，否则持有现金，从 2011 年 1 月开始）收益 10.8%，最大回撤 -33.7%，与 SPY 相同，说明它没有躲过 2020 年的暴跌。200 日均线规则收益 10.6%，回撤 -19.8%，最差年份 -14.9%。10% 目标波动率收益 9.6%，回撤 -12.8%。Connors RSI(2) 平均只有 11.9% 的时间在持仓，收益 4.3%（回撤 -14.7%）。万圣节规则收益 7.8%（-33.7%），月初月末规则 3.3%（-13.8%）。"
          },
          {
            "en": "Rules on several markets: Weinstein's Stage 2 on six markets returned 13.8% (-15.5%, worst year -11.1%); Turtle System 1 and 2 returned 8.3% and 8.1% (-15.9% and -13.5%); Clenow's trend rule 5.5% (-8.9%, worst year -2.0%), investing on average just 14.6%; O'Neil's rule 10.1% (-26.5%); 12-month time-series momentum 8.6% (-21.4%); Faber's 10-month rule 5.9% (-16.3%); the Livermore interpretation 5.7% (-23.7%). Bitcoin buy-and-hold returned 52.0% with a -83.4% drawdown over 12.2 years, and the Mayer-multiple rule 63.0% with -78.7%.",
            "zh": "多市场规则：六个市场上的 Weinstein Stage 2 收益 13.8%（-15.5%，最差年份 -11.1%）；海龟系统 1 和 2 分别为 8.3% 和 8.1%（-15.9% 和 -13.5%）；Clenow 趋势规则 5.5%（-8.9%，最差年份 -2.0%），平均仅持仓 14.6%；O'Neil 规则 10.1%（-26.5%）；12 个月时间序列动量 8.6%（-21.4%）；Faber 的 10 个月规则 5.9%（-16.3%）；Livermore 的解读版 5.7%（-23.7%）。比特币买入持有在 12.2 年里收益 52.0%，回撤 -83.4%；Mayer 倍数规则收益 63.0%，回撤 -78.7%。"
          }
        ]
      },
      {
        "heading": {
          "en": "Best return per unit of drawdown",
          "zh": "每单位回撤的最佳收益"
        },
        "paragraphs": [
          {
            "en": "Dividing CAGR by the absolute maximum drawdown, SPY scores 0.41. On each portfolio's own history the top five were Weinstein's Stage 2 (0.89), the Mayer multiple (0.80, 11.6 years of bitcoin only), the volatility target (0.75), bitcoin buy-and-hold (0.62) and Clenow's rule (0.62). At the bottom were the Halloween rule (0.23), turn-of-the-month (0.24) and the Livermore interpretation (0.24).",
            "zh": "用 CAGR 除以最大回撤的绝对值，SPY 得分 0.41。按各自的历史区间，前五名是 Weinstein Stage 2（0.89）、Mayer 倍数（0.80，只有 11.6 年的比特币数据）、目标波动率（0.75）、比特币买入持有（0.62）和 Clenow 规则（0.62）。垫底的是万圣节规则（0.23）、月初月末规则（0.24）和 Livermore 解读版（0.24）。"
          },
          {
            "en": "Because start dates differ, I also ran the 20 portfolios that do not rely on bitcoin alone from a common start of 31 January 2011 (15.8 years). Weinstein's Stage 2 still led (0.84), then the volatility target (0.72), Clenow's rule and Turtle System 2 (0.62 each), Turtle System 1 and Permanent Portfolio (0.55 each), the 200-day average (0.52) and Golden Butterfly (0.50). 60/40, All Weather and Buffett 90/10 scored 0.41, level with SPY. Of the 20 (SPY itself is one), 11 beat SPY on this measure, and none of the other 19 beat its CAGR. By label, the median score was 0.26 for the 4 \"full\" portfolios, 0.46 for the 14 \"adapted\" and 0.37 for the 2 \"interpretation\" ones, too few in each group to read a pattern.",
            "zh": "因为起点不同，我又把不单靠比特币的 20 个组合放到共同的起点 2011 年 1 月 31 日重算（15.8 年）。Weinstein Stage 2 仍然第一（0.84），其后是目标波动率（0.72）、Clenow 规则和海龟系统 2（各 0.62）、海龟系统 1 和永久组合（各 0.55）、200 日均线（0.52）和金蝴蝶（0.50）。60/40、全天候和巴菲特 90/10 都是 0.41，与 SPY 持平。20 个（SPY 本身是其中之一）里有 11 个在这个指标上胜过 SPY，其余 19 个没有一个在 CAGR 上胜过它。按标签看，4 个“完整”组合的得分中位数是 0.26，14 个“改造”的是 0.46，2 个“解读”的是 0.37，每组样本太少，看不出规律。"
          }
        ]
      },
      {
        "heading": {
          "en": "The part that depends on crypto",
          "zh": "依赖加密货币的那部分"
        },
        "paragraphs": [
          {
            "en": "Rules on ten markets include bitcoin and ether, which only entered the data in September 2014 and November 2017. Holding the crypto slots in cash and keeping everything else identical gives:",
            "zh": "十个市场的规则里包含比特币和以太坊，它们分别从 2014 年 9 月和 2017 年 11 月才进入数据。把加密货币那份仓位改成现金，其余完全不变，结果是："
          },
          {
            "en": [
              "Weinstein's Stage 2 (1 crypto slot of 6): CAGR 13.8% falls to 5.8%, and return per drawdown from 0.89 to 0.39.",
              "Turtle System 1 (2 of 10): 8.3% to 1.4%; Turtle System 2: 8.1% to 2.4%.",
              "Clenow's rule: 5.5% to 1.5%. O'Neil's rule: 10.1% to 3.0%. 12-month momentum: 8.6% to 2.3%. Livermore interpretation: 5.7% to 1.0%."
            ],
            "zh": [
              "Weinstein Stage 2（6 份里 1 份是加密）：CAGR 从 13.8% 降到 5.8%，每单位回撤的收益从 0.89 降到 0.39。",
              "海龟系统 1（10 份里 2 份）：8.3% 降到 1.4%；海龟系统 2：8.1% 降到 2.4%。",
              "Clenow 规则：5.5% 降到 1.5%。O'Neil 规则：10.1% 降到 3.0%。12 个月动量：8.6% 降到 2.3%。Livermore 解读版：5.7% 降到 1.0%。"
            ]
          },
          {
            "en": "So the high scores of the multi-market rules are largely a bitcoin and ether result over a sample that contains a few very large moves. Without them, the best of these scored 0.39.",
            "zh": "所以多市场规则的高分，很大程度上是比特币和以太坊的结果，而这段样本里只有少数几次极大的行情。去掉它们之后，这些规则里最好的得分是 0.39。"
          }
        ]
      },
      {
        "heading": {
          "en": "What the adaptations mean for comparing with the originals",
          "zh": "改造对和原版比较意味着什么"
        },
        "paragraphs": [
          {
            "en": "Replacing bonds with cash changes the character of a portfolio, so the figures for 60/40, All Weather and Permanent Portfolio are not the originals' figures, and the originals' bond income and their behaviour when stocks and bonds diverge are missing. The All Weather-style mix here is also unlevered. The 0.41 to 0.42 scores for 60/40, All Weather and Buffett 90/10 say only that diluting SPY with cash scaled return and drawdown together, not that those portfolios are equal. Gold lifted Permanent Portfolio (0.56) and Golden Butterfly (0.51) above that.",
            "zh": "把债券换成现金，改变了组合的性格，所以 60/40、全天候和永久组合的数字并不是原版的数字，原版的债券收益，以及股债走势分化时的表现，在这里都缺失。这里的全天候式组合也没有杠杆。60/40、全天候和巴菲特 90/10 的 0.41 到 0.42，只能说明用现金稀释 SPY 会让收益和回撤一起缩小，并不说明这些组合彼此相当。黄金把永久组合（0.56）和金蝴蝶（0.51）抬到了这个水平之上。"
          },
          {
            "en": "Rule sets lose stock selection, shorting, futures breadth and volatility sizing, so Turtle, Clenow and O'Neil here are simplified relatives. The \"interpretation\" ones are the site's reading, not a published rule. The site's definitions were compiled from general knowledge and are used as given, not checked against the original sources.",
            "zh": "规则类组合失去了选股、做空、期货的广度和按波动率定仓，所以这里的海龟、Clenow 和 O'Neil 都只是原版的简化亲戚。“解读”类是站内自己的理解，不是公开发表的规则。站内的定义整理自一般知识，这里照原样使用，没有对照原始来源核实。"
          }
        ]
      },
      {
        "heading": {
          "en": "Takeaways",
          "zh": "要点"
        },
        "paragraphs": [
          {
            "en": [
              "Return per unit of drawdown (CAGR divided by maximum drawdown): SPY 0.41; 60/40-style 0.41; All Weather-style 0.42; Permanent-style 0.56; the best multi-market rule 0.89, falling to 0.39 without crypto.",
              "Over the common 15.8 years, none of the other 19 portfolios beat SPY's 13.9% CAGR; the smoother ones gave up return for smaller drawdowns.",
              "Bond-to-cash substitution makes the allocation results mostly SPY-with-cash and gold; read them as such.",
              "Dual momentum here is one leg only and matched SPY's -33.7% maximum drawdown.",
              "Labels matter: 5 full, 14 adapted, 3 interpretation. Most of the 22 are simplified relatives of the original."
            ],
            "zh": [
              "每单位回撤的收益（CAGR 除以最大回撤）：SPY 0.41；60/40 式 0.41；全天候式 0.42；永久组合式 0.56；最好的多市场规则 0.89，去掉加密货币后降到 0.39。",
              "在共同的 15.8 年里，其余 19 个组合没有一个跑赢 SPY 的 13.9% CAGR；更平滑的那些用收益换来了更小的回撤。",
              "债券换成现金之后，配置类的结果基本就是“SPY 加现金和黄金”，应当这样理解。",
              "这里的双动量只有一条腿，最大回撤 -33.7%，与 SPY 相同。",
              "标签很重要：5 个完整，14 个改造，3 个解读。22 个里大多数是原版的简化版本。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12"
  },
  {
    "slug": "golden-cross-death-cross-tested",
    "title": {
      "en": "Golden Cross and Death Cross Tested on Ten Markets",
      "zh": "金叉与死叉在 10 个市场的实测"
    },
    "summary": {
      "en": "A long-only 50/200 moving-average rule beat buy-and-hold on return in 7 of 10 markets and cut the maximum drawdown in 9, but it did not help US stocks, gold or bitcoin, and no market showed a statistically clear edge after either cross (107 golden and 106 death crosses in total, before costs).",
      "zh": "只做多的 50/200 均线规则在 10 个市场中有 7 个跑赢买入持有，9 个的最大回撤更小；但对美股、黄金和比特币没有帮助，两种交叉之后都没有任何市场出现统计上清晰的优势（共 107 次金叉、106 次死叉，未扣交易成本）。"
    },
    "date": "2026-11-12",
    "readTime": "5 min read",
    "category": "Market Study",
    "featured": false,
    "tags": [
      "Golden Cross",
      "Death Cross",
      "Moving Average",
      "Trend"
    ],
    "sections": [
      {
        "heading": {
          "en": "What the rule says",
          "zh": "规则是什么"
        },
        "paragraphs": [
          {
            "en": "A golden cross is the day the 50-day simple average of closing prices rises above the 200-day average. A death cross is the day it falls below. The popular reading is that a golden cross is bullish and a death cross is bearish.",
            "zh": "金叉是指 50 日简单均线（收盘价）上穿 200 日均线的那一天，死叉则是下穿。通常的说法是：金叉看多，死叉看空。"
          },
          {
            "en": "To make that testable, the rule is: hold the market from the day after the 50-day average closes above the 200-day average, and hold cash from the day after it closes below. There is no stop-loss, no position sizing, cash earns nothing and trading costs are not included. The site's Dual Moving Average (TREND-05) uses the same 50/200 state in its code, although its description mentions volatility filters and ATR sizing that the code does not contain.",
            "zh": "为了能检验，规则被写成：50 日均线收于 200 日均线之上的次日起持有，收于其下的次日起持有现金。没有止损，没有仓位管理，现金不计收益，也不含交易成本。本站的 Dual Moving Average（TREND-05）代码中用的是同一个 50/200 状态，尽管它的描述里提到了波动率过滤和 ATR 仓位，代码里并没有这些。"
          }
        ]
      },
      {
        "heading": {
          "en": "How it was tested",
          "zh": "怎么测的"
        },
        "paragraphs": [
          {
            "en": "The claim checker runs the rule on ten markets: US stocks, gold, silver, oil, natural gas, broad commodities, agriculture, EUR/USD, bitcoin and ether. A position decided at the close of day t earns the return of day t+1, and the averages on day t use closes up to day t only.",
            "zh": "Claim Checker 在 10 个市场上运行这条规则：美股、黄金、白银、原油、天然气、综合大宗商品、农产品、欧元/美元、比特币和以太坊。第 t 日收盘做出的持仓赚取第 t+1 日的收益，第 t 日的均线只用到第 t 日为止的收盘价。"
          },
          {
            "en": "The first 200 days warm up the average, so the tested period is 2010-10-18 to 2026-11-11 for most markets, 2010-10-07 for EUR/USD, 2015-04-04 for bitcoin and 2018-05-27 for ether. Three questions were asked: how the long-only rule compares with buy-and-hold, whether days spent in the golden state earned more than days outside it, and what the 63 trading days after each cross looked like.",
            "zh": "前 200 天用来预热均线，所以大多数市场的测试区间是 2010-10-18 至 2026-11-11，欧元/美元从 2010-10-07 开始，比特币从 2015-04-04，以太坊从 2018-05-27。检验了三个问题：只做多规则与买入持有相比如何；处于金叉状态的日子是否比其余日子赚得多；每次交叉之后的 63 个交易日是什么样子。"
          }
        ]
      },
      {
        "heading": {
          "en": "Return and drawdown against buy-and-hold",
          "zh": "与买入持有相比：收益与回撤"
        },
        "paragraphs": [
          {
            "en": "Over those periods the rule had a higher annual return than buy-and-hold in 7 of 10 markets and a higher Sharpe ratio in 6. The maximum drawdown was smaller in 9 of 10 markets and at least a quarter smaller in 5. All figures are before trading costs.",
            "zh": "在这些区间内，规则的年化收益在 10 个市场中有 7 个高于买入持有，夏普比率有 6 个更高。最大回撤在 9 个市场更小，其中 5 个至少缩小了四分之一。以下数字均未扣交易成本。"
          },
          {
            "en": [
              "**Natural gas (2010-10-18 to 2026-11-11):** buy-and-hold lost 23.2% a year with a -98.9% maximum drawdown; the rule lost 2.1% a year with a -49.7% drawdown, in the market only 25% of days, over 9 entries.",
              "**Oil:** -1.4% a year against -4.4%, with a drawdown of -70.8% against -95.3%.",
              "**Ether (2018-05-27 to 2026-11-11):** 23.5% a year against 16.3%, drawdown -78.0% against -86.4%, over 9 entries.",
              "**US stocks:** 9.7% a year against 14.3%, Sharpe 0.72 against 0.87, and the same -33.7% drawdown. It was in the market 84% of days with 8 entries.",
              "**Gold:** 5.0% against 6.4% a year, Sharpe 0.43 against 0.45, drawdown -35.1% against -45.6%.",
              "**Bitcoin (2015-04-04 to 2026-11-11):** 52.3% against 63.1% a year, Sharpe 0.87 against 0.90, drawdown -69.2% against -83.4%."
            ],
            "zh": [
              "**天然气（2010-10-18 至 2026-11-11）：** 买入持有年化亏损 23.2%，最大回撤 -98.9%；规则年化亏损 2.1%，回撤 -49.7%，只有 25% 的交易日在场内，共 9 次入场。",
              "**原油：** 年化 -1.4%，买入持有为 -4.4%；回撤 -70.8%，买入持有为 -95.3%。",
              "**以太坊（2018-05-27 至 2026-11-11）：** 年化 23.5%，买入持有 16.3%；回撤 -78.0%，买入持有 -86.4%；共 9 次入场。",
              "**美股：** 年化 9.7%，买入持有 14.3%；夏普 0.72 对 0.87；最大回撤同为 -33.7%。84% 的交易日在场内，共 8 次入场。",
              "**黄金：** 年化 5.0%，买入持有 6.4%；夏普 0.43 对 0.45；回撤 -35.1%，买入持有 -45.6%。",
              "**比特币（2015-04-04 至 2026-11-11）：** 年化 52.3%，买入持有 63.1%；夏普 0.87 对 0.90；回撤 -69.2%，买入持有 -83.4%。"
            ]
          },
          {
            "en": "The pattern is that the rule helped most where buy-and-hold was poor (natural gas, oil, agriculture at 1.9% against 0.4%). In US stocks and bitcoin, where holding was rewarded, it trailed.",
            "zh": "规律是：买入持有表现差的市场（天然气、原油、农产品的 1.9% 对 0.4%）规则帮助最大；在持有本身就有回报的美股和比特币上，规则落后。"
          }
        ]
      },
      {
        "heading": {
          "en": "What followed the crosses",
          "zh": "交叉之后发生了什么"
        },
        "paragraphs": [
          {
            "en": "Across the ten markets there were 107 golden crosses and 106 death crosses, from 7 to 17 per market and 7 of each for US stocks. For the forward-return test, events had to be at least 63 trading days apart, which left 104 golden and 103 death events (period 2010-01-01 to 2026-11-11; bitcoin from 2014-09-17, ether from 2017-11-09).",
            "zh": "10 个市场合计出现 107 次金叉和 106 次死叉，每个市场 7 到 17 次，美股金叉、死叉各 7 次。做远期收益检验时，要求事件之间至少相隔 63 个交易日，因此剩下 104 次金叉和 103 次死叉事件（区间 2010-01-01 至 2026-11-11；比特币从 2014-09-17，以太坊从 2017-11-09）。"
          },
          {
            "en": "After a golden cross the average 63-day return was above the market's average 63-day return on all days in 6 of 10 markets and below it in 4. It was negative in 3: broad commodities (-3.3%, 11 events), agriculture (-1.5%, 9 events) and EUR/USD (-0.1%, 12 events). The best-looking cases were natural gas (+12.9% against -4.4% on all days, 9 events) and bitcoin (+23.0% against +13.5%, 11 events).",
            "zh": "金叉之后，63 日平均收益高于该市场所有交易日平均 63 日收益的市场有 6 个，低于的有 4 个。其中 3 个为负：综合大宗商品（-3.3%，11 次事件）、农产品（-1.5%，9 次）和欧元/美元（-0.1%，12 次）。看上去最漂亮的是天然气（+12.9%，全部交易日为 -4.4%，9 次事件）和比特币（+23.0%，全部交易日为 +13.5%，11 次事件）。"
          },
          {
            "en": "After a death cross, the average 63-day return was above the all-days average in 4 markets and below it in 6, but 6 of 10 markets still averaged a positive 63-day return after the bearish signal. No market showed a statistically clear difference after either cross: none had the 20 events the checker requires, and the largest sample was 17 (oil, golden cross).",
            "zh": "死叉之后，平均 63 日收益高于全部交易日均值的市场有 4 个，低于的有 6 个；但仍有 6 个市场在这个看空信号之后平均 63 日收益为正。两种交叉之后，都没有任何市场出现统计上清晰的差异：没有一个市场达到检验要求的 20 次事件，样本最大的是原油（金叉，17 次）。"
          }
        ]
      },
      {
        "heading": {
          "en": "Where it clearly did not help",
          "zh": "它明显没帮上忙的地方"
        },
        "paragraphs": [
          {
            "en": "US stocks give the plainest case. The 2020 fall from 2020-02-19 to 2020-03-23 was -33.7%, and the rule was long on all 23 trading days of that window, so its maximum drawdown was identical to buy-and-hold. The death cross arrived on 2020-03-31, after the low, and the next 63 trading days returned +20.2%.",
            "zh": "美股是最清楚的例子。2020-02-19 至 2020-03-23 的下跌为 -33.7%，规则在这个窗口的 23 个交易日里全程持多，所以最大回撤和买入持有完全一样。死叉出现在 2020-03-31，已在低点之后，随后 63 个交易日上涨 +20.2%。"
          },
          {
            "en": "That was not unusual. Of the 7 death crosses in US stocks (2011-08-17 to 2025-04-16), 6 were followed by gains over the next 63 trading days, averaging +8.3% across all seven; only the one on 2022-03-16 was followed by a fall (-12.7%). Calendar 2022 was where the rule did help: -8.3% against -18.2% for buy-and-hold.",
            "zh": "这并不是个例。美股的 7 次死叉（2011-08-17 至 2025-04-16）中，有 6 次之后 63 个交易日是上涨的，7 次平均 +8.3%；只有 2022-03-16 那次之后下跌（-12.7%）。规则真正起作用的是 2022 自然年：-8.3%，买入持有 -18.2%。"
          },
          {
            "en": "The second problem is short-lived signals. Of the 107 golden states, 28 lasted fewer than 63 trading days (a state still running at the end of the data is counted by its length so far). Each of those is a round trip that in practice would cost spread and commission, which this test leaves out.",
            "zh": "第二个问题是短命的信号。107 个金叉状态中，有 28 个持续不到 63 个交易日（数据结束时仍在持续的状态按目前已持续的长度计算）。每一个都是一次来回，实际交易中要付出点差和佣金，而本测试没有计入。"
          }
        ]
      },
      {
        "heading": {
          "en": "What the numbers cannot tell you",
          "zh": "这些数字说明不了什么"
        },
        "paragraphs": [
          {
            "en": "The claim checker's verdict is \"partly\". In 8 of 10 markets, days in the golden state earned more than days outside it, with a median gap of +7.9% a year, but in none was the gap statistically clear (|t| of at least 2). Over all ten markets the rule made 112 entries, between 8 and 17 per market, so every market result rests on a handful of regime changes.",
            "zh": "Claim Checker 的结论是“部分成立”。8 个市场里，处于金叉状态的日子收益高于其余日子，年化差距中位数为 +7.9%，但没有一个市场的差距在统计上清晰（|t| 至少为 2）。10 个市场合计入场 112 次，每个市场 8 到 17 次，所以每个市场的结果都只建立在寥寥几次行情转换上。"
          },
          {
            "en": "The ten markets are not independent, they share one 2010-2026 history with a long US bull market and a long commodity slump, and bitcoin and ether cover only the periods listed above. The site's own Dual Moving Average (TREND-05) lands in the same place on its full stored history: its Sharpe ratio is above buy-and-hold in 6 of 10 markets, the same count as this test.",
            "zh": "这 10 个市场并不独立：它们共享 2010–2026 这段历史，其中有漫长的美股牛市和漫长的大宗商品低迷，比特币和以太坊只覆盖上面列出的区间。本站自己的 Dual Moving Average（TREND-05）在其完整的存档历史上也是同一个结论：夏普高于买入持有的市场有 6 个，与本测试的数量相同。"
          }
        ]
      },
      {
        "heading": {
          "en": "Takeaways",
          "zh": "几点结论"
        },
        "paragraphs": [
          {
            "en": [
              "As a long-only filter, 50/200 mostly reduced drawdown in markets that fell (natural gas, oil, agriculture), not in US stocks, where the -33.7% 2020 drawdown was untouched.",
              "Neither cross was a reliable forecast: after a golden cross, 4 of 10 markets did worse than their average, and 6 of 10 still gained on average after a death cross.",
              "With 7 to 17 crosses per market, no result here is statistically clear, and trading costs are not included."
            ],
            "zh": [
              "作为只做多的过滤器，50/200 主要降低了下跌市场（天然气、原油、农产品）的回撤，对美股没有作用，2020 年 -33.7% 的回撤原封不动。",
              "两种交叉都不是可靠的预测：金叉之后有 4 个市场表现不如自身平均水平，死叉之后仍有 6 个市场平均上涨。",
              "每个市场只有 7 到 17 次交叉，这里没有任何结果在统计上清晰，而且未计入交易成本。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12"
  },
  {
    "slug": "trading-sayings-scorecard",
    "title": {
      "en": "Which Trading Sayings Hold Up? A Scorecard of 34 Claims",
      "zh": "哪些交易谚语经得起检验？34 条说法的成绩单"
    },
    "summary": {
      "en": "Of 34 popular trading sayings tested on up to ten markets (2010-2026, before costs), 1 holds, 11 partly hold, 19 do not hold and 3 lack data; most of the survivors describe risk, not a way to predict returns.",
      "zh": "34 条流行的交易谚语在最多 10 个市场上测试（2010–2026，未扣成本）：1 条成立，11 条部分成立，19 条不成立，3 条数据不足；留下来的大多描述的是风险，而不是预测收益的办法。"
    },
    "date": "2026-11-12",
    "readTime": "5 min read",
    "category": "Methodology",
    "featured": false,
    "tags": [
      "Claim Checker",
      "Trading Sayings",
      "Multiple Testing",
      "Scorecard"
    ],
    "sections": [
      {
        "heading": {
          "en": "What was tested",
          "zh": "测了什么"
        },
        "paragraphs": [
          {
            "en": "The site's claim checker turns 34 trading sayings into mechanical tests: golden crosses, the 200-day average, buying dips, RSI levels, calendar effects, dollar-cost averaging, gold as a hedge, bitcoin as digital gold, and so on. Each is run on up to ten markets: US stocks, gold, silver, oil, natural gas, broad commodities, agriculture, EUR/USD, bitcoin and ether, using daily data from 2010 where available (bitcoin and ether start later) up to 2026-11-11.",
            "zh": "本站的 Claim Checker 把 34 条交易谚语变成机械化的检验：金叉、200 日均线、抄底、RSI 水平、日历效应、定投、黄金避险、比特币是数字黄金，等等。每一条都在最多 10 个市场上运行：美股、黄金、白银、原油、天然气、综合大宗商品、农产品、欧元/美元、比特币和以太坊，使用 2010 年起的日线数据（比特币和以太坊起点更晚），截至 2026-11-11。"
          },
          {
            "en": "All results are before trading costs, and cash earns nothing. A market counts as a clear and stable pass only if the effect is statistically visible (|t| of at least 2, with at least 20 independent events) and points the claimed way in both halves of its history. A claim \"holds\" if at least 60% of its usable markets pass, with few contradictions.",
            "zh": "所有结果均未扣交易成本，现金不计收益。只有当效应在统计上可见（|t| 至少为 2，且至少 20 次独立事件），并且在该市场历史的前后两半都指向所说的方向时，这个市场才算“清晰且稳定”地通过。一条说法要“成立”，需要至少 60% 的可用市场通过，且反例很少。"
          }
        ]
      },
      {
        "heading": {
          "en": "The scorecard",
          "zh": "成绩单"
        },
        "paragraphs": [
          {
            "en": [
              "**Holds:** 1 of 34 (3%)",
              "**Partly holds:** 11 of 34 (32%)",
              "**Does not hold:** 19 of 34 (56%)",
              "**Not enough data:** 3 of 34 (9%)"
            ],
            "zh": [
              "**成立：** 34 条中的 1 条（3%）",
              "**部分成立：** 34 条中的 11 条（32%）",
              "**不成立：** 34 条中的 19 条（56%）",
              "**数据不足：** 34 条中的 3 条（9%）"
            ]
          },
          {
            "en": "By type of test: all 8 calendar sayings fail or lack data (7 do not hold, 1 has too few observations). Five of the 6 rule backtests are \"partly\" (moving averages, MACD, Turtle breakouts, trend following), against 3 of 10 event studies and 2 of 6 relationship claims. In 25 of 34 claims no market was both clear and stable; in 9 at least one was.",
            "zh": "按检验类型看：8 条日历类谚语全部不成立或缺数据（7 条不成立，1 条观测值太少）。6 条规则回测里有 5 条是“部分成立”（均线、MACD、海龟突破、趋势跟随），10 条事件研究里有 3 条，6 条关系类里有 2 条。34 条里有 25 条没有任何市场既清晰又稳定，9 条至少有一个。"
          },
          {
            "en": "The three \"not enough data\" claims are the bitcoin four-year halving cycle (at most 3 independent events), \"blood in the streets\" (at most 9 events in any market) and the Uptober crypto effect (at most 13 observations).",
            "zh": "三条“数据不足”的是：比特币四年减半周期（最多 3 次独立事件）、“血流成河时买入”（任何市场最多 9 次事件）和 Uptober 加密货币效应（最多 13 个观测值）。"
          }
        ]
      },
      {
        "heading": {
          "en": "The best performers",
          "zh": "表现最好的"
        },
        "paragraphs": [
          {
            "en": "The only claim that holds is \"stairs up, elevator down\": daily returns are negatively skewed. Over 2010-01-01 to 2026-11-11 (4,240 daily returns per market) it passed clearly in US stocks (skewness -0.34), gold (-0.54), silver (-1.14) and broad commodities (-0.52). Agriculture pointed the same way (-0.08), and EUR/USD showed none (0.00). Notably it is a statement about the shape of returns, not a forecast.",
            "zh": "唯一成立的一条是“上楼梯，下电梯”：日收益呈负偏度。在 2010-01-01 至 2026-11-11（每个市场 4,240 个日收益）中，它在美股（偏度 -0.34）、黄金（-0.54）、白银（-1.14）和综合大宗商品（-0.52）上清晰通过。农产品方向一致（-0.08），欧元/美元没有这个现象（0.00）。值得注意的是，这是对收益分布形状的描述，不是预测。"
          },
          {
            "en": "Next come the trend rules. The 200-day average rule passed clearly in 3 of 10 markets (median maximum drawdown -51% against -71% for buy-and-hold); the 252-day time-series momentum rule (\"the trend is your friend\") beat buy-and-hold on Sharpe in 6 of 10 and passed clearly in natural gas, broad commodities and bitcoin. MACD and Turtle breakouts passed in 2 markets each. \"Time in the market beats timing\" is partly supported: missing the best 10 days cost a median 36% of total growth across five markets.",
            "zh": "其次是趋势规则。200 日均线规则在 10 个市场里有 3 个清晰通过（最大回撤中位数 -51%，买入持有 -71%）；252 日时间序列动量（“趋势是你的朋友”）在 10 个市场中有 6 个夏普超过买入持有，并在天然气、综合大宗商品和比特币上清晰通过。MACD 和海龟突破各有 2 个市场通过。“持有时间胜过择时”得到部分支持：错过最好的 10 天，在 5 个市场里中位数损失了 36% 的总增长。"
          }
        ]
      },
      {
        "heading": {
          "en": "The worst performers",
          "zh": "表现最差的"
        },
        "paragraphs": [
          {
            "en": "Dollar-cost averaging against lump sum is the clearest miss. Over 12-month windows from 2010-01-01 to 2026-11-11, DCA ended ahead on a median 50% of start dates, and in 3 of 10 markets the lump sum clearly won. \"Bitcoin is digital gold\" is the reverse of the claim: on the 99 days (2014-09-18 to 2026-11-11) when US stocks fell 2% or more, bitcoin returned -3.07% on average against +0.25% on all days (t = -4.6).",
            "zh": "定投对一次性投入是最清楚的落空。在 2010-01-01 至 2026-11-11 的 12 个月窗口中，定投中位数在 50% 的起点日领先，10 个市场里有 3 个一次性投入明显更好。“比特币是数字黄金”则与说法相反：在美股下跌 2% 以上的 99 天里（2014-09-18 至 2026-11-11），比特币平均收益 -3.07%，全部交易日是 +0.25%（t = -4.6）。"
          },
          {
            "en": "The \"bounce after three down days\" was contradicted in 2 markets and confirmed in none. Calendar sayings were flat: May to October in US stocks returned +1.0% a month against +1.4% for the other months (102 months, t = -0.7). The Monday effect, the Santa Claus rally and turn-of-the-month all failed on US stocks, which is the only market their verdicts rest on.",
            "zh": "“连续三天下跌后反弹”在 2 个市场里被反驳，没有一个市场支持。日历谚语一片平淡：美股 5 月到 10 月平均每月 +1.0%，其余月份 +1.4%（102 个月，t = -0.7）。周一效应、圣诞行情和月初效应在美股上都不成立，而它们的结论就只建立在美股一个市场上。"
          }
        ]
      },
      {
        "heading": {
          "en": "What the survivors have in common",
          "zh": "留下来的有什么共同点"
        },
        "paragraphs": [
          {
            "en": "Twelve claims hold or partly hold. Sorted by what they test, 5 are trend rules (golden cross, 200-day, trend following, MACD, Turtle), 4 describe how returns or markets behave (stairs up, time in the market, oil and stocks, correlations in a crisis) and 3 are \"what happens next\" event studies (buy the dip, new highs, falling knife).",
            "zh": "有 12 条说法成立或部分成立。按检验的内容分：5 条是趋势规则（金叉、200 日均线、趋势跟随、MACD、海龟），4 条描述收益或市场的行为（上楼梯下电梯、持有时间、原油与股市、危机中相关性上升），3 条是“接下来会怎样”的事件研究（抄底、新高、接飞刀）。"
          },
          {
            "en": "Four of the five trend rules are judged on risk-adjusted terms or drawdown, not raw return. For the 200-day rule the clear passes were natural gas, agriculture and EUR/USD, where buy-and-hold made -23.2%, 0.4% and -1.4% a year. The three event studies each have at most 1 clear market. So the sayings that survive mostly say something about risk or structure; none gives a clear, repeated way to forecast returns.",
            "zh": "五条趋势规则中有四条是按风险调整后的收益或回撤来评判的，而不是原始收益。以 200 日规则为例，清晰通过的是天然气、农产品和欧元/美元，买入持有的年化分别是 -23.2%、0.4% 和 -1.4%。三项事件研究各自最多只有 1 个清晰的市场。所以留下来的谚语大多说的是风险或结构；没有一条给出清晰、可重复的收益预测办法。"
          }
        ]
      },
      {
        "heading": {
          "en": "Some will look good by chance",
          "zh": "有些结果只是运气"
        },
        "paragraphs": [
          {
            "en": "With 34 claims and up to ten markets each, some results will look good by luck. Of the 71 market-level t-tests (the main condition of each event study plus the calendar tests), 5 (7.0%) reached |t| of at least 2 with enough events, and only 2 (2.8%) did so in the claimed direction. A threshold of 2 is passed by roughly 4.6% of pure-noise tests, which would be about 3.2 of 71, or 1.6 in the claimed direction. The count of significant results is close to what luck alone could give.",
            "zh": "34 条说法、每条最多 10 个市场，总会有一些结果凭运气看起来不错。在 71 个市场级 t 检验（每项事件研究的主要条件加上日历检验）中，有 5 个（7.0%）达到 |t| 至少为 2 且事件足够，其中只有 2 个（2.8%）方向与说法一致。纯噪声的检验大约有 4.6% 会超过 2 这个门槛，也就是 71 个里大约 3.2 个，方向一致的约 1.6 个。显著结果的数量与单凭运气可能得到的数量相近。"
          },
          {
            "en": "That is why the checker adds the stability test across two halves and requires a majority of markets, and why a single clear market, such as broad commodities in the buy-the-dip test, should be read as a lead rather than a finding.",
            "zh": "这就是检验器还要加上前后两半的稳定性检验、并要求多数市场通过的原因，也是为什么单独一个清晰的市场（例如抄底测试里的综合大宗商品）应当被看作线索，而不是结论。"
          }
        ]
      },
      {
        "heading": {
          "en": "How to read a verdict",
          "zh": "怎么读一个结论"
        },
        "paragraphs": [
          {
            "en": [
              "**Sample size.** 15 of 34 verdicts rest on a single market (most calendar and relationship claims), and event studies need at least 10 events per market to be usable. A market with 7 golden crosses or 38 dips is a small sample.",
              "**Before costs.** Cash earns nothing and no spread or commission is charged, so rules that trade often, such as three down days, look better here than they would in practice.",
              "**What \"partly\" means.** Of 11 partly verdicts, 5 are direction only (most markets point the right way, none is clear), 4 are \"some markets\" (a few clear passes) and 2 are weak effects.",
              "**The period.** 2010-2026 includes long rises in US stocks, gold and crypto, and the results are only as general as that history."
            ],
            "zh": [
              "**样本量。** 34 条里有 15 条的结论只建立在一个市场上（多数日历类和关系类），事件研究每个市场至少需要 10 次事件才可用。只有 7 次金叉或 38 次抄底的市场，样本很小。",
              "**未扣成本。** 现金不计收益，也不收点差和佣金，所以交易频繁的规则（例如连续三天下跌）在这里的表现比实际交易时要好看。",
              "**“部分成立”是什么意思。** 11 条“部分成立”里，5 条只是方向一致（多数市场指向正确方向，但没有一个清晰），4 条是“部分市场成立”（有几个清晰通过），2 条是弱效应。",
              "**时间区间。** 2010–2026 包含了美股、黄金和加密货币的长期上涨，结果只能代表这段历史。"
            ]
          }
        ]
      },
      {
        "heading": {
          "en": "Takeaways",
          "zh": "几点结论"
        },
        "paragraphs": [
          {
            "en": [
              "1 of 34 sayings holds and 19 do not; 12 hold at least in part, mostly trend rules and facts about risk.",
              "No calendar saying survived, and none of the \"what happens next\" sayings was clear in more than 1 market.",
              "Judge a saying by its sample size, its costs and how many others were tested alongside it, not by one good-looking number."
            ],
            "zh": [
              "34 条谚语里 1 条成立，19 条不成立；12 条至少部分成立，主要是趋势规则和关于风险的事实。",
              "没有一条日历谚语通过，“接下来会怎样”类的说法也没有一条在超过 1 个市场上清晰。",
              "评价一句谚语，要看样本量、成本，以及同时测了多少句，而不是看某一个好看的数字。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12"
  },
  {
    "slug": "trend-following-in-crashes",
    "title": {
      "en": "Do Trend Followers Exit Before Stock Crashes? 12 Events Tested",
      "zh": "趋势策略会在股灾前离场吗？12 次美股下跌的检验"
    },
    "summary": {
      "en": "Across 12 US stock sell-offs in the site's event replays, trend strategies were already out when the fall began only 29.9% of the time on average, less often than on a normal day (38.6%). They still lost just 4.7% against the market's 15.0%, because they left during the fall.",
      "zh": "在站内 12 次美股下跌的事件回放中，下跌开始时趋势策略平均只有 29.9% 已经离场，比平常的 38.6% 还低。但它们平均只亏 4.7%，市场是 15.0%，原因是在下跌过程中离场。"
    },
    "date": "2026-11-12",
    "readTime": "6 min read",
    "category": "Trend Following",
    "featured": false,
    "tags": [
      "Trend Following",
      "Mean Reversion",
      "Crash",
      "Event Study"
    ],
    "sections": [
      {
        "heading": {
          "en": "The question",
          "zh": "问题"
        },
        "paragraphs": [
          {
            "en": "A common claim is that trend-following rules \"get you out before the crash\". The site's event replays let us check it on stock-market data. Each event fixes a window from a peak to a trough in US stocks (SPY), and the engine records for every strategy whether it was in the market going in, what it returned over the window and what it returned over the following 63 trading days.",
            "zh": "常见的说法是，趋势跟踪规则“会让你在崩盘前出来”。站内的事件回放可以用美股数据检验这一点。每个事件都固定了美股（SPY）从高点到低点的窗口，引擎记录每个策略起点时是否在场内、窗口内的收益，以及之后 63 个交易日的收益。"
          },
          {
            "en": "The question here is narrower than the claim: in the 12 stock sell-offs on the site, how often were trend-following strategies already out when the fall began, compared with mean-reversion strategies, and what did each family lose and then earn back?",
            "zh": "这里的问题比那个说法更窄：站内的 12 次美股下跌里，下跌开始时趋势跟踪策略有多少已经离场，和均值回归策略相比如何，两类策略各亏了多少、之后又赚回多少？"
          }
        ]
      },
      {
        "heading": {
          "en": "How it was tested",
          "zh": "怎么检验的"
        },
        "paragraphs": [
          {
            "en": "The sample is every curated event on the site whose primary market is US stocks and whose direction is down: 12 events, from the spring 2010 correction to the 2025 tariff sell-off. The market fell 15.0% on average in the windows (median 12.8%). Five events fell more than 15%, and seven fell between 5% and 15%. The deepest three were the 2020 crash (-33.7%), the 2022 bear market (-24.5%) and the late-2018 sell-off (-19.3%). Windows range from 6 to 195 trading days, and no two overlap. An ongoing, automatically detected episode is not included, and neither are events on other markets.",
            "zh": "样本是站内所有主市场为美股、方向为下跌的人工整理事件：12 个，从 2010 年春季回调到 2025 年的关税抛售。窗口内市场平均下跌 15.0%（中位数 12.8%）。5 个事件跌幅超过 15%，7 个在 5% 到 15% 之间。最深的三个是 2020 年暴跌（-33.7%）、2022 年熊市（-24.5%）和 2018 年底下跌（-19.3%）。窗口从 6 到 195 个交易日不等，彼此没有重叠。正在进行中、由系统自动识别的那次下跌没有计入，其他市场的事件也没有计入。"
          },
          {
            "en": "Families come from strategy tags, with each strategy placed in the first matching family in the order trend, momentum, mean reversion, volatility, other. That gives 24 trend strategies (288 strategy-event pairs) and 14 or 15 mean-reversion strategies per event (176 pairs). The study excluded COMBO-03 because that version used future bars. \"Already out\" is the engine's inference: the strategy's equity did not move on any of the last three sessions up to the window start. Results are walk-forward backtests on daily data, before trading costs.",
            "zh": "策略类别来自策略标签，每个策略按趋势、动量、均值回归、波动率、其他的顺序归入第一个匹配的类别。每次事件里有 24 个趋势策略（共 288 个策略—事件对）和 14 或 15 个均值回归策略（共 176 对）。当时的 COMBO-03 使用了未来行情，因此被排除。“已经离场”是引擎的推断：窗口起点之前最近三个交易日里策略净值都没有变动。结果来自日线数据的滚动前推回测，未计交易成本。"
          },
          {
            "en": "All averages below are simple means across the 12 events, with each event counting once, of the family's mean result in that event.",
            "zh": "下面的平均值都是 12 次事件的简单平均，每次事件算一次，取的是该类别在这次事件中的平均结果。"
          }
        ]
      },
      {
        "heading": {
          "en": "How often each family was already out",
          "zh": "各类策略有多少已经离场"
        },
        "paragraphs": [
          {
            "en": "Trend strategies were out at the start 29.9% of the time on average (median 25.0%); pooled, that is 86 of 288 pairs. In only 2 of the 12 events were most of them out: the early-2016 sell-off (67%) and the 2025 tariff sell-off (58%). Mean-reversion strategies were out 96.7% of the time (170 of 176 pairs), and in all 12 events most of them were out.",
            "zh": "趋势策略在起点时平均有 29.9% 已经离场（中位数 25.0%）；合并来看是 288 对里的 86 对。12 次事件中，只有 2 次多数趋势策略已经离场：2016 年初下跌（67%）和 2025 年关税抛售（58%）。均值回归策略有 96.7% 已经离场（176 对里的 170 对），12 次事件里多数都在场外。"
          },
          {
            "en": "Neither number is foresight. Averaged over all days since each strategy's start, the engine would class trend strategies as out 38.6% of the time and mean-reversion strategies 82.6% of the time. So at the start of a sell-off trend strategies were out 8.8 points less often than normal, which fits a market that was rising until its peak, and mean-reversion strategies were out 14.1 points more often, which fits rules that buy only after declines. The claim that trend following gets you out before the fall is not supported at the moment the fall begins.",
            "zh": "这两个数字都不是先见之明。把每个策略自启动以来的所有交易日平均，引擎会把趋势策略判为场外的时间占 38.6%，均值回归策略占 82.6%。所以下跌开始时，趋势策略离场的比例比平时低 8.8 个百分点，这符合市场在见顶之前一直上涨的情形；均值回归策略则高了 14.1 个百分点，这符合只在下跌之后买入的规则。“趋势跟踪会在下跌前让你离场”这个说法，在下跌开始的那一刻并没有得到支持。"
          }
        ]
      },
      {
        "heading": {
          "en": "Losses during the events and what followed",
          "zh": "事件中的亏损与之后的表现"
        },
        "paragraphs": [
          {
            "en": "In the event windows, trend strategies lost 4.7% on average (median across events 3.9%) and mean-reversion strategies lost 4.0% (median 2.8%), against the market's 15.0%. Both families beat the market on average in all 12 events, by 10.4 points for trend and 11.0 for mean reversion.",
            "zh": "在事件窗口内，趋势策略平均亏 4.7%（各事件中位数 3.9%），均值回归策略平均亏 4.0%（中位数 2.8%），市场是 15.0%。两类策略在全部 12 次事件中平均都跑赢了市场，趋势领先 10.4 个百分点，均值回归领先 11.0 个百分点。"
          },
          {
            "en": "Within trend, the pairs that were in at the start lost 6.1% on average (202 pairs) and those that were out lost 1.2% (86 pairs). Being out at the start did help, but most were in and then left. For mean reversion, only 6 pairs were in at the start, too few to compare.",
            "zh": "在趋势策略内部，起点时在场内的对子平均亏 6.1%（202 对），场外的亏 1.2%（86 对）。起点时在场外确实有帮助，但多数策略是先在场内、之后才离场。均值回归策略起点时在场内的只有 6 对，太少，无法比较。"
          },
          {
            "en": "Over the following 63 trading days, trend strategies averaged +3.0% (median 2.6%, positive in 11 of 12 events), mean-reversion strategies +4.8% (median 4.4%, positive in all 12), and the market +15.9% (median 12.9%). Both families caught a small part of the rebound.",
            "zh": "之后 63 个交易日里，趋势策略平均 +3.0%（中位数 2.6%，12 次中 11 次为正），均值回归策略平均 +4.8%（中位数 4.4%，12 次全部为正），市场是 +15.9%（中位数 12.9%）。两类策略都只抓到了反弹的一小部分。"
          }
        ]
      },
      {
        "heading": {
          "en": "A few events dominate",
          "zh": "少数事件主导了结果"
        },
        "paragraphs": [
          {
            "en": "The averages hide how concentrated the results are. The three deepest events (2020, 2022, late 2018) account for 39% of the summed window loss for trend strategies and 50% for mean reversion. The 2020 crash alone cost mean-reversion strategies 15.5% on average, and without it the family's average loss falls from 4.0% to 3.0%. Trend strategies lost most in the 2022 bear market (8.4%), then 2020 (7.8%) and the 2011 sell-off (7.3%); without 2020 their average is 4.4%, and without 2020 and 2022 it is 4.0%.",
            "zh": "平均值掩盖了结果的集中程度。最深的三次事件（2020、2022、2018 年底）占趋势策略窗口亏损总和的 39%，占均值回归的 50%。仅 2020 年暴跌一次，就让均值回归策略平均亏 15.5%，去掉它之后这一类的平均亏损从 4.0% 降到 3.0%。趋势策略亏得最多的是 2022 年熊市（8.4%），其次是 2020 年（7.8%）和 2011 年的下跌（7.3%）；去掉 2020 年后平均为 4.4%，同时去掉 2020 和 2022 后为 4.0%。"
          },
          {
            "en": "The rebound is even more concentrated. For trend strategies, the 2025 tariff sell-off (+8.3%) and the 2020 crash (+7.6%) make up 44% of the summed 63-day returns, and the average of the other ten events is only 2.0%. For mean reversion, the top two events (2020, +9.8%, and the 2011 sell-off, +6.7%) make up 29%, and the other ten average 4.1%.",
            "zh": "反弹更加集中。对趋势策略，2025 年关税抛售（+8.3%）和 2020 年暴跌（+7.6%）占 63 日收益总和的 44%，其余十次事件的平均只有 2.0%。对均值回归，最大的两次（2020 年 +9.8%，2011 年下跌 +6.7%）占 29%，其余十次平均 4.1%。"
          },
          {
            "en": "Split by depth, the five events worse than -15% show the same families losing 6.5% (trend) and 6.0% (mean reversion), with 26.7% and 97.3% out at the start; the seven shallower events show 3.3% and 2.7%, with 32.1% and 96.2% out. With five and seven events, these splits describe, they do not test.",
            "zh": "按深度划分，跌幅超过 15% 的五次事件中，趋势和均值回归分别亏 6.5% 和 6.0%，起点时离场的比例是 26.7% 和 97.3%；较浅的七次事件里分别亏 3.3% 和 2.7%，离场比例 32.1% 和 96.2%。只有五次和七次事件，这样的划分只能描述，不能检验。"
          }
        ]
      },
      {
        "heading": {
          "en": "The surprising part",
          "zh": "出人意料的地方"
        },
        "paragraphs": [
          {
            "en": "The two families differ sharply in positioning, yet ended up with similar losses. Mean-reversion strategies were almost always flat at the start, yet lost 4.0% on average, close to the 4.7% of trend strategies that were mostly invested. Mean reversion lost only 1.2% in 2022, against 8.4% for trend, and lost most in 2020, 15.5% against 7.8%.",
            "zh": "两类策略的持仓状态差别很大，亏损却相近。均值回归策略起点时几乎都是空仓，平均仍亏了 4.0%，接近多半满仓的趋势策略的 4.7%。均值回归在 2022 年只亏 1.2%，趋势策略亏 8.4%；在 2020 年亏得最多，为 15.5%，趋势策略是 7.8%。"
          },
          {
            "en": "What protected trend strategies was not being out early but moving out as prices fell. That cost them part of the rebound (+3.0% against +15.9%). For mean reversion the figures suggest, without proving it, that protection depends on the rule having no buy signal when the fall starts, and in 2020 the family lost 15.5%.",
            "zh": "趋势策略的保护来自价格下跌时的退出，而不是提前离场。代价是错过了一部分反弹（+3.0%，市场是 +15.9%）。对均值回归，这些数字提示（但不能证明）它的保护取决于下跌开始时规则恰好没有买入信号，而在 2020 年这一类平均亏了 15.5%。"
          }
        ]
      },
      {
        "heading": {
          "en": "Caveats",
          "zh": "局限"
        },
        "paragraphs": [
          {
            "en": "Twelve events is a small sample, and the largest few drive every average. The events were chosen by the site for their size, so the sample leaves out the many dips that never became sell-offs. The \"already out\" test is inferred from equity curves, and a rarely trading mean-reversion rule will often look out. The windows start at the peak, which is known in hindsight: a strategy cannot know it is at the start of a fall. Family means treat each strategy equally, so they say little about any one rule. Results are before trading costs and for the site's walk-forward setup only.",
            "zh": "12 次事件是个小样本，最大的几次决定了每一个平均值。这些事件是站内按幅度挑选的，所以没有包括大量没有演变成大跌的回调。“已经离场”是用净值曲线推断的，交易很少的均值回归规则看起来常常处在场外。窗口从高点开始，而高点只有事后才知道：策略无法知道自己正处在下跌的开端。类别平均对每个策略一视同仁，所以对单个规则说明不了什么。结果未计交易成本，仅适用于站内的滚动前推设置。"
          }
        ]
      },
      {
        "heading": {
          "en": "Takeaways",
          "zh": "要点"
        },
        "paragraphs": [
          {
            "en": [
              "Trend strategies were out at the start of the fall in 29.9% of cases (12 events), below their 38.6% all-days norm, so \"out before the crash\" is not what the replays show.",
              "They lost 4.7% against the market's 15.0% by exiting during the fall, and rebounded +3.0% against the market's +15.9% over the next 63 days.",
              "Mean-reversion strategies were out 96.7% of the time yet lost 4.0%, with 2020 alone costing them 15.5%.",
              "The 2020 crash, 2022 bear market and late 2018 account for 39% to 50% of summed losses; the two largest rebounds make up 44% of the trend family's rebound total.",
              "Twelve events cannot separate skill from circumstance. Read these figures as a description of what happened, not a forecast."
            ],
            "zh": [
              "12 次事件中，下跌开始时趋势策略平均 29.9% 已离场，低于其全部交易日 38.6% 的常态，所以回放并不支持“崩盘前离场”。",
              "它们靠下跌过程中离场，平均亏 4.7%，市场亏 15.0%；之后 63 天反弹 +3.0%，市场是 +15.9%。",
              "均值回归策略 96.7% 已在场外，却仍平均亏 4.0%，仅 2020 年一次就亏了 15.5%。",
              "2020 年暴跌、2022 年熊市和 2018 年底合计占亏损总和的 39% 到 50%；最大的两次反弹占趋势类反弹总和的 44%。",
              "12 次事件无法区分能力和运气。这些数字只是对已发生情况的描述，不是预测。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12"
  },
  {
    "slug": "volatility-regimes-what-follows",
    "title": {
      "en": "What Follows High Volatility? 21-Day Returns in 10 Markets",
      "zh": "高波动之后会怎样？10 个市场的 21 日收益"
    },
    "summary": {
      "en": "After high-volatility days, the next 21 days beat the market's own average in 5 of 10 markets and lagged it in the other 5, and no gap exceeds two standard errors. The one consistent pattern is wider outcomes: 9 of 10 markets had a larger spread of 21-day returns after high volatility.",
      "zh": "在高波动日之后，未来 21 天的收益在 10 个市场中有 5 个高于该市场自身的平均水平，另外 5 个更低，而且没有一个差距超过两个标准误。唯一稳定的规律是结果更分散：10 个市场里有 9 个在高波动之后 21 日收益的离散度更大。"
    },
    "date": "2026-11-12",
    "readTime": "5 min read",
    "category": "Risk",
    "featured": false,
    "tags": [
      "Volatility",
      "Market Regimes",
      "Forward Returns",
      "Sample Size"
    ],
    "sections": [
      {
        "heading": {
          "en": "The question",
          "zh": "问题"
        },
        "paragraphs": [
          {
            "en": "The site's market regime dashboard labels each market every day as steady up, volatile up, mixed, down or stress, and it shows what happened over the following month. A natural reading is that high volatility is a warning, or alternatively a buying opportunity. This article asks what the stored history says for each of the ten markets, and where it says nothing.",
            "zh": "站内的市场状态仪表盘每天给每个市场贴上稳步上涨、震荡上涨、方向不明、下跌或高压下跌的标签，并显示之后一个月发生了什么。自然的解读是，高波动是个警告，或者反过来是个买入机会。本文看的是，历史数据对十个市场分别说了什么，以及在哪些地方什么也说明不了。"
          },
          {
            "en": "Two cautions first. These are descriptive averages over overlapping windows, not forecasts, and for each market the number of independent observations is far smaller than the number of days. All results are from daily closes, with no trading costs involved.",
            "zh": "先说两点谨慎。这些是重叠窗口上的描述性平均值，不是预测，每个市场真正独立的观察数远小于天数。所有结果来自日线收盘价，不涉及交易成本。"
          }
        ]
      },
      {
        "heading": {
          "en": "How regimes and outcomes are defined",
          "zh": "状态和结果是怎么定义的"
        },
        "paragraphs": [
          {
            "en": "The rules come from the dashboard code and use closes up to that day only. A day is \"up\" when the close is above its 200-day average and the 50-day average is above the 200-day, \"down\" when both are below, and \"mixed\" otherwise. Volatility is the standard deviation of the last 20 daily returns, annualised, ranked against the previous 756 observations (about three years of trading days) of the same market. At the 80th percentile or above it counts as high. That gives five regimes: steady up (up, not high), volatile up (up, high), mixed, down (down, not high) and stress (down, high).",
            "zh": "规则来自仪表盘的代码，只用当天及之前的收盘价。收盘价在 200 日均线上方且 50 日均线在 200 日均线上方，算“上涨”；两者都在下方，算“下跌”；其余为“方向不明”。波动率是最近 20 个日收益的标准差（年化），与同一市场过去 756 个观察日（约三年的交易日）比较得到分位；达到第 80 百分位或更高就算高。由此得到五种状态：稳步上涨（上涨且不高）、震荡上涨（上涨且高）、方向不明、下跌（下跌且不高）和高压下跌（下跌且高）。"
          },
          {
            "en": "The outcome is the return from that day's close to the close 21 observations later. The first classified day needs 200 days of prices and a year of volatility history. Classified history therefore runs from 31 January 2011 for US stocks, gold, silver, oil, natural gas, broad commodities and agriculture (3,970 days, 15.8 years), from 17 January 2011 for EUR/USD (4,118 days), from 15 June 2015 for bitcoin (4,168 days, 11.4 years) and from 7 August 2018 for ether (3,019 days, 8.3 years). Bitcoin and ether trade every day, so their 21 observations are three calendar weeks.",
            "zh": "结果是从当天收盘到之后第 21 个观察日收盘的收益。第一个能分类的日子需要 200 天的价格和一年的波动率历史，所以有分类的历史，美股、黄金、白银、原油、天然气、综合大宗商品和农产品从 2011 年 1 月 31 日开始（3,970 天，15.8 年），欧元/美元从 2011 年 1 月 17 日开始（4,118 天），比特币从 2015 年 6 月 15 日开始（4,168 天，11.4 年），以太坊从 2018 年 8 月 7 日开始（3,019 天，8.3 年）。比特币和以太坊每天都交易，所以它们的 21 个观察日是三个日历周。"
          }
        ]
      },
      {
        "heading": {
          "en": "US stocks, regime by regime",
          "zh": "美股，逐个状态来看"
        },
        "paragraphs": [
          {
            "en": "US stocks are the clearest example. The average 21-day return over all classified days was +1.2% (median +1.6%, 68.4% of windows positive). By regime, with days in the regime and episodes:",
            "zh": "美股是最清楚的例子。所有已分类日子的 21 日平均收益为 +1.2%（中位数 +1.6%，68.4% 的窗口为正）。分状态看，括号为该状态的天数和出现次数："
          },
          {
            "en": [
              "Steady up: 2,923 days, 28 episodes; mean +1.0%, median +1.5%, 68.8% up.",
              "Volatile up: 238 days, 31 episodes; mean +0.6%, median +1.6%, 64.8% up.",
              "Mixed: 373 days, 46 episodes; mean +1.5%, median +2.0%, 62.7% up.",
              "Down: 109 days, 21 episodes; mean +0.3%, median +2.6%, 56.0% up.",
              "Stress: 327 days, 19 episodes; mean +3.5%, median +4.3%, 78.0% up."
            ],
            "zh": [
              "稳步上涨：2,923 天，28 次；均值 +1.0%，中位数 +1.5%，68.8% 为正。",
              "震荡上涨：238 天，31 次；均值 +0.6%，中位数 +1.6%，64.8% 为正。",
              "方向不明：373 天，46 次；均值 +1.5%，中位数 +2.0%，62.7% 为正。",
              "下跌：109 天，21 次；均值 +0.3%，中位数 +2.6%，56.0% 为正。",
              "高压下跌：327 天，19 次；均值 +3.5%，中位数 +4.3%，78.0% 为正。"
            ]
          },
          {
            "en": "Stress, the high-volatility downtrend, was followed by the best month on average. But 327 days in 19 episodes is only about 15.6 non-overlapping 21-day windows, and the spread was wide (standard deviation 4.9%). The \"down\" regime has only 109 days and its mean and median disagree, so it supports no reading.",
            "zh": "高压下跌，即高波动的下跌趋势，之后平均是最好的一个月。但 327 天分布在 19 次事件里，只相当于约 15.6 个互不重叠的 21 日窗口，而且离散度很大（标准差 4.9%）。“下跌”状态只有 109 天，均值与中位数不一致，不支持任何结论。"
          }
        ]
      },
      {
        "heading": {
          "en": "High volatility against the average, ten markets",
          "zh": "高波动与平均水平，十个市场"
        },
        "paragraphs": [
          {
            "en": "Pooling the two high-volatility regimes (volatile up and stress) gives a larger sample. For each market, high-volatility days that had a 21-day outcome, the number of episodes (the two regimes counted separately), the mean outcome and its gap to the all-days mean:",
            "zh": "把两种高波动状态（震荡上涨和高压下跌）合并，样本更大。对每个市场，列出有 21 日结果的高波动天数、出现次数（两种状态分别计数）、平均结果，以及与全部交易日均值的差距："
          },
          {
            "en": [
              "US stocks: 560 days, 50 episodes; +2.3% vs +1.2%, gap +1.11 points.",
              "Gold: 864 days, 63 episodes; +0.5% vs +0.7%, gap -0.15.",
              "Silver: 792 days, 56 episodes; +1.9% vs +0.7%, gap +1.21.",
              "Oil: 855 days, 48 episodes; +1.0% vs +0.3%, gap +0.73.",
              "Natural gas: 802 days, 61 episodes; -5.2% vs -1.3%, gap -3.90.",
              "Broad commodities: 836 days, 65 episodes; +1.5% vs +0.3%, gap +1.22.",
              "Agriculture: 617 days, 62 episodes; -0.5% vs 0.0%, gap -0.56.",
              "EUR/USD: 649 days, 57 episodes; -0.5% vs -0.1%, gap -0.39.",
              "Bitcoin: 623 days, 47 episodes; +8.4% vs +4.4%, gap +3.98.",
              "Ether: 448 days, 39 episodes; +0.7% vs +3.6%, gap -2.85."
            ],
            "zh": [
              "美股：560 天，50 次；+2.3% 对 +1.2%，差距 +1.11 个百分点。",
              "黄金：864 天，63 次；+0.5% 对 +0.7%，差距 -0.15。",
              "白银：792 天，56 次；+1.9% 对 +0.7%，差距 +1.21。",
              "原油：855 天，48 次；+1.0% 对 +0.3%，差距 +0.73。",
              "天然气：802 天，61 次；-5.2% 对 -1.3%，差距 -3.90。",
              "综合大宗商品：836 天，65 次；+1.5% 对 +0.3%，差距 +1.22。",
              "农产品：617 天，62 次；-0.5% 对 0.0%，差距 -0.56。",
              "欧元/美元：649 天，57 次；-0.5% 对 -0.1%，差距 -0.39。",
              "比特币：623 天，47 次；+8.4% 对 +4.4%，差距 +3.98。",
              "以太坊：448 天，39 次；+0.7% 对 +3.6%，差距 -2.85。"
            ]
          },
          {
            "en": "Five gaps are positive and five negative.",
            "zh": "五个差距为正，五个为负。"
          }
        ]
      },
      {
        "heading": {
          "en": "Where the pattern is real enough to mention",
          "zh": "哪里的规律值得一提"
        },
        "paragraphs": [
          {
            "en": "To judge size, I compared each gap with a standard error built from the market's 21-day return spread and the number of independent 21-day blocks (high-volatility days divided by 21). No market reaches a ratio of 2. The largest in absolute terms are natural gas (-1.80), broad commodities (+1.50), US stocks (+1.36) and bitcoin (+1.19). Natural gas is the clearest case of high volatility being followed by worse returns: -5.2% with 32.7% of windows positive against 42.6% for all days, with the same sign in both halves of the sample and in the median (-6.9% against -2.0%). Its stress regime alone (570 days, 42 episodes) averaged -5.5%.",
            "zh": "为了判断大小，我把每个差距与一个标准误比较，标准误由该市场 21 日收益的离散度和独立的 21 日区块数（高波动天数除以 21）算出。没有一个市场的比值达到 2。绝对值最大的是天然气（-1.80）、综合大宗商品（+1.50）、美股（+1.36）和比特币（+1.19）。天然气是高波动之后收益更差的最清楚的例子：-5.2%，正收益窗口占 32.7%，全部交易日是 42.6%，样本前后两半符号一致，中位数也是（-6.9% 对 -2.0%）。仅它的高压下跌状态（570 天，42 次）平均就是 -5.5%。"
          },
          {
            "en": "The pattern that does repeat is dispersion. After high volatility, the standard deviation of 21-day returns was larger than the all-days figure in 9 of 10 markets: US stocks 5.1% against 4.2%, silver 13.6% against 9.4%, oil 15.4% against 10.9%, bitcoin 24.4% against 18.2%. Ether was the exception (18.7% against 21.5%). Whatever the average return, a wider range of outcomes followed.",
            "zh": "真正重复出现的是离散度。高波动之后，21 日收益的标准差在 10 个市场中的 9 个大于全部日子的数字：美股 5.1% 对 4.2%，白银 13.6% 对 9.4%，原油 15.4% 对 10.9%，比特币 24.4% 对 18.2%。以太坊是例外（18.7% 对 21.5%）。无论平均收益如何，之后的结果范围都更宽。"
          },
          {
            "en": "In EUR/USD and agriculture, the stress regime was followed by a lower share of positive months (37.0% and 37.3%, against 48.3% and 48.0% for all days), with 513 and 276 days; the direction is consistent but the gaps are small.",
            "zh": "在欧元/美元和农产品上，高压下跌之后上涨月份的占比更低（37.0% 和 37.3%，全部日子是 48.3% 和 48.0%），天数分别为 513 和 276；方向一致，但差距很小。"
          }
        ]
      },
      {
        "heading": {
          "en": "Where the sample is too small or the pattern too weak",
          "zh": "样本太小或规律太弱的地方"
        },
        "paragraphs": [
          {
            "en": "Of the 50 market-and-regime cells, 5 have fewer than 200 days: US stocks \"down\" (109 days), silver stress (182), EUR/USD volatile up (136), bitcoin stress (154) and ether stress (199). Another 5 have fewer than 20 episodes: US stocks stress (19), oil volatile up (17), natural gas volatile up (19), bitcoin stress (15) and ether stress (16). Silver stress looks dramatic (+4.4% against +0.7% for all days, 66.1% positive) but rests on 182 days in 21 episodes, and oil's volatile-up regime (+5.5%, 71.8% positive) on 286 days in 17 episodes.",
            "zh": "在 50 个“市场加状态”的格子里，5 个不足 200 天：美股“下跌”（109 天）、白银高压下跌（182）、欧元/美元震荡上涨（136）、比特币高压下跌（154）和以太坊高压下跌（199）。另外 5 个出现次数不到 20 次：美股高压下跌（19）、原油震荡上涨（17）、天然气震荡上涨（19）、比特币高压下跌（15）和以太坊高压下跌（16）。白银的高压下跌看上去很惊人（+4.4% 对全部日子的 +0.7%，66.1% 为正），但只有 182 天、21 次；原油的震荡上涨（+5.5%，71.8% 为正）只有 286 天、17 次。"
          },
          {
            "en": "Sign changes also argue for caution. The gap flips between the first and second half of the sample for oil (-0.27 then +1.64 points) and broad commodities (-0.15 then +2.11). Bitcoin's volatile-up regime averaged +9.8% over 469 days while ether's averaged -1.8% over 249, two similar assets with opposite results. Gold's pooled gap (-0.15 points on the mean, +0.04 on the median) is simply flat.",
            "zh": "符号的翻转也提示谨慎。原油（先 -0.27，后 +1.64 个百分点）和综合大宗商品（先 -0.15，后 +2.11）的差距在样本前半段和后半段方向相反。比特币的震荡上涨状态平均 +9.8%（469 天），以太坊的则是 -1.8%（249 天），两个相似的资产结果相反。黄金合并后的差距（均值 -0.15 个百分点，中位数 +0.04）就是一条平线。"
          }
        ]
      },
      {
        "heading": {
          "en": "Takeaways",
          "zh": "要点"
        },
        "paragraphs": [
          {
            "en": [
              "The only repeated finding is wider outcomes after high volatility: 9 of 10 markets. Direction is mixed: 5 better, 5 worse.",
              "Natural gas is the clearest negative (-3.90 points, 802 days, 61 episodes), US stocks and broad commodities the clearest positives, but none of the ten differences is two standard errors from zero.",
              "US stock stress was followed by +3.5% on average and 78.0% positive months, from just 19 episodes.",
              "Cells with under 200 days or under 20 episodes, such as ether stress, say very little.",
              "These are descriptions of history over 8 to 16 years, not forecasts."
            ],
            "zh": [
              "唯一重复出现的发现是高波动之后结果更分散：10 个市场中的 9 个。方向则不一致：5 个更好，5 个更差。",
              "天然气是最清楚的负面例子（-3.90 个百分点，802 天，61 次），美股和综合大宗商品是最清楚的正面例子，但十个差距没有一个距零达到两个标准误。",
              "美股的高压下跌之后平均 +3.5%，上涨月份占 78.0%，但只有 19 次。",
              "不足 200 天或不足 20 次的格子，例如以太坊高压下跌，几乎说明不了什么。",
              "这些是对 8 到 16 年历史的描述，不是预测。"
            ]
          }
        ]
      }
    ],
    "dataAsOf": "2026-11-12"
  },
  {
    "slug": "gold-crash-2026-trading-strategies",
    "title": {
      "en": "Gold Fell a Third From Its 2026 Peak. Only 6 of 55 Trading Strategies Made Money.",
      "zh": "黄金从 2026 年高点跌了三分之一，55 个策略里只有 6 个赚钱"
    },
    "summary": {
      "en": "Gold peaked on 29 January 2026 and was 33.2% lower on 21 December. We checked what 55 rule-based strategies did over those eleven months. Six made money, and all but one did better than simply holding. But most of that protection came from owning less gold: only 16 did better than keeping a fixed share of money in gold.",
      "zh": "黄金在 2026 年 1 月 29 日见顶，到 12 月 21 日还低 33.2%。我们查了 55 个规则化策略在这 11 个月里的表现：6 个赚钱，只有 1 个比一直拿着还差。但它们少亏，主要是因为黄金拿得少：只有 16 个好过“固定拿一定比例、不择时”。"
    },
    "date": "2026-12-29",
    "readTime": "3 min read",
    "category": "Market Study",
    "featured": false,
    "tags": [
      "Gold",
      "2026",
      "Drawdown"
    ],
    "sections": [
      {
        "heading": {
          "en": "What happened to gold",
          "zh": "黄金这一年怎么了"
        },
        "paragraphs": [
          {
            "en": "The gold ETF (GLD) reached its high on 29 January 2026. By 20 November it had fallen 34.9%, and on 21 December it was still 33.2% below the high.",
            "zh": "黄金 ETF（GLD）在 2026 年 1 月 29 日创下最高价，到 11 月 20 日跌了 34.9%，12 月 21 日仍比高点低 33.2%。"
          },
          {
            "en": "We run 56 daily trading rules on gold and publish their positions every trading day. One of them, Elder Triple Screen, has never traded gold since our data starts in 2010, so this study covers the other 55. Every rule decides at one day's close and holds the new position from then on. Settings are chosen only on earlier data.",
            "zh": "我们每天在黄金上跑 56 条交易规则，并公布持仓。其中“埃尔德三重滤网”从 2010 年有数据以来一次都没交易过黄金，所以这里只看另外 55 个。每条规则都在当天收盘时决定仓位，从那时起持有。参数只用更早的数据来选。"
          }
        ]
      },
      {
        "heading": {
          "en": "Six made money",
          "zh": "6 个赚了钱"
        },
        "paragraphs": [
          {
            "en": "Over the 225 trading days after the peak, the typical strategy lost 14.7%, against 33.2% for holding. Six ended with a gain:",
            "zh": "见顶之后的 225 个交易日里，一直拿着亏 33.2%，策略的中位数是亏 14.7%。有 6 个是赚的："
          },
          {
            "en": {
              "type": "table",
              "caption": "Return from 29 January to 21 December 2026",
              "headers": [
                "Strategy",
                "Before costs",
                "After 10 basis points per trade",
                "Traded one day late",
                "Days in the market"
              ],
              "rows": [
                [
                  "RSI Mean Reversion",
                  "+22.6%",
                  "+19.7%",
                  "+9.6%",
                  "27 of 225"
                ],
                [
                  "Money Flow Index Reversion",
                  "+8.9%",
                  "+7.2%",
                  "−3.3%",
                  "70"
                ],
                [
                  "TRIX Reversion",
                  "+8.6%",
                  "+8.2%",
                  "+5.3%",
                  "10"
                ],
                [
                  "Z-Score Mean Reversion",
                  "+5.6%",
                  "+4.8%",
                  "+7.6%",
                  "39"
                ],
                [
                  "Volatility Regime Strategy",
                  "+5.2%",
                  "+4.2%",
                  "+10.2%",
                  "63"
                ],
                [
                  "Crisis Alpha",
                  "+0.6%",
                  "0.0%",
                  "−3.7%",
                  "78"
                ],
                [
                  "Holding gold",
                  "−33.2%",
                  "",
                  "",
                  "225"
                ]
              ]
            },
            "zh": {
              "type": "table",
              "caption": "2026 年 1 月 29 日到 12 月 21 日的收益",
              "headers": [
                "策略",
                "未扣成本",
                "每次交易扣 10 个基点",
                "晚一天成交",
                "持仓天数"
              ],
              "rows": [
                [
                  "RSI 均值回归",
                  "+22.6%",
                  "+19.7%",
                  "+9.6%",
                  "225 天里的 27 天"
                ],
                [
                  "资金流量指标回归",
                  "+8.9%",
                  "+7.2%",
                  "−3.3%",
                  "70"
                ],
                [
                  "TRIX 回归",
                  "+8.6%",
                  "+8.2%",
                  "+5.3%",
                  "10"
                ],
                [
                  "Z 分数均值回归",
                  "+5.6%",
                  "+4.8%",
                  "+7.6%",
                  "39"
                ],
                [
                  "波动率状态策略",
                  "+5.2%",
                  "+4.2%",
                  "+10.2%",
                  "63"
                ],
                [
                  "危机 Alpha",
                  "+0.6%",
                  "0.0%",
                  "−3.7%",
                  "78"
                ],
                [
                  "一直拿着黄金",
                  "−33.2%",
                  "",
                  "",
                  "225"
                ]
              ]
            }
          },
          {
            "en": "Four of the six buy after a sharp fall and sell the rebound. The best of them, RSI Mean Reversion, bought twelve times and held gold on only 27 days. More than half of its gain disappears if every trade happens one day later, so do not read 22.6% as a forecast. Crisis Alpha is the odd one out: it never owned gold. It bets on a fall when prices swing hard, and its 78 days were all spent short.",
            "zh": "6 个里有 4 个都是大跌之后买、反弹就卖。最好的是 RSI 均值回归，做了 12 次短线，总共只持仓 27 天。如果每次都晚一天成交，它的收益会少掉一半以上，所以别把 22.6% 当成预测。危机 Alpha 是个例外：它从没买过黄金，而是在波动变大时押下跌，那 78 天全是做空。"
          },
          {
            "en": "One strategy lost more than holding: 52-Week High Momentum, down 33.9%. It was fully invested at the peak and rode the fall down until March. Then it kept buying back in and selling again, usually within a day or two, while gold was 13% to 24% below its high.",
            "zh": "也有一个亏得比一直拿着还多：52 周新高动量，亏了 33.9%。见顶时它满仓，一路拿到 3 月才卖。之后金价比高点低 13% 到 24% 时，它又反复买进，多半一两天就卖掉。"
          }
        ]
      },
      {
        "heading": {
          "en": "Most of the protection was simply owning less",
          "zh": "少亏，主要是因为买得少"
        },
        "paragraphs": [
          {
            "en": "Losing less than the market sounds like skill. Often it is just a smaller position. The typical strategy had 30% of its money in gold on an average day, and 49 of the 55 averaged less than half.",
            "zh": "亏得比市场少，听起来像是有本事，其实很多时候只是仓位小。这些策略平均每天放在黄金上的钱，中位数只有 30%，55 个里有 49 个平均不到一半。"
          },
          {
            "en": "So we compared each strategy with the dullest alternative: keep that same share of money in gold every day, with no timing at all. That is the dashed line in the chart. Only 16 of the 55 finished above it. (Two strategies were net short, so their fixed share is a bet on a fall.)",
            "zh": "所以我们拿每个策略和最省事的做法比：每天都把同样比例的钱放在黄金上，完全不择时，也就是图里的虚线。55 个里只有 16 个在虚线上方。（有两个策略总体是做空的，它们对应的固定仓位就是押下跌。）"
          },
          {
            "en": [
              "Dip buyers (14 rules): 4 made money and 9 beat the fixed position. The typical one lost 6.6%.",
              "Trend rules (12): none made money and none beat the fixed position. The typical one lost 19.7%.",
              "Momentum rules (5): none made money and none beat the fixed position. The typical one lost 24.5%."
            ],
            "zh": [
              "抄底类（14 个）：4 个赚钱，9 个好过固定仓位，中位数亏 6.6%。",
              "趋势类（12 个）：没有一个赚钱，也没有一个好过固定仓位，中位数亏 19.7%。",
              "动量类（5 个）：没有一个赚钱，也没有一个好过固定仓位，中位数亏 24.5%。"
            ]
          },
          {
            "en": "Trend rules did get out of the long slide in the end. They gave up the gain in the first drop and then kept getting caught by short rebounds.",
            "zh": "趋势类规则最后确实躲开了漫长的下跌，但第一波急跌先吐回了利润，后面又一次次被短反弹骗进去。"
          }
        ]
      },
      {
        "heading": {
          "en": "Does the result survive costs and delays?",
          "zh": "扣掉成本、晚一天成交，结论还在吗？"
        },
        "paragraphs": [
          {
            "en": "The count does. With 10 basis points charged on every trade, six strategies still made money, although Crisis Alpha was barely above zero, and the typical loss was 15.0%. If every trade happens one day later, the count is again six, but not the same six: Money Flow Index and Crisis Alpha drop out, and Turn of Month and the Detrended Price Oscillator come in.",
            "zh": "数量没变。每次交易扣 10 个基点，还是 6 个赚钱，只是危机 Alpha 刚刚过零，中位数是亏 15.0%。如果每次都晚一天成交，赚钱的还是 6 个，但不是原来那 6 个：资金流量指标和危机 Alpha 掉了出去，换成了月末月初效应和去趋势价格震荡指标。"
          },
          {
            "en": "The starting day matters more. Gold lost 10.3% on 30 January, the day after the peak. Counted from that evening, 12 strategies made money instead of six. Choosing the exact top as the start is the harshest test, and nobody knew it was the top. Which rules win, and how many, depends partly on luck.",
            "zh": "影响更大的是从哪天算起。见顶第二天，也就是 1 月 30 日，黄金一天就跌了 10.3%。如果从那天收盘算起，赚钱的是 12 个，不是 6 个。从最高点算起是最严的一种算法，而当时没人知道那就是顶。哪些规则能赢、有几个能赢，都有运气的成分。"
          }
        ]
      },
      {
        "heading": {
          "en": "What to take from it",
          "zh": "可以带走的几点"
        },
        "paragraphs": [
          {
            "en": [
              "Most strategies lost less because they held less gold, not because their timing was good.",
              "Before you credit a strategy for losing less, compare it with a smaller, fixed position.",
              "One year in one market is a small test. In the five years to November 2026 only three of these strategies earned more than holding gold."
            ],
            "zh": [
              "多数策略少亏，是因为黄金拿得少，不是因为买卖时机选得好。",
              "夸一个策略“少亏”之前，先拿它和固定的小仓位比一比。",
              "一个市场、一年时间，样本很小。到 2026 年 11 月为止的五年里，这些策略只有 3 个比一直拿着黄金赚得多。"
            ]
          },
          {
            "en": "These are backtests on daily prices, not investment advice.",
            "zh": "以上是日线回测结果，不构成投资建议。"
          },
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "label": "Today's positions of every strategy on gold",
                  "href": "/market/gold/"
                },
                {
                  "label": "All 56 strategies on gold over five years",
                  "href": "/research/gold-trading-strategies-backtested/"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "label": "每个策略今天在黄金上的持仓",
                  "href": "/zh/market/gold/"
                },
                {
                  "label": "56 个策略在黄金上的五年成绩",
                  "href": "/zh/research/gold-trading-strategies-backtested/"
                }
              ]
            }
          }
        ]
      }
    ],
    "dataAsOf": "2026-12-21",
    "figure": {
      "title": {
        "en": "Gold since its peak: 55 strategies",
        "zh": "黄金见顶以来的 55 个策略"
      },
      "caption": {
        "en": "Return from 29 January to 21 December 2026, before costs, against average position. One dot per strategy. The dashed line is a fixed share of money in gold with no timing. Dots above it (teal or green) did better than that, dots below it (orange) did worse.",
        "zh": "2026 年 1 月 29 日到 12 月 21 日的收益（未扣成本）和平均仓位，一个点是一个策略。虚线是固定拿一定比例的黄金、不择时。线上方的点（青色或绿色）比它好，线下方的点（橙色）比它差。"
      },
      "svg": {
        "en": "<svg viewBox=\"0 0 440 330\" role=\"img\" aria-label=\"Return since the peak against average position size\" style=\"display:block;max-width:620px;margin:0 auto\"><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"284.0\" y2=\"284.0\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"288.0\" text-anchor=\"end\">-40%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"245.4\" y2=\"245.4\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"249.4\" text-anchor=\"end\">-30%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"206.9\" y2=\"206.9\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"210.9\" text-anchor=\"end\">-20%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"168.3\" y2=\"168.3\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"172.3\" text-anchor=\"end\">-10%</text><line class=\"qa-zero\" x1=\"52\" x2=\"426\" y1=\"129.7\" y2=\"129.7\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"133.7\" text-anchor=\"end\">0%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"91.1\" y2=\"91.1\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"95.1\" text-anchor=\"end\">+10%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"52.6\" y2=\"52.6\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"56.6\" text-anchor=\"end\">+20%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"14.0\" y2=\"14.0\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"18.0\" text-anchor=\"end\">+30%</text><text class=\"eq-axis\" style=\"font-size:12px\" x=\"52.0\" y=\"302.0\" text-anchor=\"start\">-50%</text><text class=\"eq-axis\" style=\"font-size:12px\" x=\"176.7\" y=\"302.0\" text-anchor=\"middle\">0%</text><text class=\"eq-axis\" style=\"font-size:12px\" x=\"301.3\" y=\"302.0\" text-anchor=\"middle\">50%</text><text class=\"eq-axis\" style=\"font-size:12px\" x=\"426.0\" y=\"302.0\" text-anchor=\"end\">100%</text><text class=\"eq-axis\" style=\"font-size:12px\" x=\"239.0\" y=\"322.0\" text-anchor=\"middle\">Average position (below 0%: betting on a fall)</text><path class=\"qa-line qa-line-c\" d=\"M52.0,57.9 L64.5,65.2 L76.9,72.5 L89.4,79.8 L101.9,87.1 L114.3,94.3 L126.8,101.4 L139.3,108.6 L151.7,115.7 L164.2,122.7 L176.7,129.7 L189.1,136.7 L201.6,143.6 L214.1,150.4 L226.5,157.2 L239.0,164.0 L251.5,170.7 L263.9,177.3 L276.4,183.9 L288.9,190.4 L301.3,196.9 L313.8,203.3 L326.3,209.6 L338.7,215.8 L351.2,222.0 L363.7,228.2 L376.1,234.2 L388.6,240.2 L401.1,246.1 L413.5,252.0 L426.0,257.8\"/><circle cx=\"90.2\" cy=\"127.4\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TAIL-01: +0.6%, -35%</title></circle><circle cx=\"146.7\" cy=\"246.7\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-14: -30.3%, -12%</title></circle><circle cx=\"177.8\" cy=\"169.3\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>REG-01: -10.3%, 0%</title></circle><circle cx=\"187.7\" cy=\"96.5\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>MR-13: +8.6%, 4%</title></circle><circle cx=\"196.6\" cy=\"152.2\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>KC-01: -5.8%, 8%</title></circle><circle cx=\"203.3\" cy=\"150.1\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>VOL-01: -5.3%, 11%</title></circle><circle cx=\"206.6\" cy=\"149.6\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>MR-16: -5.2%, 12%</title></circle><circle cx=\"206.6\" cy=\"175.4\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>ADX-01: -11.8%, 12%</title></circle><circle cx=\"206.6\" cy=\"42.4\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>MR-01: +22.6%, 12%</title></circle><circle cx=\"212.1\" cy=\"183.2\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>COMBO-04: -13.9%, 14%</title></circle><circle cx=\"219.9\" cy=\"108.0\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>MR-06: +5.6%, 17%</title></circle><circle cx=\"221.0\" cy=\"174.0\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>MR-04: -11.5%, 18%</title></circle><circle cx=\"222.1\" cy=\"144.1\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>MR-02: -3.7%, 18%</title></circle><circle cx=\"223.2\" cy=\"200.0\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-11: -18.2%, 19%</title></circle><circle cx=\"225.4\" cy=\"172.8\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-10: -11.2%, 20%</title></circle><circle cx=\"227.6\" cy=\"109.5\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>VOL-13: +5.2%, 20%</title></circle><circle cx=\"228.7\" cy=\"148.9\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>COMBO-01: -5.0%, 21%</title></circle><circle cx=\"229.9\" cy=\"166.0\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-16: -9.4%, 21%</title></circle><circle cx=\"229.9\" cy=\"184.1\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-02: -14.1%, 21%</title></circle><circle cx=\"233.2\" cy=\"174.9\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TURTLE-01: -11.7%, 23%</title></circle><circle cx=\"237.6\" cy=\"147.4\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>REG-10: -4.6%, 24%</title></circle><circle cx=\"237.6\" cy=\"212.2\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>MOM-06: -21.4%, 24%</title></circle><circle cx=\"243.2\" cy=\"190.8\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>MR-07: -15.8%, 27%</title></circle><circle cx=\"246.5\" cy=\"129.8\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>CAL-01: -0.0%, 28%</title></circle><circle cx=\"246.5\" cy=\"223.2\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>VOL-10: -24.2%, 28%</title></circle><circle cx=\"248.7\" cy=\"164.2\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>RISK-03: -8.9%, 29%</title></circle><circle cx=\"251.8\" cy=\"186.3\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>RP-01: -14.7%, 30%</title></circle><circle cx=\"252.0\" cy=\"209.2\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-20: -20.6%, 30%</title></circle><circle cx=\"253.1\" cy=\"202.4\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-15: -18.9%, 31%</title></circle><circle cx=\"253.1\" cy=\"207.9\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>SUPER-01: -20.3%, 31%</title></circle><circle cx=\"254.2\" cy=\"95.3\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>MR-12: +8.9%, 31%</title></circle><circle cx=\"258.1\" cy=\"208.8\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>MOM-10: -20.5%, 33%</title></circle><circle cx=\"259.8\" cy=\"222.9\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-17: -24.1%, 33%</title></circle><circle cx=\"262.0\" cy=\"211.4\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>EVENT-01: -21.2%, 34%</title></circle><circle cx=\"264.2\" cy=\"179.7\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-18: -13.0%, 35%</title></circle><circle cx=\"265.3\" cy=\"191.5\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>MR-14: -16.0%, 36%</title></circle><circle cx=\"271.7\" cy=\"219.4\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>REG-14: -23.2%, 38%</title></circle><circle cx=\"272.0\" cy=\"260.6\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>MOM-03: -33.9%, 38%</title></circle><circle cx=\"274.5\" cy=\"225.7\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>RISK-01: -24.9%, 39%</title></circle><circle cx=\"276.5\" cy=\"224.3\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>MOM-11: -24.5%, 40%</title></circle><circle cx=\"277.5\" cy=\"232.9\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-12: -26.8%, 40%</title></circle><circle cx=\"279.7\" cy=\"181.2\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>COMBO-02: -13.4%, 41%</title></circle><circle cx=\"280.8\" cy=\"191.1\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>MR-05: -15.9%, 42%</title></circle><circle cx=\"283.0\" cy=\"245.2\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>SAR-01: -29.9%, 43%</title></circle><circle cx=\"284.2\" cy=\"166.9\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>MR-15: -9.6%, 43%</title></circle><circle cx=\"285.3\" cy=\"213.9\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>SEAS-01: -21.8%, 44%</title></circle><circle cx=\"291.9\" cy=\"228.9\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-05: -25.7%, 46%</title></circle><circle cx=\"293.0\" cy=\"218.5\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>RISK-04: -23.0%, 47%</title></circle><circle cx=\"295.2\" cy=\"196.6\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>HMA-01: -17.4%, 48%</title></circle><circle cx=\"303.0\" cy=\"154.2\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>MR-10: -6.4%, 51%</title></circle><circle cx=\"308.5\" cy=\"218.3\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-13: -23.0%, 53%</title></circle><circle cx=\"309.6\" cy=\"192.9\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>MR-03: -16.4%, 53%</title></circle><circle cx=\"324.1\" cy=\"155.8\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>MR-11: -6.8%, 59%</title></circle><circle cx=\"382.8\" cy=\"242.8\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>MOM-01: -29.3%, 83%</title></circle><circle cx=\"407.2\" cy=\"246.2\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>COMBO-03: -30.2%, 92%</title></circle><text class=\"eq-axis\" style=\"font-size:12px\" x=\"215.6\" y=\"46.4\" text-anchor=\"start\">RSI</text></svg>",
        "zh": "<svg viewBox=\"0 0 440 330\" role=\"img\" aria-label=\"见顶以来的收益与平均仓位\" style=\"display:block;max-width:620px;margin:0 auto\"><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"284.0\" y2=\"284.0\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"288.0\" text-anchor=\"end\">-40%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"245.4\" y2=\"245.4\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"249.4\" text-anchor=\"end\">-30%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"206.9\" y2=\"206.9\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"210.9\" text-anchor=\"end\">-20%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"168.3\" y2=\"168.3\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"172.3\" text-anchor=\"end\">-10%</text><line class=\"qa-zero\" x1=\"52\" x2=\"426\" y1=\"129.7\" y2=\"129.7\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"133.7\" text-anchor=\"end\">0%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"91.1\" y2=\"91.1\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"95.1\" text-anchor=\"end\">+10%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"52.6\" y2=\"52.6\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"56.6\" text-anchor=\"end\">+20%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"14.0\" y2=\"14.0\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"18.0\" text-anchor=\"end\">+30%</text><text class=\"eq-axis\" style=\"font-size:12px\" x=\"52.0\" y=\"302.0\" text-anchor=\"start\">-50%</text><text class=\"eq-axis\" style=\"font-size:12px\" x=\"176.7\" y=\"302.0\" text-anchor=\"middle\">0%</text><text class=\"eq-axis\" style=\"font-size:12px\" x=\"301.3\" y=\"302.0\" text-anchor=\"middle\">50%</text><text class=\"eq-axis\" style=\"font-size:12px\" x=\"426.0\" y=\"302.0\" text-anchor=\"end\">100%</text><text class=\"eq-axis\" style=\"font-size:12px\" x=\"239.0\" y=\"322.0\" text-anchor=\"middle\">平均仓位（低于 0% 是押下跌）</text><path class=\"qa-line qa-line-c\" d=\"M52.0,57.9 L64.5,65.2 L76.9,72.5 L89.4,79.8 L101.9,87.1 L114.3,94.3 L126.8,101.4 L139.3,108.6 L151.7,115.7 L164.2,122.7 L176.7,129.7 L189.1,136.7 L201.6,143.6 L214.1,150.4 L226.5,157.2 L239.0,164.0 L251.5,170.7 L263.9,177.3 L276.4,183.9 L288.9,190.4 L301.3,196.9 L313.8,203.3 L326.3,209.6 L338.7,215.8 L351.2,222.0 L363.7,228.2 L376.1,234.2 L388.6,240.2 L401.1,246.1 L413.5,252.0 L426.0,257.8\"/><circle cx=\"90.2\" cy=\"127.4\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TAIL-01: +0.6%, -35%</title></circle><circle cx=\"146.7\" cy=\"246.7\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-14: -30.3%, -12%</title></circle><circle cx=\"177.8\" cy=\"169.3\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>REG-01: -10.3%, 0%</title></circle><circle cx=\"187.7\" cy=\"96.5\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>MR-13: +8.6%, 4%</title></circle><circle cx=\"196.6\" cy=\"152.2\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>KC-01: -5.8%, 8%</title></circle><circle cx=\"203.3\" cy=\"150.1\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>VOL-01: -5.3%, 11%</title></circle><circle cx=\"206.6\" cy=\"149.6\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>MR-16: -5.2%, 12%</title></circle><circle cx=\"206.6\" cy=\"175.4\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>ADX-01: -11.8%, 12%</title></circle><circle cx=\"206.6\" cy=\"42.4\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>MR-01: +22.6%, 12%</title></circle><circle cx=\"212.1\" cy=\"183.2\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>COMBO-04: -13.9%, 14%</title></circle><circle cx=\"219.9\" cy=\"108.0\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>MR-06: +5.6%, 17%</title></circle><circle cx=\"221.0\" cy=\"174.0\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>MR-04: -11.5%, 18%</title></circle><circle cx=\"222.1\" cy=\"144.1\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>MR-02: -3.7%, 18%</title></circle><circle cx=\"223.2\" cy=\"200.0\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-11: -18.2%, 19%</title></circle><circle cx=\"225.4\" cy=\"172.8\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-10: -11.2%, 20%</title></circle><circle cx=\"227.6\" cy=\"109.5\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>VOL-13: +5.2%, 20%</title></circle><circle cx=\"228.7\" cy=\"148.9\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>COMBO-01: -5.0%, 21%</title></circle><circle cx=\"229.9\" cy=\"166.0\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-16: -9.4%, 21%</title></circle><circle cx=\"229.9\" cy=\"184.1\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-02: -14.1%, 21%</title></circle><circle cx=\"233.2\" cy=\"174.9\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TURTLE-01: -11.7%, 23%</title></circle><circle cx=\"237.6\" cy=\"147.4\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>REG-10: -4.6%, 24%</title></circle><circle cx=\"237.6\" cy=\"212.2\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>MOM-06: -21.4%, 24%</title></circle><circle cx=\"243.2\" cy=\"190.8\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>MR-07: -15.8%, 27%</title></circle><circle cx=\"246.5\" cy=\"129.8\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>CAL-01: -0.0%, 28%</title></circle><circle cx=\"246.5\" cy=\"223.2\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>VOL-10: -24.2%, 28%</title></circle><circle cx=\"248.7\" cy=\"164.2\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>RISK-03: -8.9%, 29%</title></circle><circle cx=\"251.8\" cy=\"186.3\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>RP-01: -14.7%, 30%</title></circle><circle cx=\"252.0\" cy=\"209.2\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-20: -20.6%, 30%</title></circle><circle cx=\"253.1\" cy=\"202.4\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-15: -18.9%, 31%</title></circle><circle cx=\"253.1\" cy=\"207.9\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>SUPER-01: -20.3%, 31%</title></circle><circle cx=\"254.2\" cy=\"95.3\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>MR-12: +8.9%, 31%</title></circle><circle cx=\"258.1\" cy=\"208.8\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>MOM-10: -20.5%, 33%</title></circle><circle cx=\"259.8\" cy=\"222.9\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-17: -24.1%, 33%</title></circle><circle cx=\"262.0\" cy=\"211.4\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>EVENT-01: -21.2%, 34%</title></circle><circle cx=\"264.2\" cy=\"179.7\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-18: -13.0%, 35%</title></circle><circle cx=\"265.3\" cy=\"191.5\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>MR-14: -16.0%, 36%</title></circle><circle cx=\"271.7\" cy=\"219.4\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>REG-14: -23.2%, 38%</title></circle><circle cx=\"272.0\" cy=\"260.6\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>MOM-03: -33.9%, 38%</title></circle><circle cx=\"274.5\" cy=\"225.7\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>RISK-01: -24.9%, 39%</title></circle><circle cx=\"276.5\" cy=\"224.3\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>MOM-11: -24.5%, 40%</title></circle><circle cx=\"277.5\" cy=\"232.9\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-12: -26.8%, 40%</title></circle><circle cx=\"279.7\" cy=\"181.2\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>COMBO-02: -13.4%, 41%</title></circle><circle cx=\"280.8\" cy=\"191.1\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>MR-05: -15.9%, 42%</title></circle><circle cx=\"283.0\" cy=\"245.2\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>SAR-01: -29.9%, 43%</title></circle><circle cx=\"284.2\" cy=\"166.9\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>MR-15: -9.6%, 43%</title></circle><circle cx=\"285.3\" cy=\"213.9\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>SEAS-01: -21.8%, 44%</title></circle><circle cx=\"291.9\" cy=\"228.9\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-05: -25.7%, 46%</title></circle><circle cx=\"293.0\" cy=\"218.5\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>RISK-04: -23.0%, 47%</title></circle><circle cx=\"295.2\" cy=\"196.6\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>HMA-01: -17.4%, 48%</title></circle><circle cx=\"303.0\" cy=\"154.2\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>MR-10: -6.4%, 51%</title></circle><circle cx=\"308.5\" cy=\"218.3\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>TREND-13: -23.0%, 53%</title></circle><circle cx=\"309.6\" cy=\"192.9\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>MR-03: -16.4%, 53%</title></circle><circle cx=\"324.1\" cy=\"155.8\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>MR-11: -6.8%, 59%</title></circle><circle cx=\"382.8\" cy=\"242.8\" r=\"4.5\" style=\"fill:var(--accent-2);stroke:var(--surface);stroke-width:1.5\"><title>MOM-01: -29.3%, 83%</title></circle><circle cx=\"407.2\" cy=\"246.2\" r=\"4.5\" style=\"fill:var(--accent);stroke:var(--surface);stroke-width:1.5\"><title>COMBO-03: -30.2%, 92%</title></circle><text class=\"eq-axis\" style=\"font-size:12px\" x=\"215.6\" y=\"46.4\" text-anchor=\"start\">RSI</text></svg>"
      }
    }
  },
  {
    "slug": "santa-claus-rally-stocks-vs-gold",
    "title": {
      "en": "The Santa Claus Rally: Nothing Special in Stocks Since 2010, but Gold Rose 14 Times in 16",
      "zh": "圣诞行情：2010 年以来美股没什么特别，黄金 16 次涨了 14 次"
    },
    "summary": {
      "en": "The Santa Claus rally covers the last five trading days of December and the first two of January. Since 2010 the S&P 500 has gained 0.35% on average in that window, about the same as in any seven days. Gold gained 1.85% and rose in 14 of 16 years. Then again, the last three years were close to flat.",
      "zh": "圣诞行情指 12 月最后五个交易日加 1 月头两个交易日。2010 年以来，标普 500 在这段时间平均涨 0.35%，和任意七天差不多。黄金平均涨 1.85%，16 年里涨了 14 年。不过最近三年，黄金也没怎么涨。"
    },
    "date": "2026-12-24",
    "readTime": "3 min read",
    "category": "Market Study",
    "featured": false,
    "tags": [
      "Seasonality",
      "Gold",
      "S&P 500"
    ],
    "sections": [
      {
        "heading": {
          "en": "What we measured",
          "zh": "我们怎么算的"
        },
        "paragraphs": [
          {
            "en": "The usual definition is seven trading days: the last five of December and the first two of January. This season they run from 24 December 2026 to 5 January 2027.",
            "zh": "通常的定义是七个交易日：12 月最后五个，加上 1 月头两个。今年是 2026 年 12 月 24 日到 2027 年 1 月 5 日。"
          },
          {
            "en": "We measured every complete window since December 2010, sixteen in all, on the S&P 500 (SPY) and gold (GLD), dividends included. You buy at the close before the first day and sell at the close of the seventh. As a yardstick we used the average return of every seven-day stretch in the same data.",
            "zh": "我们算了 2010 年 12 月以来每一个完整的窗口，一共 16 个，看标普 500（SPY）和黄金（GLD），分红算在内。在第一天的前一个收盘价买入，第七天收盘卖出。对照的标准，是同一份数据里任意连续七天的平均收益。"
          }
        ]
      },
      {
        "heading": {
          "en": "Stocks: no sign of Santa",
          "zh": "美股：看不到圣诞老人"
        },
        "paragraphs": [
          {
            "en": {
              "type": "table",
              "caption": "The seven-day window, 2010 to January 2026",
              "headers": [
                "",
                "S&P 500",
                "Gold"
              ],
              "rows": [
                [
                  "Average return",
                  "+0.35%",
                  "+1.85%"
                ],
                [
                  "Any seven days",
                  "+0.38%",
                  "+0.22%"
                ],
                [
                  "Years with a gain",
                  "11 of 16",
                  "14 of 16"
                ],
                [
                  "Bought and sold a day late",
                  "+0.30%",
                  "+1.66%"
                ],
                [
                  "After 10 basis points each way",
                  "+0.15%",
                  "+1.65%"
                ]
              ]
            },
            "zh": {
              "type": "table",
              "caption": "七天窗口的结果，2010 年到 2026 年 1 月",
              "headers": [
                "",
                "标普 500",
                "黄金"
              ],
              "rows": [
                [
                  "平均收益",
                  "+0.35%",
                  "+1.85%"
                ],
                [
                  "任意七天",
                  "+0.38%",
                  "+0.22%"
                ],
                [
                  "上涨的年份",
                  "16 年里 11 年",
                  "16 年里 14 年"
                ],
                [
                  "买卖都晚一天",
                  "+0.30%",
                  "+1.66%"
                ],
                [
                  "买卖各扣 10 个基点",
                  "+0.15%",
                  "+1.65%"
                ]
              ]
            }
          },
          {
            "en": "The S&P 500 did rise in most years, but it rises in 62% of all seven-day stretches anyway. In the last three seasons it slipped each time: −0.8%, −0.5% and −0.03%.",
            "zh": "标普 500 多数年份确实涨了，但它本来就有 62% 的七天是涨的。最近三次还都没涨：−0.8%、−0.5% 和 −0.03%。"
          }
        ]
      },
      {
        "heading": {
          "en": "Gold: a stronger pattern than we expected",
          "zh": "黄金：比我们预想的明显"
        },
        "paragraphs": [
          {
            "en": "Gold's average is about eight times its usual seven-day return. It holds up if you trade a day late, and after costs. It was the same in both halves of the period, 1.8% in the first eight years and 1.9% in the last eight.",
            "zh": "黄金这七天的平均涨幅，大约是平时七天的八倍。晚一天买卖、扣掉成本，结果都还在。前八年平均 1.8%，后八年平均 1.9%，两段差不多。"
          },
          {
            "en": "We also moved the window to every other starting day within half a year. Out of 251 other starting days, only one had a higher average: ten trading days later, in January.",
            "zh": "我们还把窗口往前、往后挪，把前后半年里的其他起始日都试了一遍。251 个起始日里，只有一个平均涨幅更高，就是再晚十个交易日，已经到了 1 月。"
          }
        ]
      },
      {
        "heading": {
          "en": "Three reasons not to bet on it",
          "zh": "别急着下注，有三个原因"
        },
        "paragraphs": [
          {
            "en": [
              "We looked at ten markets. Test ten and one of them will often look good by chance. Silver, which usually moves with gold, also rose (+2.4% on average). Bitcoin and ether rose more, but they have only 12 and 9 windows and swing far more. Oil, natural gas, farm goods and EUR/USD showed nothing clear.",
              "Sixteen windows are few, and we know of no solid reason why gold should rise in exactly these days.",
              "It has faded lately: −0.2%, +1.1% and −1.2% in the last three seasons."
            ],
            "zh": [
              "我们一共看了十个市场。看得多了，碰巧总会有一个好看。通常和黄金同涨同跌的白银也涨了（平均 +2.4%）。比特币和以太坊平均涨得更多，但分别只有 12 个和 9 个窗口，波动也大得多。原油、天然气、农产品和欧元/美元看不出明显规律。",
              "16 个窗口太少，我们也没找到可靠的理由，说明黄金为什么偏偏该在这几天涨。",
              "最近三次弱了不少：−0.2%、+1.1%、−1.2%。"
            ]
          }
        ]
      },
      {
        "heading": {
          "en": "This year",
          "zh": "今年会怎样"
        },
        "paragraphs": [
          {
            "en": "Gold goes into this window about a third below its high of the past year, a deeper one-year fall than before any of the sixteen windows above. We will add the result here on 6 January, whichever way it goes.",
            "zh": "今年进入这个窗口时，黄金比过去一年的高点低了大约三分之一，前面 16 次都没有跌得这么深。1 月 6 日我们会把结果补在这里，不管涨还是跌。"
          },
          {
            "en": "These are historical figures, not investment advice.",
            "zh": "以上是历史数据，不构成投资建议。"
          },
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "label": "Today's positions of 56 strategies on gold",
                  "href": "/market/gold/"
                },
                {
                  "label": "The Santa Claus rally claim, retested every day",
                  "href": "/claims/santa-claus-rally/"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "label": "56 个策略今天在黄金上的持仓",
                  "href": "/zh/market/gold/"
                },
                {
                  "label": "“圣诞行情”这个说法，每天重新检验",
                  "href": "/zh/claims/santa-claus-rally/"
                }
              ]
            }
          }
        ]
      }
    ],
    "dataAsOf": "2026-12-21",
    "figure": {
      "title": {
        "en": "The Santa rally window, year by year",
        "zh": "每年的圣诞行情窗口"
      },
      "caption": {
        "en": "Return over the last five trading days of December and the first two of January, before costs. Years mark the December.",
        "zh": "12 月最后五个交易日加 1 月头两个交易日的收益，未扣成本。年份指 12 月那一年。"
      },
      "svg": {
        "en": "<svg viewBox=\"0 0 440 330\" role=\"img\" aria-label=\"Santa rally return by year, S&amp;P 500 and gold\" style=\"display:block;max-width:620px;margin:0 auto\"><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"284.0\" y2=\"284.0\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"288.0\" text-anchor=\"end\">-4%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"254.0\" y2=\"254.0\"/><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"224.0\" y2=\"224.0\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"228.0\" text-anchor=\"end\">-2%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"194.0\" y2=\"194.0\"/><line class=\"qa-zero\" x1=\"52\" x2=\"426\" y1=\"164.0\" y2=\"164.0\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"168.0\" text-anchor=\"end\">0%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"134.0\" y2=\"134.0\"/><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"104.0\" y2=\"104.0\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"108.0\" text-anchor=\"end\">+2%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"74.0\" y2=\"74.0\"/><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"44.0\" y2=\"44.0\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"48.0\" text-anchor=\"end\">+4%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"14.0\" y2=\"14.0\"/><rect x=\"54.8\" y=\"131.1\" width=\"8.4\" height=\"32.9\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2010: +1.10%</title></rect><rect x=\"65.2\" y=\"162.0\" width=\"8.4\" height=\"2.0\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2010: +0.07%</title></rect><text class=\"eq-axis\" style=\"font-size:12px\" x=\"63.7\" y=\"302.0\" text-anchor=\"middle\">2010</text><rect x=\"78.2\" y=\"105.9\" width=\"8.4\" height=\"58.1\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2011: +1.94%</title></rect><rect x=\"88.6\" y=\"151.1\" width=\"8.4\" height=\"12.9\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2011: +0.43%</title></rect><rect x=\"101.6\" y=\"102.2\" width=\"8.4\" height=\"61.8\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2012: +2.06%</title></rect><rect x=\"112.0\" y=\"147.8\" width=\"8.4\" height=\"16.2\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2012: +0.54%</title></rect><rect x=\"124.9\" y=\"158.2\" width=\"8.4\" height=\"5.8\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2013: +0.19%</title></rect><rect x=\"135.3\" y=\"67.7\" width=\"8.4\" height=\"96.3\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2013: +3.21%</title></rect><text class=\"eq-axis\" style=\"font-size:12px\" x=\"133.8\" y=\"302.0\" text-anchor=\"middle\">2013</text><rect x=\"148.3\" y=\"164.0\" width=\"8.4\" height=\"87.1\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2014: -2.90%</title></rect><rect x=\"158.7\" y=\"82.8\" width=\"8.4\" height=\"81.2\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2014: +2.71%</title></rect><rect x=\"171.7\" y=\"164.0\" width=\"8.4\" height=\"67.9\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2015: -2.26%</title></rect><rect x=\"182.1\" y=\"138.6\" width=\"8.4\" height=\"25.4\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2015: +0.85%</title></rect><rect x=\"195.1\" y=\"148.1\" width=\"8.4\" height=\"15.9\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2016: +0.53%</title></rect><rect x=\"205.5\" y=\"72.8\" width=\"8.4\" height=\"91.2\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2016: +3.04%</title></rect><text class=\"eq-axis\" style=\"font-size:12px\" x=\"203.9\" y=\"302.0\" text-anchor=\"middle\">2016</text><rect x=\"218.4\" y=\"131.6\" width=\"8.4\" height=\"32.4\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2017: +1.08%</title></rect><rect x=\"228.8\" y=\"51.5\" width=\"8.4\" height=\"112.5\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2017: +3.75%</title></rect><rect x=\"241.8\" y=\"120.3\" width=\"8.4\" height=\"43.7\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2018: +1.46%</title></rect><rect x=\"252.2\" y=\"70.2\" width=\"8.4\" height=\"93.8\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2018: +3.13%</title></rect><rect x=\"265.2\" y=\"152.9\" width=\"8.4\" height=\"11.1\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2019: +0.37%</title></rect><rect x=\"275.6\" y=\"37.4\" width=\"8.4\" height=\"126.6\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2019: +4.22%</title></rect><text class=\"eq-axis\" style=\"font-size:12px\" x=\"274.1\" y=\"302.0\" text-anchor=\"middle\">2019</text><rect x=\"288.6\" y=\"133.4\" width=\"8.4\" height=\"30.6\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2020: +1.02%</title></rect><rect x=\"299.0\" y=\"40.6\" width=\"8.4\" height=\"123.4\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2020: +4.11%</title></rect><rect x=\"311.9\" y=\"119.7\" width=\"8.4\" height=\"44.3\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2021: +1.48%</title></rect><rect x=\"322.3\" y=\"153.3\" width=\"8.4\" height=\"10.7\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2021: +0.36%</title></rect><rect x=\"335.3\" y=\"140.0\" width=\"8.4\" height=\"24.0\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2022: +0.80%</title></rect><rect x=\"345.7\" y=\"57.7\" width=\"8.4\" height=\"106.3\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2022: +3.54%</title></rect><text class=\"eq-axis\" style=\"font-size:12px\" x=\"344.2\" y=\"302.0\" text-anchor=\"middle\">2022</text><rect x=\"358.7\" y=\"164.0\" width=\"8.4\" height=\"24.8\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2023: -0.83%</title></rect><rect x=\"369.1\" y=\"164.0\" width=\"8.4\" height=\"4.7\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2023: -0.16%</title></rect><rect x=\"382.1\" y=\"164.0\" width=\"8.4\" height=\"13.8\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2024: -0.46%</title></rect><rect x=\"392.5\" y=\"132.4\" width=\"8.4\" height=\"31.6\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2024: +1.05%</title></rect><rect x=\"405.4\" y=\"164.0\" width=\"8.4\" height=\"1.0\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2025: -0.03%</title></rect><rect x=\"415.8\" y=\"164.0\" width=\"8.4\" height=\"35.4\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2025: -1.18%</title></rect><text class=\"eq-axis\" style=\"font-size:12px\" x=\"414.3\" y=\"302.0\" text-anchor=\"middle\">2025</text><rect x=\"130.0\" y=\"313\" width=\"11\" height=\"11\" rx=\"2\" style=\"fill:var(--accent-2)\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"147.0\" y=\"323.0\" text-anchor=\"start\">S&amp;P 500</text><rect x=\"240.0\" y=\"313\" width=\"11\" height=\"11\" rx=\"2\" style=\"fill:var(--accent)\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"257.0\" y=\"323.0\" text-anchor=\"start\">Gold</text></svg>",
        "zh": "<svg viewBox=\"0 0 440 330\" role=\"img\" aria-label=\"标普 500 和黄金每年的圣诞行情收益\" style=\"display:block;max-width:620px;margin:0 auto\"><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"284.0\" y2=\"284.0\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"288.0\" text-anchor=\"end\">-4%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"254.0\" y2=\"254.0\"/><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"224.0\" y2=\"224.0\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"228.0\" text-anchor=\"end\">-2%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"194.0\" y2=\"194.0\"/><line class=\"qa-zero\" x1=\"52\" x2=\"426\" y1=\"164.0\" y2=\"164.0\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"168.0\" text-anchor=\"end\">0%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"134.0\" y2=\"134.0\"/><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"104.0\" y2=\"104.0\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"108.0\" text-anchor=\"end\">+2%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"74.0\" y2=\"74.0\"/><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"44.0\" y2=\"44.0\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"46.0\" y=\"48.0\" text-anchor=\"end\">+4%</text><line class=\"eq-grid\" x1=\"52\" x2=\"426\" y1=\"14.0\" y2=\"14.0\"/><rect x=\"54.8\" y=\"131.1\" width=\"8.4\" height=\"32.9\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2010: +1.10%</title></rect><rect x=\"65.2\" y=\"162.0\" width=\"8.4\" height=\"2.0\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2010: +0.07%</title></rect><text class=\"eq-axis\" style=\"font-size:12px\" x=\"63.7\" y=\"302.0\" text-anchor=\"middle\">2010</text><rect x=\"78.2\" y=\"105.9\" width=\"8.4\" height=\"58.1\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2011: +1.94%</title></rect><rect x=\"88.6\" y=\"151.1\" width=\"8.4\" height=\"12.9\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2011: +0.43%</title></rect><rect x=\"101.6\" y=\"102.2\" width=\"8.4\" height=\"61.8\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2012: +2.06%</title></rect><rect x=\"112.0\" y=\"147.8\" width=\"8.4\" height=\"16.2\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2012: +0.54%</title></rect><rect x=\"124.9\" y=\"158.2\" width=\"8.4\" height=\"5.8\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2013: +0.19%</title></rect><rect x=\"135.3\" y=\"67.7\" width=\"8.4\" height=\"96.3\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2013: +3.21%</title></rect><text class=\"eq-axis\" style=\"font-size:12px\" x=\"133.8\" y=\"302.0\" text-anchor=\"middle\">2013</text><rect x=\"148.3\" y=\"164.0\" width=\"8.4\" height=\"87.1\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2014: -2.90%</title></rect><rect x=\"158.7\" y=\"82.8\" width=\"8.4\" height=\"81.2\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2014: +2.71%</title></rect><rect x=\"171.7\" y=\"164.0\" width=\"8.4\" height=\"67.9\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2015: -2.26%</title></rect><rect x=\"182.1\" y=\"138.6\" width=\"8.4\" height=\"25.4\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2015: +0.85%</title></rect><rect x=\"195.1\" y=\"148.1\" width=\"8.4\" height=\"15.9\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2016: +0.53%</title></rect><rect x=\"205.5\" y=\"72.8\" width=\"8.4\" height=\"91.2\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2016: +3.04%</title></rect><text class=\"eq-axis\" style=\"font-size:12px\" x=\"203.9\" y=\"302.0\" text-anchor=\"middle\">2016</text><rect x=\"218.4\" y=\"131.6\" width=\"8.4\" height=\"32.4\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2017: +1.08%</title></rect><rect x=\"228.8\" y=\"51.5\" width=\"8.4\" height=\"112.5\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2017: +3.75%</title></rect><rect x=\"241.8\" y=\"120.3\" width=\"8.4\" height=\"43.7\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2018: +1.46%</title></rect><rect x=\"252.2\" y=\"70.2\" width=\"8.4\" height=\"93.8\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2018: +3.13%</title></rect><rect x=\"265.2\" y=\"152.9\" width=\"8.4\" height=\"11.1\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2019: +0.37%</title></rect><rect x=\"275.6\" y=\"37.4\" width=\"8.4\" height=\"126.6\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2019: +4.22%</title></rect><text class=\"eq-axis\" style=\"font-size:12px\" x=\"274.1\" y=\"302.0\" text-anchor=\"middle\">2019</text><rect x=\"288.6\" y=\"133.4\" width=\"8.4\" height=\"30.6\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2020: +1.02%</title></rect><rect x=\"299.0\" y=\"40.6\" width=\"8.4\" height=\"123.4\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2020: +4.11%</title></rect><rect x=\"311.9\" y=\"119.7\" width=\"8.4\" height=\"44.3\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2021: +1.48%</title></rect><rect x=\"322.3\" y=\"153.3\" width=\"8.4\" height=\"10.7\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2021: +0.36%</title></rect><rect x=\"335.3\" y=\"140.0\" width=\"8.4\" height=\"24.0\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2022: +0.80%</title></rect><rect x=\"345.7\" y=\"57.7\" width=\"8.4\" height=\"106.3\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2022: +3.54%</title></rect><text class=\"eq-axis\" style=\"font-size:12px\" x=\"344.2\" y=\"302.0\" text-anchor=\"middle\">2022</text><rect x=\"358.7\" y=\"164.0\" width=\"8.4\" height=\"24.8\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2023: -0.83%</title></rect><rect x=\"369.1\" y=\"164.0\" width=\"8.4\" height=\"4.7\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2023: -0.16%</title></rect><rect x=\"382.1\" y=\"164.0\" width=\"8.4\" height=\"13.8\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2024: -0.46%</title></rect><rect x=\"392.5\" y=\"132.4\" width=\"8.4\" height=\"31.6\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2024: +1.05%</title></rect><rect x=\"405.4\" y=\"164.0\" width=\"8.4\" height=\"1.0\" rx=\"2\" style=\"fill:var(--accent-2)\"><title>SPY 2025: -0.03%</title></rect><rect x=\"415.8\" y=\"164.0\" width=\"8.4\" height=\"35.4\" rx=\"2\" style=\"fill:var(--accent)\"><title>GLD 2025: -1.18%</title></rect><text class=\"eq-axis\" style=\"font-size:12px\" x=\"414.3\" y=\"302.0\" text-anchor=\"middle\">2025</text><rect x=\"130.0\" y=\"313\" width=\"11\" height=\"11\" rx=\"2\" style=\"fill:var(--accent-2)\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"147.0\" y=\"323.0\" text-anchor=\"start\">标普 500</text><rect x=\"240.0\" y=\"313\" width=\"11\" height=\"11\" rx=\"2\" style=\"fill:var(--accent)\"/><text class=\"eq-axis\" style=\"font-size:12px\" x=\"257.0\" y=\"323.0\" text-anchor=\"start\">黄金</text></svg>"
      }
    }
  }
];
// BEGIN GENERATED R7 EVIDENCE SERIES
RESEARCH_ARTICLES.unshift(...[
  {
    "slug": "exact-cost-sensitivity-frozen-pilots",
    "title": {
      "en": "Four fees, six fixed pilots: exact cost sensitivity",
      "zh": "四种费率、六个固定试点：精确成本敏感性"
    },
    "summary": {
      "en": "All 72 historical scenarios, including 20 negative net returns and 15 pairs without an observed sampled excess crossing.",
      "zh": "完整展示 72 个历史情景，包括 20 行负净收益与 15 个未观察到采样超额交叉的组合。"
    },
    "date": "2026-11-07",
    "dataAsOf": "2026-11-05",
    "readTime": "10 min",
    "category": "Evidence series",
    "featured": true,
    "homeFeaturedOrder": 4,
    "tags": [
      "Reproducibility",
      "Costs",
      "Fixed sample"
    ],
    "sections": [
      {
        "heading": {
          "en": "Hypothesis: absolute losses and relative ranks differ",
          "zh": "假设：绝对损失与相对排名不同"
        },
        "paragraphs": [
          {
            "en": "With fixed recorded decisions and positive turnover, higher positive fees should reduce terminal wealth. Relative rank may nevertheless improve when other paths lose more to costs. We test 0, 5, 10 and 25 basis points without selecting a best fee or dropping negative results.",
            "zh": "固定已记录决策且换手为正时，提高正费率应降低期末净值。但同组其他路径损失更多时，相对排名仍可上升。固定测试 0、5、10、25 基点，不挑选最优费率、不删除负面结果。"
          },
          {
            "en": "All 72 scenarios replayed. 20 rows have negative net total return; 15 of 18 pairs have no observed matched-benchmark excess crossing at the sampled fees. These absent crossings are retained, not treated as missing data.",
            "zh": "全部 72 个情景完成回放；20 行扣费后累计收益为负，18 个组合中 15 个在采样费率下未观察到相对匹配基准的超额收益交叉。这些结果全部保留，并非缺失数据。"
          }
        ]
      },
      {
        "heading": {
          "en": "SPY: every sampled fee",
          "zh": "SPY：全部采样费率"
        },
        "paragraphs": [
          {
            "en": {
              "type": "table",
              "caption": "Total returns; excess is percentage points. Rank is within the matched 56-member cohort. Fees are start-close capital units.",
              "scrollHint": "Swipe sideways, or focus the table and use the arrow keys, to see every column.",
              "headers": [
                "ID",
                "bp",
                "Gross",
                "Net",
                "Net CAGR",
                "Excess (pp)",
                "Rank",
                "Rank Δ",
                "Paid fees",
                "Turnover"
              ],
              "rows": [
                [
                  "MR-01",
                  "0",
                  "28.787%",
                  "28.787%",
                  "5.191%",
                  "-38.481",
                  "21",
                  "0",
                  "0.000000",
                  "60.000"
                ],
                [
                  "MR-01",
                  "5",
                  "28.787%",
                  "24.980%",
                  "4.561%",
                  "-42.289",
                  "21",
                  "0",
                  "0.032565",
                  "60.000"
                ],
                [
                  "MR-01",
                  "10",
                  "28.787%",
                  "21.284%",
                  "3.935%",
                  "-45.985",
                  "21",
                  "0",
                  "0.064136",
                  "60.000"
                ],
                [
                  "MR-01",
                  "25",
                  "28.787%",
                  "10.827%",
                  "2.078%",
                  "-56.441",
                  "20",
                  "1",
                  "0.153175",
                  "60.000"
                ],
                [
                  "MR-16",
                  "0",
                  "46.219%",
                  "46.219%",
                  "7.896%",
                  "-21.050",
                  "6",
                  "0",
                  "0.000000",
                  "152.000"
                ],
                [
                  "MR-16",
                  "5",
                  "46.219%",
                  "35.515%",
                  "6.268%",
                  "-31.753",
                  "12",
                  "-6",
                  "0.083484",
                  "152.000"
                ],
                [
                  "MR-16",
                  "10",
                  "46.219%",
                  "25.591%",
                  "4.663%",
                  "-41.678",
                  "16",
                  "-10",
                  "0.160492",
                  "152.000"
                ],
                [
                  "MR-16",
                  "25",
                  "46.219%",
                  "-0.054%",
                  "-0.011%",
                  "-67.323",
                  "35",
                  "-29",
                  "0.357358",
                  "152.000"
                ],
                [
                  "TURTLE-01",
                  "0",
                  "32.645%",
                  "32.645%",
                  "5.814%",
                  "-34.624",
                  "18",
                  "0",
                  "0.000000",
                  "57.000"
                ],
                [
                  "TURTLE-01",
                  "5",
                  "32.645%",
                  "28.917%",
                  "5.212%",
                  "-38.352",
                  "18",
                  "0",
                  "0.031782",
                  "57.000"
                ],
                [
                  "TURTLE-01",
                  "10",
                  "32.645%",
                  "25.292%",
                  "4.613%",
                  "-41.977",
                  "17",
                  "1",
                  "0.062617",
                  "57.000"
                ],
                [
                  "TURTLE-01",
                  "25",
                  "32.645%",
                  "15.007%",
                  "2.836%",
                  "-52.261",
                  "15",
                  "3",
                  "0.149706",
                  "57.000"
                ],
                [
                  "TREND-14",
                  "0",
                  "-12.925%",
                  "-12.925%",
                  "-2.730%",
                  "-80.194",
                  "56",
                  "0",
                  "0.000000",
                  "116.953"
                ],
                [
                  "TREND-14",
                  "5",
                  "-12.925%",
                  "-17.872%",
                  "-3.862%",
                  "-85.141",
                  "56",
                  "0",
                  "0.056307",
                  "116.953"
                ],
                [
                  "TREND-14",
                  "10",
                  "-12.925%",
                  "-22.540%",
                  "-4.981%",
                  "-89.809",
                  "56",
                  "0",
                  "0.109524",
                  "116.953"
                ],
                [
                  "TREND-14",
                  "25",
                  "-12.925%",
                  "-35.023%",
                  "-8.263%",
                  "-102.292",
                  "55",
                  "1",
                  "0.252263",
                  "116.953"
                ],
                [
                  "RP-01",
                  "0",
                  "44.926%",
                  "44.926%",
                  "7.705%",
                  "-22.342",
                  "7",
                  "0",
                  "0.000000",
                  "38.498"
                ],
                [
                  "RP-01",
                  "5",
                  "44.926%",
                  "42.163%",
                  "7.291%",
                  "-25.105",
                  "6",
                  "1",
                  "0.022059",
                  "38.498"
                ],
                [
                  "RP-01",
                  "10",
                  "44.926%",
                  "39.453%",
                  "6.878%",
                  "-27.816",
                  "4",
                  "3",
                  "0.043655",
                  "38.498"
                ],
                [
                  "RP-01",
                  "25",
                  "44.926%",
                  "31.626%",
                  "5.651%",
                  "-35.642",
                  "6",
                  "1",
                  "0.105763",
                  "38.498"
                ],
                [
                  "RISK-04",
                  "0",
                  "22.970%",
                  "22.970%",
                  "4.223%",
                  "-44.298",
                  "28",
                  "0",
                  "0.000000",
                  "161.000"
                ],
                [
                  "RISK-04",
                  "5",
                  "22.970%",
                  "13.457%",
                  "2.558%",
                  "-53.812",
                  "36",
                  "-8",
                  "0.088817",
                  "161.000"
                ],
                [
                  "RISK-04",
                  "10",
                  "22.970%",
                  "4.675%",
                  "0.918%",
                  "-62.593",
                  "42",
                  "-14",
                  "0.170298",
                  "161.000"
                ],
                [
                  "RISK-04",
                  "25",
                  "22.970%",
                  "-17.818%",
                  "-3.849%",
                  "-85.086",
                  "50",
                  "-22",
                  "0.376293",
                  "161.000"
                ]
              ]
            },
            "zh": {
              "type": "table",
              "caption": "累计收益；超额为百分点。排名属于匹配的 56 成员组；费用为起点资金单位。",
              "scrollHint": "左右滑动表格，或聚焦后使用方向键，查看全部列。",
              "headers": [
                "策略",
                "基点",
                "扣费前",
                "扣费后",
                "净年化",
                "超额（百分点）",
                "排名",
                "排名变化",
                "累计费用",
                "换手"
              ],
              "rows": [
                [
                  "MR-01",
                  "0",
                  "28.787%",
                  "28.787%",
                  "5.191%",
                  "-38.481",
                  "21",
                  "0",
                  "0.000000",
                  "60.000"
                ],
                [
                  "MR-01",
                  "5",
                  "28.787%",
                  "24.980%",
                  "4.561%",
                  "-42.289",
                  "21",
                  "0",
                  "0.032565",
                  "60.000"
                ],
                [
                  "MR-01",
                  "10",
                  "28.787%",
                  "21.284%",
                  "3.935%",
                  "-45.985",
                  "21",
                  "0",
                  "0.064136",
                  "60.000"
                ],
                [
                  "MR-01",
                  "25",
                  "28.787%",
                  "10.827%",
                  "2.078%",
                  "-56.441",
                  "20",
                  "1",
                  "0.153175",
                  "60.000"
                ],
                [
                  "MR-16",
                  "0",
                  "46.219%",
                  "46.219%",
                  "7.896%",
                  "-21.050",
                  "6",
                  "0",
                  "0.000000",
                  "152.000"
                ],
                [
                  "MR-16",
                  "5",
                  "46.219%",
                  "35.515%",
                  "6.268%",
                  "-31.753",
                  "12",
                  "-6",
                  "0.083484",
                  "152.000"
                ],
                [
                  "MR-16",
                  "10",
                  "46.219%",
                  "25.591%",
                  "4.663%",
                  "-41.678",
                  "16",
                  "-10",
                  "0.160492",
                  "152.000"
                ],
                [
                  "MR-16",
                  "25",
                  "46.219%",
                  "-0.054%",
                  "-0.011%",
                  "-67.323",
                  "35",
                  "-29",
                  "0.357358",
                  "152.000"
                ],
                [
                  "TURTLE-01",
                  "0",
                  "32.645%",
                  "32.645%",
                  "5.814%",
                  "-34.624",
                  "18",
                  "0",
                  "0.000000",
                  "57.000"
                ],
                [
                  "TURTLE-01",
                  "5",
                  "32.645%",
                  "28.917%",
                  "5.212%",
                  "-38.352",
                  "18",
                  "0",
                  "0.031782",
                  "57.000"
                ],
                [
                  "TURTLE-01",
                  "10",
                  "32.645%",
                  "25.292%",
                  "4.613%",
                  "-41.977",
                  "17",
                  "1",
                  "0.062617",
                  "57.000"
                ],
                [
                  "TURTLE-01",
                  "25",
                  "32.645%",
                  "15.007%",
                  "2.836%",
                  "-52.261",
                  "15",
                  "3",
                  "0.149706",
                  "57.000"
                ],
                [
                  "TREND-14",
                  "0",
                  "-12.925%",
                  "-12.925%",
                  "-2.730%",
                  "-80.194",
                  "56",
                  "0",
                  "0.000000",
                  "116.953"
                ],
                [
                  "TREND-14",
                  "5",
                  "-12.925%",
                  "-17.872%",
                  "-3.862%",
                  "-85.141",
                  "56",
                  "0",
                  "0.056307",
                  "116.953"
                ],
                [
                  "TREND-14",
                  "10",
                  "-12.925%",
                  "-22.540%",
                  "-4.981%",
                  "-89.809",
                  "56",
                  "0",
                  "0.109524",
                  "116.953"
                ],
                [
                  "TREND-14",
                  "25",
                  "-12.925%",
                  "-35.023%",
                  "-8.263%",
                  "-102.292",
                  "55",
                  "1",
                  "0.252263",
                  "116.953"
                ],
                [
                  "RP-01",
                  "0",
                  "44.926%",
                  "44.926%",
                  "7.705%",
                  "-22.342",
                  "7",
                  "0",
                  "0.000000",
                  "38.498"
                ],
                [
                  "RP-01",
                  "5",
                  "44.926%",
                  "42.163%",
                  "7.291%",
                  "-25.105",
                  "6",
                  "1",
                  "0.022059",
                  "38.498"
                ],
                [
                  "RP-01",
                  "10",
                  "44.926%",
                  "39.453%",
                  "6.878%",
                  "-27.816",
                  "4",
                  "3",
                  "0.043655",
                  "38.498"
                ],
                [
                  "RP-01",
                  "25",
                  "44.926%",
                  "31.626%",
                  "5.651%",
                  "-35.642",
                  "6",
                  "1",
                  "0.105763",
                  "38.498"
                ],
                [
                  "RISK-04",
                  "0",
                  "22.970%",
                  "22.970%",
                  "4.223%",
                  "-44.298",
                  "28",
                  "0",
                  "0.000000",
                  "161.000"
                ],
                [
                  "RISK-04",
                  "5",
                  "22.970%",
                  "13.457%",
                  "2.558%",
                  "-53.812",
                  "36",
                  "-8",
                  "0.088817",
                  "161.000"
                ],
                [
                  "RISK-04",
                  "10",
                  "22.970%",
                  "4.675%",
                  "0.918%",
                  "-62.593",
                  "42",
                  "-14",
                  "0.170298",
                  "161.000"
                ],
                [
                  "RISK-04",
                  "25",
                  "22.970%",
                  "-17.818%",
                  "-3.849%",
                  "-85.086",
                  "50",
                  "-22",
                  "0.376293",
                  "161.000"
                ]
              ]
            }
          }
        ]
      },
      {
        "heading": {
          "en": "GLD: every sampled fee",
          "zh": "GLD：全部采样费率"
        },
        "paragraphs": [
          {
            "en": {
              "type": "table",
              "caption": "Total returns; excess is percentage points. Rank is within the matched 56-member cohort. Fees are start-close capital units.",
              "scrollHint": "Swipe sideways, or focus the table and use the arrow keys, to see every column.",
              "headers": [
                "ID",
                "bp",
                "Gross",
                "Net",
                "Net CAGR",
                "Excess (pp)",
                "Rank",
                "Rank Δ",
                "Paid fees",
                "Turnover"
              ],
              "rows": [
                [
                  "MR-01",
                  "0",
                  "26.402%",
                  "26.402%",
                  "4.798%",
                  "-94.682",
                  "37",
                  "0",
                  "0.000000",
                  "56.000"
                ],
                [
                  "MR-01",
                  "5",
                  "26.402%",
                  "22.911%",
                  "4.213%",
                  "-98.173",
                  "37",
                  "0",
                  "0.029415",
                  "56.000"
                ],
                [
                  "MR-01",
                  "10",
                  "26.402%",
                  "19.515%",
                  "3.630%",
                  "-101.569",
                  "33",
                  "4",
                  "0.057999",
                  "56.000"
                ],
                [
                  "MR-01",
                  "25",
                  "26.402%",
                  "9.870%",
                  "1.901%",
                  "-111.215",
                  "30",
                  "7",
                  "0.138990",
                  "56.000"
                ],
                [
                  "MR-16",
                  "0",
                  "8.176%",
                  "8.176%",
                  "1.584%",
                  "-112.909",
                  "46",
                  "0",
                  "0.000000",
                  "110.000"
                ],
                [
                  "MR-16",
                  "5",
                  "8.176%",
                  "2.385%",
                  "0.473%",
                  "-118.699",
                  "48",
                  "-2",
                  "0.053242",
                  "110.000"
                ],
                [
                  "MR-16",
                  "10",
                  "8.176%",
                  "-3.098%",
                  "-0.627%",
                  "-124.182",
                  "51",
                  "-5",
                  "0.103609",
                  "110.000"
                ],
                [
                  "MR-16",
                  "25",
                  "8.176%",
                  "-17.861%",
                  "-3.859%",
                  "-138.945",
                  "53",
                  "-7",
                  "0.238949",
                  "110.000"
                ],
                [
                  "TURTLE-01",
                  "0",
                  "39.772%",
                  "39.772%",
                  "6.927%",
                  "-81.313",
                  "30",
                  "0",
                  "0.000000",
                  "65.000"
                ],
                [
                  "TURTLE-01",
                  "5",
                  "39.772%",
                  "35.301%",
                  "6.234%",
                  "-85.784",
                  "29",
                  "1",
                  "0.034974",
                  "65.000"
                ],
                [
                  "TURTLE-01",
                  "10",
                  "39.772%",
                  "30.971%",
                  "5.545%",
                  "-90.113",
                  "27",
                  "3",
                  "0.068770",
                  "65.000"
                ],
                [
                  "TURTLE-01",
                  "25",
                  "39.772%",
                  "18.784%",
                  "3.503%",
                  "-102.301",
                  "25",
                  "5",
                  "0.163461",
                  "65.000"
                ],
                [
                  "TREND-14",
                  "0",
                  "-1.947%",
                  "-1.947%",
                  "-0.392%",
                  "-123.031",
                  "53",
                  "0",
                  "0.000000",
                  "104.755"
                ],
                [
                  "TREND-14",
                  "5",
                  "-1.947%",
                  "-6.952%",
                  "-1.431%",
                  "-128.036",
                  "53",
                  "0",
                  "0.054801",
                  "104.755"
                ],
                [
                  "TREND-14",
                  "10",
                  "-1.947%",
                  "-11.703%",
                  "-2.459%",
                  "-132.788",
                  "55",
                  "-2",
                  "0.106848",
                  "104.755"
                ],
                [
                  "TREND-14",
                  "25",
                  "-1.947%",
                  "-24.563%",
                  "-5.482%",
                  "-145.648",
                  "54",
                  "-1",
                  "0.247799",
                  "104.755"
                ],
                [
                  "RP-01",
                  "0",
                  "69.522%",
                  "69.522%",
                  "11.135%",
                  "-51.563",
                  "19",
                  "0",
                  "0.000000",
                  "33.490"
                ],
                [
                  "RP-01",
                  "5",
                  "69.522%",
                  "66.707%",
                  "10.764%",
                  "-54.378",
                  "15",
                  "4",
                  "0.021011",
                  "33.490"
                ],
                [
                  "RP-01",
                  "10",
                  "69.522%",
                  "63.938%",
                  "10.393%",
                  "-57.146",
                  "13",
                  "6",
                  "0.041633",
                  "33.490"
                ],
                [
                  "RP-01",
                  "25",
                  "69.522%",
                  "55.905%",
                  "9.289%",
                  "-65.179",
                  "13",
                  "6",
                  "0.101230",
                  "33.490"
                ],
                [
                  "RISK-04",
                  "0",
                  "69.425%",
                  "69.425%",
                  "11.122%",
                  "-51.660",
                  "20",
                  "0",
                  "0.000000",
                  "152.000"
                ],
                [
                  "RISK-04",
                  "5",
                  "69.425%",
                  "57.023%",
                  "9.445%",
                  "-64.062",
                  "22",
                  "-2",
                  "0.087840",
                  "152.000"
                ],
                [
                  "RISK-04",
                  "10",
                  "69.425%",
                  "45.523%",
                  "7.793%",
                  "-75.562",
                  "23",
                  "-3",
                  "0.168569",
                  "152.000"
                ],
                [
                  "RISK-04",
                  "25",
                  "69.425%",
                  "15.808%",
                  "2.979%",
                  "-105.277",
                  "26",
                  "-6",
                  "0.373383",
                  "152.000"
                ]
              ]
            },
            "zh": {
              "type": "table",
              "caption": "累计收益；超额为百分点。排名属于匹配的 56 成员组；费用为起点资金单位。",
              "scrollHint": "左右滑动表格，或聚焦后使用方向键，查看全部列。",
              "headers": [
                "策略",
                "基点",
                "扣费前",
                "扣费后",
                "净年化",
                "超额（百分点）",
                "排名",
                "排名变化",
                "累计费用",
                "换手"
              ],
              "rows": [
                [
                  "MR-01",
                  "0",
                  "26.402%",
                  "26.402%",
                  "4.798%",
                  "-94.682",
                  "37",
                  "0",
                  "0.000000",
                  "56.000"
                ],
                [
                  "MR-01",
                  "5",
                  "26.402%",
                  "22.911%",
                  "4.213%",
                  "-98.173",
                  "37",
                  "0",
                  "0.029415",
                  "56.000"
                ],
                [
                  "MR-01",
                  "10",
                  "26.402%",
                  "19.515%",
                  "3.630%",
                  "-101.569",
                  "33",
                  "4",
                  "0.057999",
                  "56.000"
                ],
                [
                  "MR-01",
                  "25",
                  "26.402%",
                  "9.870%",
                  "1.901%",
                  "-111.215",
                  "30",
                  "7",
                  "0.138990",
                  "56.000"
                ],
                [
                  "MR-16",
                  "0",
                  "8.176%",
                  "8.176%",
                  "1.584%",
                  "-112.909",
                  "46",
                  "0",
                  "0.000000",
                  "110.000"
                ],
                [
                  "MR-16",
                  "5",
                  "8.176%",
                  "2.385%",
                  "0.473%",
                  "-118.699",
                  "48",
                  "-2",
                  "0.053242",
                  "110.000"
                ],
                [
                  "MR-16",
                  "10",
                  "8.176%",
                  "-3.098%",
                  "-0.627%",
                  "-124.182",
                  "51",
                  "-5",
                  "0.103609",
                  "110.000"
                ],
                [
                  "MR-16",
                  "25",
                  "8.176%",
                  "-17.861%",
                  "-3.859%",
                  "-138.945",
                  "53",
                  "-7",
                  "0.238949",
                  "110.000"
                ],
                [
                  "TURTLE-01",
                  "0",
                  "39.772%",
                  "39.772%",
                  "6.927%",
                  "-81.313",
                  "30",
                  "0",
                  "0.000000",
                  "65.000"
                ],
                [
                  "TURTLE-01",
                  "5",
                  "39.772%",
                  "35.301%",
                  "6.234%",
                  "-85.784",
                  "29",
                  "1",
                  "0.034974",
                  "65.000"
                ],
                [
                  "TURTLE-01",
                  "10",
                  "39.772%",
                  "30.971%",
                  "5.545%",
                  "-90.113",
                  "27",
                  "3",
                  "0.068770",
                  "65.000"
                ],
                [
                  "TURTLE-01",
                  "25",
                  "39.772%",
                  "18.784%",
                  "3.503%",
                  "-102.301",
                  "25",
                  "5",
                  "0.163461",
                  "65.000"
                ],
                [
                  "TREND-14",
                  "0",
                  "-1.947%",
                  "-1.947%",
                  "-0.392%",
                  "-123.031",
                  "53",
                  "0",
                  "0.000000",
                  "104.755"
                ],
                [
                  "TREND-14",
                  "5",
                  "-1.947%",
                  "-6.952%",
                  "-1.431%",
                  "-128.036",
                  "53",
                  "0",
                  "0.054801",
                  "104.755"
                ],
                [
                  "TREND-14",
                  "10",
                  "-1.947%",
                  "-11.703%",
                  "-2.459%",
                  "-132.788",
                  "55",
                  "-2",
                  "0.106848",
                  "104.755"
                ],
                [
                  "TREND-14",
                  "25",
                  "-1.947%",
                  "-24.563%",
                  "-5.482%",
                  "-145.648",
                  "54",
                  "-1",
                  "0.247799",
                  "104.755"
                ],
                [
                  "RP-01",
                  "0",
                  "69.522%",
                  "69.522%",
                  "11.135%",
                  "-51.563",
                  "19",
                  "0",
                  "0.000000",
                  "33.490"
                ],
                [
                  "RP-01",
                  "5",
                  "69.522%",
                  "66.707%",
                  "10.764%",
                  "-54.378",
                  "15",
                  "4",
                  "0.021011",
                  "33.490"
                ],
                [
                  "RP-01",
                  "10",
                  "69.522%",
                  "63.938%",
                  "10.393%",
                  "-57.146",
                  "13",
                  "6",
                  "0.041633",
                  "33.490"
                ],
                [
                  "RP-01",
                  "25",
                  "69.522%",
                  "55.905%",
                  "9.289%",
                  "-65.179",
                  "13",
                  "6",
                  "0.101230",
                  "33.490"
                ],
                [
                  "RISK-04",
                  "0",
                  "69.425%",
                  "69.425%",
                  "11.122%",
                  "-51.660",
                  "20",
                  "0",
                  "0.000000",
                  "152.000"
                ],
                [
                  "RISK-04",
                  "5",
                  "69.425%",
                  "57.023%",
                  "9.445%",
                  "-64.062",
                  "22",
                  "-2",
                  "0.087840",
                  "152.000"
                ],
                [
                  "RISK-04",
                  "10",
                  "69.425%",
                  "45.523%",
                  "7.793%",
                  "-75.562",
                  "23",
                  "-3",
                  "0.168569",
                  "152.000"
                ],
                [
                  "RISK-04",
                  "25",
                  "69.425%",
                  "15.808%",
                  "2.979%",
                  "-105.277",
                  "26",
                  "-6",
                  "0.373383",
                  "152.000"
                ]
              ]
            }
          }
        ]
      },
      {
        "heading": {
          "en": "BTC-USD: every sampled fee",
          "zh": "BTC-USD：全部采样费率"
        },
        "paragraphs": [
          {
            "en": {
              "type": "table",
              "caption": "Total returns; excess is percentage points. Rank is within the matched 56-member cohort. Fees are start-close capital units.",
              "scrollHint": "Swipe sideways, or focus the table and use the arrow keys, to see every column.",
              "headers": [
                "ID",
                "bp",
                "Gross",
                "Net",
                "Net CAGR",
                "Excess (pp)",
                "Rank",
                "Rank Δ",
                "Paid fees",
                "Turnover"
              ],
              "rows": [
                [
                  "MR-01",
                  "0",
                  "54.789%",
                  "54.789%",
                  "9.132%",
                  "30.550",
                  "20",
                  "0",
                  "0.000000",
                  "112.000"
                ],
                [
                  "MR-01",
                  "5",
                  "54.789%",
                  "46.357%",
                  "7.916%",
                  "22.118",
                  "20",
                  "0",
                  "0.074227",
                  "112.000"
                ],
                [
                  "MR-01",
                  "10",
                  "54.789%",
                  "38.381%",
                  "6.713%",
                  "14.141",
                  "19",
                  "1",
                  "0.144030",
                  "112.000"
                ],
                [
                  "MR-01",
                  "25",
                  "54.789%",
                  "16.946%",
                  "3.181%",
                  "-7.293",
                  "20",
                  "0",
                  "0.329296",
                  "112.000"
                ],
                [
                  "MR-16",
                  "0",
                  "6.434%",
                  "6.434%",
                  "1.255%",
                  "-17.806",
                  "33",
                  "0",
                  "0.000000",
                  "240.000"
                ],
                [
                  "MR-16",
                  "5",
                  "6.434%",
                  "-5.605%",
                  "-1.147%",
                  "-29.844",
                  "38",
                  "-5",
                  "0.085915",
                  "240.000"
                ],
                [
                  "MR-16",
                  "10",
                  "6.434%",
                  "-16.286%",
                  "-3.493%",
                  "-40.526",
                  "41",
                  "-8",
                  "0.161439",
                  "240.000"
                ],
                [
                  "MR-16",
                  "25",
                  "6.434%",
                  "-41.632%",
                  "-10.210%",
                  "-65.871",
                  "47",
                  "-14",
                  "0.337441",
                  "240.000"
                ],
                [
                  "TURTLE-01",
                  "0",
                  "50.692%",
                  "50.692%",
                  "8.548%",
                  "26.453",
                  "21",
                  "0",
                  "0.000000",
                  "82.000"
                ],
                [
                  "TURTLE-01",
                  "5",
                  "50.692%",
                  "44.637%",
                  "7.662%",
                  "20.398",
                  "21",
                  "0",
                  "0.039226",
                  "82.000"
                ],
                [
                  "TURTLE-01",
                  "10",
                  "50.692%",
                  "38.823%",
                  "6.782%",
                  "14.584",
                  "18",
                  "3",
                  "0.076600",
                  "82.000"
                ],
                [
                  "TURTLE-01",
                  "25",
                  "50.692%",
                  "22.730%",
                  "4.182%",
                  "-1.510",
                  "17",
                  "4",
                  "0.178413",
                  "82.000"
                ],
                [
                  "TREND-14",
                  "0",
                  "-4.240%",
                  "-4.240%",
                  "-0.863%",
                  "-28.479",
                  "42",
                  "0",
                  "0.000000",
                  "179.199"
                ],
                [
                  "TREND-14",
                  "5",
                  "-4.240%",
                  "-12.449%",
                  "-2.624%",
                  "-36.688",
                  "43",
                  "-1",
                  "0.072010",
                  "179.199"
                ],
                [
                  "TREND-14",
                  "10",
                  "-4.240%",
                  "-19.958%",
                  "-4.355%",
                  "-44.197",
                  "43",
                  "-1",
                  "0.137920",
                  "179.199"
                ],
                [
                  "TREND-14",
                  "25",
                  "-4.240%",
                  "-38.853%",
                  "-9.371%",
                  "-63.092",
                  "45",
                  "-3",
                  "0.304094",
                  "179.199"
                ],
                [
                  "RP-01",
                  "0",
                  "40.172%",
                  "40.172%",
                  "6.988%",
                  "15.933",
                  "22",
                  "0",
                  "0.000000",
                  "32.784"
                ],
                [
                  "RP-01",
                  "5",
                  "40.172%",
                  "37.893%",
                  "6.638%",
                  "13.654",
                  "22",
                  "0",
                  "0.018994",
                  "32.784"
                ],
                [
                  "RP-01",
                  "10",
                  "40.172%",
                  "35.651%",
                  "6.289%",
                  "11.412",
                  "21",
                  "1",
                  "0.037647",
                  "32.784"
                ],
                [
                  "RP-01",
                  "25",
                  "40.172%",
                  "29.141%",
                  "5.248%",
                  "4.901",
                  "15",
                  "7",
                  "0.091621",
                  "32.784"
                ],
                [
                  "RISK-04",
                  "0",
                  "31.674%",
                  "31.674%",
                  "5.658%",
                  "7.435",
                  "26",
                  "0",
                  "0.000000",
                  "213.000"
                ],
                [
                  "RISK-04",
                  "5",
                  "31.674%",
                  "18.369%",
                  "3.431%",
                  "-5.871",
                  "29",
                  "-3",
                  "0.100936",
                  "213.000"
                ],
                [
                  "RISK-04",
                  "10",
                  "31.674%",
                  "6.402%",
                  "1.249%",
                  "-17.837",
                  "30",
                  "-4",
                  "0.190088",
                  "213.000"
                ],
                [
                  "RISK-04",
                  "25",
                  "31.674%",
                  "-22.741%",
                  "-5.030%",
                  "-46.980",
                  "36",
                  "-10",
                  "0.398898",
                  "213.000"
                ]
              ]
            },
            "zh": {
              "type": "table",
              "caption": "累计收益；超额为百分点。排名属于匹配的 56 成员组；费用为起点资金单位。",
              "scrollHint": "左右滑动表格，或聚焦后使用方向键，查看全部列。",
              "headers": [
                "策略",
                "基点",
                "扣费前",
                "扣费后",
                "净年化",
                "超额（百分点）",
                "排名",
                "排名变化",
                "累计费用",
                "换手"
              ],
              "rows": [
                [
                  "MR-01",
                  "0",
                  "54.789%",
                  "54.789%",
                  "9.132%",
                  "30.550",
                  "20",
                  "0",
                  "0.000000",
                  "112.000"
                ],
                [
                  "MR-01",
                  "5",
                  "54.789%",
                  "46.357%",
                  "7.916%",
                  "22.118",
                  "20",
                  "0",
                  "0.074227",
                  "112.000"
                ],
                [
                  "MR-01",
                  "10",
                  "54.789%",
                  "38.381%",
                  "6.713%",
                  "14.141",
                  "19",
                  "1",
                  "0.144030",
                  "112.000"
                ],
                [
                  "MR-01",
                  "25",
                  "54.789%",
                  "16.946%",
                  "3.181%",
                  "-7.293",
                  "20",
                  "0",
                  "0.329296",
                  "112.000"
                ],
                [
                  "MR-16",
                  "0",
                  "6.434%",
                  "6.434%",
                  "1.255%",
                  "-17.806",
                  "33",
                  "0",
                  "0.000000",
                  "240.000"
                ],
                [
                  "MR-16",
                  "5",
                  "6.434%",
                  "-5.605%",
                  "-1.147%",
                  "-29.844",
                  "38",
                  "-5",
                  "0.085915",
                  "240.000"
                ],
                [
                  "MR-16",
                  "10",
                  "6.434%",
                  "-16.286%",
                  "-3.493%",
                  "-40.526",
                  "41",
                  "-8",
                  "0.161439",
                  "240.000"
                ],
                [
                  "MR-16",
                  "25",
                  "6.434%",
                  "-41.632%",
                  "-10.210%",
                  "-65.871",
                  "47",
                  "-14",
                  "0.337441",
                  "240.000"
                ],
                [
                  "TURTLE-01",
                  "0",
                  "50.692%",
                  "50.692%",
                  "8.548%",
                  "26.453",
                  "21",
                  "0",
                  "0.000000",
                  "82.000"
                ],
                [
                  "TURTLE-01",
                  "5",
                  "50.692%",
                  "44.637%",
                  "7.662%",
                  "20.398",
                  "21",
                  "0",
                  "0.039226",
                  "82.000"
                ],
                [
                  "TURTLE-01",
                  "10",
                  "50.692%",
                  "38.823%",
                  "6.782%",
                  "14.584",
                  "18",
                  "3",
                  "0.076600",
                  "82.000"
                ],
                [
                  "TURTLE-01",
                  "25",
                  "50.692%",
                  "22.730%",
                  "4.182%",
                  "-1.510",
                  "17",
                  "4",
                  "0.178413",
                  "82.000"
                ],
                [
                  "TREND-14",
                  "0",
                  "-4.240%",
                  "-4.240%",
                  "-0.863%",
                  "-28.479",
                  "42",
                  "0",
                  "0.000000",
                  "179.199"
                ],
                [
                  "TREND-14",
                  "5",
                  "-4.240%",
                  "-12.449%",
                  "-2.624%",
                  "-36.688",
                  "43",
                  "-1",
                  "0.072010",
                  "179.199"
                ],
                [
                  "TREND-14",
                  "10",
                  "-4.240%",
                  "-19.958%",
                  "-4.355%",
                  "-44.197",
                  "43",
                  "-1",
                  "0.137920",
                  "179.199"
                ],
                [
                  "TREND-14",
                  "25",
                  "-4.240%",
                  "-38.853%",
                  "-9.371%",
                  "-63.092",
                  "45",
                  "-3",
                  "0.304094",
                  "179.199"
                ],
                [
                  "RP-01",
                  "0",
                  "40.172%",
                  "40.172%",
                  "6.988%",
                  "15.933",
                  "22",
                  "0",
                  "0.000000",
                  "32.784"
                ],
                [
                  "RP-01",
                  "5",
                  "40.172%",
                  "37.893%",
                  "6.638%",
                  "13.654",
                  "22",
                  "0",
                  "0.018994",
                  "32.784"
                ],
                [
                  "RP-01",
                  "10",
                  "40.172%",
                  "35.651%",
                  "6.289%",
                  "11.412",
                  "21",
                  "1",
                  "0.037647",
                  "32.784"
                ],
                [
                  "RP-01",
                  "25",
                  "40.172%",
                  "29.141%",
                  "5.248%",
                  "4.901",
                  "15",
                  "7",
                  "0.091621",
                  "32.784"
                ],
                [
                  "RISK-04",
                  "0",
                  "31.674%",
                  "31.674%",
                  "5.658%",
                  "7.435",
                  "26",
                  "0",
                  "0.000000",
                  "213.000"
                ],
                [
                  "RISK-04",
                  "5",
                  "31.674%",
                  "18.369%",
                  "3.431%",
                  "-5.871",
                  "29",
                  "-3",
                  "0.100936",
                  "213.000"
                ],
                [
                  "RISK-04",
                  "10",
                  "31.674%",
                  "6.402%",
                  "1.249%",
                  "-17.837",
                  "30",
                  "-4",
                  "0.190088",
                  "213.000"
                ],
                [
                  "RISK-04",
                  "25",
                  "31.674%",
                  "-22.741%",
                  "-5.030%",
                  "-46.980",
                  "36",
                  "-10",
                  "0.398898",
                  "213.000"
                ]
              ]
            }
          }
        ]
      },
      {
        "heading": {
          "en": "Negative findings and sampled crossings",
          "zh": "负面结果与采样交叉"
        },
        "paragraphs": [
          {
            "en": "MR-01/SPY illustrates why rank and wealth must be read separately: its rank improves by one at 25 bp even though return falls from 28.787% to 10.827%. MR-16/SPY falls from 46.219% to −0.054%. TREND-14 is gross-negative in all three markets. RISK-04/BTC-USD falls from 31.674% to −22.741%. None is excluded.",
            "zh": "MR-01/SPY 在 25 基点时排名提高一位，收益却从 28.787% 降至 10.827%，说明排名与净值必须分开阅读。MR-16/SPY 从 46.219% 降至 −0.054%；TREND-14 在三个市场扣费前均亏损；RISK-04/BTC-USD 从 31.674% 降至 −22.741%。这些结果全部保留。"
          },
          {
            "en": "The only sampled excess crossings occur on BTC-USD: MR-01 and TURTLE-01 between 10 and 25 bp, and RISK-04 between 0 and 5 bp. A bracket is neither a fitted root nor evidence of a unique break-even fee. Positive rank change means zero-fee rank minus current rank; it never means higher net return.",
            "zh": "仅 BTC-USD 观察到采样超额交叉：MR-01、TURTLE-01 在 10–25 基点之间，RISK-04 在 0–5 基点之间。区间不是拟合根，也不证明存在唯一盈亏平衡费率。正排名变化等于零费率排名减当前排名，不代表净收益增加。"
          }
        ]
      },
      {
        "heading": {
          "en": "Fixed evidence, rules and reproduction",
          "zh": "固定证据、规则与复现"
        },
        "paragraphs": [
          {
            "en": "The six original pilots are MR-01 (RSI Mean Reversion), MR-16 (Connors RSI), TURTLE-01 (Turtle Trading), TREND-14 (Linear Regression Channel), RP-01 (Volatility Target) and RISK-04 (Trailing Stop Strategy). RP-01 is not the separate risk-parity basket. All 18 strategy-market pairs and 72 fee scenarios are retained. This retrospective selection was fixed before table extraction; it is not a prospective preregistration.",
            "zh": "六个原始试点为 MR-01（RSI 均值回归）、MR-16（康纳斯 RSI）、TURTLE-01（海龟交易法）、TREND-14（线性回归通道）、RP-01（目标波动率）和 RISK-04（移动止损策略）。RP-01 不是另一项风险平价组合。保留全部 18 个策略市场组合、72 个费率情景；提取表格前即固定样本，但这仍是回顾性研究，不是前瞻预注册。"
          },
          {
            "en": "The cost and cross-market panels use 2021-11-05 through 2026-11-05, with 1,255 closes for SPY/GLD and 1,827 for BTC-USD. Return intervals are one fewer. The calendar audit uses each run’s full native dates. Daily site updates do not replace this frozen evidence.",
            "zh": "成本及跨市场面板使用 2021-11-05 至 2026-11-05，SPY/GLD 各有 1,255 个收盘观测，BTC-USD 有 1,827 个；收益区间数量各少一。日历审计另用各运行的完整原生日期。网站每日更新不会替换此固定证据。"
          },
          {
            "en": "Evidence model: synthetic-daily-target-v3. Cost model: synthetic-exposure-cost-v1. Source index SHA256: c28d3b50dcf048186f47c34c5d84236372e41a03f43b85d4eaeeba8af9a9b3cc. Cost-engine source SHA256: ebe0de78b81a6c8adf056c0a9f1fa25276f3f5cc87ead88948a00a3b77ae48a1. The full-precision JSON records every run’s inputHash, sourceHash, configHash, manifest SHA256 and record hashes. Each immutable manifest links the archived exact source, selected parameters, timing and implementation notes; those executable rules govern over shorthand strategy names.",
            "zh": "证据模型：synthetic-daily-target-v3；成本模型：synthetic-exposure-cost-v1。源索引 SHA256：c28d3b50dcf048186f47c34c5d84236372e41a03f43b85d4eaeeba8af9a9b3cc。成本引擎源文件 SHA256：ebe0de78b81a6c8adf056c0a9f1fa25276f3f5cc87ead88948a00a3b77ae48a1。完整精度 JSON 保存逐运行 inputHash、sourceHash、configHash、manifest SHA256 及记录哈希。不可变 manifest 链接归档精确源码、实际参数、时序与实现说明，应以这些规则为准，不能只凭策略名称推断。"
          },
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "href": "/data/research/evidence-series-v1.zip",
                  "label": "Download the complete replay packet (ZIP)"
                },
                {
                  "href": "/data/research/evidence-series-v1/README.md",
                  "label": "Packet instructions and limits"
                },
                {
                  "href": "/data/research/evidence-series-v1/cost-study.json",
                  "label": "All 72 rows and exact run/config/source identities"
                },
                {
                  "href": "/data/research/evidence-series-v1/protocol.json",
                  "label": "Frozen selection and hash pins"
                },
                {
                  "href": "/data/research/evidence-series-v1/run-register.md",
                  "label": "All 18 immutable run links"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "href": "/data/research/evidence-series-v1.zip",
                  "label": "下载完整回放资料包（ZIP）"
                },
                {
                  "href": "/data/research/evidence-series-v1/README.md",
                  "label": "资料包说明与边界"
                },
                {
                  "href": "/data/research/evidence-series-v1/cost-study.json",
                  "label": "全部 72 行与精确运行、配置、源码标识"
                },
                {
                  "href": "/data/research/evidence-series-v1/protocol.json",
                  "label": "固定样本协议与哈希"
                },
                {
                  "href": "/data/research/evidence-series-v1/run-register.md",
                  "label": "全部 18 个不可变运行链接"
                }
              ]
            }
          },
          {
            "en": "Extract the ZIP, open its evidence-series-v1 folder, and run either command below using standard-library Python. The first uses a site checkout; the second retrieves only the named historical public objects. It never fetches new prices or calls a model. Missing objects, hash mismatches or incomplete records fail rather than selecting a newer run.",
            "zh": "解压 ZIP，进入 evidence-series-v1 文件夹，用 Python 标准库执行以下任一命令。第一条使用网站本地副本，第二条仅获取指定历史公共对象，不下载新行情、不调用模型。对象缺失、哈希不匹配或记录不完整时停止，不替换为较新运行。"
          },
          {
            "en": {
              "type": "code",
              "text": "python replay.py --source-root /path/to/site\npython replay.py --base-url https://quantarenas.com"
            },
            "zh": {
              "type": "code",
              "text": "python replay.py --source-root /path/to/site\npython replay.py --base-url https://quantarenas.com"
            }
          },
          {
            "en": "The bundled replay verifies recorded arithmetic for the 18 pilot cost runs and 72 scenarios. It does not independently recheck the calendar audit outcomes or their old/new input identities, and does not regenerate decisions from fresh vendor inputs. Original-input recomputation requires matching retained private inputs and archived dependencies. The packet verifies peer sorting from 168 frozen entries in three 56-member cohorts; it does not replay every peer’s complete history. Public network retrieval must be checked at release.",
            "zh": "资料包回放验证 18 个试点成本运行、72 个情景的已记录收益核算，不独立复核日历审计结果及旧新输入标识，也不证明用最新供应商输入重建决策。原始决策重算需要一致的保留私有输入与归档依赖。资料包用三个各含 56 个成员的组、共 168 条固定记录核对排名排序，并不回放全部同组成员的完整历史。发布时仍需核查公共网络获取。"
          },
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "href": "/data/evidence/runs/20f4bc7e27a25fa314ad8e326189df3e34292225c4532ec8c77b97020ec08f69/manifest.json",
                  "label": "MR-01/SPY — 20f4bc7e27a25fa314ad8e326189df3e34292225c4532ec8c77b97020ec08f69"
                },
                {
                  "href": "/data/evidence/runs/6616b6cce027735715378d6cd56d77c526d11ce051609a700a2b65ca36aa227e/manifest.json",
                  "label": "MR-01/GLD — 6616b6cce027735715378d6cd56d77c526d11ce051609a700a2b65ca36aa227e"
                },
                {
                  "href": "/data/evidence/runs/0f3173d6cb136f7319e904320ac10d3a0d00a6085810b29d63076a55c6f060bb/manifest.json",
                  "label": "MR-01/BTC-USD — 0f3173d6cb136f7319e904320ac10d3a0d00a6085810b29d63076a55c6f060bb"
                },
                {
                  "href": "/data/evidence/runs/4c49df3c3b9b938de30f2f33c32706bbbd4e951f81f2c9a7ea4b053bd3471439/manifest.json",
                  "label": "MR-16/SPY — 4c49df3c3b9b938de30f2f33c32706bbbd4e951f81f2c9a7ea4b053bd3471439"
                },
                {
                  "href": "/data/evidence/runs/d772bc9b76596cdabb84bdb0804d13dc7af7d86936ab32fcc9684804e35a16c1/manifest.json",
                  "label": "MR-16/GLD — d772bc9b76596cdabb84bdb0804d13dc7af7d86936ab32fcc9684804e35a16c1"
                },
                {
                  "href": "/data/evidence/runs/71deb1106d15af314a83ac752a352c36f55cd8270f6ada22c6d0f1dfbbf8e4e5/manifest.json",
                  "label": "MR-16/BTC-USD — 71deb1106d15af314a83ac752a352c36f55cd8270f6ada22c6d0f1dfbbf8e4e5"
                },
                {
                  "href": "/data/evidence/runs/1a378277b19bebc27a19f701735d9a167bf386dddee406e9584b755b6c183199/manifest.json",
                  "label": "TURTLE-01/SPY — 1a378277b19bebc27a19f701735d9a167bf386dddee406e9584b755b6c183199"
                },
                {
                  "href": "/data/evidence/runs/8d2bdc7dff33a4b2be3c0f7a8473cfa684d15f11d0fcba0abf7da6baa4715d8f/manifest.json",
                  "label": "TURTLE-01/GLD — 8d2bdc7dff33a4b2be3c0f7a8473cfa684d15f11d0fcba0abf7da6baa4715d8f"
                },
                {
                  "href": "/data/evidence/runs/153817571d34a3e34a8d53cab83221139c6affdeb1f628caac8fea521847bf9d/manifest.json",
                  "label": "TURTLE-01/BTC-USD — 153817571d34a3e34a8d53cab83221139c6affdeb1f628caac8fea521847bf9d"
                },
                {
                  "href": "/data/evidence/runs/48f99fd26f08f78f5954d0838f41007c92b9aed520c81cd953037585af645099/manifest.json",
                  "label": "TREND-14/SPY — 48f99fd26f08f78f5954d0838f41007c92b9aed520c81cd953037585af645099"
                },
                {
                  "href": "/data/evidence/runs/33b2a68f4ff9743e564061c75872a0747d24fb108f230ca2fcbcc83b38ce241d/manifest.json",
                  "label": "TREND-14/GLD — 33b2a68f4ff9743e564061c75872a0747d24fb108f230ca2fcbcc83b38ce241d"
                },
                {
                  "href": "/data/evidence/runs/2066abffe97fd11dcefe1e3bf5e49fdabd6497d71f79ca48f9ace3809539fe82/manifest.json",
                  "label": "TREND-14/BTC-USD — 2066abffe97fd11dcefe1e3bf5e49fdabd6497d71f79ca48f9ace3809539fe82"
                },
                {
                  "href": "/data/evidence/runs/e96ca9cee801c3ce430d3bddb588e113ec59c85676f424f0805fa5786dfe37c1/manifest.json",
                  "label": "RP-01/SPY — e96ca9cee801c3ce430d3bddb588e113ec59c85676f424f0805fa5786dfe37c1"
                },
                {
                  "href": "/data/evidence/runs/f24709025cbf51877bdd50af38c6db0efe0267098c13c05595dad661985212d6/manifest.json",
                  "label": "RP-01/GLD — f24709025cbf51877bdd50af38c6db0efe0267098c13c05595dad661985212d6"
                },
                {
                  "href": "/data/evidence/runs/3da4f5774b12a64aaf237d7fd6db56d43a8b82f1d698165711106dbb7b08cfac/manifest.json",
                  "label": "RP-01/BTC-USD — 3da4f5774b12a64aaf237d7fd6db56d43a8b82f1d698165711106dbb7b08cfac"
                },
                {
                  "href": "/data/evidence/runs/162ad2f0905e4bd17d3e74a7ae5ab3b602d4ec0377f177fc208ea4d1881b6f73/manifest.json",
                  "label": "RISK-04/SPY — 162ad2f0905e4bd17d3e74a7ae5ab3b602d4ec0377f177fc208ea4d1881b6f73"
                },
                {
                  "href": "/data/evidence/runs/d77acd0548d36e6b2616fd048b5bf1d3a2751d7f338a10b90a2e88b0c319aeca/manifest.json",
                  "label": "RISK-04/GLD — d77acd0548d36e6b2616fd048b5bf1d3a2751d7f338a10b90a2e88b0c319aeca"
                },
                {
                  "href": "/data/evidence/runs/3bb583f2ea58f3b966f9b0955789e2a84ba5da72e9df538fbe9132fd078e48f4/manifest.json",
                  "label": "RISK-04/BTC-USD — 3bb583f2ea58f3b966f9b0955789e2a84ba5da72e9df538fbe9132fd078e48f4"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "href": "/data/evidence/runs/20f4bc7e27a25fa314ad8e326189df3e34292225c4532ec8c77b97020ec08f69/manifest.json",
                  "label": "MR-01/SPY — 20f4bc7e27a25fa314ad8e326189df3e34292225c4532ec8c77b97020ec08f69"
                },
                {
                  "href": "/data/evidence/runs/6616b6cce027735715378d6cd56d77c526d11ce051609a700a2b65ca36aa227e/manifest.json",
                  "label": "MR-01/GLD — 6616b6cce027735715378d6cd56d77c526d11ce051609a700a2b65ca36aa227e"
                },
                {
                  "href": "/data/evidence/runs/0f3173d6cb136f7319e904320ac10d3a0d00a6085810b29d63076a55c6f060bb/manifest.json",
                  "label": "MR-01/BTC-USD — 0f3173d6cb136f7319e904320ac10d3a0d00a6085810b29d63076a55c6f060bb"
                },
                {
                  "href": "/data/evidence/runs/4c49df3c3b9b938de30f2f33c32706bbbd4e951f81f2c9a7ea4b053bd3471439/manifest.json",
                  "label": "MR-16/SPY — 4c49df3c3b9b938de30f2f33c32706bbbd4e951f81f2c9a7ea4b053bd3471439"
                },
                {
                  "href": "/data/evidence/runs/d772bc9b76596cdabb84bdb0804d13dc7af7d86936ab32fcc9684804e35a16c1/manifest.json",
                  "label": "MR-16/GLD — d772bc9b76596cdabb84bdb0804d13dc7af7d86936ab32fcc9684804e35a16c1"
                },
                {
                  "href": "/data/evidence/runs/71deb1106d15af314a83ac752a352c36f55cd8270f6ada22c6d0f1dfbbf8e4e5/manifest.json",
                  "label": "MR-16/BTC-USD — 71deb1106d15af314a83ac752a352c36f55cd8270f6ada22c6d0f1dfbbf8e4e5"
                },
                {
                  "href": "/data/evidence/runs/1a378277b19bebc27a19f701735d9a167bf386dddee406e9584b755b6c183199/manifest.json",
                  "label": "TURTLE-01/SPY — 1a378277b19bebc27a19f701735d9a167bf386dddee406e9584b755b6c183199"
                },
                {
                  "href": "/data/evidence/runs/8d2bdc7dff33a4b2be3c0f7a8473cfa684d15f11d0fcba0abf7da6baa4715d8f/manifest.json",
                  "label": "TURTLE-01/GLD — 8d2bdc7dff33a4b2be3c0f7a8473cfa684d15f11d0fcba0abf7da6baa4715d8f"
                },
                {
                  "href": "/data/evidence/runs/153817571d34a3e34a8d53cab83221139c6affdeb1f628caac8fea521847bf9d/manifest.json",
                  "label": "TURTLE-01/BTC-USD — 153817571d34a3e34a8d53cab83221139c6affdeb1f628caac8fea521847bf9d"
                },
                {
                  "href": "/data/evidence/runs/48f99fd26f08f78f5954d0838f41007c92b9aed520c81cd953037585af645099/manifest.json",
                  "label": "TREND-14/SPY — 48f99fd26f08f78f5954d0838f41007c92b9aed520c81cd953037585af645099"
                },
                {
                  "href": "/data/evidence/runs/33b2a68f4ff9743e564061c75872a0747d24fb108f230ca2fcbcc83b38ce241d/manifest.json",
                  "label": "TREND-14/GLD — 33b2a68f4ff9743e564061c75872a0747d24fb108f230ca2fcbcc83b38ce241d"
                },
                {
                  "href": "/data/evidence/runs/2066abffe97fd11dcefe1e3bf5e49fdabd6497d71f79ca48f9ace3809539fe82/manifest.json",
                  "label": "TREND-14/BTC-USD — 2066abffe97fd11dcefe1e3bf5e49fdabd6497d71f79ca48f9ace3809539fe82"
                },
                {
                  "href": "/data/evidence/runs/e96ca9cee801c3ce430d3bddb588e113ec59c85676f424f0805fa5786dfe37c1/manifest.json",
                  "label": "RP-01/SPY — e96ca9cee801c3ce430d3bddb588e113ec59c85676f424f0805fa5786dfe37c1"
                },
                {
                  "href": "/data/evidence/runs/f24709025cbf51877bdd50af38c6db0efe0267098c13c05595dad661985212d6/manifest.json",
                  "label": "RP-01/GLD — f24709025cbf51877bdd50af38c6db0efe0267098c13c05595dad661985212d6"
                },
                {
                  "href": "/data/evidence/runs/3da4f5774b12a64aaf237d7fd6db56d43a8b82f1d698165711106dbb7b08cfac/manifest.json",
                  "label": "RP-01/BTC-USD — 3da4f5774b12a64aaf237d7fd6db56d43a8b82f1d698165711106dbb7b08cfac"
                },
                {
                  "href": "/data/evidence/runs/162ad2f0905e4bd17d3e74a7ae5ab3b602d4ec0377f177fc208ea4d1881b6f73/manifest.json",
                  "label": "RISK-04/SPY — 162ad2f0905e4bd17d3e74a7ae5ab3b602d4ec0377f177fc208ea4d1881b6f73"
                },
                {
                  "href": "/data/evidence/runs/d77acd0548d36e6b2616fd048b5bf1d3a2751d7f338a10b90a2e88b0c319aeca/manifest.json",
                  "label": "RISK-04/GLD — d77acd0548d36e6b2616fd048b5bf1d3a2751d7f338a10b90a2e88b0c319aeca"
                },
                {
                  "href": "/data/evidence/runs/3bb583f2ea58f3b966f9b0955789e2a84ba5da72e9df538fbe9132fd078e48f4/manifest.json",
                  "label": "RISK-04/BTC-USD — 3bb583f2ea58f3b966f9b0955789e2a84ba5da72e9df538fbe9132fd078e48f4"
                }
              ]
            }
          }
        ]
      },
      {
        "heading": {
          "en": "Failure conditions and interpretation",
          "zh": "失败条件与解释边界"
        },
        "paragraphs": [
          {
            "en": "Fees use drift-adjusted one-way risky turnover and are charged after each gross return: (1 + grossReturn) × (1 − turnover × bps / 10000). Strategy and matched benchmark are charged separately. The start-close anchor excludes fees already paid at the first included close. Fees do not feed back into targets or drift decisions. Paid fees are start-close capital units, not terminal wealth drag.",
            "zh": "费用按收益后漂移调整的单边风险资产换手计收，每期净值因子为 (1 + grossReturn) × (1 − turnover × bps / 10000)。策略与匹配基准分别扣费；首个收盘起点不重复收取该时点已付费用。费用不反馈到目标仓位或漂移决策。累计费用以起点资金为单位，不等于期末净值损失。"
          },
          {
            "en": "Financing, borrow, funding, tax, impact, broker fills and forced terminal liquidation are excluded. These are separate strategy paths, not a pooled or independent-sleeve portfolio. Reject comparisons with changed dates, input, rule, model, anchor or fee units. Historical outcomes do not establish future returns or causal strategy-family superiority. MT5 parity remains deferred.",
            "zh": "不含融资、借券、资金费、税费、冲击、券商成交及强制期末平仓。这是逐策略路径，不是合并账户或独立份额组合。日期、输入、规则、模型、起点或费率单位不同即不能直接比较。历史结果不证明未来收益或策略家族的因果优势。MT5 一致性验证继续延期。"
          }
        ]
      },
      {
        "heading": {
          "en": "Continue the evidence series",
          "zh": "继续阅读证据系列"
        },
        "paragraphs": [
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "href": "/research/calendar-prefix-correction-audit/",
                  "label": "When future rows rewrite the past: a calendar correction audit"
                },
                {
                  "href": "/research/cross-market-descriptive-stability/",
                  "label": "Do the same strategies behave alike across markets?"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "href": "/zh/research/calendar-prefix-correction-audit/",
                  "label": "未来数据改写过去：日历规则修正审计"
                },
                {
                  "href": "/zh/research/cross-market-descriptive-stability/",
                  "label": "相同策略在不同市场表现一致吗？"
                }
              ]
            }
          }
        ]
      }
    ]
  },
  {
    "slug": "calendar-prefix-correction-audit",
    "title": {
      "en": "When future rows rewrite the past: a calendar correction audit",
      "zh": "未来数据改写过去：日历规则修正审计"
    },
    "summary": {
      "en": "Eleven same-input old/new rule comparisons, kept separate from 176 earlier published-curve differences.",
      "zh": "十一项同输入旧新规则比较，与更早的 176 条已发布曲线差异严格区分。"
    },
    "date": "2026-11-07",
    "dataAsOf": "2026-11-05",
    "readTime": "10 min",
    "category": "Evidence series",
    "featured": true,
    "tags": [
      "Reproducibility",
      "Costs",
      "Fixed sample"
    ],
    "sections": [
      {
        "heading": {
          "en": "Hypothesis: extending history must preserve causal targets",
          "zh": "假设：扩展历史不应改写因果目标"
        },
        "paragraphs": [
          {
            "en": "When the input prefix and configuration are unchanged, appending observations after date t must not change targets already determined through t. A downloaded terminal row cannot establish that a month has ended. We compare the retained old and corrected implementations on identical inputs, rather than choosing the rule with the best return.",
            "zh": "当输入前缀与配置不变时，添加 t 之后的观测不应改写截至 t 已确定的目标。下载数据末行不能证明月份结束。本篇用相同输入比较保留的旧实现与修正实现，不以最高收益选择规则。"
          }
        ]
      },
      {
        "heading": {
          "en": "Alternate timing rules, not equivalent implementations",
          "zh": "替代时序规则，并非等价实现"
        },
        "paragraphs": [
          {
            "en": "CAL-01 weekday-calendar-month-turn-v2 replaces future downloaded-row counts with known Monday–Friday calendar counts. It ignores exchange holidays, and weekend observations may fall inside the contiguous window. This changes the declared rule. FACTOR-05 monthly-prior-observation-v2 decides at the first observed new-month session using the preceding completed observation; the engine then applies its normal one-row lag. Partial-month terminal rows no longer trigger rebalancing, and trading-month-end timing also changes.",
            "zh": "CAL-01 的 weekday-calendar-month-turn-v2 用预先可知的周一至周五计数替代整月未来下载行数，不处理交易所节假日；周末观测仍可落入连续窗口。这是明示的规则变化。FACTOR-05 的 monthly-prior-observation-v2 在新月首个实际观测时使用上一已完成观测决策，随后由引擎应用正常的一行延迟。未完整月份的末行不再触发调仓，交易月末时序也发生变化。"
          }
        ]
      },
      {
        "heading": {
          "en": "All same-input outcomes, including declines",
          "zh": "全部同输入结果，包括下降"
        },
        "paragraphs": [
          {
            "en": {
              "type": "table",
              "caption": "Full native-history terminal wealth, not five-year returns; FACTOR-05/SPY labels a basket.",
              "scrollHint": "Swipe sideways, or focus the table and use the arrow keys, to see every column.",
              "headers": [
                "ID",
                "Market",
                "From",
                "Through",
                "Old wealth",
                "Corrected wealth"
              ],
              "rows": [
                [
                  "CAL-01",
                  "BTC-USD",
                  "2014-09-17",
                  "2026-11-05",
                  "5.9061000785",
                  "13.0269467164"
                ],
                [
                  "CAL-01",
                  "DBA",
                  "2010-01-04",
                  "2026-11-05",
                  "0.9516569429",
                  "0.9579469669"
                ],
                [
                  "CAL-01",
                  "DBC",
                  "2010-01-04",
                  "2026-11-05",
                  "1.1125771725",
                  "1.0473281747"
                ],
                [
                  "CAL-01",
                  "ETH-USD",
                  "2017-11-09",
                  "2026-11-05",
                  "4.4298575948",
                  "7.6870155651"
                ],
                [
                  "CAL-01",
                  "EURUSD=X",
                  "2010-01-01",
                  "2026-11-05",
                  "0.9517216554",
                  "0.9537854015"
                ],
                [
                  "CAL-01",
                  "GLD",
                  "2010-01-04",
                  "2026-11-05",
                  "2.3695527823",
                  "1.9578291378"
                ],
                [
                  "CAL-01",
                  "SLV",
                  "2010-01-04",
                  "2026-11-05",
                  "1.4480373828",
                  "1.1983712310"
                ],
                [
                  "CAL-01",
                  "SPY",
                  "2010-01-04",
                  "2026-11-05",
                  "2.3967757251",
                  "2.1052288898"
                ],
                [
                  "CAL-01",
                  "UNG",
                  "2010-01-04",
                  "2026-11-05",
                  "0.2384560597",
                  "0.2657911268"
                ],
                [
                  "CAL-01",
                  "USO",
                  "2010-01-04",
                  "2026-11-05",
                  "0.8057715242",
                  "1.0390152735"
                ],
                [
                  "FACTOR-05",
                  "SPY",
                  "2017-11-09",
                  "2026-11-05",
                  "3.0962970212",
                  "2.9505408989"
                ]
              ]
            },
            "zh": {
              "type": "table",
              "caption": "完整原生历史期末净值，非五年收益；FACTOR-05/SPY 表示组合。",
              "scrollHint": "左右滑动表格，或聚焦后使用方向键，查看全部列。",
              "headers": [
                "策略",
                "市场",
                "起始",
                "截至",
                "旧净值",
                "修正净值"
              ],
              "rows": [
                [
                  "CAL-01",
                  "BTC-USD",
                  "2014-09-17",
                  "2026-11-05",
                  "5.9061000785",
                  "13.0269467164"
                ],
                [
                  "CAL-01",
                  "DBA",
                  "2010-01-04",
                  "2026-11-05",
                  "0.9516569429",
                  "0.9579469669"
                ],
                [
                  "CAL-01",
                  "DBC",
                  "2010-01-04",
                  "2026-11-05",
                  "1.1125771725",
                  "1.0473281747"
                ],
                [
                  "CAL-01",
                  "ETH-USD",
                  "2017-11-09",
                  "2026-11-05",
                  "4.4298575948",
                  "7.6870155651"
                ],
                [
                  "CAL-01",
                  "EURUSD=X",
                  "2010-01-01",
                  "2026-11-05",
                  "0.9517216554",
                  "0.9537854015"
                ],
                [
                  "CAL-01",
                  "GLD",
                  "2010-01-04",
                  "2026-11-05",
                  "2.3695527823",
                  "1.9578291378"
                ],
                [
                  "CAL-01",
                  "SLV",
                  "2010-01-04",
                  "2026-11-05",
                  "1.4480373828",
                  "1.1983712310"
                ],
                [
                  "CAL-01",
                  "SPY",
                  "2010-01-04",
                  "2026-11-05",
                  "2.3967757251",
                  "2.1052288898"
                ],
                [
                  "CAL-01",
                  "UNG",
                  "2010-01-04",
                  "2026-11-05",
                  "0.2384560597",
                  "0.2657911268"
                ],
                [
                  "CAL-01",
                  "USO",
                  "2010-01-04",
                  "2026-11-05",
                  "0.8057715242",
                  "1.0390152735"
                ],
                [
                  "FACTOR-05",
                  "SPY",
                  "2017-11-09",
                  "2026-11-05",
                  "3.0962970212",
                  "2.9505408989"
                ]
              ]
            }
          },
          {
            "en": "Of 11 same-input pairs, 6 terminal wealth values rise and 5 fall. CAL-01/SPY and FACTOR-05/SPY both decline. Causal timing, not higher historical wealth, justifies the correction.",
            "zh": "11 个同输入组合中，6 个期末净值上升，5 个下降。CAL-01/SPY 与 FACTOR-05/SPY 均下降。修正依据是因果时序，而不是更高历史净值。"
          }
        ]
      },
      {
        "heading": {
          "en": "Two denominators that must stay separate",
          "zh": "不能混淆的两个分母"
        },
        "paragraphs": [
          {
            "en": "The eleven same-input corrections are ten CAL-01 markets and the FACTOR-05 basket labeled SPY. Separately, 176 curves differ from the earlier published snapshot at commit caa1d89cecb147b9acb1a99a52bebba6ac436fd6 (index 71c8e5981c86271890b0cbbe84dea0b6b5f8770694f882d6821784ccf1977a6c). Those common-date normalized comparisons may include provider revisions, cutoffs and implementation changes. They are not 176 proven code defects; subtracting eleven does not attribute the remainder. The legacy sameInputAccountingCorrections field is a separate accounting comparison.",
            "zh": "十一项同输入修正包括 CAL-01 的十个市场与标为 SPY 的 FACTOR-05 组合。另有 176 条曲线与更早发布快照 commit caa1d89cecb147b9acb1a99a52bebba6ac436fd6（索引 71c8e5981c86271890b0cbbe84dea0b6b5f8770694f882d6821784ccf1977a6c）不同。共同日期归一化对比可能混合供应商修订、截止日期与实现变化，不能称为 176 个已证实代码缺陷，也不能减去十一后推断其余原因。旧 sameInputAccountingCorrections 字段属于另一项核算对比。"
          },
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "href": "/data/research/evidence-series-v1/correction-scopes.json",
                  "label": "All 11 old/new identities and the separate 176 comparison records"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "href": "/data/research/evidence-series-v1/correction-scopes.json",
                  "label": "全部 11 对旧新标识与另行保留的 176 条对比记录"
                }
              ]
            }
          }
        ]
      },
      {
        "heading": {
          "en": "Immutable old and corrected runs",
          "zh": "不可变旧运行与修正运行"
        },
        "paragraphs": [
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "href": "/data/evidence/runs/32fdbf215c9d44b130098cb3f751e49fef824e2196146e8649b7c15f72ff1cfb/manifest.json",
                  "label": "CAL-01/BTC-USD — previous: 32fdbf215c9d44b130098cb3f751e49fef824e2196146e8649b7c15f72ff1cfb"
                },
                {
                  "href": "/data/evidence/runs/6f6093e8f945cbe2cf038a543bb955c4223355c492960ce04c177da83e615dbe/manifest.json",
                  "label": "CAL-01/BTC-USD — corrected: 6f6093e8f945cbe2cf038a543bb955c4223355c492960ce04c177da83e615dbe"
                },
                {
                  "href": "/data/evidence/runs/67a8a3d210e8f4c218368a58a80efb4786c61e23162c6341c726c2bd5b0567bc/manifest.json",
                  "label": "CAL-01/DBA — previous: 67a8a3d210e8f4c218368a58a80efb4786c61e23162c6341c726c2bd5b0567bc"
                },
                {
                  "href": "/data/evidence/runs/83e23d53664cf69842a9b709243a8ea1ca888660ca0640c6d33c2558d954e89e/manifest.json",
                  "label": "CAL-01/DBA — corrected: 83e23d53664cf69842a9b709243a8ea1ca888660ca0640c6d33c2558d954e89e"
                },
                {
                  "href": "/data/evidence/runs/a5c793e6b48c83e1e8a0159b277d610b923ba38a670f919a10de585244c67c8c/manifest.json",
                  "label": "CAL-01/DBC — previous: a5c793e6b48c83e1e8a0159b277d610b923ba38a670f919a10de585244c67c8c"
                },
                {
                  "href": "/data/evidence/runs/0c8f58cfee5877fa1ec98728b37622789e8c3b102f54df839b5d64dcb60bceca/manifest.json",
                  "label": "CAL-01/DBC — corrected: 0c8f58cfee5877fa1ec98728b37622789e8c3b102f54df839b5d64dcb60bceca"
                },
                {
                  "href": "/data/evidence/runs/5fdcb3e20562bf9b24f986fdbb38a3db656576720ee36b69c19faaf20b519403/manifest.json",
                  "label": "CAL-01/ETH-USD — previous: 5fdcb3e20562bf9b24f986fdbb38a3db656576720ee36b69c19faaf20b519403"
                },
                {
                  "href": "/data/evidence/runs/b6c2fab2df067790d17e313ef26c7c675611706addbff6efaeb98de707954f84/manifest.json",
                  "label": "CAL-01/ETH-USD — corrected: b6c2fab2df067790d17e313ef26c7c675611706addbff6efaeb98de707954f84"
                },
                {
                  "href": "/data/evidence/runs/75b2b64605870f838875940f221dd0d41c03520241d259c6d980afc3aa97be8a/manifest.json",
                  "label": "CAL-01/EURUSD=X — previous: 75b2b64605870f838875940f221dd0d41c03520241d259c6d980afc3aa97be8a"
                },
                {
                  "href": "/data/evidence/runs/27f6ab527dfe75dc2977b1345c8f0f7781a4337cf8e819135d91d7a587b65172/manifest.json",
                  "label": "CAL-01/EURUSD=X — corrected: 27f6ab527dfe75dc2977b1345c8f0f7781a4337cf8e819135d91d7a587b65172"
                },
                {
                  "href": "/data/evidence/runs/d8e8895491d8cc260781f8a6b231ec0f76bdf868522583aef550e475d0742c3c/manifest.json",
                  "label": "CAL-01/GLD — previous: d8e8895491d8cc260781f8a6b231ec0f76bdf868522583aef550e475d0742c3c"
                },
                {
                  "href": "/data/evidence/runs/1808988266a76e5de3cb18209490e6621440508de2509488aaab67fe87feb340/manifest.json",
                  "label": "CAL-01/GLD — corrected: 1808988266a76e5de3cb18209490e6621440508de2509488aaab67fe87feb340"
                },
                {
                  "href": "/data/evidence/runs/3524fc950783564917c51aedae9fccdd44b572dd378f7c213b31c64b76073c4e/manifest.json",
                  "label": "CAL-01/SLV — previous: 3524fc950783564917c51aedae9fccdd44b572dd378f7c213b31c64b76073c4e"
                },
                {
                  "href": "/data/evidence/runs/5e3aad668b6f47aeafaf413cbe8a5b205723ef1dbceb860f288b16d808dbe2a6/manifest.json",
                  "label": "CAL-01/SLV — corrected: 5e3aad668b6f47aeafaf413cbe8a5b205723ef1dbceb860f288b16d808dbe2a6"
                },
                {
                  "href": "/data/evidence/runs/f366aa8391152769543089023e600e8e1385fb535933293a9253fe7e864105a9/manifest.json",
                  "label": "CAL-01/SPY — previous: f366aa8391152769543089023e600e8e1385fb535933293a9253fe7e864105a9"
                },
                {
                  "href": "/data/evidence/runs/f794937fc0a25bb48345c078b21f689be5b9f159be4e19e1e473f068f5c84c59/manifest.json",
                  "label": "CAL-01/SPY — corrected: f794937fc0a25bb48345c078b21f689be5b9f159be4e19e1e473f068f5c84c59"
                },
                {
                  "href": "/data/evidence/runs/e99f1de384be9d38ee6be34db2f9b429f8c1636a86adbccd760f78c59733d202/manifest.json",
                  "label": "CAL-01/UNG — previous: e99f1de384be9d38ee6be34db2f9b429f8c1636a86adbccd760f78c59733d202"
                },
                {
                  "href": "/data/evidence/runs/edfc3e959f47eab86e74fbd868c06fdbbdbeb7dbd5afa038b186732977a24e26/manifest.json",
                  "label": "CAL-01/UNG — corrected: edfc3e959f47eab86e74fbd868c06fdbbdbeb7dbd5afa038b186732977a24e26"
                },
                {
                  "href": "/data/evidence/runs/e3141bff4e3294602382044692e845119caaf8d45d096f7a19a805f07d47a9af/manifest.json",
                  "label": "CAL-01/USO — previous: e3141bff4e3294602382044692e845119caaf8d45d096f7a19a805f07d47a9af"
                },
                {
                  "href": "/data/evidence/runs/a166852cf59a38845b11ca0ece7d8053ce43043c7f945bbf2d9961b536f285bb/manifest.json",
                  "label": "CAL-01/USO — corrected: a166852cf59a38845b11ca0ece7d8053ce43043c7f945bbf2d9961b536f285bb"
                },
                {
                  "href": "/data/evidence/runs/04030cbb139b40cc8569635591f51acaa33ba53c5375b0fb75aec88e3c1b8d90/manifest.json",
                  "label": "FACTOR-05/SPY — previous: 04030cbb139b40cc8569635591f51acaa33ba53c5375b0fb75aec88e3c1b8d90"
                },
                {
                  "href": "/data/evidence/runs/2820b31509d5a1a1b0a75aa99bce4f32c967cfe8976a8df7c0eb224590486fc0/manifest.json",
                  "label": "FACTOR-05/SPY — corrected: 2820b31509d5a1a1b0a75aa99bce4f32c967cfe8976a8df7c0eb224590486fc0"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "href": "/data/evidence/runs/32fdbf215c9d44b130098cb3f751e49fef824e2196146e8649b7c15f72ff1cfb/manifest.json",
                  "label": "CAL-01/BTC-USD — 旧: 32fdbf215c9d44b130098cb3f751e49fef824e2196146e8649b7c15f72ff1cfb"
                },
                {
                  "href": "/data/evidence/runs/6f6093e8f945cbe2cf038a543bb955c4223355c492960ce04c177da83e615dbe/manifest.json",
                  "label": "CAL-01/BTC-USD — 修正: 6f6093e8f945cbe2cf038a543bb955c4223355c492960ce04c177da83e615dbe"
                },
                {
                  "href": "/data/evidence/runs/67a8a3d210e8f4c218368a58a80efb4786c61e23162c6341c726c2bd5b0567bc/manifest.json",
                  "label": "CAL-01/DBA — 旧: 67a8a3d210e8f4c218368a58a80efb4786c61e23162c6341c726c2bd5b0567bc"
                },
                {
                  "href": "/data/evidence/runs/83e23d53664cf69842a9b709243a8ea1ca888660ca0640c6d33c2558d954e89e/manifest.json",
                  "label": "CAL-01/DBA — 修正: 83e23d53664cf69842a9b709243a8ea1ca888660ca0640c6d33c2558d954e89e"
                },
                {
                  "href": "/data/evidence/runs/a5c793e6b48c83e1e8a0159b277d610b923ba38a670f919a10de585244c67c8c/manifest.json",
                  "label": "CAL-01/DBC — 旧: a5c793e6b48c83e1e8a0159b277d610b923ba38a670f919a10de585244c67c8c"
                },
                {
                  "href": "/data/evidence/runs/0c8f58cfee5877fa1ec98728b37622789e8c3b102f54df839b5d64dcb60bceca/manifest.json",
                  "label": "CAL-01/DBC — 修正: 0c8f58cfee5877fa1ec98728b37622789e8c3b102f54df839b5d64dcb60bceca"
                },
                {
                  "href": "/data/evidence/runs/5fdcb3e20562bf9b24f986fdbb38a3db656576720ee36b69c19faaf20b519403/manifest.json",
                  "label": "CAL-01/ETH-USD — 旧: 5fdcb3e20562bf9b24f986fdbb38a3db656576720ee36b69c19faaf20b519403"
                },
                {
                  "href": "/data/evidence/runs/b6c2fab2df067790d17e313ef26c7c675611706addbff6efaeb98de707954f84/manifest.json",
                  "label": "CAL-01/ETH-USD — 修正: b6c2fab2df067790d17e313ef26c7c675611706addbff6efaeb98de707954f84"
                },
                {
                  "href": "/data/evidence/runs/75b2b64605870f838875940f221dd0d41c03520241d259c6d980afc3aa97be8a/manifest.json",
                  "label": "CAL-01/EURUSD=X — 旧: 75b2b64605870f838875940f221dd0d41c03520241d259c6d980afc3aa97be8a"
                },
                {
                  "href": "/data/evidence/runs/27f6ab527dfe75dc2977b1345c8f0f7781a4337cf8e819135d91d7a587b65172/manifest.json",
                  "label": "CAL-01/EURUSD=X — 修正: 27f6ab527dfe75dc2977b1345c8f0f7781a4337cf8e819135d91d7a587b65172"
                },
                {
                  "href": "/data/evidence/runs/d8e8895491d8cc260781f8a6b231ec0f76bdf868522583aef550e475d0742c3c/manifest.json",
                  "label": "CAL-01/GLD — 旧: d8e8895491d8cc260781f8a6b231ec0f76bdf868522583aef550e475d0742c3c"
                },
                {
                  "href": "/data/evidence/runs/1808988266a76e5de3cb18209490e6621440508de2509488aaab67fe87feb340/manifest.json",
                  "label": "CAL-01/GLD — 修正: 1808988266a76e5de3cb18209490e6621440508de2509488aaab67fe87feb340"
                },
                {
                  "href": "/data/evidence/runs/3524fc950783564917c51aedae9fccdd44b572dd378f7c213b31c64b76073c4e/manifest.json",
                  "label": "CAL-01/SLV — 旧: 3524fc950783564917c51aedae9fccdd44b572dd378f7c213b31c64b76073c4e"
                },
                {
                  "href": "/data/evidence/runs/5e3aad668b6f47aeafaf413cbe8a5b205723ef1dbceb860f288b16d808dbe2a6/manifest.json",
                  "label": "CAL-01/SLV — 修正: 5e3aad668b6f47aeafaf413cbe8a5b205723ef1dbceb860f288b16d808dbe2a6"
                },
                {
                  "href": "/data/evidence/runs/f366aa8391152769543089023e600e8e1385fb535933293a9253fe7e864105a9/manifest.json",
                  "label": "CAL-01/SPY — 旧: f366aa8391152769543089023e600e8e1385fb535933293a9253fe7e864105a9"
                },
                {
                  "href": "/data/evidence/runs/f794937fc0a25bb48345c078b21f689be5b9f159be4e19e1e473f068f5c84c59/manifest.json",
                  "label": "CAL-01/SPY — 修正: f794937fc0a25bb48345c078b21f689be5b9f159be4e19e1e473f068f5c84c59"
                },
                {
                  "href": "/data/evidence/runs/e99f1de384be9d38ee6be34db2f9b429f8c1636a86adbccd760f78c59733d202/manifest.json",
                  "label": "CAL-01/UNG — 旧: e99f1de384be9d38ee6be34db2f9b429f8c1636a86adbccd760f78c59733d202"
                },
                {
                  "href": "/data/evidence/runs/edfc3e959f47eab86e74fbd868c06fdbbdbeb7dbd5afa038b186732977a24e26/manifest.json",
                  "label": "CAL-01/UNG — 修正: edfc3e959f47eab86e74fbd868c06fdbbdbeb7dbd5afa038b186732977a24e26"
                },
                {
                  "href": "/data/evidence/runs/e3141bff4e3294602382044692e845119caaf8d45d096f7a19a805f07d47a9af/manifest.json",
                  "label": "CAL-01/USO — 旧: e3141bff4e3294602382044692e845119caaf8d45d096f7a19a805f07d47a9af"
                },
                {
                  "href": "/data/evidence/runs/a166852cf59a38845b11ca0ece7d8053ce43043c7f945bbf2d9961b536f285bb/manifest.json",
                  "label": "CAL-01/USO — 修正: a166852cf59a38845b11ca0ece7d8053ce43043c7f945bbf2d9961b536f285bb"
                },
                {
                  "href": "/data/evidence/runs/04030cbb139b40cc8569635591f51acaa33ba53c5375b0fb75aec88e3c1b8d90/manifest.json",
                  "label": "FACTOR-05/SPY — 旧: 04030cbb139b40cc8569635591f51acaa33ba53c5375b0fb75aec88e3c1b8d90"
                },
                {
                  "href": "/data/evidence/runs/2820b31509d5a1a1b0a75aa99bce4f32c967cfe8976a8df7c0eb224590486fc0/manifest.json",
                  "label": "FACTOR-05/SPY — 修正: 2820b31509d5a1a1b0a75aa99bce4f32c967cfe8976a8df7c0eb224590486fc0"
                }
              ]
            }
          }
        ]
      },
      {
        "heading": {
          "en": "Falsification and reproduction boundary",
          "zh": "证伪与复现边界"
        },
        "paragraphs": [
          {
            "en": "The calendar values and equal-input identities above are retained historical audit records. The bundled 72-scenario cost replay checks the correction table’s packet hash for consistency; it does not independently recheck those calendar outcomes or old/new input identities. For per-run public arithmetic reproduction, follow each archived manifest’s reproduction instructions; that separate process still does not regenerate decisions from original private inputs. The retained publication proof records eleven recomputed runs and 565 reused unchanged proofs; retained robustness and sensitivity studies were not independently rerun by that subset refresh. Synthetic prefix tests can test implementation causality across weekends, holidays, month transitions and partial-month endings; they do not substitute for the original-input replay.",
            "zh": "上述日历结果与相等输入标识是保留的历史审计记录。资料包的 72 情景成本回放仅检查修正表在包中的哈希一致性，不独立复核这些日历结果或旧新输入标识。逐运行公共收益核算复现需另行遵循各归档 manifest 的复现说明；该独立过程仍不等于使用原始私有输入重建决策。保留的发布证明记录十一项重算与 565 项未变证明复用；局部刷新没有独立重跑保留的稳健性及敏感性研究。合成前缀测试可覆盖周末、节假日、换月、不完整月末，但不能代替原始输入重算。"
          },
          {
            "en": {
              "type": "code",
              "text": "python -B -m unittest discover -s tests -p test_calendar_causality.py\npython -B -m unittest discover -s tests -p test_multi_factor_calendar.py"
            },
            "zh": {
              "type": "code",
              "text": "python -B -m unittest discover -s tests -p test_calendar_causality.py\npython -B -m unittest discover -s tests -p test_multi_factor_calendar.py"
            }
          },
          {
            "en": "Run these implementation checks in a source checkout. A changed earlier target under an unchanged prefix falsifies causality; a changed input hash invalidates a same-input comparison. The weekday approximation is not a verified exchange-holiday calendar. This audit does not establish MT5 parity.",
            "zh": "在源码副本中执行以上实现测试。若输入前缀不变却改变先前目标，因果性即被证伪；输入哈希变化则不能称同输入比较。工作日近似并非经过验证的交易所假日日历，本审计也不证明 MT5 一致性。"
          }
        ]
      },
      {
        "heading": {
          "en": "Fixed evidence, rules and reproduction",
          "zh": "固定证据、规则与复现"
        },
        "paragraphs": [
          {
            "en": "The six original pilots are MR-01 (RSI Mean Reversion), MR-16 (Connors RSI), TURTLE-01 (Turtle Trading), TREND-14 (Linear Regression Channel), RP-01 (Volatility Target) and RISK-04 (Trailing Stop Strategy). RP-01 is not the separate risk-parity basket. All 18 strategy-market pairs and 72 fee scenarios are retained. This retrospective selection was fixed before table extraction; it is not a prospective preregistration.",
            "zh": "六个原始试点为 MR-01（RSI 均值回归）、MR-16（康纳斯 RSI）、TURTLE-01（海龟交易法）、TREND-14（线性回归通道）、RP-01（目标波动率）和 RISK-04（移动止损策略）。RP-01 不是另一项风险平价组合。保留全部 18 个策略市场组合、72 个费率情景；提取表格前即固定样本，但这仍是回顾性研究，不是前瞻预注册。"
          },
          {
            "en": "The cost and cross-market panels use 2021-11-05 through 2026-11-05, with 1,255 closes for SPY/GLD and 1,827 for BTC-USD. Return intervals are one fewer. The calendar audit uses each run’s full native dates. Daily site updates do not replace this frozen evidence.",
            "zh": "成本及跨市场面板使用 2021-11-05 至 2026-11-05，SPY/GLD 各有 1,255 个收盘观测，BTC-USD 有 1,827 个；收益区间数量各少一。日历审计另用各运行的完整原生日期。网站每日更新不会替换此固定证据。"
          },
          {
            "en": "Evidence model: synthetic-daily-target-v3. Cost model: synthetic-exposure-cost-v1. Source index SHA256: c28d3b50dcf048186f47c34c5d84236372e41a03f43b85d4eaeeba8af9a9b3cc. Cost-engine source SHA256: ebe0de78b81a6c8adf056c0a9f1fa25276f3f5cc87ead88948a00a3b77ae48a1. The full-precision JSON records every run’s inputHash, sourceHash, configHash, manifest SHA256 and record hashes. Each immutable manifest links the archived exact source, selected parameters, timing and implementation notes; those executable rules govern over shorthand strategy names.",
            "zh": "证据模型：synthetic-daily-target-v3；成本模型：synthetic-exposure-cost-v1。源索引 SHA256：c28d3b50dcf048186f47c34c5d84236372e41a03f43b85d4eaeeba8af9a9b3cc。成本引擎源文件 SHA256：ebe0de78b81a6c8adf056c0a9f1fa25276f3f5cc87ead88948a00a3b77ae48a1。完整精度 JSON 保存逐运行 inputHash、sourceHash、configHash、manifest SHA256 及记录哈希。不可变 manifest 链接归档精确源码、实际参数、时序与实现说明，应以这些规则为准，不能只凭策略名称推断。"
          },
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "href": "/data/research/evidence-series-v1.zip",
                  "label": "Download the complete replay packet (ZIP)"
                },
                {
                  "href": "/data/research/evidence-series-v1/README.md",
                  "label": "Packet instructions and limits"
                },
                {
                  "href": "/data/research/evidence-series-v1/cost-study.json",
                  "label": "All 72 rows and exact run/config/source identities"
                },
                {
                  "href": "/data/research/evidence-series-v1/protocol.json",
                  "label": "Frozen selection and hash pins"
                },
                {
                  "href": "/data/research/evidence-series-v1/run-register.md",
                  "label": "All 18 immutable run links"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "href": "/data/research/evidence-series-v1.zip",
                  "label": "下载完整回放资料包（ZIP）"
                },
                {
                  "href": "/data/research/evidence-series-v1/README.md",
                  "label": "资料包说明与边界"
                },
                {
                  "href": "/data/research/evidence-series-v1/cost-study.json",
                  "label": "全部 72 行与精确运行、配置、源码标识"
                },
                {
                  "href": "/data/research/evidence-series-v1/protocol.json",
                  "label": "固定样本协议与哈希"
                },
                {
                  "href": "/data/research/evidence-series-v1/run-register.md",
                  "label": "全部 18 个不可变运行链接"
                }
              ]
            }
          },
          {
            "en": "Extract the ZIP, open its evidence-series-v1 folder, and run either command below using standard-library Python. The first uses a site checkout; the second retrieves only the named historical public objects. It never fetches new prices or calls a model. Missing objects, hash mismatches or incomplete records fail rather than selecting a newer run.",
            "zh": "解压 ZIP，进入 evidence-series-v1 文件夹，用 Python 标准库执行以下任一命令。第一条使用网站本地副本，第二条仅获取指定历史公共对象，不下载新行情、不调用模型。对象缺失、哈希不匹配或记录不完整时停止，不替换为较新运行。"
          },
          {
            "en": {
              "type": "code",
              "text": "python replay.py --source-root /path/to/site\npython replay.py --base-url https://quantarenas.com"
            },
            "zh": {
              "type": "code",
              "text": "python replay.py --source-root /path/to/site\npython replay.py --base-url https://quantarenas.com"
            }
          },
          {
            "en": "The bundled replay verifies recorded arithmetic for the 18 pilot cost runs and 72 scenarios. It does not independently recheck the calendar audit outcomes or their old/new input identities, and does not regenerate decisions from fresh vendor inputs. Original-input recomputation requires matching retained private inputs and archived dependencies. The packet verifies peer sorting from 168 frozen entries in three 56-member cohorts; it does not replay every peer’s complete history. Public network retrieval must be checked at release.",
            "zh": "资料包回放验证 18 个试点成本运行、72 个情景的已记录收益核算，不独立复核日历审计结果及旧新输入标识，也不证明用最新供应商输入重建决策。原始决策重算需要一致的保留私有输入与归档依赖。资料包用三个各含 56 个成员的组、共 168 条固定记录核对排名排序，并不回放全部同组成员的完整历史。发布时仍需核查公共网络获取。"
          },
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "href": "/data/evidence/runs/20f4bc7e27a25fa314ad8e326189df3e34292225c4532ec8c77b97020ec08f69/manifest.json",
                  "label": "MR-01/SPY — 20f4bc7e27a25fa314ad8e326189df3e34292225c4532ec8c77b97020ec08f69"
                },
                {
                  "href": "/data/evidence/runs/6616b6cce027735715378d6cd56d77c526d11ce051609a700a2b65ca36aa227e/manifest.json",
                  "label": "MR-01/GLD — 6616b6cce027735715378d6cd56d77c526d11ce051609a700a2b65ca36aa227e"
                },
                {
                  "href": "/data/evidence/runs/0f3173d6cb136f7319e904320ac10d3a0d00a6085810b29d63076a55c6f060bb/manifest.json",
                  "label": "MR-01/BTC-USD — 0f3173d6cb136f7319e904320ac10d3a0d00a6085810b29d63076a55c6f060bb"
                },
                {
                  "href": "/data/evidence/runs/4c49df3c3b9b938de30f2f33c32706bbbd4e951f81f2c9a7ea4b053bd3471439/manifest.json",
                  "label": "MR-16/SPY — 4c49df3c3b9b938de30f2f33c32706bbbd4e951f81f2c9a7ea4b053bd3471439"
                },
                {
                  "href": "/data/evidence/runs/d772bc9b76596cdabb84bdb0804d13dc7af7d86936ab32fcc9684804e35a16c1/manifest.json",
                  "label": "MR-16/GLD — d772bc9b76596cdabb84bdb0804d13dc7af7d86936ab32fcc9684804e35a16c1"
                },
                {
                  "href": "/data/evidence/runs/71deb1106d15af314a83ac752a352c36f55cd8270f6ada22c6d0f1dfbbf8e4e5/manifest.json",
                  "label": "MR-16/BTC-USD — 71deb1106d15af314a83ac752a352c36f55cd8270f6ada22c6d0f1dfbbf8e4e5"
                },
                {
                  "href": "/data/evidence/runs/1a378277b19bebc27a19f701735d9a167bf386dddee406e9584b755b6c183199/manifest.json",
                  "label": "TURTLE-01/SPY — 1a378277b19bebc27a19f701735d9a167bf386dddee406e9584b755b6c183199"
                },
                {
                  "href": "/data/evidence/runs/8d2bdc7dff33a4b2be3c0f7a8473cfa684d15f11d0fcba0abf7da6baa4715d8f/manifest.json",
                  "label": "TURTLE-01/GLD — 8d2bdc7dff33a4b2be3c0f7a8473cfa684d15f11d0fcba0abf7da6baa4715d8f"
                },
                {
                  "href": "/data/evidence/runs/153817571d34a3e34a8d53cab83221139c6affdeb1f628caac8fea521847bf9d/manifest.json",
                  "label": "TURTLE-01/BTC-USD — 153817571d34a3e34a8d53cab83221139c6affdeb1f628caac8fea521847bf9d"
                },
                {
                  "href": "/data/evidence/runs/48f99fd26f08f78f5954d0838f41007c92b9aed520c81cd953037585af645099/manifest.json",
                  "label": "TREND-14/SPY — 48f99fd26f08f78f5954d0838f41007c92b9aed520c81cd953037585af645099"
                },
                {
                  "href": "/data/evidence/runs/33b2a68f4ff9743e564061c75872a0747d24fb108f230ca2fcbcc83b38ce241d/manifest.json",
                  "label": "TREND-14/GLD — 33b2a68f4ff9743e564061c75872a0747d24fb108f230ca2fcbcc83b38ce241d"
                },
                {
                  "href": "/data/evidence/runs/2066abffe97fd11dcefe1e3bf5e49fdabd6497d71f79ca48f9ace3809539fe82/manifest.json",
                  "label": "TREND-14/BTC-USD — 2066abffe97fd11dcefe1e3bf5e49fdabd6497d71f79ca48f9ace3809539fe82"
                },
                {
                  "href": "/data/evidence/runs/e96ca9cee801c3ce430d3bddb588e113ec59c85676f424f0805fa5786dfe37c1/manifest.json",
                  "label": "RP-01/SPY — e96ca9cee801c3ce430d3bddb588e113ec59c85676f424f0805fa5786dfe37c1"
                },
                {
                  "href": "/data/evidence/runs/f24709025cbf51877bdd50af38c6db0efe0267098c13c05595dad661985212d6/manifest.json",
                  "label": "RP-01/GLD — f24709025cbf51877bdd50af38c6db0efe0267098c13c05595dad661985212d6"
                },
                {
                  "href": "/data/evidence/runs/3da4f5774b12a64aaf237d7fd6db56d43a8b82f1d698165711106dbb7b08cfac/manifest.json",
                  "label": "RP-01/BTC-USD — 3da4f5774b12a64aaf237d7fd6db56d43a8b82f1d698165711106dbb7b08cfac"
                },
                {
                  "href": "/data/evidence/runs/162ad2f0905e4bd17d3e74a7ae5ab3b602d4ec0377f177fc208ea4d1881b6f73/manifest.json",
                  "label": "RISK-04/SPY — 162ad2f0905e4bd17d3e74a7ae5ab3b602d4ec0377f177fc208ea4d1881b6f73"
                },
                {
                  "href": "/data/evidence/runs/d77acd0548d36e6b2616fd048b5bf1d3a2751d7f338a10b90a2e88b0c319aeca/manifest.json",
                  "label": "RISK-04/GLD — d77acd0548d36e6b2616fd048b5bf1d3a2751d7f338a10b90a2e88b0c319aeca"
                },
                {
                  "href": "/data/evidence/runs/3bb583f2ea58f3b966f9b0955789e2a84ba5da72e9df538fbe9132fd078e48f4/manifest.json",
                  "label": "RISK-04/BTC-USD — 3bb583f2ea58f3b966f9b0955789e2a84ba5da72e9df538fbe9132fd078e48f4"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "href": "/data/evidence/runs/20f4bc7e27a25fa314ad8e326189df3e34292225c4532ec8c77b97020ec08f69/manifest.json",
                  "label": "MR-01/SPY — 20f4bc7e27a25fa314ad8e326189df3e34292225c4532ec8c77b97020ec08f69"
                },
                {
                  "href": "/data/evidence/runs/6616b6cce027735715378d6cd56d77c526d11ce051609a700a2b65ca36aa227e/manifest.json",
                  "label": "MR-01/GLD — 6616b6cce027735715378d6cd56d77c526d11ce051609a700a2b65ca36aa227e"
                },
                {
                  "href": "/data/evidence/runs/0f3173d6cb136f7319e904320ac10d3a0d00a6085810b29d63076a55c6f060bb/manifest.json",
                  "label": "MR-01/BTC-USD — 0f3173d6cb136f7319e904320ac10d3a0d00a6085810b29d63076a55c6f060bb"
                },
                {
                  "href": "/data/evidence/runs/4c49df3c3b9b938de30f2f33c32706bbbd4e951f81f2c9a7ea4b053bd3471439/manifest.json",
                  "label": "MR-16/SPY — 4c49df3c3b9b938de30f2f33c32706bbbd4e951f81f2c9a7ea4b053bd3471439"
                },
                {
                  "href": "/data/evidence/runs/d772bc9b76596cdabb84bdb0804d13dc7af7d86936ab32fcc9684804e35a16c1/manifest.json",
                  "label": "MR-16/GLD — d772bc9b76596cdabb84bdb0804d13dc7af7d86936ab32fcc9684804e35a16c1"
                },
                {
                  "href": "/data/evidence/runs/71deb1106d15af314a83ac752a352c36f55cd8270f6ada22c6d0f1dfbbf8e4e5/manifest.json",
                  "label": "MR-16/BTC-USD — 71deb1106d15af314a83ac752a352c36f55cd8270f6ada22c6d0f1dfbbf8e4e5"
                },
                {
                  "href": "/data/evidence/runs/1a378277b19bebc27a19f701735d9a167bf386dddee406e9584b755b6c183199/manifest.json",
                  "label": "TURTLE-01/SPY — 1a378277b19bebc27a19f701735d9a167bf386dddee406e9584b755b6c183199"
                },
                {
                  "href": "/data/evidence/runs/8d2bdc7dff33a4b2be3c0f7a8473cfa684d15f11d0fcba0abf7da6baa4715d8f/manifest.json",
                  "label": "TURTLE-01/GLD — 8d2bdc7dff33a4b2be3c0f7a8473cfa684d15f11d0fcba0abf7da6baa4715d8f"
                },
                {
                  "href": "/data/evidence/runs/153817571d34a3e34a8d53cab83221139c6affdeb1f628caac8fea521847bf9d/manifest.json",
                  "label": "TURTLE-01/BTC-USD — 153817571d34a3e34a8d53cab83221139c6affdeb1f628caac8fea521847bf9d"
                },
                {
                  "href": "/data/evidence/runs/48f99fd26f08f78f5954d0838f41007c92b9aed520c81cd953037585af645099/manifest.json",
                  "label": "TREND-14/SPY — 48f99fd26f08f78f5954d0838f41007c92b9aed520c81cd953037585af645099"
                },
                {
                  "href": "/data/evidence/runs/33b2a68f4ff9743e564061c75872a0747d24fb108f230ca2fcbcc83b38ce241d/manifest.json",
                  "label": "TREND-14/GLD — 33b2a68f4ff9743e564061c75872a0747d24fb108f230ca2fcbcc83b38ce241d"
                },
                {
                  "href": "/data/evidence/runs/2066abffe97fd11dcefe1e3bf5e49fdabd6497d71f79ca48f9ace3809539fe82/manifest.json",
                  "label": "TREND-14/BTC-USD — 2066abffe97fd11dcefe1e3bf5e49fdabd6497d71f79ca48f9ace3809539fe82"
                },
                {
                  "href": "/data/evidence/runs/e96ca9cee801c3ce430d3bddb588e113ec59c85676f424f0805fa5786dfe37c1/manifest.json",
                  "label": "RP-01/SPY — e96ca9cee801c3ce430d3bddb588e113ec59c85676f424f0805fa5786dfe37c1"
                },
                {
                  "href": "/data/evidence/runs/f24709025cbf51877bdd50af38c6db0efe0267098c13c05595dad661985212d6/manifest.json",
                  "label": "RP-01/GLD — f24709025cbf51877bdd50af38c6db0efe0267098c13c05595dad661985212d6"
                },
                {
                  "href": "/data/evidence/runs/3da4f5774b12a64aaf237d7fd6db56d43a8b82f1d698165711106dbb7b08cfac/manifest.json",
                  "label": "RP-01/BTC-USD — 3da4f5774b12a64aaf237d7fd6db56d43a8b82f1d698165711106dbb7b08cfac"
                },
                {
                  "href": "/data/evidence/runs/162ad2f0905e4bd17d3e74a7ae5ab3b602d4ec0377f177fc208ea4d1881b6f73/manifest.json",
                  "label": "RISK-04/SPY — 162ad2f0905e4bd17d3e74a7ae5ab3b602d4ec0377f177fc208ea4d1881b6f73"
                },
                {
                  "href": "/data/evidence/runs/d77acd0548d36e6b2616fd048b5bf1d3a2751d7f338a10b90a2e88b0c319aeca/manifest.json",
                  "label": "RISK-04/GLD — d77acd0548d36e6b2616fd048b5bf1d3a2751d7f338a10b90a2e88b0c319aeca"
                },
                {
                  "href": "/data/evidence/runs/3bb583f2ea58f3b966f9b0955789e2a84ba5da72e9df538fbe9132fd078e48f4/manifest.json",
                  "label": "RISK-04/BTC-USD — 3bb583f2ea58f3b966f9b0955789e2a84ba5da72e9df538fbe9132fd078e48f4"
                }
              ]
            }
          }
        ]
      },
      {
        "heading": {
          "en": "Continue the evidence series",
          "zh": "继续阅读证据系列"
        },
        "paragraphs": [
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "href": "/research/exact-cost-sensitivity-frozen-pilots/",
                  "label": "Four fees, six fixed pilots: exact cost sensitivity"
                },
                {
                  "href": "/research/cross-market-descriptive-stability/",
                  "label": "Do the same strategies behave alike across markets?"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "href": "/zh/research/exact-cost-sensitivity-frozen-pilots/",
                  "label": "四种费率、六个固定试点：精确成本敏感性"
                },
                {
                  "href": "/zh/research/cross-market-descriptive-stability/",
                  "label": "相同策略在不同市场表现一致吗？"
                }
              ]
            }
          }
        ]
      }
    ]
  },
  {
    "slug": "cross-market-descriptive-stability",
    "title": {
      "en": "Do the same strategies behave alike across markets?",
      "zh": "相同策略在不同市场表现一致吗？"
    },
    "summary": {
      "en": "A descriptive stability study of six frozen pilots on SPY, GLD and BTC-USD, with separate benchmarks and no pooled winner.",
      "zh": "六个固定试点在 SPY、GLD、BTC-USD 的描述性稳定性研究：基准独立，不合并评选冠军。"
    },
    "date": "2026-11-07",
    "dataAsOf": "2026-11-05",
    "readTime": "10 min",
    "category": "Evidence series",
    "featured": true,
    "tags": [
      "Reproducibility",
      "Costs",
      "Fixed sample"
    ],
    "sections": [
      {
        "heading": {
          "en": "Question: what stays stable across these three markets?",
          "zh": "问题：三个市场之间哪些结果保持一致？"
        },
        "paragraphs": [
          {
            "en": "We ask whether each fixed strategy retains its net-return sign and matched-benchmark excess sign across SPY, GLD and BTC-USD at the same fee. The hypothesis of market-invariant behavior is descriptive and deliberately weak: a sign change contradicts it within this sample, while matching signs cannot establish general stability. The markets share a calendar span but have different observations, return distributions and benchmarks.",
            "zh": "我们检查同一固定策略在相同费率下，跨 SPY、GLD、BTC-USD 是否保持净收益及匹配基准超额收益的符号。市场不变性只是描述性假设：样本内符号变化即可否定，但符号一致不足以证明普遍稳定性。三个市场具有相同日期范围，观测数、收益分布及基准却不同。"
          },
          {
            "en": "All six pilots remain in fixed order. No strategy was chosen for looking stable. Every fee is shown in the cost article and packet; the 25-bp panel below is the fixed high-fee endpoint, not an optimized setting. Rank always belongs to that market’s separate 56-member matched cohort, never to a pooled multi-market leaderboard.",
            "zh": "六个试点按固定顺序保留，不因看起来稳定而筛选。全部费率可在成本文章及资料包中查看；下方 25 基点面板是固定最高测试费率，不是优化参数。排名始终属于各市场独立的 56 成员匹配组，不建立跨市场总榜。"
          }
        ]
      },
      {
        "heading": {
          "en": "A fixed endpoint panel",
          "zh": "固定端点面板"
        },
        "paragraphs": [
          {
            "en": {
              "type": "table",
              "caption": "25 bp: each cell reports net total return / benchmark excess in pp / within-market rank.",
              "scrollHint": "Swipe sideways, or focus the table and use the arrow keys, to see every column.",
              "headers": [
                "ID",
                "SPY",
                "GLD",
                "BTC-USD"
              ],
              "rows": [
                [
                  "MR-01",
                  "10.827% / -56.441 / 20",
                  "9.870% / -111.215 / 30",
                  "16.946% / -7.293 / 20"
                ],
                [
                  "MR-16",
                  "-0.054% / -67.323 / 35",
                  "-17.861% / -138.945 / 53",
                  "-41.632% / -65.871 / 47"
                ],
                [
                  "TURTLE-01",
                  "15.007% / -52.261 / 15",
                  "18.784% / -102.301 / 25",
                  "22.730% / -1.510 / 17"
                ],
                [
                  "TREND-14",
                  "-35.023% / -102.292 / 55",
                  "-24.563% / -145.648 / 54",
                  "-38.853% / -63.092 / 45"
                ],
                [
                  "RP-01",
                  "31.626% / -35.642 / 6",
                  "55.905% / -65.179 / 13",
                  "29.141% / 4.901 / 15"
                ],
                [
                  "RISK-04",
                  "-17.818% / -85.086 / 50",
                  "15.808% / -105.277 / 26",
                  "-22.741% / -46.980 / 36"
                ]
              ]
            },
            "zh": {
              "type": "table",
              "caption": "25 基点：每格依次为净累计收益 / 基准超额百分点 / 市场内排名。",
              "scrollHint": "左右滑动表格，或聚焦后使用方向键，查看全部列。",
              "headers": [
                "策略",
                "SPY",
                "GLD",
                "BTC-USD"
              ],
              "rows": [
                [
                  "MR-01",
                  "10.827% / -56.441 / 20",
                  "9.870% / -111.215 / 30",
                  "16.946% / -7.293 / 20"
                ],
                [
                  "MR-16",
                  "-0.054% / -67.323 / 35",
                  "-17.861% / -138.945 / 53",
                  "-41.632% / -65.871 / 47"
                ],
                [
                  "TURTLE-01",
                  "15.007% / -52.261 / 15",
                  "18.784% / -102.301 / 25",
                  "22.730% / -1.510 / 17"
                ],
                [
                  "TREND-14",
                  "-35.023% / -102.292 / 55",
                  "-24.563% / -145.648 / 54",
                  "-38.853% / -63.092 / 45"
                ],
                [
                  "RP-01",
                  "31.626% / -35.642 / 6",
                  "55.905% / -65.179 / 13",
                  "29.141% / 4.901 / 15"
                ],
                [
                  "RISK-04",
                  "-17.818% / -85.086 / 50",
                  "15.808% / -105.277 / 26",
                  "-22.741% / -46.980 / 36"
                ]
              ]
            }
          }
        ]
      },
      {
        "heading": {
          "en": "Signs at every fee",
          "zh": "各费率下的符号"
        },
        "paragraphs": [
          {
            "en": {
              "type": "table",
              "caption": "Counts out of three markets; positive net return and positive benchmark excess answer different questions.",
              "scrollHint": "Swipe sideways, or focus the table and use the arrow keys, to see every column.",
              "headers": [
                "ID",
                "bp",
                "Positive net markets / 3",
                "Positive excess markets / 3"
              ],
              "rows": [
                [
                  "MR-01",
                  "0",
                  "3",
                  "1"
                ],
                [
                  "MR-01",
                  "5",
                  "3",
                  "1"
                ],
                [
                  "MR-01",
                  "10",
                  "3",
                  "1"
                ],
                [
                  "MR-01",
                  "25",
                  "3",
                  "0"
                ],
                [
                  "MR-16",
                  "0",
                  "3",
                  "0"
                ],
                [
                  "MR-16",
                  "5",
                  "2",
                  "0"
                ],
                [
                  "MR-16",
                  "10",
                  "1",
                  "0"
                ],
                [
                  "MR-16",
                  "25",
                  "0",
                  "0"
                ],
                [
                  "TURTLE-01",
                  "0",
                  "3",
                  "1"
                ],
                [
                  "TURTLE-01",
                  "5",
                  "3",
                  "1"
                ],
                [
                  "TURTLE-01",
                  "10",
                  "3",
                  "1"
                ],
                [
                  "TURTLE-01",
                  "25",
                  "3",
                  "0"
                ],
                [
                  "TREND-14",
                  "0",
                  "0",
                  "0"
                ],
                [
                  "TREND-14",
                  "5",
                  "0",
                  "0"
                ],
                [
                  "TREND-14",
                  "10",
                  "0",
                  "0"
                ],
                [
                  "TREND-14",
                  "25",
                  "0",
                  "0"
                ],
                [
                  "RP-01",
                  "0",
                  "3",
                  "1"
                ],
                [
                  "RP-01",
                  "5",
                  "3",
                  "1"
                ],
                [
                  "RP-01",
                  "10",
                  "3",
                  "1"
                ],
                [
                  "RP-01",
                  "25",
                  "3",
                  "1"
                ],
                [
                  "RISK-04",
                  "0",
                  "3",
                  "1"
                ],
                [
                  "RISK-04",
                  "5",
                  "3",
                  "0"
                ],
                [
                  "RISK-04",
                  "10",
                  "3",
                  "0"
                ],
                [
                  "RISK-04",
                  "25",
                  "1",
                  "0"
                ]
              ]
            },
            "zh": {
              "type": "table",
              "caption": "每项分母均为三个市场；净收益为正与跑赢基准是不同问题。",
              "scrollHint": "左右滑动表格，或聚焦后使用方向键，查看全部列。",
              "headers": [
                "策略",
                "基点",
                "净收益为正市场数 / 3",
                "超额为正市场数 / 3"
              ],
              "rows": [
                [
                  "MR-01",
                  "0",
                  "3",
                  "1"
                ],
                [
                  "MR-01",
                  "5",
                  "3",
                  "1"
                ],
                [
                  "MR-01",
                  "10",
                  "3",
                  "1"
                ],
                [
                  "MR-01",
                  "25",
                  "3",
                  "0"
                ],
                [
                  "MR-16",
                  "0",
                  "3",
                  "0"
                ],
                [
                  "MR-16",
                  "5",
                  "2",
                  "0"
                ],
                [
                  "MR-16",
                  "10",
                  "1",
                  "0"
                ],
                [
                  "MR-16",
                  "25",
                  "0",
                  "0"
                ],
                [
                  "TURTLE-01",
                  "0",
                  "3",
                  "1"
                ],
                [
                  "TURTLE-01",
                  "5",
                  "3",
                  "1"
                ],
                [
                  "TURTLE-01",
                  "10",
                  "3",
                  "1"
                ],
                [
                  "TURTLE-01",
                  "25",
                  "3",
                  "0"
                ],
                [
                  "TREND-14",
                  "0",
                  "0",
                  "0"
                ],
                [
                  "TREND-14",
                  "5",
                  "0",
                  "0"
                ],
                [
                  "TREND-14",
                  "10",
                  "0",
                  "0"
                ],
                [
                  "TREND-14",
                  "25",
                  "0",
                  "0"
                ],
                [
                  "RP-01",
                  "0",
                  "3",
                  "1"
                ],
                [
                  "RP-01",
                  "5",
                  "3",
                  "1"
                ],
                [
                  "RP-01",
                  "10",
                  "3",
                  "1"
                ],
                [
                  "RP-01",
                  "25",
                  "3",
                  "1"
                ],
                [
                  "RISK-04",
                  "0",
                  "3",
                  "1"
                ],
                [
                  "RISK-04",
                  "5",
                  "3",
                  "0"
                ],
                [
                  "RISK-04",
                  "10",
                  "3",
                  "0"
                ],
                [
                  "RISK-04",
                  "25",
                  "1",
                  "0"
                ]
              ]
            }
          },
          {
            "en": "At 25 bp, RISK-04 has positive net return on GLD but negative net return on SPY and BTC-USD. MR-16 is negative on all three, and TREND-14 was already gross-negative on all three. MR-01, TURTLE-01 and RP-01 remain net-positive on all three; of those endpoint comparisons, only RP-01/BTC-USD has positive matched-benchmark excess. A positive strategy return therefore does not imply benchmark outperformance.",
            "zh": "25 基点时，RISK-04 在 GLD 净收益为正，在 SPY 与 BTC-USD 为负。MR-16 三个市场均为负，TREND-14 在三个市场扣费前已为负。MR-01、TURTLE-01、RP-01 三个市场净收益均为正；这些端点比较中，仅 RP-01/BTC-USD 的匹配基准超额为正。因此赚钱不等于跑赢基准。"
          },
          {
            "en": "The stable negative outcomes are as informative as the positive ones. They challenge any universal claim based on strategy labels. The cross-market sign patterns and rank changes are observations, not independent statistical trials: correlated markets, a single historical window and six selected pilots do not provide a generalization test.",
            "zh": "持续为负的结果与正结果同样重要，提醒我们不能由策略标签推导普遍优势。跨市场符号及排名变化只是观测，不是独立统计试验：市场相关、只有一个历史窗口且仅六个指定试点，无法构成普遍性检验。"
          }
        ]
      },
      {
        "heading": {
          "en": "Fixed evidence, rules and reproduction",
          "zh": "固定证据、规则与复现"
        },
        "paragraphs": [
          {
            "en": "The six original pilots are MR-01 (RSI Mean Reversion), MR-16 (Connors RSI), TURTLE-01 (Turtle Trading), TREND-14 (Linear Regression Channel), RP-01 (Volatility Target) and RISK-04 (Trailing Stop Strategy). RP-01 is not the separate risk-parity basket. All 18 strategy-market pairs and 72 fee scenarios are retained. This retrospective selection was fixed before table extraction; it is not a prospective preregistration.",
            "zh": "六个原始试点为 MR-01（RSI 均值回归）、MR-16（康纳斯 RSI）、TURTLE-01（海龟交易法）、TREND-14（线性回归通道）、RP-01（目标波动率）和 RISK-04（移动止损策略）。RP-01 不是另一项风险平价组合。保留全部 18 个策略市场组合、72 个费率情景；提取表格前即固定样本，但这仍是回顾性研究，不是前瞻预注册。"
          },
          {
            "en": "The cost and cross-market panels use 2021-11-05 through 2026-11-05, with 1,255 closes for SPY/GLD and 1,827 for BTC-USD. Return intervals are one fewer. The calendar audit uses each run’s full native dates. Daily site updates do not replace this frozen evidence.",
            "zh": "成本及跨市场面板使用 2021-11-05 至 2026-11-05，SPY/GLD 各有 1,255 个收盘观测，BTC-USD 有 1,827 个；收益区间数量各少一。日历审计另用各运行的完整原生日期。网站每日更新不会替换此固定证据。"
          },
          {
            "en": "Evidence model: synthetic-daily-target-v3. Cost model: synthetic-exposure-cost-v1. Source index SHA256: c28d3b50dcf048186f47c34c5d84236372e41a03f43b85d4eaeeba8af9a9b3cc. Cost-engine source SHA256: ebe0de78b81a6c8adf056c0a9f1fa25276f3f5cc87ead88948a00a3b77ae48a1. The full-precision JSON records every run’s inputHash, sourceHash, configHash, manifest SHA256 and record hashes. Each immutable manifest links the archived exact source, selected parameters, timing and implementation notes; those executable rules govern over shorthand strategy names.",
            "zh": "证据模型：synthetic-daily-target-v3；成本模型：synthetic-exposure-cost-v1。源索引 SHA256：c28d3b50dcf048186f47c34c5d84236372e41a03f43b85d4eaeeba8af9a9b3cc。成本引擎源文件 SHA256：ebe0de78b81a6c8adf056c0a9f1fa25276f3f5cc87ead88948a00a3b77ae48a1。完整精度 JSON 保存逐运行 inputHash、sourceHash、configHash、manifest SHA256 及记录哈希。不可变 manifest 链接归档精确源码、实际参数、时序与实现说明，应以这些规则为准，不能只凭策略名称推断。"
          },
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "href": "/data/research/evidence-series-v1.zip",
                  "label": "Download the complete replay packet (ZIP)"
                },
                {
                  "href": "/data/research/evidence-series-v1/README.md",
                  "label": "Packet instructions and limits"
                },
                {
                  "href": "/data/research/evidence-series-v1/cost-study.json",
                  "label": "All 72 rows and exact run/config/source identities"
                },
                {
                  "href": "/data/research/evidence-series-v1/protocol.json",
                  "label": "Frozen selection and hash pins"
                },
                {
                  "href": "/data/research/evidence-series-v1/run-register.md",
                  "label": "All 18 immutable run links"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "href": "/data/research/evidence-series-v1.zip",
                  "label": "下载完整回放资料包（ZIP）"
                },
                {
                  "href": "/data/research/evidence-series-v1/README.md",
                  "label": "资料包说明与边界"
                },
                {
                  "href": "/data/research/evidence-series-v1/cost-study.json",
                  "label": "全部 72 行与精确运行、配置、源码标识"
                },
                {
                  "href": "/data/research/evidence-series-v1/protocol.json",
                  "label": "固定样本协议与哈希"
                },
                {
                  "href": "/data/research/evidence-series-v1/run-register.md",
                  "label": "全部 18 个不可变运行链接"
                }
              ]
            }
          },
          {
            "en": "Extract the ZIP, open its evidence-series-v1 folder, and run either command below using standard-library Python. The first uses a site checkout; the second retrieves only the named historical public objects. It never fetches new prices or calls a model. Missing objects, hash mismatches or incomplete records fail rather than selecting a newer run.",
            "zh": "解压 ZIP，进入 evidence-series-v1 文件夹，用 Python 标准库执行以下任一命令。第一条使用网站本地副本，第二条仅获取指定历史公共对象，不下载新行情、不调用模型。对象缺失、哈希不匹配或记录不完整时停止，不替换为较新运行。"
          },
          {
            "en": {
              "type": "code",
              "text": "python replay.py --source-root /path/to/site\npython replay.py --base-url https://quantarenas.com"
            },
            "zh": {
              "type": "code",
              "text": "python replay.py --source-root /path/to/site\npython replay.py --base-url https://quantarenas.com"
            }
          },
          {
            "en": "The bundled replay verifies recorded arithmetic for the 18 pilot cost runs and 72 scenarios. It does not independently recheck the calendar audit outcomes or their old/new input identities, and does not regenerate decisions from fresh vendor inputs. Original-input recomputation requires matching retained private inputs and archived dependencies. The packet verifies peer sorting from 168 frozen entries in three 56-member cohorts; it does not replay every peer’s complete history. Public network retrieval must be checked at release.",
            "zh": "资料包回放验证 18 个试点成本运行、72 个情景的已记录收益核算，不独立复核日历审计结果及旧新输入标识，也不证明用最新供应商输入重建决策。原始决策重算需要一致的保留私有输入与归档依赖。资料包用三个各含 56 个成员的组、共 168 条固定记录核对排名排序，并不回放全部同组成员的完整历史。发布时仍需核查公共网络获取。"
          },
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "href": "/data/evidence/runs/20f4bc7e27a25fa314ad8e326189df3e34292225c4532ec8c77b97020ec08f69/manifest.json",
                  "label": "MR-01/SPY — 20f4bc7e27a25fa314ad8e326189df3e34292225c4532ec8c77b97020ec08f69"
                },
                {
                  "href": "/data/evidence/runs/6616b6cce027735715378d6cd56d77c526d11ce051609a700a2b65ca36aa227e/manifest.json",
                  "label": "MR-01/GLD — 6616b6cce027735715378d6cd56d77c526d11ce051609a700a2b65ca36aa227e"
                },
                {
                  "href": "/data/evidence/runs/0f3173d6cb136f7319e904320ac10d3a0d00a6085810b29d63076a55c6f060bb/manifest.json",
                  "label": "MR-01/BTC-USD — 0f3173d6cb136f7319e904320ac10d3a0d00a6085810b29d63076a55c6f060bb"
                },
                {
                  "href": "/data/evidence/runs/4c49df3c3b9b938de30f2f33c32706bbbd4e951f81f2c9a7ea4b053bd3471439/manifest.json",
                  "label": "MR-16/SPY — 4c49df3c3b9b938de30f2f33c32706bbbd4e951f81f2c9a7ea4b053bd3471439"
                },
                {
                  "href": "/data/evidence/runs/d772bc9b76596cdabb84bdb0804d13dc7af7d86936ab32fcc9684804e35a16c1/manifest.json",
                  "label": "MR-16/GLD — d772bc9b76596cdabb84bdb0804d13dc7af7d86936ab32fcc9684804e35a16c1"
                },
                {
                  "href": "/data/evidence/runs/71deb1106d15af314a83ac752a352c36f55cd8270f6ada22c6d0f1dfbbf8e4e5/manifest.json",
                  "label": "MR-16/BTC-USD — 71deb1106d15af314a83ac752a352c36f55cd8270f6ada22c6d0f1dfbbf8e4e5"
                },
                {
                  "href": "/data/evidence/runs/1a378277b19bebc27a19f701735d9a167bf386dddee406e9584b755b6c183199/manifest.json",
                  "label": "TURTLE-01/SPY — 1a378277b19bebc27a19f701735d9a167bf386dddee406e9584b755b6c183199"
                },
                {
                  "href": "/data/evidence/runs/8d2bdc7dff33a4b2be3c0f7a8473cfa684d15f11d0fcba0abf7da6baa4715d8f/manifest.json",
                  "label": "TURTLE-01/GLD — 8d2bdc7dff33a4b2be3c0f7a8473cfa684d15f11d0fcba0abf7da6baa4715d8f"
                },
                {
                  "href": "/data/evidence/runs/153817571d34a3e34a8d53cab83221139c6affdeb1f628caac8fea521847bf9d/manifest.json",
                  "label": "TURTLE-01/BTC-USD — 153817571d34a3e34a8d53cab83221139c6affdeb1f628caac8fea521847bf9d"
                },
                {
                  "href": "/data/evidence/runs/48f99fd26f08f78f5954d0838f41007c92b9aed520c81cd953037585af645099/manifest.json",
                  "label": "TREND-14/SPY — 48f99fd26f08f78f5954d0838f41007c92b9aed520c81cd953037585af645099"
                },
                {
                  "href": "/data/evidence/runs/33b2a68f4ff9743e564061c75872a0747d24fb108f230ca2fcbcc83b38ce241d/manifest.json",
                  "label": "TREND-14/GLD — 33b2a68f4ff9743e564061c75872a0747d24fb108f230ca2fcbcc83b38ce241d"
                },
                {
                  "href": "/data/evidence/runs/2066abffe97fd11dcefe1e3bf5e49fdabd6497d71f79ca48f9ace3809539fe82/manifest.json",
                  "label": "TREND-14/BTC-USD — 2066abffe97fd11dcefe1e3bf5e49fdabd6497d71f79ca48f9ace3809539fe82"
                },
                {
                  "href": "/data/evidence/runs/e96ca9cee801c3ce430d3bddb588e113ec59c85676f424f0805fa5786dfe37c1/manifest.json",
                  "label": "RP-01/SPY — e96ca9cee801c3ce430d3bddb588e113ec59c85676f424f0805fa5786dfe37c1"
                },
                {
                  "href": "/data/evidence/runs/f24709025cbf51877bdd50af38c6db0efe0267098c13c05595dad661985212d6/manifest.json",
                  "label": "RP-01/GLD — f24709025cbf51877bdd50af38c6db0efe0267098c13c05595dad661985212d6"
                },
                {
                  "href": "/data/evidence/runs/3da4f5774b12a64aaf237d7fd6db56d43a8b82f1d698165711106dbb7b08cfac/manifest.json",
                  "label": "RP-01/BTC-USD — 3da4f5774b12a64aaf237d7fd6db56d43a8b82f1d698165711106dbb7b08cfac"
                },
                {
                  "href": "/data/evidence/runs/162ad2f0905e4bd17d3e74a7ae5ab3b602d4ec0377f177fc208ea4d1881b6f73/manifest.json",
                  "label": "RISK-04/SPY — 162ad2f0905e4bd17d3e74a7ae5ab3b602d4ec0377f177fc208ea4d1881b6f73"
                },
                {
                  "href": "/data/evidence/runs/d77acd0548d36e6b2616fd048b5bf1d3a2751d7f338a10b90a2e88b0c319aeca/manifest.json",
                  "label": "RISK-04/GLD — d77acd0548d36e6b2616fd048b5bf1d3a2751d7f338a10b90a2e88b0c319aeca"
                },
                {
                  "href": "/data/evidence/runs/3bb583f2ea58f3b966f9b0955789e2a84ba5da72e9df538fbe9132fd078e48f4/manifest.json",
                  "label": "RISK-04/BTC-USD — 3bb583f2ea58f3b966f9b0955789e2a84ba5da72e9df538fbe9132fd078e48f4"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "href": "/data/evidence/runs/20f4bc7e27a25fa314ad8e326189df3e34292225c4532ec8c77b97020ec08f69/manifest.json",
                  "label": "MR-01/SPY — 20f4bc7e27a25fa314ad8e326189df3e34292225c4532ec8c77b97020ec08f69"
                },
                {
                  "href": "/data/evidence/runs/6616b6cce027735715378d6cd56d77c526d11ce051609a700a2b65ca36aa227e/manifest.json",
                  "label": "MR-01/GLD — 6616b6cce027735715378d6cd56d77c526d11ce051609a700a2b65ca36aa227e"
                },
                {
                  "href": "/data/evidence/runs/0f3173d6cb136f7319e904320ac10d3a0d00a6085810b29d63076a55c6f060bb/manifest.json",
                  "label": "MR-01/BTC-USD — 0f3173d6cb136f7319e904320ac10d3a0d00a6085810b29d63076a55c6f060bb"
                },
                {
                  "href": "/data/evidence/runs/4c49df3c3b9b938de30f2f33c32706bbbd4e951f81f2c9a7ea4b053bd3471439/manifest.json",
                  "label": "MR-16/SPY — 4c49df3c3b9b938de30f2f33c32706bbbd4e951f81f2c9a7ea4b053bd3471439"
                },
                {
                  "href": "/data/evidence/runs/d772bc9b76596cdabb84bdb0804d13dc7af7d86936ab32fcc9684804e35a16c1/manifest.json",
                  "label": "MR-16/GLD — d772bc9b76596cdabb84bdb0804d13dc7af7d86936ab32fcc9684804e35a16c1"
                },
                {
                  "href": "/data/evidence/runs/71deb1106d15af314a83ac752a352c36f55cd8270f6ada22c6d0f1dfbbf8e4e5/manifest.json",
                  "label": "MR-16/BTC-USD — 71deb1106d15af314a83ac752a352c36f55cd8270f6ada22c6d0f1dfbbf8e4e5"
                },
                {
                  "href": "/data/evidence/runs/1a378277b19bebc27a19f701735d9a167bf386dddee406e9584b755b6c183199/manifest.json",
                  "label": "TURTLE-01/SPY — 1a378277b19bebc27a19f701735d9a167bf386dddee406e9584b755b6c183199"
                },
                {
                  "href": "/data/evidence/runs/8d2bdc7dff33a4b2be3c0f7a8473cfa684d15f11d0fcba0abf7da6baa4715d8f/manifest.json",
                  "label": "TURTLE-01/GLD — 8d2bdc7dff33a4b2be3c0f7a8473cfa684d15f11d0fcba0abf7da6baa4715d8f"
                },
                {
                  "href": "/data/evidence/runs/153817571d34a3e34a8d53cab83221139c6affdeb1f628caac8fea521847bf9d/manifest.json",
                  "label": "TURTLE-01/BTC-USD — 153817571d34a3e34a8d53cab83221139c6affdeb1f628caac8fea521847bf9d"
                },
                {
                  "href": "/data/evidence/runs/48f99fd26f08f78f5954d0838f41007c92b9aed520c81cd953037585af645099/manifest.json",
                  "label": "TREND-14/SPY — 48f99fd26f08f78f5954d0838f41007c92b9aed520c81cd953037585af645099"
                },
                {
                  "href": "/data/evidence/runs/33b2a68f4ff9743e564061c75872a0747d24fb108f230ca2fcbcc83b38ce241d/manifest.json",
                  "label": "TREND-14/GLD — 33b2a68f4ff9743e564061c75872a0747d24fb108f230ca2fcbcc83b38ce241d"
                },
                {
                  "href": "/data/evidence/runs/2066abffe97fd11dcefe1e3bf5e49fdabd6497d71f79ca48f9ace3809539fe82/manifest.json",
                  "label": "TREND-14/BTC-USD — 2066abffe97fd11dcefe1e3bf5e49fdabd6497d71f79ca48f9ace3809539fe82"
                },
                {
                  "href": "/data/evidence/runs/e96ca9cee801c3ce430d3bddb588e113ec59c85676f424f0805fa5786dfe37c1/manifest.json",
                  "label": "RP-01/SPY — e96ca9cee801c3ce430d3bddb588e113ec59c85676f424f0805fa5786dfe37c1"
                },
                {
                  "href": "/data/evidence/runs/f24709025cbf51877bdd50af38c6db0efe0267098c13c05595dad661985212d6/manifest.json",
                  "label": "RP-01/GLD — f24709025cbf51877bdd50af38c6db0efe0267098c13c05595dad661985212d6"
                },
                {
                  "href": "/data/evidence/runs/3da4f5774b12a64aaf237d7fd6db56d43a8b82f1d698165711106dbb7b08cfac/manifest.json",
                  "label": "RP-01/BTC-USD — 3da4f5774b12a64aaf237d7fd6db56d43a8b82f1d698165711106dbb7b08cfac"
                },
                {
                  "href": "/data/evidence/runs/162ad2f0905e4bd17d3e74a7ae5ab3b602d4ec0377f177fc208ea4d1881b6f73/manifest.json",
                  "label": "RISK-04/SPY — 162ad2f0905e4bd17d3e74a7ae5ab3b602d4ec0377f177fc208ea4d1881b6f73"
                },
                {
                  "href": "/data/evidence/runs/d77acd0548d36e6b2616fd048b5bf1d3a2751d7f338a10b90a2e88b0c319aeca/manifest.json",
                  "label": "RISK-04/GLD — d77acd0548d36e6b2616fd048b5bf1d3a2751d7f338a10b90a2e88b0c319aeca"
                },
                {
                  "href": "/data/evidence/runs/3bb583f2ea58f3b966f9b0955789e2a84ba5da72e9df538fbe9132fd078e48f4/manifest.json",
                  "label": "RISK-04/BTC-USD — 3bb583f2ea58f3b966f9b0955789e2a84ba5da72e9df538fbe9132fd078e48f4"
                }
              ]
            }
          }
        ]
      },
      {
        "heading": {
          "en": "Failure conditions and interpretation",
          "zh": "失败条件与解释边界"
        },
        "paragraphs": [
          {
            "en": "Fees use drift-adjusted one-way risky turnover and are charged after each gross return: (1 + grossReturn) × (1 − turnover × bps / 10000). Strategy and matched benchmark are charged separately. The start-close anchor excludes fees already paid at the first included close. Fees do not feed back into targets or drift decisions. Paid fees are start-close capital units, not terminal wealth drag.",
            "zh": "费用按收益后漂移调整的单边风险资产换手计收，每期净值因子为 (1 + grossReturn) × (1 − turnover × bps / 10000)。策略与匹配基准分别扣费；首个收盘起点不重复收取该时点已付费用。费用不反馈到目标仓位或漂移决策。累计费用以起点资金为单位，不等于期末净值损失。"
          },
          {
            "en": "Financing, borrow, funding, tax, impact, broker fills and forced terminal liquidation are excluded. These are separate strategy paths, not a pooled or independent-sleeve portfolio. Reject comparisons with changed dates, input, rule, model, anchor or fee units. Historical outcomes do not establish future returns or causal strategy-family superiority. MT5 parity remains deferred.",
            "zh": "不含融资、借券、资金费、税费、冲击、券商成交及强制期末平仓。这是逐策略路径，不是合并账户或独立份额组合。日期、输入、规则、模型、起点或费率单位不同即不能直接比较。历史结果不证明未来收益或策略家族的因果优势。MT5 一致性验证继续延期。"
          }
        ]
      },
      {
        "heading": {
          "en": "Continue the evidence series",
          "zh": "继续阅读证据系列"
        },
        "paragraphs": [
          {
            "en": {
              "type": "resources",
              "items": [
                {
                  "href": "/research/exact-cost-sensitivity-frozen-pilots/",
                  "label": "Four fees, six fixed pilots: exact cost sensitivity"
                },
                {
                  "href": "/research/calendar-prefix-correction-audit/",
                  "label": "When future rows rewrite the past: a calendar correction audit"
                }
              ]
            },
            "zh": {
              "type": "resources",
              "items": [
                {
                  "href": "/zh/research/exact-cost-sensitivity-frozen-pilots/",
                  "label": "四种费率、六个固定试点：精确成本敏感性"
                },
                {
                  "href": "/zh/research/calendar-prefix-correction-audit/",
                  "label": "未来数据改写过去：日历规则修正审计"
                }
              ]
            }
          }
        ]
      }
    ]
  }
]);
