import { db } from './local';
import { supabase } from '../supabase/client';
import { appConfig } from '../../config/app.config';
import { uid } from '../utils';
import type {
  ContentDraft,
  FeedbackReport,
  Flashcard,
  Mistake,
  Profile,
  SpeakingSubmission,
  StudyPlan,
  TestAttempt,
  WritingSubmission,
} from '../types';

/** Local-first repository. If Supabase is configured, writes are mirrored best-effort. */
function mirror(table: string, row: object) {
  if (!supabase) return;
  void supabase.from(table).upsert(row).then(({ error }) => {
    if (error) console.warn(`[${appConfig.name}] mirror to ${table} failed`, error.message);
  });
}

export const repo = {
  async saveAttempt(attempt: TestAttempt) {
    await db.attempts.put(attempt);
    mirror('test_attempts', { ...attempt, answers: attempt.answers });
  },
  getAttempt(id: string) {
    return db.attempts.get(id);
  },
  listAttempts(userId: string | null) {
    return db.attempts
      .filter((a) => (userId ? a.userId === userId : a.userId === null))
      .reverse()
      .sortBy('startedAt')
      .then((items) => items.reverse());
  },
  async deleteAttempt(id: string) {
    await db.attempts.delete(id);
  },

  async saveProfile(profile: Profile) {
    await db.profiles.put(profile);
    mirror('profiles', profile);
  },
  getProfile(userId: string) {
    return db.profiles.get(userId);
  },

  async addMistakes(mistakes: Mistake[]) {
    await db.mistakes.bulkPut(mistakes);
    mistakes.forEach((m) => mirror('mistakes', m));
  },
  listMistakes(userId: string | null) {
    return db.mistakes
      .filter((m) => (userId ? m.userId === userId : m.userId === null))
      .reverse()
      .sortBy('createdAt');
  },
  async markMistakeReviewed(id: string) {
    await db.mistakes.update(id, { reviewed: true });
  },

  async saveFlashcards(cards: Flashcard[]) {
    await db.flashcards.bulkPut(cards);
  },
  listFlashcards(userId: string | null) {
    return db.flashcards.filter((c) => (userId ? c.userId === userId : c.userId === null)).toArray();
  },
  async updateFlashcard(card: Flashcard) {
    await db.flashcards.put(card);
    mirror('flashcards', card);
  },
  async deleteFlashcard(id: string) {
    await db.flashcards.delete(id);
  },

  async savePlan(plan: StudyPlan) {
    await db.plans.put(plan);
    mirror('study_plans', { ...plan, tasks: undefined });
    for (const task of plan.tasks) mirror('plan_tasks', task);
  },
  getPlan(userId: string | null) {
    return db.plans
      .filter((p) => (userId ? p.userId === userId : p.userId === null))
      .last();
  },

  async saveWriting(submission: WritingSubmission) {
    await db.writing.put(submission);
    mirror('writing_submissions', submission);
  },
  async saveSpeaking(submission: SpeakingSubmission) {
    await db.speaking.put(submission);
    mirror('speaking_submissions', submission);
  },
  async saveFeedback(report: FeedbackReport) {
    await db.feedback.put(report);
    mirror('feedback_reports', report);
  },
  listFeedback(userId: string | null) {
    return db.feedback
      .filter((f) => (userId ? f.userId === userId : f.userId === null))
      .reverse()
      .sortBy('createdAt');
  },
  getFeedbackBySource(sourceId: string) {
    return db.feedback.filter((f) => f.sourceId === sourceId).first();
  },

  cacheGet(key: string) {
    return db.aiCache.get(key);
  },
  async cacheSet(key: string, value: string) {
    await db.aiCache.put({ key, value, createdAt: Date.now() });
  },
  async clearExpiredCache() {
    const cutoff = Date.now() - appConfig.limits.aiCacheDays * 86_400_000;
    await db.aiCache.where('createdAt').below(cutoff).delete();
  },

  async enqueueJob(kind: string, payload: Record<string, unknown>) {
    const job = {
      id: uid('job'),
      kind,
      payload,
      status: 'queued' as const,
      createdAt: Date.now(),
    };
    await db.aiJobs.put(job);
    return job;
  },
  listJobs() {
    return db.aiJobs.orderBy('createdAt').toArray();
  },
  async finishJob(id: string, result: string) {
    await db.aiJobs.update(id, { status: 'done', result });
  },
  async failJob(id: string, error: string) {
    await db.aiJobs.update(id, { status: 'error', error });
  },

  async saveDraft(draft: ContentDraft) {
    await db.drafts.put(draft);
  },
  listDrafts() {
    return db.drafts.reverse().sortBy('createdAt');
  },
  async setDraftStatus(id: string, status: ContentDraft['status']) {
    await db.drafts.update(id, { status });
  },

  async addChatMessage(message: {
    role: 'user' | 'assistant';
    content: string;
    questionId?: string;
  }) {
    const row = { ...message, id: uid('msg'), createdAt: Date.now() };
    await db.chat.put(row);
    return row;
  },
  listChatMessages() {
    return db.chat.orderBy('createdAt').toArray();
  },
};
