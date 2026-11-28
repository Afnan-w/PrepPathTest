import { beforeEach, describe, expect, it } from 'vitest';
import { checkRateLimit, getUsage, incrementUsage, rateLimitStatus } from './cache';

describe('AI rate limiting', () => {
  beforeEach(() => {
    localStorage.removeItem('preppath-ai-usage');
  });

  it('starts at zero', () => {
    expect(getUsage().count).toBe(0);
    expect(rateLimitStatus().remaining).toBeGreaterThan(0);
  });

  it('increments daily usage', () => {
    incrementUsage();
    incrementUsage();
    expect(getUsage().count).toBe(2);
  });

  it('blocks after the daily limit', () => {
    localStorage.setItem('preppath-ai-usage', JSON.stringify({ day: getUsage().day, count: 999 }));
    expect(() => checkRateLimit()).toThrow(/Daily AI limit reached/);
  });
});
