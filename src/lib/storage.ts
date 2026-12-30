import type {
  DailyGoalOption,
  DailyQuest,
  DailyRecord,
  LanguageCode,
  LessonCompletion,
  SessionEntry,
  ThemePreference,
  UserState,
} from '../types/langlen';
import { daysBetween, toDateKey } from './date';

// TODO(security): Offline-first client PWA stores non-sensitive learning progress in localStorage.
// If cloud accounts/sync are ever added, authenticate via HttpOnly Secure cookies and never store tokens in localStorage.
const STORAGE_KEY = 'langlen.state.v1';
export const MAX_HEARTS = 5;
export const HEART_REFILL_MS = 20 * 60 * 1000;
export const STREAK_FREEZE_COST = 80;
export const HEART_REFILL_COST = 40;
export const DAILY_KANA_XP = 15;
export const DAILY_KANA_GEMS = 5;

const VALID_LANGUAGES = new Set<LanguageCode>(['en', 'ja']);
const VALID_GOALS = new Set<DailyGoalOption>([30, 50, 100]);
const VALID_THEMES = new Set<ThemePreference>(['light', 'dark', 'system']);

export function createDefaultState(now: number = Date.now()): UserState {
  return {
    version: 2,
    activeLanguage: 'ja',
    dailyGoalXp: 50,
    hearts: MAX_HEARTS,
    lastHeartRefillAt: now,
    gems: 60,
    streakFreezes: 1,
    currentStreak: 0,
    bestStreak: 0,
    lastActiveDate: null,
    totalXp: 0,
    xpByLanguage: { ja: 0, en: 0 },
    completedLessons: {},
    completedStories: {},
    masteredWords: { ja: [], en: [] },
    dailyRecords: {},
    recentSessions: [],
    claimedQuests: {},
    dailyKanaHandledDate: null,
    dailyKanaSolvedCount: 0,
    settings: {
      soundEnabled: true,
      showRomaji: true,
      theme: 'system',
    },
  };
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value)));
}

function sanitizeStringArray(value: unknown, maxItems = 300): string[] {
  if (!Array.isArray(value)) return [];
  const unique = new Set<string>();
  for (const item of value) {
    if (typeof item === 'string' && item.length > 0 && item.length <= 80) {
      unique.add(item);
      if (unique.size >= maxItems) break;
    }
  }
  return Array.from(unique);
}

