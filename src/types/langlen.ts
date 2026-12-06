export type LanguageCode = 'en' | 'ja';

export type UnitAccent = 'emerald' | 'sky' | 'amber' | 'violet' | 'rose';

export type LessonIconName =
  | 'hand'
  | 'sparkles'
  | 'message'
  | 'coffee'
  | 'utensils'
  | 'smile'
  | 'compass'
  | 'train'
  | 'clock'
  | 'home'
  | 'sun'
  | 'heart'
  | 'star'
  | 'music'
  | 'globe';

export interface VocabItem {
  id: string;
  term: string;
  reading?: string; // Romaji for Japanese, phonetic cue for English
  kana?: string; // Pure kana breakdown if kanji is used
  meaning: string;
  example: string;
  exampleReading?: string;
  exampleMeaning: string;
  category: string;
}

export interface ChoiceOption {
  id: string;
  label: string;
  sublabel?: string; // Romaji or phonetic helper
  badge?: string;
}

export interface ChoiceExercise {
  id: string;
  type: 'choice';
  promptLabel: string;
  promptText: string;
  promptReading?: string;
  speakText?: string;
  speakLang?: LanguageCode;
  options: ChoiceOption[];
  correctOptionId: string;
  tip: string;
}

export interface TileExercise {
  id: string;
  type: 'tiles';
  promptLabel: string;
  promptText: string;
  promptReading?: string;
  speakText?: string;
  speakLang?: LanguageCode;
  /** Correct sequence of tile labels */
  answerTokens: string[];
  /** Extra distractor tokens */
  distractorTokens: string[];
  /** Optional readings mapped by token text (for Japanese romaji hints) */
  tokenReadings?: Record<string, string>;
  tip: string;
}

export interface MatchPair {
  id: string;
  left: string;
  leftSub?: string;
  right: string;
}

export interface MatchExercise {
  id: string;
  type: 'match';
  promptLabel: string;
  pairs: MatchPair[];
  speakLang?: LanguageCode;
  tip: string;
}

export interface ListenExercise {
  id: string;
  type: 'listen';
  promptLabel: string;
  speakText: string;
  speakLang: LanguageCode;
  visualHint: string;
  visualReading?: string;
  options: ChoiceOption[];
  correctOptionId: string;
  tip: string;
}

export interface DialogueExercise {
  id: string;
  type: 'dialogue';
  promptLabel: string;
  speakerName: string;
  speakerLine: string;
  speakerReading?: string;
  speakerTranslation: string;
  speakText: string;
  speakLang: LanguageCode;
  replyPrompt: string;
  options: ChoiceOption[];
  correctOptionId: string;
  tip: string;
}

export type Exercise =
  | ChoiceExercise
  | TileExercise
  | MatchExercise
  | ListenExercise
  | DialogueExercise;

export interface LessonNode {
  id: string;
  unitId: string;
  language: LanguageCode;
  order: number;
  title: string;
  subtitle: string;
  icon: LessonIconName;
  xpReward: number;
  vocab: VocabItem[];
  exercises: Exercise[];
}

export interface Unit {
  id: string;
  language: LanguageCode;
  order: number;
  title: string;
  subtitle: string;
  accent: UnitAccent;
  guideTip: string;
  lessons: LessonNode[];
}

export interface LanguageMeta {
  code: LanguageCode;
  name: string;
  nativeName: string;
  tagline: string;
  speechLocale: string;
  accentColor: string;
}

export interface LessonCompletion {
  stars: 1 | 2 | 3;
  bestAccuracy: number;
  completions: number;
  lastCompletedAt: number;
}

export interface DailyRecord {
  dateKey: string;
  xp: number;
  lessonsCompleted: number;
  perfectLessons: number;
  bestCombo: number;
  minutesLearned: number;
  languages: LanguageCode[];
}

export interface SessionEntry {
  id: string;
  dateKey: string;
  timestamp: number;
  language: LanguageCode;
  lessonId: string;
  lessonTitle: string;
  mode: 'lesson' | 'blitz' | 'hearts';
  xpEarned: number;
  accuracy: number;
  bestCombo: number;
  stars: 1 | 2 | 3;
}

export type DailyGoalOption = 30 | 50 | 100;
export type ThemePreference = 'light' | 'dark' | 'system';

export interface UserSettings {
  soundEnabled: boolean;
  showRomaji: boolean;
  theme: ThemePreference;
}

export interface UserState {
  version: number;
  activeLanguage: LanguageCode;
  dailyGoalXp: DailyGoalOption;
  hearts: number;
  lastHeartRefillAt: number;
  gems: number;
  streakFreezes: number;
  currentStreak: number;
  bestStreak: number;
  lastActiveDate: string | null;
  totalXp: number;
  xpByLanguage: Record<LanguageCode, number>;
  completedLessons: Record<string, LessonCompletion>;
  masteredWords: Record<LanguageCode, string[]>;
  dailyRecords: Record<string, DailyRecord>;
  recentSessions: SessionEntry[];
  claimedQuests: Record<string, string[]>;
  settings: UserSettings;
}

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  rewardGems: number;
  rewardXp: number;
  claimed: boolean;
}

export type AppTab = 'learn' | 'practice' | 'progress';
