import { describe, expect, it } from 'vitest';
import {
  DAILY_KANA_XP,
  claimDailyQuest,
  createDefaultState,
  getDailyQuests,
  markDailyHiraganaResult,
  reconcileTimersAndStreak,
  recordCompletedSession,
  sanitizeState,
  shouldShowDailyHiraganaPopup,
} from '../lib/storage';
import { toDateKey } from '../lib/date';
import { KANA_CHART, getDailyHiraganaChallenge } from '../data/languages';
import { getStoriesForLanguage } from '../data/stories';

describe('LangLen storage, daily record, streak & daily Hiragana engine', () => {
  it('increments streak across consecutive days and tracks daily XP', () => {
    const day1 = new Date(2026, 5, 10, 10, 0).getTime();
    const day2 = new Date(2026, 5, 11, 10, 0).getTime();

    let state = createDefaultState(day1);
    state = recordCompletedSession(state, {
      language: 'ja',
      lessonId: 'ja-u0-l1',
      lessonTitle: 'The 5 Pure Vowels',
      mode: 'lesson',
      xpEarned: 30,
      accuracy: 100,
      bestCombo: 5,
      vocabIds: ['ja-v-ai'],
      now: day1,
    });

    expect(state.currentStreak).toBe(1);
    expect(state.bestStreak).toBe(1);
    expect(state.dailyRecords[toDateKey(new Date(day1))].xp).toBe(30);
    expect(state.xpByLanguage.ja).toBe(30);

    state = recordCompletedSession(state, {
      language: 'en',
      lessonId: 'en-u0-l1',
      lessonTitle: 'I Am & This Is',
      mode: 'lesson',
      xpEarned: 25,
      accuracy: 90,
      bestCombo: 4,
      vocabIds: ['en-v-iam'],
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
      lessonId: 'ja-u0-l1',
      lessonTitle: 'The 5 Pure Vowels',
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

  it('triggers daily Hiragana popup for Japanese only and converts correct answers to XP', () => {
    const day1 = new Date(2026, 5, 10, 9, 0).getTime();
    const day2 = new Date(2026, 5, 11, 9, 0).getTime();

    const jaState = createDefaultState(day1);
    expect(shouldShowDailyHiraganaPopup(jaState, day1)).toBe(true);

    const enState = { ...jaState, activeLanguage: 'en' as const };
    expect(shouldShowDailyHiraganaPopup(enState, day1)).toBe(false);

    const solvedState = markDailyHiraganaResult(jaState, {
      solved: true,
      kana: 'あ',
      romaji: 'a',
      now: day1,
    });
    expect(solvedState.totalXp).toBe(DAILY_KANA_XP);
    expect(solvedState.currentStreak).toBe(1);
    expect(solvedState.dailyKanaSolvedCount).toBe(1);
    expect(shouldShowDailyHiraganaPopup(solvedState, day1)).toBe(false);
    // Re-practicing on the same day does not re-grant duplicate XP or gems
    const replaySameDay = markDailyHiraganaResult(solvedState, {
      solved: true,
      kana: 'あ',
      romaji: 'a',
      now: day1,
    });
    expect(replaySameDay.totalXp).toBe(solvedState.totalXp);
    expect(replaySameDay.gems).toBe(solvedState.gems);
    expect(replaySameDay.dailyKanaSolvedCount).toBe(1);
    // Shows again on the next day!
    expect(shouldShowDailyHiraganaPopup(solvedState, day2)).toBe(true);
  });

  it('ships complete 46 Hiragana & Katakana pairs and 6 campaign stories per language', () => {
    expect(KANA_CHART.length).toBe(46);
    expect(KANA_CHART.every((k) => k.hiragana && k.katakana && k.romaji)).toBe(true);
    const challenge = getDailyHiraganaChallenge('2026-12-07');
    expect(challenge.options.length).toBe(4);
    expect(challenge.options.some((o) => o.romaji === challenge.target.romaji)).toBe(true);

    expect(getStoriesForLanguage('ja').length).toBe(6);
    expect(getStoriesForLanguage('en').length).toBe(6);
  });

  it('completes and claims daily quests cleanly', () => {
    const now = new Date(2026, 5, 10, 12, 0).getTime();
    let state = createDefaultState(now);
    state = { ...state, dailyGoalXp: 30 };

    state = recordCompletedSession(state, {
      language: 'ja',
      lessonId: 'ja-u0-l1',
      lessonTitle: 'The 5 Pure Vowels',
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

  it('sanitizes tampered localStorage values safely while preserving valid dailyGoalXp options', () => {
    const sanitized = sanitizeState({
      activeLanguage: 'fr',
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

    expect(sanitizeState({ dailyGoalXp: 30 }).dailyGoalXp).toBe(30);
    expect(sanitizeState({ dailyGoalXp: 100 }).dailyGoalXp).toBe(100);
  });
});
