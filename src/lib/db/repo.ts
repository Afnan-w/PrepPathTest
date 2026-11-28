import { db } from './local';
import {
  attemptToRemote,
  feedbackToRemote,
  flashcardToRemote,
  mistakeToRemote,
  mirror,
  planToRemote,
  profileToRemote,
  removeRemote,
  speakingToRemote,
  taskToRemote,
  writingToRemote,
} from './remote';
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
export const repo = {
  async saveAttempt(attempt: TestAttempt) {
    await db.attempts.put(attempt);
    void mirror('test_attempts', attemptToRemote(attempt));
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
    void removeRemote('test_attempts', id);
  },

  async saveProfile(profile: Profile) {
    await db.profiles.put(profile);
    void mirror('profiles', profileToRemote(profile));
  },
  getProfile(userId: string) {
    return db.profiles.get(userId);
  },

  async addMistakes(mistakes: Mistake[]) {
    await db.mistakes.bulkPut(mistakes);
    mistakes.forEach((m) => void mirror('mistakes', mistakeToRemote(m)));
  },
  listMistakes(userId: string | null) {
    return db.mistakes
      .filter((m) => (userId ? m.userId === userId : m.userId === null))
      .reverse()
      .sortBy('createdAt');
  },
  async markMistakeReviewed(id: string) {
    const mistake = await db.mistakes.get(id);
    if (!mistake) return;
    const next = { ...mistake, reviewed: true };
    await db.mistakes.put(next);
    void mirror('mistakes', mistakeToRemote(next));
  },

  async saveFlashcards(cards: Flashcard[]) {
    await db.flashcards.bulkPut(cards);
    cards.forEach((card) => void mirror('flashcards', flashcardToRemote(card)));
  },
  listFlashcards(userId: string | null) {
    return db.flashcards.filter((c) => (userId ? c.userId === userId : c.userId === null)).toArray();
  },
  async updateFlashcard(card: Flashcard) {
    await db.flashcards.put(card);
    void mirror('flashcards', flashcardToRemote(card));
  },
  async deleteFlashcard(id: string) {
    await db.flashcards.delete(id);
    void removeRemote('flashcards', id);
  },

  async savePlan(plan: StudyPlan) {
    await db.plans.put(plan);
    void mirror('study_plans', planToRemote(plan));
    for (const task of plan.tasks) void mirror('plan_tasks', taskToRemote(task, plan.userId));
  },
  getPlan(userId: string | null) {
    return db.plans
      .filter((p) => (userId ? p.userId === userId : p.userId === null))
      .last();
  },

  async saveWriting(submission: WritingSubmission) {
    await db.writing.put(submission);
    void mirror('writing_submissions', writingToRemote(submission));
  },
  async saveSpeaking(submission: SpeakingSubmission) {
    await db.speaking.put(submission);
    void mirror('speaking_submissions', speakingToRemote(submission));
  },
  async saveFeedback(report: FeedbackReport) {
    await db.feedback.put(report);
    void mirror('feedback_reports', feedbackToRemote(report));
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
