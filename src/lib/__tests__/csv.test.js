import { describe, it, expect } from 'vitest';
import { parseCsvText, parseCsvObjects, toCsv, ORDER_ALIASES } from '../csv.js';

describe('csv', () => {
  it('handles quotes, commas, CRLF and BOM', () => {
    expect(parseCsvText('\uFEFFa,b\r\n"x,1","he said ""hi"""\r\n\r\n')).toEqual([['a', 'b'], ['x,1', 'he said "hi"']]);
  });
  it('maps header aliases and reports missing columns', () => {
    const r = parseCsvObjects('Order ID,Customer,PN,Month,Quantity\nSO1,C1,P1,2026-01,5\n', ORDER_ALIASES);
    expect(r.rows[0]).toMatchObject({ orderNo: 'SO1', customerCode: 'C1', partNo: 'P1', monthKey: '2026-01', qty: '5', rowRef: '2' });
    expect(r.missing).toEqual(['status', 'orderDate', 'requestedDate']);
  });
  it('round-trips through toCsv', () => {
    const csv = toCsv(['a', 'b'], [['1,2', 'x"y']]);
    expect(parseCsvText(csv)).toEqual([['a', 'b'], ['1,2', 'x"y']]);
  });
});
