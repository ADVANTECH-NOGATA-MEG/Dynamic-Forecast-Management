import { describe, it, expect } from 'vitest';
import { parseCsv } from '../parseCsv.js';

describe('parseCsv', () => {
  const customers = [{ id: 7, code: 'ACME' }];
  it('maps customerCode to id and parses numbers', () => {
    const rows = parseCsv('customerCode,partNo,monthKey,qty\nACME,PN-1,0,50\n', customers);
    expect(rows).toEqual([{ rowRef: '2', customerCode: 'ACME', customerId: 7, partNo: 'PN-1', monthKey: '0', qty: 50 }]);
  });
  it('accepts customerId column and skips blank lines', () => {
    expect(parseCsv('partNo,monthKey,qty,customerId\nPN-2,1,5,7\n\n', customers)).toHaveLength(1);
  });
  it('returns [] for empty input', () => expect(parseCsv('', customers)).toEqual([]));
});
