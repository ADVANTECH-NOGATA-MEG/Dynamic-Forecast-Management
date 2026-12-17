// Local data-analysis assistant. It understands Chinese and English questions, picks an intent with
// keyword rules, reads the numbers through the `data` adapter and replies with text plus an optional
// table. Nothing leaves this server: no external AI service is called.
const n = (v) => Math.round(Number(v) || 0).toLocaleString('en-US');
const p = (v) => (v == null ? 'n/a' : `${Math.round(v * 100)}%`);
const has = (q, words) => words.some((w) => q.includes(w));
const isZh = (q) => /[㐀-鿿]/.test(q);


// ---- How the numbers are made (shown on request and as a "how is this calculated" note) -------------
const GLOSSARY = [
  { keys: ['涵蓋率', 'coverage'], zh: '涵蓋率 = 訂單數量 ÷ 預測數量（上限 100%）。代表客戶預測中已經被真正下單的比例。低於 30% 視為高風險：預測很大但沒有訂單支撐。', en: 'Coverage = orders ÷ forecast (capped at 100%). It shows how much of the customer forecast has really been ordered. Below 30% is high risk: a big forecast with little order support.' },
  { keys: ['抵銷', 'offset', '缺口', 'gap', '未涵蓋', 'remaining', 'uncovered'], zh: '抵銷 (Offset)：同一客戶、同一機種、同一個月，訂單會「消耗」預測。缺口(尚未涵蓋) = 預測 − 訂單，最低為 0。訂單超過預測的部分會另外標示為「超出預測」，不會把缺口變成負數。', en: 'Offset: for the same customer, part and month, orders consume the forecast. Gap (uncovered) = forecast − orders, never below 0. Orders above forecast are shown as "over forecast" instead of making the gap negative.' },
  { keys: ['瀑布', 'waterfall'], zh: '瀑布圖比較兩個版本的預測：新增(+)、減少(−)與最終變化，依客戶／機種／月份逐格比對。用來看「這一版比上一版改了什麼」。', en: 'The waterfall compares two forecast versions cell by cell (customer / part / month): increases, decreases and the net change. It answers "what changed from the last version".' },
  { keys: ['加權', 'weighted', '勝率', 'win rate', '階段', 'stage', '機率', 'probability'], zh: '加權預測 = 機會數量 × 階段機率。階段機率：Prospecting 10%、Qualification 25%、Proposal 50%、Negotiation 75%、Closed Won 100%、Closed Lost 0%。分類：Pipeline、Best Case、Commit、Closed。已轉入預測的贏單不會重複計算。', en: 'Weighted forecast = opportunity qty × stage probability. Stages: Prospecting 10%, Qualification 25%, Proposal 50%, Negotiation 75%, Closed Won 100%, Closed Lost 0%. Categories: Pipeline, Best Case, Commit, Closed. Won deals already converted into forecast are not counted twice.' },
  { keys: ['短單', 'short', 'tight', '緊', '最早', 'earliest'], zh: '短單判斷：最早可出貨日 = 今天 + 物料鏈交期 + 生產交期 + 出貨交期（日曆天，有庫存的物料算 0 天）。客戶要求日早於最早可出貨日 → 短單 (short)；只多 3 天以內 → 緊 (tight)；其餘 → 可達成 (ok)；沒填日期 → 缺日期。', en: 'Short-notice check: earliest ship date = today + material-chain lead time + production LT + shipping LT (calendar days; parts in stock count as 0 days). Requested date before that → short; within 3 spare days → tight; otherwise ok; no date → no date.' },
  { keys: ['交期', 'lead time', 'lt', '關鍵路徑', 'critical path', '瓶頸', 'bottleneck'], zh: '總交期 = 物料鏈交期 + 機種生產交期 + 出貨交期。物料鏈取 BOM 各層中「最長的一條路徑」（子件交期累加），有足夠庫存的物料算 0 天。最長的那條就是關鍵路徑，卡住它的物料是瓶頸。', en: 'Total lead time = material chain + part production LT + shipping LT. The material chain is the longest path through the BOM levels (sub-assembly lead times add up); parts with enough stock count as 0 days. That longest path is the critical path and its slowest part is the bottleneck.' },
  { keys: ['缺料', 'mrp', '物料預測', 'material forecast', '風險分數', 'risk score', '展開'], zh: '物料預測 (MRP)：把機種的需求（預設＝尚未被訂單涵蓋的預測）沿多層 BOM 往下展開成各料件每月需求，再與庫存比較，不足的就是缺料。風險分數(0-100) = 依賴度 30 + 用量 30 + 波動 40：越多機種共用、用量越大、每月需求越不穩定，分數越高。', en: 'Material forecast (MRP): part demand (default = forecast not yet covered by orders) is exploded down the multi-level BOM into monthly component demand and compared with stock; the shortfall is the shortage. Risk score (0-100) = dependency 30 + volume 30 + volatility 40: the more parts share it, the larger the volume and the less stable the monthly demand, the higher the score.' },
  { keys: ['穩定度', 'stability', '準確', 'accuracy', 'wape', 'bias', '偏差', '變動', '波動', 'volatil'], zh: '版本分析：穩定度(0-100)＝版本間調整量佔總需求的比例越小越高。準確度用 WAPE = Σ|預測−實際訂單| ÷ Σ實際訂單（越低越準），偏差 Bias = (預測−訂單) ÷ 訂單（正數＝預測偏高）。示範資料的訂單只有預測的約 30%，所以誤差看起來很大。', en: 'Version analysis: stability (0-100) is higher when version-to-version adjustments are a small share of total demand. Accuracy uses WAPE = Σ|forecast−actual orders| ÷ Σ actual orders (lower is better); Bias = (forecast−orders) ÷ orders (positive = forecast too high). Demo orders are only ~30% of forecast, so errors look large.' },
  { keys: ['客戶360', '客戶 360', 'customer 360', '360'], zh: '客戶 360 把單一客戶的預測、訂單、涵蓋率、缺口、未結訂單（含短單）、活動任務與機會 pipeline 放在同一頁。', en: 'Customer 360 puts one customer’s forecast, orders, coverage, gap, open orders (including short-notice ones), activities and pipeline on one page.' },
  { keys: ['即時', 'live', '更新', 'refresh'], zh: '即時更新：任何人修改資料，伺服器會通知所有已開啟的頁面，圖表與比較在 1~2 秒內自動重算；右上角綠色 Live 表示連線正常。', en: 'Live updates: when anyone changes data the server notifies every open page and charts/comparisons recompute within a second or two; the green Live badge means the connection is healthy.' },
];

