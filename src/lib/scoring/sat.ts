import { clamp, percent } from '../utils';
import type { TestDefinition } from '../types';
import { isAnswerCorrect } from './ielts';
import type { Question, TestAttempt } from '../types';

export function satSectionScore(correct: number, total: number) {
  return clamp(Math.round(200 + percent(correct, total) * 6), 200, 800);
}

export function satTotal(rwScore: number, mathScore: number) {
  return clamp(rwScore + mathScore, 400, 1600);
}

export function chooseAdaptiveNext(test: TestDefinition, accuracy: number) {
  if (!test.adaptive) return null;
  const sorted = [...test.adaptive.rules].sort((a, b) => b.minAccuracy - a.minAccuracy);
  return (
    sorted.find((rule) => accuracy >= rule.minAccuracy)?.nextTestId ??
    test.adaptive.fallbackTestId
  );
}

export function sectionAccuracy(
  attempt: TestAttempt,
  questions: Question[],
  sectionId?: string,
): { correct: number; total: number; accuracy: number } {
  let correct = 0;
  let total = 0;
  for (const answer of Object.values(attempt.answers)) {
    const question = questions.find((q) => q.id === answer.questionId);
    if (!question || (sectionId && question.section !== sectionId)) continue;
    total += 1;
    if (isAnswerCorrect(answer.value, question.answer)) correct += 1;
  }
  return { correct, total, accuracy: percent(correct, total) };
}
