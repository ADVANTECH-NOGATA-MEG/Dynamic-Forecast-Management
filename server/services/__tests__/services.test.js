// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { computeOffset, summarizeOffset } from '../offset.js';
import { compareSnapshots, toWaterfallBars } from '../waterfall.js';
import { explodeDemand, summarizeComponents, riskScore } from '../mrp.js';
import { computeInsights, ruleEngine, offsetByPart } from '../insights.js';

const f = (customerId, partNo, monthKey, qty) => ({ customerId, partNo, monthKey, qty });

describe('offset', () => {
  const rows = computeOffset(
    [f(1, 'A', '2026-01', 100), f(1, 'B', '2026-01', 50), f(2, 'A', '2026-01', 10), f(2, 'C', '2026-01', 30)],
    [f(1, 'A', '2026-01', 60), f(1, 'B', '2026-01', 50), f(2, 'A', '2026-01', 25), f(3, 'D', '2026-01', 5), { ...f(2, 'C', '2026-01', 30), status: 'Cancelled' }],
  );
  const by = (c, p) => rows.find((r) => r.customerId === c && r.partNo === p);
  it('computes remaining and coverage', () => { expect(by(1, 'A')).toMatchObject({ remaining: 40, excess: 0, status: 'open', coverage: 0.6 }); });
  it('flags covered, over-ordered and unforecasted', () => {
    expect(by(1, 'B').status).toBe('covered');
    expect(by(2, 'A')).toMatchObject({ status: 'over', excess: 15, remaining: 0 });
    expect(by(3, 'D').status).toBe('unforecasted');
  });
  it('ignores cancelled orders', () => { expect(by(2, 'C')).toMatchObject({ orders: 0, status: 'untouched', remaining: 30 }); });
  it('summarizes with capped coverage', () => {
    const s = summarizeOffset(rows);
    expect(s).toMatchObject({ forecast: 190, orders: 140, excess: 20 });
    expect(s.coverage).toBeCloseTo((140 - 20) / 190);
  });
});

describe('waterfall', () => {
  const from = [f(1, 'A', 'm1', 100), f(2, 'A', 'm1', 50), f(3, 'B', 'm1', 10)];
  const to = [f(1, 'A', 'm1', 130), f(2, 'A', 'm1', 20), f(4, 'B', 'm1', 40)];
  it('bridges start to end by customer', () => {
    const r = compareSnapshots(from, to);
    expect(r).toMatchObject({ start: 160, end: 190, change: 30 });
    expect(r.steps.reduce((s, x) => s + x.delta, 0)).toBe(30);
    expect(r.steps.map((s) => s.label)).toEqual(expect.arrayContaining(['1', '2', '3', '4']));
  });
  it('groups by part and filters by month', () => {
    const r = compareSnapshots(from, to, { by: 'part' });
    expect(r.steps.find((s) => s.label === 'A')).toBeUndefined(); // net zero change is omitted
    expect(r.steps.find((s) => s.label === 'B').delta).toBe(30);
    expect(compareSnapshots(from, to, { month: 'zzz' })).toMatchObject({ start: 0, end: 0, steps: [] });
  });
  it('bars run from Start to End', () => {
    const bars = toWaterfallBars(compareSnapshots(from, to));
    let run = bars[0].value;
    for (const b of bars.slice(1, -1)) run += b.delta;
    expect(run).toBe(bars.at(-1).value);
    expect(bars[0].kind).toBe('total');
  });
  it('collapses extra steps into Others', () => {
    const many = Array.from({ length: 20 }, (_, i) => f(i + 1, 'A', 'm', 10));
    const bars = toWaterfallBars(compareSnapshots([], many), 5);
    expect(bars.map((b) => b.label)).toContain('Others'); expect(bars).toHaveLength(8);
  });
});

