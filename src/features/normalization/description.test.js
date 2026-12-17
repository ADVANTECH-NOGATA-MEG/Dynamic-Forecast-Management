import { describe, it, expect } from 'vitest';
import { normalizeDescriptionFormat as n } from './description.js';

describe('normalizeDescriptionFormat', () => {
  it('collapses whitespace, trims and applies NFKC', () => {
    expect(n('  ＡＢＣ   x\t y ')).toBe('ABC x y');
  });
  it('handles nullish', () => { expect(n(null)).toBe(''); expect(n(undefined)).toBe(''); });
});
