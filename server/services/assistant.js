// Local data-analysis assistant. It understands Chinese and English questions, picks an intent with
// keyword rules, reads the numbers through the `data` adapter and replies with text plus an optional
// table. Nothing leaves this server: no external AI service is called.
const n = (v) => Math.round(Number(v) || 0).toLocaleString('en-US');
const p = (v) => (v == null ? 'n/a' : `${Math.round(v * 100)}%`);
const has = (q, words) => words.some((w) => q.includes(w));
const isZh = (q) => /[㐀-鿿]/.test(q);

const SUGGESTIONS = {
  zh: ['目前整體狀況如何？', '哪些客戶是高風險？', '有哪些短單？', '哪些物料會缺料？', '預測缺口最大的機種', '機會加權預測是多少？', '最近版本有什麼變動？'],
  en: ['Give me an overview', 'Which customers are at risk?', 'Which orders are short notice?', 'Which materials will run short?', 'Parts with the biggest gap', 'What is the weighted pipeline?', 'What changed in the latest version?'],
};

export function answerQuestion(question, data) {
  const raw = String(question || '').trim().slice(0, 300);
  const zh = isZh(raw);
  const t = (cn, en) => (zh ? cn : en);
  const lowerRaw = raw.toLowerCase();
  const reply = (text, extra = {}) => ({ text, table: null, intent: 'general', suggestions: SUGGESTIONS[zh ? 'zh' : 'en'].slice(0, 4), ...extra });
  if (!raw) return reply(t('請輸入問題，例如：', 'Ask a question, for example: ') + SUGGESTIONS[zh ? 'zh' : 'en'][0]);

  const customer = data.findCustomer(raw);
  const part = data.findPart(raw);
  // keyword rules must not fire on text inside a part number or customer name (e.g. the "lt" in "LT-FG")
  let q = lowerRaw;
  if (part) q = q.split(part.toLowerCase()).join(' ');
  if (customer?.name) q = q.split(customer.name.toLowerCase()).join(' ');
  const monthMatch = raw.match(/20\d\d-(0[1-9]|1[0-2])/);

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
