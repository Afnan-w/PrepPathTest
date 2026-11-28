import Dexie, { type EntityTable } from 'dexie';
import type {
  AiJob,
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

export interface AiCacheEntry {
  key: string;
  value: string;
  createdAt: number;
}

export interface LocalChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  questionId?: string;
  createdAt: number;
}

class PrepPathDB extends Dexie {
  attempts!: EntityTable<TestAttempt, 'id'>;
  profiles!: EntityTable<Profile, 'userId'>;
  mistakes!: EntityTable<Mistake, 'id'>;
  flashcards!: EntityTable<Flashcard, 'id'>;
  plans!: EntityTable<StudyPlan, 'id'>;
  writing!: EntityTable<WritingSubmission, 'id'>;
  speaking!: EntityTable<SpeakingSubmission, 'id'>;
  feedback!: EntityTable<FeedbackReport, 'id'>;
  aiCache!: EntityTable<AiCacheEntry, 'key'>;
  aiJobs!: EntityTable<AiJob, 'id'>;
  drafts!: EntityTable<ContentDraft, 'id'>;
  chat!: EntityTable<LocalChatMessage, 'id'>;

  constructor() {
    super('preppath');
    this.version(1).stores({
      attempts: 'id,userId,testId,status,startedAt',
      profiles: 'userId,exam',
      mistakes: 'id,userId,questionId,attemptId,reviewed',
      flashcards: 'id,userId,exam,dueAt',
      plans: 'id,userId,createdAt',
      writing: 'id,userId,createdAt',
      speaking: 'id,userId,createdAt',
      feedback: 'id,userId,sourceId,createdAt',
      aiCache: 'key,createdAt',
      aiJobs: 'id,status,createdAt',
      drafts: 'id,status,exam,section',
      chat: 'id,createdAt',
    });
  }
}

export const db = new PrepPathDB();
