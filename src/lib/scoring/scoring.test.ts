import { describe, expect, it } from 'vitest';
import { roundBand } from '../utils';
import { accuracyToBand, overallBand } from './ielts';
import { chooseAdaptiveNext, satSectionScore, satTotal } from './sat';
import type { TestDefinition } from '../types';

describe('IELTS scoring', () => {
  it('rounds bands in half-band steps', () => {
    expect(roundBand(6.25)).toBe(6.5);
    expect(roundBand(6.75)).toBe(7);
    expect(roundBand(6.1)).toBe(6);
    expect(roundBand(7)).toBe(7);
  });

  it('maps accuracy to a band', () => {
    expect(accuracyToBand(100)).toBe(9);
    expect(accuracyToBand(85)).toBe(8.5);
    expect(accuracyToBand(50)).toBe(6);
  });

  it('averages available section bands', () => {
    expect(overallBand([7, 7.5, 6.5, 7])).toBe(7);
    expect(overallBand([undefined, 6, undefined, 7])).toBe(6.5);
  });
});

describe('SAT scoring', () => {
  it('maps accuracy to 200-800', () => {
    expect(satSectionScore(30, 30)).toBe(800);
    expect(satSectionScore(0, 30)).toBe(200);
    expect(satSectionScore(24, 30)).toBe(680);
    expect(satTotal(680, 720)).toBe(1400);
  });

  it('selects the adaptive module using descending rules', () => {
    const test: TestDefinition = {
      id: 'sat-rw-full',
      title: 'RW',
      exam: 'sat',
      mode: 'full',
      description: 'test',
      totalDurationSec: 60,
      sections: [],
      adaptive: {
        firstSectionId: 'm1',
        rules: [
          { minAccuracy: 70, nextTestId: 'hard' },
          { minAccuracy: 0, nextTestId: 'easy' },
        ],
        fallbackTestId: 'easy',
      },
    };
    expect(chooseAdaptiveNext(test, 85)).toBe('hard');
    expect(chooseAdaptiveNext(test, 40)).toBe('easy');
  });
});
