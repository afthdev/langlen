import { describe, expect, it } from 'vitest';
import {
  claimDailyQuest,
  createDefaultState,
  getDailyQuests,
  reconcileTimersAndStreak,
  recordCompletedSession,
  sanitizeState,
} from '../lib/storage';
import { toDateKey } from '../lib/date';

describe('LangLen storage, daily record & streak engine', () => {
  it('increments streak across consecutive days and tracks daily XP', () => {
    const day1 = new Date(2026, 5, 10, 10, 0).getTime();
    const day2 = new Date(2026, 5, 11, 10, 0).getTime();

    let state = createDefaultState(day1);
    state = recordCompletedSession(state, {
      language: 'ja',
      lessonId: 'ja-u1-l1',
      lessonTitle: 'Hello & Goodbye',
      mode: 'lesson',
      xpEarned: 30,
      accuracy: 100,
      bestCombo: 5,
      vocabIds: ['ja-v-konnichiwa'],
      now: day1,
    });

    expect(state.currentStreak).toBe(1);
    expect(state.bestStreak).toBe(1);
    expect(state.dailyRecords[toDateKey(new Date(day1))].xp).toBe(30);
    expect(state.xpByLanguage.ja).toBe(30);

    state = recordCompletedSession(state, {
      language: 'en',
      lessonId: 'en-u1-l1',
      lessonTitle: 'Everyday Greetings',
      mode: 'lesson',
      xpEarned: 25,
      accuracy: 90,
      bestCombo: 4,
      vocabIds: ['en-v-howisitgoing'],
      now: day2,
    });

    expect(state.currentStreak).toBe(2);
    expect(state.bestStreak).toBe(2);
    expect(state.totalXp).toBe(55);
    expect(state.xpByLanguage.en).toBe(25);
  });

  it('auto-applies a streak freeze when exactly one day is missed', () => {
    const day1 = new Date(2026, 5, 10, 10, 0).getTime();
    const day3 = new Date(2026, 5, 12, 10, 0).getTime();

    let state = createDefaultState(day1);
    state = recordCompletedSession(state, {
      language: 'ja',
      lessonId: 'ja-u1-l1',
      lessonTitle: 'Hello & Goodbye',
      mode: 'lesson',
      xpEarned: 25,
      accuracy: 100,
      bestCombo: 4,
      vocabIds: [],
      now: day1,
    });
    expect(state.streakFreezes).toBe(1);

    const reconciled = reconcileTimersAndStreak(state, day3);
    expect(reconciled.currentStreak).toBe(1);
    expect(reconciled.streakFreezes).toBe(0);
  });

  it('completes and claims daily quests cleanly', () => {
    const now = new Date(2026, 5, 10, 12, 0).getTime();
    let state = createDefaultState(now);
    state = { ...state, dailyGoalXp: 30 };

    state = recordCompletedSession(state, {
      language: 'ja',
      lessonId: 'ja-u1-l1',
      lessonTitle: 'Hello & Goodbye',
      mode: 'lesson',
      xpEarned: 35,
      accuracy: 100,
      bestCombo: 5,
      vocabIds: [],
      now,
    });

    const quests = getDailyQuests(state, now);
    const xpQuest = quests.find((q) => q.id === 'q-daily-xp');
    expect(xpQuest?.current).toBe(30);
    expect(xpQuest?.claimed).toBe(false);

    const gemsBefore = state.gems;
    state = claimDailyQuest(state, 'q-daily-xp', now);
    expect(state.gems).toBe(gemsBefore + 20);
    expect(getDailyQuests(state, now).find((q) => q.id === 'q-daily-xp')?.claimed).toBe(true);
  });

  it('sanitizes tampered localStorage values safely', () => {
    const sanitized = sanitizeState({
      activeLanguage: 'fr', // unsupported -> defaults to ja
      dailyGoalXp: 9999,
      hearts: -50,
      gems: 999999999,
      settings: { theme: 'neon' },
    });
    expect(sanitized.activeLanguage).toBe('ja');
    expect(sanitized.dailyGoalXp).toBe(50);
    expect(sanitized.hearts).toBe(0);
    expect(sanitized.gems).toBe(100_000);
    expect(sanitized.settings.theme).toBe('system');
  });
});
