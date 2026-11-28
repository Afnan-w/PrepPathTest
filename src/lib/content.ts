import questionsJson from '../content/seed/questions.json';
import passagesJson from '../content/seed/passages.json';
import testsJson from '../content/seed/tests.json';
import lessonsJson from '../content/seed/lessons.json';
import writingJson from '../content/seed/writing-prompts.json';
import speakingJson from '../content/seed/speaking-prompts.json';
import type {
  LearningLesson,
  Passage,
  Question,
  TestDefinition,
} from './types';

export const questions = questionsJson as unknown as Question[];
export const passages = passagesJson as unknown as Passage[];
export const tests = testsJson as unknown as TestDefinition[];
export const lessons = lessonsJson as unknown as LearningLesson[];
export const writingPrompts = writingJson as unknown as Array<{
  id: string;
  exam: 'ielts-academic' | 'ielts-general';
  task: 'task1' | 'task2';
  prompt: string;
}>;
export const speakingPrompts = speakingJson as unknown as Array<{
  id: string;
  part: 1 | 2 | 3;
  prompt: string;
}>;

const questionMap = new Map(questions.map((q) => [q.id, q]));
const passageMap = new Map(passages.map((p) => [p.id, p]));
const testMap = new Map(tests.map((t) => [t.id, t]));

export function getQuestion(id: string) {
  return questionMap.get(id);
}

export function getQuestionsByIds(ids: string[]) {
  return ids.map((id) => questionMap.get(id)).filter((q): q is Question => Boolean(q));
}

export function getPassage(id?: string) {
  return id ? passageMap.get(id) : undefined;
}

export function getTest(id: string) {
  return testMap.get(id);
}

export function getLessonByExam(exam: string) {
  return lessons.filter((lesson) => lesson.exam === exam);
}

export function getWritingPrompt(id: string) {
  return writingPrompts.find((p) => p.id === id);
}

export function getSpeakingPrompts(part?: 1 | 2 | 3) {
  return part ? speakingPrompts.filter((p) => p.part === part) : speakingPrompts;
}

export function questionTopicCounts(items: Question[] = questions) {
  const counts: Record<string, number> = {};
  items.forEach((q) => {
    counts[q.topic] = (counts[q.topic] ?? 0) + 1;
  });
  return counts;
}
