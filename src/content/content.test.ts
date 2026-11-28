import { describe, expect, it } from 'vitest';
import { passages, questions, tests } from '../lib/content';

describe('original seed content', () => {
  it('has unique question ids', () => {
    const ids = questions.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has non-empty answers and explanations', () => {
    for (const question of questions) {
      expect(question.answer, question.id).toBeTruthy();
      expect(question.explanation, question.id).toBeTruthy();
    }
  });

  it('references existing passages and questions', () => {
    const passageIds = new Set(passages.map((p) => p.id));
    const questionIds = new Set(questions.map((q) => q.id));
    for (const question of questions) {
      if (question.passageId) expect(passageIds.has(question.passageId)).toBe(true);
    }
    for (const test of tests) {
      for (const section of test.sections) {
        for (const id of section.questionIds) expect(questionIds.has(id)).toBe(true);
      }
      if (test.adaptive) {
        expect(questionIds.size).toBeGreaterThan(0);
      }
    }
  });

  it('does not contain official test names in prompts', () => {
    const forbidden = ['Cambridge', 'British Council', 'College Board practice test'];
    for (const question of questions) {
      for (const word of forbidden) expect(question.prompt.toLowerCase()).not.toContain(word.toLowerCase());
    }
  });
});