export function sanitizeState(raw: unknown, now: number = Date.now()): UserState {
  const base = createDefaultState(now);
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  const activeLanguage = VALID_LANGUAGES.has(obj.activeLanguage as LanguageCode)
    ? (obj.activeLanguage as LanguageCode)
    : base.activeLanguage;

  const dailyGoalXp = VALID_GOALS.has(obj.dailyGoalXp as DailyGoalOption)
    ? (obj.dailyGoalXp as DailyGoalOption)
    : base.dailyGoalXp;

  const xpObj =
    obj.xpByLanguage && typeof obj.xpByLanguage === 'object'
      ? (obj.xpByLanguage as Record<string, unknown>)
      : {};

  const completedLessons: Record<string, LessonCompletion> = {};
  if (obj.completedLessons && typeof obj.completedLessons === 'object') {
    for (const [k, v] of Object.entries(obj.completedLessons as Record<string, unknown>)) {
      if (k.length > 64 || !v || typeof v !== 'object') continue;
      const entry = v as Record<string, unknown>;
      const stars = clampInt(entry.stars, 1, 3, 1) as 1 | 2 | 3;
      completedLessons[k] = {
        stars,
        bestAccuracy: clampInt(entry.bestAccuracy, 0, 100, 100),
        completions: clampInt(entry.completions, 1, 9999, 1),
        lastCompletedAt: clampInt(entry.lastCompletedAt, 0, now + 86_400_000, now),
      };
    }
  }

  const completedStories: Record<string, { completions: number; lastCompletedAt: number }> = {};
  if (obj.completedStories && typeof obj.completedStories === 'object') {
    for (const [k, v] of Object.entries(obj.completedStories as Record<string, unknown>)) {
      if (k.length > 64 || !v || typeof v !== 'object') continue;
      const entry = v as Record<string, unknown>;
      completedStories[k] = {
        completions: clampInt(entry.completions, 1, 9999, 1),
        lastCompletedAt: clampInt(entry.lastCompletedAt, 0, now + 86_400_000, now),
      };
    }
  }

  const masteredRaw =
    obj.masteredWords && typeof obj.masteredWords === 'object'
      ? (obj.masteredWords as Record<string, unknown>)
      : {};

  const dailyRecords: Record<string, DailyRecord> = {};
  if (obj.dailyRecords && typeof obj.dailyRecords === 'object') {
    for (const [dateKey, v] of Object.entries(obj.dailyRecords as Record<string, unknown>)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !v || typeof v !== 'object') continue;
      const rec = v as Record<string, unknown>;
      const langs = Array.isArray(rec.languages)
        ? (rec.languages.filter((l) => VALID_LANGUAGES.has(l as LanguageCode)) as LanguageCode[])
        : [];
      dailyRecords[dateKey] = {
        dateKey,
        xp: clampInt(rec.xp, 0, 50_000, 0),
        lessonsCompleted: clampInt(rec.lessonsCompleted, 0, 500, 0),
        perfectLessons: clampInt(rec.perfectLessons, 0, 500, 0),
        bestCombo: clampInt(rec.bestCombo, 0, 500, 0),
        minutesLearned: clampInt(rec.minutesLearned, 0, 1440, 0),
        languages: Array.from(new Set(langs)),
      };
    }
  }

  const recentSessions: SessionEntry[] = [];
  if (Array.isArray(obj.recentSessions)) {
    for (const item of obj.recentSessions.slice(0, 30)) {
      if (!item || typeof item !== 'object') continue;
      const s = item as Record<string, unknown>;
      if (
        typeof s.id !== 'string' ||
        typeof s.dateKey !== 'string' ||
        !VALID_LANGUAGES.has(s.language as LanguageCode)
      ) {
        continue;
      }
      const mode =
        s.mode === 'lesson' ||
        s.mode === 'blitz' ||
        s.mode === 'hearts' ||
        s.mode === 'story' ||
        s.mode === 'kana-daily'
          ? s.mode
          : 'lesson';
      recentSessions.push({
        id: s.id.slice(0, 64),
        dateKey: s.dateKey.slice(0, 10),
        timestamp: clampInt(s.timestamp, 0, now + 86_400_000, now),
        language: s.language as LanguageCode,
        lessonId: typeof s.lessonId === 'string' ? s.lessonId.slice(0, 64) : 'lesson',
        lessonTitle: typeof s.lessonTitle === 'string' ? s.lessonTitle.slice(0, 80) : 'Lesson',
        mode,
        xpEarned: clampInt(s.xpEarned, 0, 5000, 0),
        accuracy: clampInt(s.accuracy, 0, 100, 100),
        bestCombo: clampInt(s.bestCombo, 0, 500, 0),
        stars: clampInt(s.stars, 1, 3, 1) as 1 | 2 | 3,
      });
    }
  }

  const claimedQuests: Record<string, string[]> = {};
  if (obj.claimedQuests && typeof obj.claimedQuests === 'object') {
    for (const [dateKey, list] of Object.entries(obj.claimedQuests as Record<string, unknown>)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
        claimedQuests[dateKey] = sanitizeStringArray(list, 10);
      }
    }
  }

  const rawSettings =
    obj.settings && typeof obj.settings === 'object'
      ? (obj.settings as Record<string, unknown>)
      : {};

  return {
    version: 2,
    activeLanguage,
    dailyGoalXp,
    hearts: clampInt(obj.hearts, 0, MAX_HEARTS, MAX_HEARTS),
    lastHeartRefillAt: clampInt(obj.lastHeartRefillAt, 0, now + 86_400_000, now),
    gems: clampInt(obj.gems, 0, 100_000, base.gems),
    streakFreezes: clampInt(obj.streakFreezes, 0, 5, base.streakFreezes),
    currentStreak: clampInt(obj.currentStreak, 0, 36500, 0),
    bestStreak: clampInt(obj.bestStreak, 0, 36500, 0),
    lastActiveDate:
      typeof obj.lastActiveDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(obj.lastActiveDate)
        ? obj.lastActiveDate
        : null,
    totalXp: clampInt(obj.totalXp, 0, 10_000_000, 0),
    xpByLanguage: {
      ja: clampInt(xpObj.ja, 0, 10_000_000, 0),
      en: clampInt(xpObj.en, 0, 10_000_000, 0),
    },
    completedLessons,
    completedStories,
    masteredWords: {
      ja: sanitizeStringArray(masteredRaw.ja),
      en: sanitizeStringArray(masteredRaw.en),
    },
    dailyRecords,
    recentSessions,
    claimedQuests,
    dailyKanaHandledDate:
      typeof obj.dailyKanaHandledDate === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(obj.dailyKanaHandledDate)
        ? obj.dailyKanaHandledDate
        : null,
    dailyKanaSolvedCount: clampInt(obj.dailyKanaSolvedCount, 0, 10_000, 0),
    settings: {
      soundEnabled:
        typeof rawSettings.soundEnabled === 'boolean' ? rawSettings.soundEnabled : true,
      showRomaji: typeof rawSettings.showRomaji === 'boolean' ? rawSettings.showRomaji : true,
      theme: VALID_THEMES.has(rawSettings.theme as ThemePreference)
        ? (rawSettings.theme as ThemePreference)
        : 'system',
    },
  };
}