const USAGE = {
  zh: '【使用說明】\n• 直接輸入客戶名稱或料號：看該客戶／機種的預測、訂單、缺口。\n• 「料號 + 交期」：看總交期與關鍵路徑。\n• 問「短單」「缺料」「高風險客戶」「加權預測」「版本變動」：取得摘要與表格。\n• 問「什麼是…／怎麼算…」：說明名詞與計算邏輯，例如涵蓋率、抵銷、加權預測、短單、風險分數、穩定度。\n• 每則回答下方的「這個數字怎麼來的？」可展開計算方式。\n• 頁面：Forecast 維護預測、Orders 匯入訂單與日期、Offset 看抵銷、Versions & Waterfall 存版本比較、Lead Time 查短單、Pipeline 管機會。',
  en: 'How to use me:\n• Type a customer name or part number to see its forecast, orders and gap.\n• "<part> lead time" gives total lead time and critical path.\n• Ask about short orders, shortages, risky customers, weighted pipeline or version changes for a summary and table.\n• Ask "what is…/how is … calculated" to learn a term: coverage, offset, weighted forecast, short order, risk score, stability.\n• Open "How are these numbers made?" under an answer for the calculation.\n• Pages: Forecast maintains forecast, Orders imports orders and dates, Offset shows consumption, Versions & Waterfall saves and compares versions, Lead Time checks short orders, Pipeline tracks opportunities.',
};

