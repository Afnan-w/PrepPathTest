import { describe, expect, it } from 'vitest';
import {
  attemptFromRemote,
  attemptToRemote,
  profileFromRemote,
  profileToRemote,
  taskFromRemote,
  taskToRemote,
} from './remote';
import type { Profile, TestAttempt } from '../types';

describe('Supabase row mapping', () => {
  it('round-trips a test attempt through snake_case', () => {
    const startedAt = 1_700_000_000_000;
    const attempt: TestAttempt = {
      id: 'attempt_1',
      userId: 'user_1',
      testId: 'ielts-academic-mock',
      startedAt,
      completedAt: startedAt + 90_000,
      answers: {
        q1: { questionId: 'q1', value: 'B', flagged: false, struck: [], timeSec: 12 },
      },
      sectionTimes: { listening: 600 },
      currentSectionId: 'listening',
      status: 'completed',
      adaptivePath: ['sat-module-2-hard'],
    };

    const remote = attemptToRemote(attempt);
    expect(remote).toMatchObject({
      user_id: 'user_1',
      test_id: 'ielts-academic-mock',
      current_section_id: 'listening',
      adaptive_path: ['sat-module-2-hard'],
    });
    expect(attemptFromRemote(remote)).toEqual(attempt);
  });

  it('round-trips a profile and preserves optional fields', () => {
    const profile: Profile = {
      userId: 'user_1',
      exam: 'ielts-academic',
      targetScore: 7.5,
      examDate: null,
      currentLevel: 'medium',
      dailyMinutes: 45,
      updatedAt: 1_700_000_000_000,
    };

    const remote = profileToRemote(profile);
    expect(remote).toMatchObject({ user_id: 'user_1', target_score: 7.5, daily_minutes: 45 });
    expect(profileFromRemote(remote)).toEqual(profile);
  });

  it('attaches the account owner to study-plan tasks', () => {
    const task = {
      id: 'task_1',
      planId: 'plan_1',
      date: '2026-11-29',
      title: 'Reading drill',
      type: 'practice' as const,
      durationMin: 20,
      completed: false,
    };

    const remote = taskToRemote(task, 'user_1');
    expect(remote).toMatchObject({ user_id: 'user_1', plan_id: 'plan_1', duration_min: 20 });
    expect(taskFromRemote(remote)).toEqual(task);
  });
});
