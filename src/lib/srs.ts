import type { Flashcard } from './types';

const intervals = [1, 2, 4, 7, 15, 30, 60];

/** Tiny SM-2-inspired scheduler. quality: 0 = again, 1 = hard, 2 = good. */
export function scheduleCard(card: Flashcard, quality: 0 | 1 | 2): Flashcard {
  const box = quality === 0 ? 1 : Math.min(intervals.length, card.box + (quality === 2 ? 1 : 0));
  const days = intervals[Math.max(0, box - 1)] ?? 1;
  return {
    ...card,
    box,
    lastReviewed: Date.now(),
    dueAt: Date.now() + days * 86_400_000,
  };
}

export function isDue(card: Flashcard, now = Date.now()) {
  return card.dueAt <= now;
}
