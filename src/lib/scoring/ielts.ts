import { roundBand, percent } from '../utils';
import type { Question, TestAttempt } from '../types';

export function accuracyToBand(accuracy: number) {
  if (accuracy >= 92) return 9;
  if (accuracy >= 84) return 8.5;
  if (accuracy >= 76) return 8;
  if (accuracy >= 68) return 7.5;
  if (accuracy >= 60) return 7;
  if (accuracy >= 52) return 6.5;
  if (accuracy >= 44) return 6;
  if (accuracy >= 36) return 5.5;
  if (accuracy >= 28) return 5;
  if (accuracy >= 20) return 4.5;
  return 4;
}

export interface IeltsBreakdown {
  section: string;
  correct: number;
  total: number;
  accuracy: number;
  band: number;
}

export function breakdownBySection(attempt: TestAttempt, questions: Question[]): IeltsBreakdown[] {
  const bySection = new Map<string, { correct: number; total: number }>();
  for (const answer of Object.values(attempt.answers)) {
    const q = questions.find((item) => item.id === answer.questionId);
    if (!q) continue;
    const current = bySection.get(q.section) ?? { correct: 0, total: 0 };
    current.total += 1;
    if (isAnswerCorrect(answer.value, q.answer)) current.correct += 1;
    bySection.set(q.section, current);
  }
  return [...bySection.entries()].map(([section, value]) => ({
    section,
    ...value,
    accuracy: percent(value.correct, value.total),
    band: accuracyToBand(percent(value.correct, value.total)),
  }));
}

export function isAnswerCorrect(value: string | string[] | null, answer: string | string[]) {
  if (value === null) return false;
  const normalize = (v: string) => v.trim().toLowerCase().replace(/\s+/g, ' ');
  const expected = Array.isArray(answer) ? answer.map(normalize) : [normalize(answer)];
  const given = Array.isArray(value) ? value.map(normalize) : [normalize(value)];
  return given.some((g) => expected.includes(g));
}

export function overallBand(scores: Array<number | undefined>) {
  const valid = scores.filter((s): s is number => typeof s === 'number');
  if (valid.length === 0) return 0;
  return roundBand(valid.reduce((sum, s) => sum + s, 0) / valid.length);
}
