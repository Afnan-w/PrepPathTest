import { appConfig } from '../../config/app.config';
import { supabase } from '../supabase/client';
import { db } from './local';
import type {
  AttemptAnswer,
  Difficulty,
  ExamId,
  FeedbackReport,
  Flashcard,
  Mistake,
  PlanTask,
  Profile,
  SpeakingSubmission,
  StudyPlan,
  TestAttempt,
  WritingSubmission,
} from '../types';

type Row = Record<string, unknown>;

const toIso = (ms?: number | null) => (ms == null ? null : new Date(ms).toISOString());

function fromIso(value: unknown): number | undefined {
  if (value == null || value === '') return undefined;
  const parsed = Date.parse(String(value));
  return Number.isNaN(parsed) ? undefined : parsed;
}

function str(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function num(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function arr<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function obj<T extends Row>(value: unknown): T {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as T) : ({} as T);
}

function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value ? value : undefined;
}

function nullableString(value: unknown): string | null {
  return typeof value === 'string' && value ? value : null;
}

/** The browser stores camelCase; Postgres uses snake_case. These converters are the boundary. */
export function attemptToRemote(a: TestAttempt): Row {
  return {
    id: a.id,
    user_id: a.userId,
    test_id: a.testId,
    started_at: toIso(a.startedAt),
    completed_at: toIso(a.completedAt),
    answers: a.answers,
    section_times: a.sectionTimes,
    current_section_id: a.currentSectionId,
    status: a.status,
    adaptive_path: a.adaptivePath,
  };
}

export function attemptFromRemote(row: Row): TestAttempt {
  return {
    id: str(row.id),
    userId: nullableString(row.user_id),
    testId: str(row.test_id),
    startedAt: fromIso(row.started_at) ?? Date.now(),
    completedAt: fromIso(row.completed_at),
    answers: obj<Record<string, AttemptAnswer>>(row.answers),
    sectionTimes: obj<Record<string, number>>(row.section_times),
    currentSectionId: str(row.current_section_id),
    status: row.status === 'completed' ? 'completed' : 'in-progress',
    adaptivePath: arr<string>(row.adaptive_path),
  };
}

export function profileToRemote(p: Profile): Row {
  return {
    user_id: p.userId,
    exam: p.exam,
    target_score: p.targetScore,
    exam_date: p.examDate,
    current_level: p.currentLevel,
    daily_minutes: p.dailyMinutes,
    display_name: p.displayName ?? null,
    updated_at: toIso(p.updatedAt),
  };
}

export function profileFromRemote(row: Row): Profile {
  return {
    userId: str(row.user_id),
    exam: str(row.exam, 'ielts-academic') as ExamId,
    targetScore: num(row.target_score),
    examDate: nullableString(row.exam_date),
    currentLevel: str(row.current_level, 'medium') as Difficulty,
    dailyMinutes: num(row.daily_minutes, 30),
    displayName: optionalString(row.display_name),
    updatedAt: fromIso(row.updated_at) ?? Date.now(),
  };
}

export const mistakeToRemote = (m: Mistake): Row => ({
  id: m.id,
  user_id: m.userId,
  question_id: m.questionId,
  attempt_id: m.attemptId,
  reviewed: m.reviewed,
  created_at: toIso(m.createdAt),
});

export const mistakeFromRemote = (row: Row): Mistake => ({
  id: str(row.id),
  userId: nullableString(row.user_id),
  questionId: str(row.question_id),
  attemptId: str(row.attempt_id),
  reviewed: row.reviewed === true,
  createdAt: fromIso(row.created_at) ?? Date.now(),
});

export const flashcardToRemote = (c: Flashcard): Row => ({
  id: c.id,
  user_id: c.userId,
  exam: c.exam,
  front: c.front,
  back: c.back,
  tags: c.tags,
  box: c.box,
  due_at: toIso(c.dueAt),
  last_reviewed: toIso(c.lastReviewed),
});

export const flashcardFromRemote = (row: Row): Flashcard => {
  const lastReviewed = fromIso(row.last_reviewed);
  return {
    id: str(row.id),
    userId: nullableString(row.user_id),
    exam: str(row.exam, 'ielts-academic') as ExamId,
    front: str(row.front),
    back: str(row.back),
    tags: arr<string>(row.tags),
    box: num(row.box, 1),
    dueAt: fromIso(row.due_at) ?? Date.now(),
    ...(lastReviewed == null ? {} : { lastReviewed }),
  };
};

export const writingToRemote = (w: WritingSubmission): Row => ({
  id: w.id,
  user_id: w.userId,
  exam: w.exam,
  task: w.task,
  prompt: w.prompt,
  text: w.text,
  created_at: toIso(w.createdAt),
});

export const writingFromRemote = (row: Row): WritingSubmission => ({
  id: str(row.id),
  userId: nullableString(row.user_id),
  exam: str(row.exam, 'ielts-academic') as ExamId,
  task: row.task === 'task1' ? 'task1' : 'task2',
  prompt: str(row.prompt),
  text: str(row.text),
  createdAt: fromIso(row.created_at) ?? Date.now(),
});