const NOTES = {
  overview: { zh: '預測＝各客戶／機種／月份預測加總；訂單＝同期訂單；涵蓋率＝訂單÷預測；尚未涵蓋＝各格 max(預測−訂單,0) 加總；短單與加權 pipeline 的算法可問「短單怎麼算」「加權預測怎麼算」。', en: 'Forecast = sum of forecast by customer/part/month; orders = same-period orders; coverage = orders ÷ forecast; uncovered = sum of max(forecast − orders, 0) per cell. Ask "how are short orders calculated" or "how is weighted forecast calculated" for the rest.' },
  risk: { zh: '涵蓋率 = 訂單 ÷ 預測。低於 30% 的客戶列為高風險；整體涵蓋率是全部客戶合計。', en: 'Coverage = orders ÷ forecast. Customers below 30% are flagged high risk; overall coverage is the all-customer total.' },
  customers: { zh: '前五大客戶佔比 = 前五大客戶預測 ÷ 全部預測，用來看集中度。', en: 'Top-5 share = forecast of the five largest customers ÷ total forecast: a concentration measure.' },
  gap: { zh: '缺口 = 每個客戶／機種／月份的 max(預測 − 訂單, 0)，再依機種加總。', en: 'Gap = max(forecast − orders, 0) per customer/part/month, then summed by part.' },
  'short-orders': { zh: '最早可出貨 = 今天 + 物料鏈 + 生產 + 出貨交期（日曆天，庫存足夠的物料算 0）。客戶要求日更早 → 短單；只多 ≤3 天 → 緊。', en: 'Earliest ship = today + material chain + production + shipping LT (calendar days; stocked parts count 0). Requested date earlier → short; ≤3 spare days → tight.' },
  leadtime: { zh: '總交期 = 物料鏈（BOM 最長路徑）+ 生產 + 出貨；括號內「庫存」表示該料件庫存足夠、算 0 天。', en: 'Total = material chain (longest BOM path) + production + shipping; "(庫存)" means stock covers that part, counted as 0 days.' },
  materials: { zh: '需求 = 機種「尚未被訂單涵蓋的預測」沿 BOM 展開；缺料 = 需求 − 庫存；風險分數 = 依賴 30 + 用量 30 + 波動 40。', en: 'Demand = each part’s forecast not yet covered by orders, exploded through the BOM; shortage = demand − stock; risk = dependency 30 + volume 30 + volatility 40.' },
  pipeline: { zh: '加權 = 數量 × 階段機率（10/25/50/75/100/0%）。Commit、Best Case 是依階段分類；已轉入預測的贏單不重複計算。', en: 'Weighted = qty × stage probability (10/25/50/75/100/0%). Commit and Best Case are stage categories; won deals already moved into forecast are not double counted.' },
  versions: { zh: '比較最近一個已存版本與目前預測：總需求變動 = 目前 − 舊版；穩定度越高代表版本間調整越少；客戶「調整量」是該客戶各格增減絕對值的加總。', en: 'Compares the latest saved version with the live forecast: change = live − older; higher stability means smaller adjustments; a customer’s "qty moved" is the sum of absolute increases and decreases in its cells.' },
  customer: { zh: '涵蓋率 = 訂單 ÷ 預測；尚未涵蓋 = 預測未被訂單消耗的部分；短單依交期檢查；加權 pipeline = 機會數量 × 階段機率。', en: 'Coverage = orders ÷ forecast; uncovered = forecast not consumed by orders; short orders come from the lead-time check; weighted pipeline = qty × stage probability.' },
  part: { zh: '涵蓋率 = 訂單 ÷ 預測；庫存與交期來自 Inventory 與 Lead Time 設定。', en: 'Coverage = orders ÷ forecast; stock and lead time come from the Inventory and Lead Time settings.' },
  month: { zh: '該月所有客戶、機種的預測、訂單與缺口加總。', en: 'Totals of forecast, orders and gap across all customers and parts for that month.' },
};

const SUGGESTIONS = {
  zh: ['這個系統怎麼用？', '涵蓋率是怎麼算的？', '目前整體狀況如何？', '哪些客戶是高風險？', '有哪些短單？', '哪些物料會缺料？', '預測缺口最大的機種', '機會加權預測是多少？', '最近版本有什麼變動？'],
  en: ['How do I use this?', 'How is coverage calculated?', 'Give me an overview', 'Which customers are at risk?', 'Which orders are short notice?', 'Which materials will run short?', 'Parts with the biggest gap', 'What is the weighted pipeline?', 'What changed in the latest version?'],
};