export function reconcileTimersAndStreak(state: UserState, now: number = Date.now()): UserState {
  let next = state;

  if (next.hearts < MAX_HEARTS) {
    const elapsed = Math.max(0, now - next.lastHeartRefillAt);
    const recovered = Math.floor(elapsed / HEART_REFILL_MS);
    if (recovered > 0) {
      const newHearts = Math.min(MAX_HEARTS, next.hearts + recovered);
      next = {
        ...next,
        hearts: newHearts,
        lastHeartRefillAt:
          newHearts >= MAX_HEARTS ? now : next.lastHeartRefillAt + recovered * HEART_REFILL_MS,
      };
    }
  }

  if (next.lastActiveDate && next.currentStreak > 0) {
    const todayKey = toDateKey(new Date(now));
    const gap = daysBetween(next.lastActiveDate, todayKey);
    if (gap === 2 && next.streakFreezes > 0) {
      const yesterday = new Date(now - 86_400_000);
      next = {
        ...next,
        streakFreezes: next.streakFreezes - 1,
        lastActiveDate: toDateKey(yesterday),
      };
    } else if (gap >= 2) {
      next = {
        ...next,
        currentStreak: 0,
      };
    }
  }

  return next;
}

export function loadUserState(now: number = Date.now()): UserState {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return createDefaultState(now);
    const parsed = JSON.parse(stored);
    return reconcileTimersAndStreak(sanitizeState(parsed, now), now);
  } catch {
    return createDefaultState(now);
  }
}

export function saveUserState(state: UserState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
}

export function clearUserState(): UserState {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return createDefaultState();
}

export interface RecordSessionInput {
  language: LanguageCode;
  lessonId: string;
  lessonTitle: string;
  mode: 'lesson' | 'blitz' | 'hearts' | 'story' | 'kana-daily';
  xpEarned: number;
  accuracy: number;
  bestCombo: number;
  vocabIds: string[];
  minutesSpent?: number;
  now?: number;
}

