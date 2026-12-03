import { tests } from '../../lib/content';
import type { ExamId, TestDefinition } from '../../lib/types';

export type LandingExamFilter = 'All' | 'IELTS' | 'SAT' | 'Reading' | 'Listening' | 'Math';

export interface LandingMockTest {
  id: string;
  realTestId: string;
  title: string;
  exam: ExamId;
  section: string;
  durationMinutes: number;
  questionsCount: number;
  difficulty: 'Starter' | 'Core' | 'Advanced';
  tags: LandingExamFilter[];
  description: string;
  route: string;
  isMapped: boolean;
}

function minutes(sec: number) {
  return Math.max(1, Math.round(sec / 60));
}

function questionCount(test: TestDefinition) {
  return test.sections.reduce((sum, s) => sum + s.questionIds.length, 0);
}

function difficultyFor(test: TestDefinition): LandingMockTest['difficulty'] {
  if (test.mode === 'drill') return 'Starter';
  if (test.mode === 'section') return 'Core';
  return 'Advanced';
}

function sectionLabel(test: TestDefinition) {
  const section = test.sections[0]?.section ?? 'reading';
  const labels: Record<string, string> = {
    listening: 'Listening',
    reading: 'Reading',
    writing: 'Writing',
    speaking: 'Speaking',
    rw: 'Reading & Writing',
    math: 'Math',
  };
  return labels[section] ?? section;
}

function tagsFor(test: TestDefinition): LandingExamFilter[] {
  const tags: LandingExamFilter[] = ['All'];
  if (test.exam.startsWith('ielts')) tags.push('IELTS');
  if (test.exam === 'sat') tags.push('SAT');
  const section = test.sections[0]?.section;
  if (section === 'reading' || section === 'rw') tags.push('Reading');
  if (section === 'listening') tags.push('Listening');
  if (section === 'math') tags.push('Math');
  return tags;
}

const preferredIds = [
  'ielts-academic-reading-full',
  'ielts-academic-listening-full',
  'ielts-general-reading-full',
  'sat-rw-practice-full',
  'sat-math-practice-full',
  'ielts-reading-section',
  'sat-rw-full',
  'sat-math-full',
  'sat-quick-drill',
  'sat-math-algebra-drill',
];

const selected = preferredIds
  .map((id) => tests.find((t) => t.id === id))
  .filter((t): t is TestDefinition => Boolean(t));

export const landingMockTests: LandingMockTest[] = selected.map((test) => ({
  id: test.id,
  realTestId: test.id,
  title: test.title,
  exam: test.exam,
  section: sectionLabel(test),
  durationMinutes: minutes(test.totalDurationSec),
  questionsCount: questionCount(test),
  difficulty: difficultyFor(test),
  tags: tagsFor(test),
  description: test.description,
  route: `/tests/${test.id}`,
  isMapped: true,
}));

export const landingExamCards = [
  {
    key: 'ielts',
    title: 'IELTS',
    body: 'Academic and General practice with listening scripts, reading passages, writing and speaking prep.',
    route: '/help/ielts',
  },
  {
    key: 'sat',
    title: 'Digital SAT',
    body: 'Adaptive Reading & Writing and Math modules with realistic timing and review tools.',
    route: '/help/sat',
  },
] as const;
