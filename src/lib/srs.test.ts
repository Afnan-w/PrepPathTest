import { describe, expect, it } from 'vitest';
import { isDue, scheduleCard } from './srs';
import type { Flashcard } from './types';

const card: Flashcard = {
  id: 'c1',
  userId: null,
  exam: 'ielts-academic',
  front: 'Question',
  back: 'Answer',
  tags: [],
  box: 1,
  dueAt: 0,
};

describe('spaced repetition', () => {
  it('marks due cards', () => {
    expect(isDue(card, 1000)).toBe(true);
    expect(isDue({ ...card, dueAt: 5000 }, 1000)).toBe(false);
  });

  it('increases the box on a good answer', () => {
    const next = scheduleCard(card, 2);
    expect(next.box).toBe(2);
    expect(next.dueAt).toBeGreaterThan(Date.now());
  });

  it('resets the box on again', () => {
    expect(scheduleCard({ ...card, box: 5 }, 0).box).toBe(1);
  });
});
