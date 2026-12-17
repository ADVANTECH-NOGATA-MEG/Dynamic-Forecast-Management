// Opportunity stages (Salesforce-style) and weighted forecast.
export const STAGES = [
  { name: 'Prospecting', probability: 10, category: 'Pipeline' },
  { name: 'Qualification', probability: 25, category: 'Pipeline' },
  { name: 'Proposal', probability: 50, category: 'Best Case' },
  { name: 'Negotiation', probability: 75, category: 'Commit' },
  { name: 'Closed Won', probability: 100, category: 'Closed' },
  { name: 'Closed Lost', probability: 0, category: 'Lost' },
];
export const stageInfo = (name) => STAGES.find((s) => s.name === name);
export const weighted = (o) => Math.round((o.qty * o.probability) / 100);

export function summarizePipeline(opps, forecastByMonth = {}) {
  const open = opps.filter((o) => o.stage !== 'Closed Won' && o.stage !== 'Closed Lost');
  const sum = (a, f) => a.reduce((s, o) => s + f(o), 0);
  const cat = (c) => opps.filter((o) => stageInfo(o.stage)?.category === c);
  const won = opps.filter((o) => o.stage === 'Closed Won'); const lost = opps.filter((o) => o.stage === 'Closed Lost');
  const monthSet = new Set([...Object.keys(forecastByMonth), ...opps.filter((o) => o.stage !== 'Closed Lost').map((o) => o.monthKey)]);
  const months = [...monthSet].sort().map((monthKey) => {
    const row = { monthKey, forecast: forecastByMonth[monthKey] || 0, Pipeline: 0, 'Best Case': 0, Commit: 0, Closed: 0 };
    for (const o of opps) if (o.monthKey === monthKey) { const c = stageInfo(o.stage)?.category; if (c && c !== 'Lost') row[c] += weighted(o); }
    row.weightedTotal = row.Pipeline + row['Best Case'] + row.Commit + row.Closed;
    return row;
  });
  return {
    kpis: {
      openQty: sum(open, (o) => o.qty), weightedQty: sum(open, weighted), commitQty: sum(cat('Commit'), (o) => o.qty), bestCaseQty: sum(cat('Best Case'), (o) => o.qty),
      wonQty: sum(won, (o) => o.qty), openCount: open.length,
      winRate: won.length + lost.length ? won.length / (won.length + lost.length) : null,
    },
    stages: STAGES.map((s) => { const l = opps.filter((o) => o.stage === s.name); return { ...s, count: l.length, qty: sum(l, (o) => o.qty), weightedQty: sum(l, weighted) }; }),
    months,
  };
}
