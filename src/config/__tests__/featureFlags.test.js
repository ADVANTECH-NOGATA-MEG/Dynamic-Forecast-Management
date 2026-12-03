import { describe, it, expect } from 'vitest';
import { getFeatureFlags, isFeatureEnabled } from '../featureFlags';

describe('feature flags', () => {
  it('returns false for unknown flags', () => {
    expect(isFeatureEnabled('unknownFlag')).toBe(false);
  });

  it('returns false for dangerous inherited keys', () => {
    expect(isFeatureEnabled('toString')).toBe(false);
    expect(isFeatureEnabled('__proto__')).toBe(false);
    expect(isFeatureEnabled('constructor')).toBe(false);
  });

  it('returns false for all defined flags by default', () => {
    const flags = getFeatureFlags();
    Object.keys(flags).forEach((key) => {
      expect(isFeatureEnabled(key)).toBe(false);
    });
  });

  it('returns a copy from getFeatureFlags', () => {
    const flagsA = getFeatureFlags();
    const flagsB = getFeatureFlags();

    flagsA.enableAiForecastPage = true;

    expect(flagsA).not.toBe(flagsB);
    expect(flagsB.enableAiForecastPage).toBe(false);
  });
});
