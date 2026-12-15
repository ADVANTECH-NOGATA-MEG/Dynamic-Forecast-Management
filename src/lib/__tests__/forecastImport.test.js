import { describe, it, expect } from 'vitest';
import { parseMonthHeader, parseForecastSheet, parseQty } from '../forecastImport.js';

const customers = [{ id: 1, code: 'ACME', name: 'Acme Inc' }, { id: 2, code: 'B2', name: '日本商事' }];

describe('parseMonthHeader', () => {
  it.each([['Jan-26', '2026-01'], ['Mar 2026', '2026-03'], ['2026/1', '2026-01'], ['2026-12', '2026-12'], ['01/2026', '2026-01'], ['2026年7月', '2026-07'], ['Sept-25', '2025-09']])('%s -> %s', (i, o) => expect(parseMonthHeader(i)).toBe(o));
  it('handles Excel serials and rejects junk', () => { expect(parseMonthHeader(46023)).toBe('2026-01'); expect(parseMonthHeader('Total')).toBeNull(); expect(parseMonthHeader('')).toBeNull(); });
});

describe('parseQty', () => { it('cleans separators', () => { expect(parseQty('1,234.6')).toBe(1235); expect(parseQty('')).toBeNull(); expect(parseQty('abc')).toBeNaN(); }); });

describe('parseForecastSheet', () => {
  it('detects the header below a title block and parses a matrix', () => {
    const aoa = [['Forecast Q1'], [], ['Customer', 'PN', 'Jan-26', 'Feb-26', 'Notes'], ['ACME', 'P-1', 100, '1,200', 'x'], ['日本商事', 'P-2', 0, 5, '']];
    const r = parseForecastSheet(aoa, customers);
    expect(r.summary).toMatchObject({ headerRow: 3, layout: 'matrix', monthColumns: ['2026-01', '2026-02'], unmapped: ['Notes'] });
    expect(r.rows).toHaveLength(4);
    expect(r.rows.find((x) => x.partNo === 'P-1' && x.monthKey === '2026-02').qty).toBe(1200);
  });
  it('supports Chinese headers and reports exceptions with row numbers', () => {
    const r = parseForecastSheet([['客戶', '料號', '2026年1月'], ['ACME', 'P-1', 5], ['NOPE', 'P-2', 5], ['', 'P-3', 1], ['ACME', '', 1], ['ACME', 'P-4', -5], ['ACME', 'P-5', '']], customers);
    expect(r.rows).toHaveLength(1);
    expect(r.exceptions.map((e) => [e.rowRef, e.error])).toEqual([['3', 'Customer not found'], ['4', 'Customer missing'], ['5', 'Part number missing'], ['6', 'Invalid quantity for 2026-01'], ['6', 'No valid forecast values'], ['7', 'No valid forecast values']]);
  });
  it('supports long layout (month + qty columns)', () => {
    const r = parseForecastSheet([['customer', 'part', 'month', 'qty'], ['ACME', 'P-1', '2026-02', 7]], customers);
    expect(r.summary.layout).toBe('long'); expect(r.rows[0]).toMatchObject({ monthKey: '2026-02', qty: 7, customerId: 1 });
  });
  it('explains when no header can be found', () => { expect(parseForecastSheet([['a', 'b'], [1, 2]], customers).summary.error).toMatch(/header/); });
});