describe('mrp', () => {
  const boms = [
    { topPartNo: 'FG', componentPartNo: 'SUB', qty: 2 }, { topPartNo: 'SUB', componentPartNo: 'CHIP', qty: 3 },
    { topPartNo: 'FG', componentPartNo: 'BOX', qty: 1 },
  ];
  it('explodes multi-level demand', () => {
    const r = explodeDemand([{ partNo: 'FG', monthKey: 'm1', qty: 10 }], boms);
    const q = (p) => r.rows.find((x) => x.partNo === p).qty;
    expect([q('SUB'), q('CHIP'), q('BOX')]).toEqual([20, 60, 10]);
    expect(r.rows.find((x) => x.partNo === 'CHIP').sources).toEqual([{ fg: 'FG', qty: 60 }]);
  });
  it('reports parts without BOM and circular BOMs', () => {
    expect(explodeDemand([{ partNo: 'X', monthKey: 'm1', qty: 5 }], boms).noBom).toEqual(['X']);
    const cyc = explodeDemand([{ partNo: 'A', monthKey: 'm1', qty: 1 }], [{ topPartNo: 'A', componentPartNo: 'B', qty: 1 }, { topPartNo: 'B', componentPartNo: 'A', qty: 1 }]);
    expect(cyc.warnings[0]).toMatch(/Circular/);
  });
  it('finds shortages against stock month by month', () => {
    const [c] = summarizeComponents([{ partNo: 'C', monthKey: '2026-01', qty: 40 }, { partNo: 'C', monthKey: '2026-02', qty: 40 }], { C: 50 });
    expect(c).toMatchObject({ total: 80, onHand: 50, balance: -30, shortage: 30, firstShortMonth: '2026-02' });
  });
});

describe('risk score', () => {
  it('weights dependency, volume and volatility 30/30/40', () => {
    expect(riskScore({ drivers: 0, total: 0, months: {} }).score).toBe(0);
    const hi = riskScore({ drivers: 5, total: 1e6, months: { a: 1, b: 100, c: 1 } });
    expect(hi.score).toBeGreaterThanOrEqual(80); expect(hi.band).toBe('Critical');
    expect(riskScore({ drivers: 5, total: 0, months: { a: 10, b: 10 } })).toMatchObject({ score: 30, band: 'Moderate' });
  });
});

describe('insights', () => {
  const rows = computeOffset(
    [f(1, 'A', '2026-01', 100), f(2, 'A', '2026-01', 100), f(3, 'B', '2026-01', 50)],
    [f(1, 'A', '2026-01', 90), f(2, 'A', '2026-01', 10)],
  );
  const customers = [{ id: 1, name: 'One', region: 'Asia' }, { id: 2, name: 'Two', region: 'EMEA' }, { id: 3, name: 'Three', region: 'Asia' }];
  const ins = computeInsights(rows, customers);
  it('finds at-risk customers below 30% coverage, worst first', () => {
    expect(ins.atRisk.map((c) => c.name)).toEqual(['Three', 'Two']);
    expect(ins.kpis.atRiskCount).toBe(2);
  });
  it('computes net uncovered demand and shares', () => {
    expect(ins.kpis).toMatchObject({ totalForecast: 250, totalOrders: 100, netUncovered: 150 });
    expect(ins.kpis.coverage).toBeCloseTo(0.4);
    expect(ins.regions.find((r) => r.region === 'Asia').customers).toBe(2);
  });
  it('ranks top gap products and builds a heatmap', () => {
    expect(ins.topGapProducts[0].partNo).toBe('A');
    expect(ins.heatmap.rows[0].cells[0]).toBeGreaterThan(0);
  });
  it('rule engine flags low coverage and concentration', () => {
    const f1 = ruleEngine({ coverage: 0.2, top5Share: 0.6 }, []);
    expect(f1.map((x) => x.id)).toEqual(['coverage', 'concentration']);
    expect(f1[0].severity).toBe('high');
    expect(ruleEngine({ coverage: 0.9, top5Share: 0.1 }, [])).toEqual([]);
  });
  it('by-part view has cumulative net', () => {
    const v = offsetByPart(rows);
    expect(v.parts.find((p) => p.partNo === 'A').net['2026-01']).toBe(100);
    expect(v.all.cumulativeNet['2026-01']).toBe(150);
  });
});