export function recordCompletedSession(state: UserState, input: RecordSessionInput): UserState {
  const now = input.now ?? Date.now();
  const todayKey = toDateKey(new Date(now));
  const reconciled = reconcileTimersAndStreak(state, now);

  const stars: 1 | 2 | 3 = input.accuracy >= 95 ? 3 : input.accuracy >= 75 ? 2 : 1;
  const isPerfect = input.accuracy === 100;

  let currentStreak = reconciled.currentStreak;
  if (reconciled.lastActiveDate === todayKey) {
    currentStreak = Math.max(1, reconciled.currentStreak);
  } else if (
    reconciled.lastActiveDate &&
    daysBetween(reconciled.lastActiveDate, todayKey) === 1
  ) {
    currentStreak = reconciled.currentStreak + 1;
  } else {
    currentStreak = 1;
  }
  const bestStreak = Math.max(reconciled.bestStreak, currentStreak);

  const prevDaily: DailyRecord = reconciled.dailyRecords[todayKey] ?? {
    dateKey: todayKey,
    xp: 0,
    lessonsCompleted: 0,
    perfectLessons: 0,
    bestCombo: 0,
    minutesLearned: 0,
    languages: [],
  };

  const countAsRound = input.mode !== 'kana-daily';
  const nextDaily: DailyRecord = {
    dateKey: todayKey,
    xp: prevDaily.xp + input.xpEarned,
    lessonsCompleted: prevDaily.lessonsCompleted + (countAsRound ? 1 : 0),
    perfectLessons: prevDaily.perfectLessons + (countAsRound && isPerfect ? 1 : 0),
    bestCombo: Math.max(prevDaily.bestCombo, input.bestCombo),
    minutesLearned: prevDaily.minutesLearned + Math.max(1, input.minutesSpent ?? 2),
    languages: Array.from(new Set([...prevDaily.languages, input.language])),
  };

  const completedLessons = { ...reconciled.completedLessons };
  if (input.mode === 'lesson') {
    const prev = completedLessons[input.lessonId];
    completedLessons[input.lessonId] = {
      stars: prev ? (Math.max(prev.stars, stars) as 1 | 2 | 3) : stars,
      bestAccuracy: prev ? Math.max(prev.bestAccuracy, input.accuracy) : input.accuracy,
      completions: prev ? prev.completions + 1 : 1,
      lastCompletedAt: now,
    };
  }

  const completedStories = { ...reconciled.completedStories };
  if (input.mode === 'story') {
    const prev = completedStories[input.lessonId];
    completedStories[input.lessonId] = {
      completions: prev ? prev.completions + 1 : 1,
      lastCompletedAt: now,
    };
  }

  const existingVocab = new Set(reconciled.masteredWords[input.language]);
  for (const id of input.vocabIds) {
    existingVocab.add(id);
  }

  const crossedDailyGoal =
    prevDaily.xp < reconciled.dailyGoalXp && nextDaily.xp >= reconciled.dailyGoalXp;
  const baseGems = input.mode === 'kana-daily' ? DAILY_KANA_GEMS : input.mode === 'story' ? 12 : 8;
  const gemsEarned = baseGems + (countAsRound && isPerfect ? 7 : 0) + (crossedDailyGoal ? 15 : 0);

  const heartsAfter =
    input.mode === 'hearts' ? Math.min(MAX_HEARTS, reconciled.hearts + 2) : reconciled.hearts;

  const sessionEntry: SessionEntry = {
    id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
    dateKey: todayKey,
    timestamp: now,
    language: input.language,
    lessonId: input.lessonId,
    lessonTitle: input.lessonTitle,
    mode: input.mode,
    xpEarned: input.xpEarned,
    accuracy: input.accuracy,
    bestCombo: input.bestCombo,
    stars,
  };

  return {
    ...reconciled,
    hearts: heartsAfter,
    lastHeartRefillAt: heartsAfter >= MAX_HEARTS ? now : reconciled.lastHeartRefillAt,
    gems: reconciled.gems + gemsEarned,
    currentStreak,
    bestStreak,
    lastActiveDate: todayKey,
    totalXp: reconciled.totalXp + input.xpEarned,
    xpByLanguage: {
      ...reconciled.xpByLanguage,
      [input.language]: reconciled.xpByLanguage[input.language] + input.xpEarned,
    },
    completedLessons,
    completedStories,
    masteredWords: {
      ...reconciled.masteredWords,
      [input.language]: Array.from(existingVocab),
    },
    dailyRecords: {
      ...reconciled.dailyRecords,
      [todayKey]: nextDaily,
    },
    recentSessions: [sessionEntry, ...reconciled.recentSessions].slice(0, 25),
  };
}

export function shouldShowDailyHiraganaPopup(state: UserState, now: number = Date.now()): boolean {
  if (state.activeLanguage !== 'ja') return false;
  const todayKey = toDateKey(new Date(now));
  return state.dailyKanaHandledDate !== todayKey;
}