export const speakingToRemote = (s: SpeakingSubmission): Row => ({
  id: s.id,
  user_id: s.userId,
  part: s.part,
  prompt: s.prompt,
  transcript: s.transcript,
  duration_sec: s.durationSec,
  created_at: toIso(s.createdAt),
});

export const speakingFromRemote = (row: Row): SpeakingSubmission => ({
  id: str(row.id),
  userId: nullableString(row.user_id),
  part: num(row.part, 1) === 2 ? 2 : num(row.part, 1) === 3 ? 3 : 1,
  prompt: str(row.prompt),
  transcript: str(row.transcript),
  durationSec: num(row.duration_sec),
  createdAt: fromIso(row.created_at) ?? Date.now(),
});

export const feedbackToRemote = (f: FeedbackReport): Row => ({
  id: f.id,
  user_id: f.userId,
  kind: f.kind,
  source_id: f.sourceId,
  score_label: f.scoreLabel,
  score_value: f.scoreValue,
  criteria: f.criteria,
  strengths: f.strengths,
  weaknesses: f.weaknesses,
  recommendations: f.recommendations,
  per_question: f.perQuestion ?? null,
  improved_sample: f.improvedSample ?? null,
  created_at: toIso(f.createdAt),
});

export const feedbackFromRemote = (row: Row): FeedbackReport => {
  const perQuestion = obj<Record<string, string>>(row.per_question);
  const improvedSample = optionalString(row.improved_sample);
  return {
    id: str(row.id),
    kind: row.kind === 'writing' || row.kind === 'speaking' ? row.kind : 'test',
    sourceId: str(row.source_id),
    userId: nullableString(row.user_id),
    scoreLabel: str(row.score_label),
    scoreValue: num(row.score_value),
    criteria: obj<Record<string, number>>(row.criteria),
    strengths: arr<string>(row.strengths),
    weaknesses: arr<string>(row.weaknesses),
    recommendations: arr<string>(row.recommendations),
    ...(Object.keys(perQuestion).length ? { perQuestion } : {}),
    ...(improvedSample ? { improvedSample } : {}),
    createdAt: fromIso(row.created_at) ?? Date.now(),
  };
};

export const planToRemote = (p: StudyPlan): Row => ({
  id: p.id,
  user_id: p.userId,
  exam: p.exam,
  target_score: p.targetScore,
  created_at: toIso(p.createdAt),
});

export const planFromRemote = (row: Row): StudyPlan => ({
  id: str(row.id),
  userId: nullableString(row.user_id),
  createdAt: fromIso(row.created_at) ?? Date.now(),
  exam: str(row.exam, 'ielts-academic') as ExamId,
  targetScore: num(row.target_score),
  tasks: [],
});

export const taskToRemote = (task: PlanTask, userId: string | null): Row => ({
  id: task.id,
  plan_id: task.planId,
  user_id: userId,
  date: task.date,
  title: task.title,
  type: task.type,
  duration_min: task.durationMin,
  completed: task.completed,
  question_ids: task.questionIds ?? [],
});

export const taskFromRemote = (row: Row): PlanTask => {
  const questionIds = arr<string>(row.question_ids);
  return {
    id: str(row.id),
    planId: str(row.plan_id),
    date: str(row.date),
    title: str(row.title),
    type: (['lesson', 'practice', 'mock', 'review'] as const).includes(row.type as PlanTask['type'])
      ? (row.type as PlanTask['type'])
      : 'practice',
    durationMin: num(row.duration_min),
    completed: row.completed === true,
    ...(questionIds.length ? { questionIds } : {}),
  };
};

/** Best-effort cloud write. Guest rows are skipped because RLS would reject them anyway. */
export async function mirror(table: string, row: Row): Promise<void> {
  if (!supabase) return;
  const owner = row.user_id;
  if (typeof owner !== 'string' || !owner || owner.startsWith('guest_')) return;
  const { error } = await supabase.from(table).upsert(row);
  if (error) console.warn(`[${appConfig.name}] mirror to ${table} failed`, error.message);
}

export async function removeRemote(table: string, id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) console.warn(`[${appConfig.name}] delete from ${table} failed`, error.message);
}

async function fetchRows(table: string, userId: string): Promise<Row[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from(table).select('*').eq('user_id', userId);
  if (error) {
    console.warn(`[${appConfig.name}] could not load ${table}`, error.message);
    return [];
  }
  return (data ?? []) as Row[];
}