describe('pipeline', () => {
  const o = (stage, qty, probability, monthKey = '2026-01') => ({ stage, qty, probability, monthKey });
  it('weights open opportunities by probability and groups by category', async () => {
    const { summarizePipeline, weighted } = await import('../pipeline.js');
    expect(weighted(o('Proposal', 101, 50))).toBe(51);
    const s = summarizePipeline([o('Prospecting', 1000, 10), o('Proposal', 200, 50), o('Negotiation', 100, 75), o('Closed Won', 40, 100), o('Closed Lost', 500, 0), o('Closed Won', 10, 100)], { '2026-01': 300 });
    expect(s.kpis).toMatchObject({ openQty: 1300, weightedQty: 100 + 100 + 75, commitQty: 100, bestCaseQty: 200, wonQty: 50, openCount: 3 });
    expect(s.kpis.winRate).toBeCloseTo(2 / 3);
    expect(s.months[0]).toMatchObject({ forecast: 300, Pipeline: 100, 'Best Case': 100, Commit: 75, Closed: 50, weightedTotal: 325 });
    expect(s.stages.find((x) => x.name === 'Closed Lost').count).toBe(1);
  });
});

describe('multi-version analysis', () => {
  const r = (customerId, partNo, monthKey, qty) => ({ customerId, partNo, monthKey, qty });
  const v1 = { ref: '1', name: 'V1', rows: [r(1, 'A', '2026-01', 100), r(2, 'B', '2026-01', 50), r(1, 'A', '2026-02', 100)] };
  const v2 = { ref: '2', name: 'V2', rows: [r(1, 'A', '2026-01', 120), r(2, 'B', '2026-01', 30), r(1, 'A', '2026-02', 100), r(1, 'C', '2026-02', 40)] };
  const v3 = { ref: 'live', name: 'Live', rows: [r(1, 'A', '2026-01', 120), r(1, 'A', '2026-02', 80), r(1, 'C', '2026-02', 40)] };
  it('tracks totals, steps, churn and movers across versions', async () => {
    const { analyzeVersions } = await import('../versionAnalysis.js');
    const a = analyzeVersions([v1, v2, v3], { customerNames: new Map([[1, 'One'], [2, 'Two']]) });
    expect(a.versions.map((v) => v.total)).toEqual([250, 290, 240]);
    expect(a.steps[0]).toMatchObject({ increase: 60, decrease: 20, net: 40, added: 1 });
    expect(a.steps[1]).toMatchObject({ increase: 0, decrease: 50, net: -50, removed: 1 });
    expect(a.volatileCustomers[0]).toMatchObject({ name: 'One', churn: 20 + 40 + 20 });
    expect(a.movers[0]).toMatchObject({ partNo: 'B', delta: -50 });
    expect(a.byCustomer.find((c) => c.name === 'Two')).toMatchObject({ totals: [50, 30, 0], delta: -50 });
    expect(a.stability).toBeGreaterThanOrEqual(0); expect(a.stability).toBeLessThanOrEqual(100);
  });
  it('scores accuracy against finished months only', async () => {
    const { analyzeVersions } = await import('../versionAnalysis.js');
    const actuals = [r(1, 'A', '2026-01', 110), r(2, 'B', '2026-01', 30), r(1, 'A', '2026-02', 999)];
    const a = analyzeVersions([v1, v2], { actuals, asOfMonth: '2026-02' }); // Feb is not finished -> ignored
    expect(a.accuracy[0]).toMatchObject({ forecast: 150, actual: 140 }); expect(a.accuracy[0].bias).toBeCloseTo(10 / 140);
    expect(a.accuracy[1].wape).toBeCloseTo(10 / 140); // 120 vs 110 off by 10, 30 vs 30 exact
    expect(analyzeVersions([v1, v2], { actuals: [] }).accuracy[0].wape).toBeNull();
  });
});

describe('chart row shape', () => {
  it('version rows must not carry a "ref" key (recharts spreads row props onto SVG nodes and React rejects it)', async () => {
    const { analyzeVersions } = await import('../versionAnalysis.js');
    const a = analyzeVersions([{ ref: '1', name: 'A', rows: [{ customerId: 1, partNo: 'P', monthKey: '2026-01', qty: 1 }] }, { ref: 'live', name: 'B', rows: [] }]);
    for (const row of [...a.versions, ...a.accuracy]) { expect(row).not.toHaveProperty('ref'); expect(row).not.toHaveProperty('key'); }
  });
});