export function markDailyHiraganaResult(
  state: UserState,
  result: { solved: boolean; kana: string; romaji: string; now?: number },
): UserState {
  const now = result.now ?? Date.now();
  const todayKey = toDateKey(new Date(now));

  // Prevent duplicate XP/Gem rewards on the same day while still allowing replays
  if (state.dailyKanaHandledDate === todayKey) {
    return state;
  }

  if (!result.solved) {
    return {
      ...state,
      dailyKanaHandledDate: todayKey,
    };
  }

  const withXp = recordCompletedSession(state, {
    language: 'ja',
    lessonId: `daily-kana-${todayKey}`,
    lessonTitle: `Daily Hiragana · ${result.kana} (${result.romaji})`,
    mode: 'kana-daily',
    xpEarned: DAILY_KANA_XP,
    accuracy: 100,
    bestCombo: 1,
    vocabIds: [],
    minutesSpent: 1,
    now,
  });

  return {
    ...withXp,
    dailyKanaHandledDate: todayKey,
    dailyKanaSolvedCount: state.dailyKanaSolvedCount + 1,
  };
}

export function getTodayRecord(state: UserState, now: number = Date.now()): DailyRecord {
  const todayKey = toDateKey(new Date(now));
  return (
    state.dailyRecords[todayKey] ?? {
      dateKey: todayKey,
      xp: 0,
      lessonsCompleted: 0,
      perfectLessons: 0,
      bestCombo: 0,
      minutesLearned: 0,
      languages: [],
    }
  );
}

export function getDailyQuests(state: UserState, now: number = Date.now()): DailyQuest[] {
  const todayKey = toDateKey(new Date(now));
  const today = getTodayRecord(state, now);
  const claimed = new Set(state.claimedQuests[todayKey] ?? []);

  return [
    {
      id: 'q-daily-xp',
      title: `Earn ${state.dailyGoalXp} XP today`,
      description: 'Hit your daily goal ring',
      target: state.dailyGoalXp,
      current: Math.min(state.dailyGoalXp, today.xp),
      rewardGems: 20,
      rewardXp: 15,
      claimed: claimed.has('q-daily-xp'),
    },
    {
      id: 'q-combo',
      title: 'Reach a 4x streak combo',
      description: 'Answer 4 in a row cleanly',
      target: 4,
      current: Math.min(4, today.bestCombo),
      rewardGems: 15,
      rewardXp: 10,
      claimed: claimed.has('q-combo'),
    },
    {
      id: 'q-lessons',
      title: 'Finish 2 practice rounds',
      description: 'Complete lessons, stories, or Word Blitz',
      target: 2,
      current: Math.min(2, today.lessonsCompleted),
      rewardGems: 25,
      rewardXp: 20,
      claimed: claimed.has('q-lessons'),
    },
  ];
}

export function claimDailyQuest(
  state: UserState,
  questId: string,
  now: number = Date.now(),
): UserState {
  const todayKey = toDateKey(new Date(now));
  const quests = getDailyQuests(state, now);
  const quest = quests.find((q) => q.id === questId);
  if (!quest || quest.claimed || quest.current < quest.target) return state;

  const prevClaimed = state.claimedQuests[todayKey] ?? [];
  const today = getTodayRecord(state, now);

  return {
    ...state,
    gems: state.gems + quest.rewardGems,
    totalXp: state.totalXp + quest.rewardXp,
    xpByLanguage: {
      ...state.xpByLanguage,
      [state.activeLanguage]: state.xpByLanguage[state.activeLanguage] + quest.rewardXp,
    },
    dailyRecords: {
      ...state.dailyRecords,
      [todayKey]: {
        ...today,
        xp: today.xp + quest.rewardXp,
      },
    },
    claimedQuests: {
      ...state.claimedQuests,
      [todayKey]: [...prevClaimed, questId],
    },
  };
}

export function getLevelInfo(totalXp: number): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  const XP_PER_LEVEL = 120;
  const level = Math.floor(totalXp / XP_PER_LEVEL) + 1;
  const currentLevelXp = totalXp % XP_PER_LEVEL;
  const titles = [
    'Zero Starter',
    'Sound Seeker',
    'Phrase Explorer',
    'City Navigator',
    'Smooth Converser',
    'Story Builder',
    'Language Hero',
  ];
  const title = titles[Math.min(titles.length - 1, level - 1)];
  return {
    level,
    title,
    currentLevelXp,
    nextLevelXp: XP_PER_LEVEL,
    progressPercent: Math.round((currentLevelXp / XP_PER_LEVEL) * 100),
  };
}