/** Move every local guest-owned row into the real account, then mirror it to Supabase. */
export async function claimGuestProgress(guestId: string, userId: string): Promise<void> {
  if (!supabase || !guestId || guestId === userId || userId.startsWith('guest_')) return;

  const attempts = await db.attempts.where('userId').equals(guestId).toArray();
  for (const attempt of attempts) {
    const next: TestAttempt = { ...attempt, userId };
    await db.attempts.put(next);
    await mirror('test_attempts', attemptToRemote(next));
  }

  const profile = await db.profiles.get(guestId);
  if (profile) {
    const next: Profile = { ...profile, userId };
    await db.profiles.put(next);
    await db.profiles.delete(guestId);
    await mirror('profiles', profileToRemote(next));
  }

  const mistakes = await db.mistakes.where('userId').equals(guestId).toArray();
  for (const mistake of mistakes) {
    const next: Mistake = { ...mistake, userId };
    await db.mistakes.put(next);
    await mirror('mistakes', mistakeToRemote(next));
  }

  const cards = await db.flashcards.where('userId').equals(guestId).toArray();
  for (const card of cards) {
    const next: Flashcard = { ...card, userId };
    await db.flashcards.put(next);
    await mirror('flashcards', flashcardToRemote(next));
  }

  const writing = await db.writing.where('userId').equals(guestId).toArray();
  for (const item of writing) {
    const next: WritingSubmission = { ...item, userId };
    await db.writing.put(next);
    await mirror('writing_submissions', writingToRemote(next));
  }

  const speaking = await db.speaking.where('userId').equals(guestId).toArray();
  for (const item of speaking) {
    const next: SpeakingSubmission = { ...item, userId };
    await db.speaking.put(next);
    await mirror('speaking_submissions', speakingToRemote(next));
  }

  const feedback = await db.feedback.where('userId').equals(guestId).toArray();
  for (const item of feedback) {
    const next: FeedbackReport = { ...item, userId };
    await db.feedback.put(next);
    await mirror('feedback_reports', feedbackToRemote(next));
  }

  const plans = await db.plans.where('userId').equals(guestId).toArray();
  for (const plan of plans) {
    const next: StudyPlan = { ...plan, userId };
    await db.plans.put(next);
    await mirror('study_plans', planToRemote(next));
    for (const task of next.tasks) await mirror('plan_tasks', taskToRemote(task, userId));
  }
}

async function replaceOwned<T extends { id: string }>(
  localRows: T[],
  remoteRows: T[],
  remove: (ids: string[]) => Promise<unknown>,
  put: (rows: T[]) => Promise<unknown>,
): Promise<void> {
  const keep = new Set(remoteRows.map((row) => row.id));
  const staleIds = localRows.filter((row) => !keep.has(row.id)).map((row) => row.id);
  if (staleIds.length) await remove(staleIds);
  if (remoteRows.length) await put(remoteRows);
}

/** Pull the signed-in account's rows into IndexedDB so the app works offline and on new devices. */
export async function pullRemote(userId: string): Promise<void> {
  if (!supabase || !userId || userId.startsWith('guest_')) return;

  const [attemptRows, mistakeRows, cardRows, writingRows, speakingRows, feedbackRows, planRows, taskRows, profileRows] =
    await Promise.all([
      fetchRows('test_attempts', userId),
      fetchRows('mistakes', userId),
      fetchRows('flashcards', userId),
      fetchRows('writing_submissions', userId),
      fetchRows('speaking_submissions', userId),
      fetchRows('feedback_reports', userId),
      fetchRows('study_plans', userId),
      fetchRows('plan_tasks', userId),
      fetchRows('profiles', userId),
    ]);

  const tasksByPlan = new Map<string, PlanTask[]>();
  for (const row of taskRows) {
    const task = taskFromRemote(row);
    tasksByPlan.set(task.planId, [...(tasksByPlan.get(task.planId) ?? []), task]);
  }

  await replaceOwned(
    await db.attempts.where('userId').equals(userId).toArray(),
    attemptRows.map(attemptFromRemote),
    (ids) => db.attempts.bulkDelete(ids),
    (rows) => db.attempts.bulkPut(rows),
  );
  await replaceOwned(
    await db.mistakes.where('userId').equals(userId).toArray(),
    mistakeRows.map(mistakeFromRemote),
    (ids) => db.mistakes.bulkDelete(ids),
    (rows) => db.mistakes.bulkPut(rows),
  );
  await replaceOwned(
    await db.flashcards.where('userId').equals(userId).toArray(),
    cardRows.map(flashcardFromRemote),
    (ids) => db.flashcards.bulkDelete(ids),
    (rows) => db.flashcards.bulkPut(rows),
  );
  await replaceOwned(
    await db.writing.where('userId').equals(userId).toArray(),
    writingRows.map(writingFromRemote),
    (ids) => db.writing.bulkDelete(ids),
    (rows) => db.writing.bulkPut(rows),
  );
  await replaceOwned(
    await db.speaking.where('userId').equals(userId).toArray(),
    speakingRows.map(speakingFromRemote),
    (ids) => db.speaking.bulkDelete(ids),
    (rows) => db.speaking.bulkPut(rows),
  );
  await replaceOwned(
    await db.feedback.where('userId').equals(userId).toArray(),
    feedbackRows.map(feedbackFromRemote),
    (ids) => db.feedback.bulkDelete(ids),
    (rows) => db.feedback.bulkPut(rows),
  );
  await replaceOwned(
    await db.plans.where('userId').equals(userId).toArray(),
    planRows.map((row) => ({ ...planFromRemote(row), tasks: tasksByPlan.get(str(row.id)) ?? [] })),
    (ids) => db.plans.bulkDelete(ids),
    (rows) => db.plans.bulkPut(rows),
  );

  if (profileRows.length) await db.profiles.put(profileFromRemote(profileRows[0]));
}