export function answerQuestion(question, data, lang) {
  const raw = String(question || '').trim().slice(0, 300);
  // the UI language decides the reply language; without it, follow the language of the question
  const zh = lang ? lang === 'zh-TW' || (lang === 'ja' && isZh(raw)) : isZh(raw);
  const t = (cn, en) => (zh ? cn : en);
  const lowerRaw = raw.toLowerCase();
  const reply = (text, extra = {}) => ({ text, table: null, intent: 'general', suggestions: SUGGESTIONS[zh ? 'zh' : 'en'].slice(0, 4), note: NOTES[extra.intent]?.[zh ? 'zh' : 'en'] || null, ...extra });
  if (!raw) return reply(t('請輸入問題，例如：', 'Ask a question, for example: ') + SUGGESTIONS[zh ? 'zh' : 'en'][0]);

  const customer = data.findCustomer(raw);
  const part = data.findPart(raw);
  // keyword rules must not fire on text inside a part number or customer name (e.g. the "lt" in "LT-FG")
  let q = lowerRaw;
  if (part) q = q.split(part.toLowerCase()).join(' ');
  if (customer?.name) q = q.split(customer.name.toLowerCase()).join(' ');
  const monthMatch = raw.match(/20\d\d-(0[1-9]|1[0-2])/);

  // ---- how to use / what does a term mean ------------------------------------------------------------
  const asksUsage = has(lowerRaw, ['怎麼用', '怎么用', '如何使用', '使用說明', '使用说明', '你可以做什麼', '你能做什麼', '功能', 'how do i use', 'how to use', 'what can you', 'help', '幫助', '說明書']);
  const asksWhy = has(lowerRaw, ['什麼是', '什么是', '是什麼', '是什么', '怎麼算', '怎么算', '如何計算', '如何计算', '怎麼計算', '計算方式', '算法', '邏輯', '逻辑', '定義', '定义', '代表什麼', '意思', 'what is', "what's", 'what does', 'how is', 'how are', 'calculate', 'explain', 'definition', 'logic', 'formula', 'mean']);
  if (asksWhy && !part && !customer) {
    const hit = GLOSSARY.find((g) => g.keys.some((k) => (k.length <= 3 && /^[a-z]+$/.test(k) ? new RegExp(`\\b${k}\\b`).test(lowerRaw) : lowerRaw.includes(k))));
    if (hit) return reply(hit[zh ? 'zh' : 'en'], { intent: 'explain', suggestions: zh ? ['這個系統怎麼用？', '短單怎麼算？', '加權預測怎麼算？'] : ['How do I use this?', 'How are short orders calculated?', 'How is weighted forecast calculated?'] });
  }
  if (asksUsage) return reply(USAGE[zh ? 'zh' : 'en'], { intent: 'usage' });

  // ---- lead time for a part -------------------------------------------------
  if (part && has(q, ['交期', 'lt', 'lead', '多久', '幾天', '几天', 'how long', 'days'])) {
    const lt = data.leadTime(part);
    const path = lt.criticalPath.map((x) => `${x.partNo} ${x.days}d${x.inStock ? '(庫存)' : ''}`).join(' → ');
    return reply(t(`${part} 的總交期約 ${lt.totalDays} 天：物料鏈 ${lt.materialDays} 天 + 生產 ${lt.productionDays} 天 + 出貨 ${lt.shipDays} 天。${lt.bottleneck ? `瓶頸是 ${lt.bottleneck.partNo}（${lt.bottleneck.days} 天）。` : '目前庫存足夠，沒有物料瓶頸。'}\n關鍵路徑：${path}`,
      `${part} needs about ${lt.totalDays} days: materials ${lt.materialDays} + production ${lt.productionDays} + shipping ${lt.shipDays}. ${lt.bottleneck ? `Bottleneck: ${lt.bottleneck.partNo} (${lt.bottleneck.days} days).` : 'Stock covers every material, so there is no material bottleneck.'}\nCritical path: ${path}`),
    { intent: 'leadtime', suggestions: [t('有哪些短單？', 'Which orders are short notice?')] });
  }

  // ---- one part ----------------------------------------------------------------
  if (part) {
    const info = data.partInfo(part);
    const rows = info.months.slice(0, 8).map((m) => [m.monthKey, n(m.forecast), n(m.orders), n(m.remaining)]);
    return reply(t(`${part}：預測 ${n(info.forecast)}、訂單 ${n(info.orders)}、尚未涵蓋 ${n(info.remaining)}（涵蓋率 ${p(info.coverage)}）。庫存 ${info.onHand == null ? '無資料' : n(info.onHand)}，總交期 ${info.leadDays == null ? '未設定' : `${info.leadDays} 天`}。`,
      `${part}: forecast ${n(info.forecast)}, orders ${n(info.orders)}, uncovered ${n(info.remaining)} (coverage ${p(info.coverage)}). On hand ${info.onHand == null ? 'unknown' : n(info.onHand)}, total lead time ${info.leadDays == null ? 'not set' : `${info.leadDays} days`}.`),
    { intent: 'part', table: { columns: [t('月份', 'Month'), t('預測', 'Forecast'), t('訂單', 'Orders'), t('缺口', 'Gap')], rows }, suggestions: [t(`${part} 交期多久？`, `How long is the lead time for ${part}?`)] });
  }

  // ---- one customer ------------------------------------------------------------
  if (customer && !has(q, ['風險', '风险', 'risk'])) {
    const d = data.customer360(customer.id);
    const k = d.kpis;
    const parts = d.parts.slice(0, 5).map((x) => [x.partNo, n(x.forecast), n(x.orders), n(x.gap)]);
    return reply(t(`${d.customer.name}：預測 ${n(k.forecast)}、訂單 ${n(k.orders)}（涵蓋率 ${p(k.coverage)}），尚未涵蓋 ${n(k.openGap)}。未結訂單 ${k.openOrders} 筆，其中短單 ${k.shortOrders} 筆；逾期任務 ${k.overdueTasks} 件；加權 pipeline ${n(d.weightedPipeline)}。${k.coverage != null && k.coverage < 0.3 ? '⚠ 涵蓋率低於 30%，屬高風險客戶。' : ''}`,
      `${d.customer.name}: forecast ${n(k.forecast)}, orders ${n(k.orders)} (coverage ${p(k.coverage)}), uncovered ${n(k.openGap)}. ${k.openOrders} open orders (${k.shortOrders} short notice), ${k.overdueTasks} overdue tasks, weighted pipeline ${n(d.weightedPipeline)}.${k.coverage != null && k.coverage < 0.3 ? ' ⚠ Coverage is below 30%: high risk.' : ''}`),
    { intent: 'customer', table: { columns: [t('機種', 'Part'), t('預測', 'Forecast'), t('訂單', 'Orders'), t('缺口', 'Gap')], rows: parts } });
  }

  // ---- short orders / lead time overview --------------------------------------------
  if (has(q, ['短單', '短交期', '交期', 'short', 'rush', 'lead time', 'late'])) {
    const lt = data.ltOrders();
    const s = lt.summary;
    const rows = lt.orders.filter((o) => o.verdict === 'short').slice(0, 8).map((o) => [o.orderNo, o.customerName, o.partNo, o.requestedDate || '-', o.earliest, `-${o.shortByDays}d`]);
    return reply(t(`未結訂單 ${s.total} 筆：短單 ${s.short} 筆、緊 ${s.tight} 筆、可達成 ${s.ok} 筆、缺日期 ${s.noDate} 筆。${rows.length ? '最緊急的如下：' : '目前沒有短單。'}`,
      `${s.total} open orders: ${s.short} short notice, ${s.tight} tight, ${s.ok} achievable, ${s.noDate} without dates. ${rows.length ? 'Most urgent:' : 'No short-notice orders right now.'}`),
    { intent: 'short-orders', table: rows.length ? { columns: [t('訂單', 'Order'), t('客戶', 'Customer'), t('機種', 'Part'), t('客戶要求', 'Requested'), t('最早可出', 'Earliest'), t('差距', 'Short by')], rows } : null });
  }

  // ---- material shortage -----------------------------------------------------------------
  if (has(q, ['缺料', '物料', '料件', 'material', 'shortage', 'mrp', 'component', 'bom'])) {
    const m = data.mrp();
    const short = m.components.filter((c) => c.shortage > 0).sort((a, b) => b.shortage - a.shortage);
    const risky = [...m.components].sort((a, b) => b.risk.score - a.risk.score).slice(0, 5);
    const list = short.length ? short.slice(0, 8) : risky;
    return reply(short.length ? t(`${short.length} 項物料依目前需求會缺料，最嚴重的是 ${short[0].partNo}（缺 ${n(short[0].shortage)}，最早 ${short[0].firstShortMonth || '-'} 開始缺）。`, `${short.length} components will run short at current demand. Worst: ${short[0].partNo} (short ${n(short[0].shortage)}, from ${short[0].firstShortMonth || '-'}).`)
      : t('依目前庫存沒有缺料。以下是風險分數最高的物料：', 'No shortages against current stock. Highest-risk components:'),
    { intent: 'materials', table: { columns: [t('物料', 'Component'), t('需求', 'Demand'), t('庫存', 'On hand'), t('缺料', 'Short'), t('風險', 'Risk')], rows: list.map((c) => [c.partNo, n(c.total), n(c.onHand), n(c.shortage), `${c.risk.band} ${c.risk.score}`]) } });
  }

  // ---- pipeline -------------------------------------------------------------------------------------
  if (has(q, ['機會', '机会', 'pipeline', '加權', '加权', 'weighted', 'opportunit', 'commit', 'best case', '勝率', '胜率'])) {
    const pl = data.pipeline(); const k = pl.kpis;
    return reply(t(`未結機會 ${k.openCount} 筆、數量 ${n(k.openQty)}，加權後 ${n(k.weightedQty)}。其中 Commit ${n(k.commitQty)}、Best Case ${n(k.bestCaseQty)}；已贏單尚未轉入預測 ${n(k.wonQty)}；勝率 ${p(k.winRate)}。`,
      `${k.openCount} open opportunities, ${n(k.openQty)} units, ${n(k.weightedQty)} weighted. Commit ${n(k.commitQty)}, best case ${n(k.bestCaseQty)}; won but not yet in forecast ${n(k.wonQty)}; win rate ${p(k.winRate)}.`),
    { intent: 'pipeline', table: { columns: [t('階段', 'Stage'), t('筆數', 'Count'), t('數量', 'Qty'), t('加權', 'Weighted')], rows: pl.stages.map((s) => [`${s.name} (${s.probability}%)`, s.count, n(s.qty), n(s.weightedQty)]) } });
  }

  // ---- version change ---------------------------------------------------------------------------------
  if (has(q, ['版本', '變動', '变动', '變化', '变化', 'version', 'changed', 'change', 'revision', '穩定', '稳定'])) {
    const v = data.latestVersionChange();
    if (!v) return reply(t('目前少於兩個版本可以比較。請先到「Versions & waterfall」儲存版本。', 'Fewer than two versions to compare. Save a version on the Versions page first.'), { intent: 'versions' });
    const total = v.versions.at(-1).total - v.versions[0].total;
    return reply(t(`「${v.versions[0].name}」到「${v.versions.at(-1).name}」總需求變動 ${total >= 0 ? '+' : ''}${n(total)}；預測穩定度 ${v.stability}/100。變動最大的客戶是 ${v.volatileCustomers[0]?.name || '-'}。`,
      `From "${v.versions[0].name}" to "${v.versions.at(-1).name}" total demand moved ${total >= 0 ? '+' : ''}${n(total)}; stability ${v.stability}/100. Most changed customer: ${v.volatileCustomers[0]?.name || '-'}.`),
    { intent: 'versions', table: { columns: [t('客戶', 'Customer'), t('調整量', 'Qty moved'), t('佔比', '% of demand')], rows: v.volatileCustomers.slice(0, 6).map((c) => [c.name, n(c.churn), p(c.churnPct)]) } });
  }

  // ---- at-risk customers -----------------------------------------------------------------------------------
  if (has(q, ['風險', '风险', 'risk', '涵蓋', '涵盖', 'coverage', '客戶', '客户', 'customer'])) {
    const ins = data.insights();
    const risk = ins.atRisk.slice(0, 8);
    const top = ins.topCustomers.slice(0, 5);
    const useRisk = has(q, ['風險', '风险', 'risk', '涵蓋', '涵盖', 'coverage']);
    const rows = (useRisk ? risk : top).map((c) => [c.name, n(c.forecast), n(c.orders), p(c.coverage)]);
    return reply(useRisk
      ? (risk.length ? t(`${ins.kpis.atRiskCount} 位客戶涵蓋率低於 30%，最低的是 ${risk[0].name}（${p(risk[0].coverage)}）。整體涵蓋率 ${p(ins.kpis.coverage)}。`, `${ins.kpis.atRiskCount} customers are below 30% coverage; lowest is ${risk[0].name} (${p(risk[0].coverage)}). Overall coverage ${p(ins.kpis.coverage)}.`)
        : t('目前沒有涵蓋率低於 30% 的客戶。', 'No customer is below 30% coverage.'))
      : t(`前五大客戶佔預測 ${p(ins.kpis.top5Share)}。`, `The top 5 customers hold ${p(ins.kpis.top5Share)} of forecast.`),
    { intent: useRisk ? 'risk' : 'customers', table: rows.length ? { columns: [t('客戶', 'Customer'), t('預測', 'Forecast'), t('訂單', 'Orders'), t('涵蓋率', 'Coverage')], rows } : null });
  }

  // ---- gaps ----------------------------------------------------------------------------------------------------
  if (has(q, ['缺口', '未涵蓋', '未覆蓋', 'gap', 'uncovered', 'open demand', '機種', '机种', 'part', 'product', '產品'])) {
    const ins = data.insights();
    const rows = ins.topGapProducts.slice(0, 8).map((x) => [x.partNo, n(x.forecast), n(x.orders), n(x.gap)]);
    return reply(t(`尚未被訂單涵蓋的需求共 ${n(ins.kpis.netUncovered)}，缺口最大的機種是 ${ins.topGapProducts[0]?.partNo || '-'}。`, `Uncovered demand totals ${n(ins.kpis.netUncovered)}; the biggest gap is ${ins.topGapProducts[0]?.partNo || '-'}.`),
    { intent: 'gap', table: { columns: [t('機種', 'Part'), t('預測', 'Forecast'), t('訂單', 'Orders'), t('缺口', 'Gap')], rows } });
  }

  // ---- overview ----------------------------------------------------------------------------------------------------
  if (has(q, ['總覽', '总览', '概況', '概况', '狀況', '状况', '摘要', '現況', 'overview', 'summary', 'status', 'hello', 'hi', '你好'])) {
    const ins = data.insights(); const k = ins.kpis; const lt = data.ltOrders().summary; const pl = data.pipeline().kpis;
    return reply(t(`整體預測 ${n(k.totalForecast)}、訂單 ${n(k.totalOrders)}（涵蓋率 ${p(k.coverage)}），尚未涵蓋 ${n(k.netUncovered)}。${k.atRiskCount} 位客戶涵蓋率低於 30%；短單 ${lt.short} 筆；加權 pipeline ${n(pl.weightedQty)}。${ins.findings[0] ? `重點提醒：${ins.findings[0].reason}。` : ''}`,
      `Forecast ${n(k.totalForecast)}, orders ${n(k.totalOrders)} (coverage ${p(k.coverage)}), uncovered ${n(k.netUncovered)}. ${k.atRiskCount} customers below 30% coverage; ${lt.short} short-notice orders; weighted pipeline ${n(pl.weightedQty)}.${ins.findings[0] ? ` Key alert: ${ins.findings[0].reason}.` : ''}`),
    { intent: 'overview' });
  }

  // a month alone: summarise it; anything else: explain what can be asked
  if (monthMatch) {
    const m = data.monthInfo(monthMatch[0]);
    return reply(t(`${monthMatch[0]}：預測 ${n(m.forecast)}、訂單 ${n(m.orders)}、缺口 ${n(m.gap)}。`, `${monthMatch[0]}: forecast ${n(m.forecast)}, orders ${n(m.orders)}, gap ${n(m.gap)}.`), { intent: 'month' });
  }
  return reply(t('我還不確定你的意思。我可以回答客戶風險、缺口、短單、缺料、機會加權預測與版本變動，也可以直接輸入客戶名稱或料號查詢。', 'I am not sure what you mean. I can answer about customer risk, gaps, short-notice orders, material shortages, weighted pipeline and version changes. You can also type a customer name or part number.'), { intent: 'help' });
}
