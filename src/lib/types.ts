import type { ExamId } from '../config/app.config';

export type { ExamId };
export type SectionId = 'listening' | 'reading' | 'writing' | 'speaking' | 'rw' | 'math';
export type QuestionType =
  | 'mcq'
  | 'tfng'
  | 'matching-headings'
  | 'fill'
  | 'short-answer'
  | 'grid-in';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type ContentStatus = 'draft' | 'review' | 'approved' | 'published';

export interface Passage {
  id: string;
  exam: ExamId;
  section: SectionId;
  title: string;
  text: string;
  wordCount: number;
}

export interface Question {
  id: string;
  exam: ExamId;
  section: SectionId;
  type: QuestionType;
  difficulty: Difficulty;
  topic: string;
  prompt: string;
  options?: string[];
  answer: string | string[];
  explanation: string;
  passageId?: string;
  audioScript?: string;
  math?: boolean;
}

export interface TestSection {
  id: string;
  label: string;
  section: SectionId;
  questionIds: string[];
  durationSec: number;
  instructions?: string;
}

export interface AdaptiveRule {
  minAccuracy: number;
  nextTestId: string;
}

export interface TestDefinition {
  id: string;
  title: string;
  exam: ExamId;
  mode: 'full' | 'section' | 'drill';
  totalDurationSec: number;
  sections: TestSection[];
  adaptive?: {
    firstSectionId: string;
    rules: AdaptiveRule[];
    fallbackTestId: string;
  };
  description: string;
}

export interface AttemptAnswer {
  questionId: string;
  value: string | string[] | null;
  flagged: boolean;
  struck: string[];
  timeSec: number;
}

export interface TestAttempt {
  id: string;
  userId: string | null;
  testId: string;
  startedAt: number;
  completedAt?: number;
  answers: Record<string, AttemptAnswer>;
  sectionTimes: Record<string, number>;
  currentSectionId: string;
  status: 'in-progress' | 'completed';
  adaptivePath: string[];
}

export interface WritingSubmission {
  id: string;
  userId: string | null;
  exam: ExamId;
  task: 'task1' | 'task2';
  prompt: string;
  text: string;
  createdAt: number;
}

export interface SpeakingSubmission {
  id: string;
  userId: string | null;
  part: 1 | 2 | 3;
  prompt: string;
  transcript: string;
  durationSec: number;
  createdAt: number;
}

export interface FeedbackReport {
  id: string;
  kind: 'test' | 'writing' | 'speaking';
  sourceId: string;
  userId: string | null;
  scoreLabel: string;
  scoreValue: number;
  criteria: Record<string, number>;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  perQuestion?: Record<string, string>;
  improvedSample?: string;
  createdAt: number;
}

export interface Profile {
  userId: string;
  exam: ExamId;
  targetScore: number;
  examDate: string | null;
  currentLevel: Difficulty;
  dailyMinutes: number;
  displayName?: string;
  updatedAt: number;
}

export interface Mistake {
  id: string;
  userId: string | null;
  questionId: string;
  attemptId: string;
  createdAt: number;
  reviewed: boolean;
}

export interface Flashcard {
  id: string;
  userId: string | null;
  exam: ExamId;
  front: string;
  back: string;
  tags: string[];
  box: number;
  dueAt: number;
  lastReviewed?: number;
}

export interface PlanTask {
  id: string;
  planId: string;
  date: string;
  title: string;
  type: 'lesson' | 'practice' | 'mock' | 'review';
  durationMin: number;
  completed: boolean;
  questionIds?: string[];
}

export interface StudyPlan {
  id: string;
  userId: string | null;
  createdAt: number;
  exam: ExamId;
  targetScore: number;
  tasks: PlanTask[];
}

export interface AiJob {
  id: string;
  kind: string;
  payload: Record<string, unknown>;
  status: 'queued' | 'running' | 'done' | 'error';
  createdAt: number;
  result?: string;
  error?: string;
}

export interface ContentDraft {
  id: string;
  exam: ExamId;
  section: SectionId;
  type: QuestionType;
  difficulty: Difficulty;
  topic: string;
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
  status: ContentStatus;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  questionId?: string;
  createdAt: number;
}

export interface LearningLesson {
  id: string;
  exam: ExamId;
  section: SectionId;
  title: string;
  summary: string;
  body: string[];
  minutes: number;
}

export interface AuthUser {
  id: string;
  email: string | null;
  isGuest: boolean;
}
