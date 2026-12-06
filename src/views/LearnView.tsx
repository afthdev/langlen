import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Clock,
  Coffee,
  Compass,
  Flame,
  Globe,
  Hand,
  Heart,
  Home,
  Lock,
  MessageCircle,
  Music,
  Play,
  Shield,
  Smile,
  Sparkles,
  Star,
  Sun,
  Train,
  Utensils,
  Zap,
} from 'lucide-react';
import type { LessonIconName, LessonNode, UserState } from '../types/langlen';
import { getAllLessonsForLanguage, getUnitsForLanguage } from '../data/curriculum';
import { LANGUAGES } from '../data/languages';
import { getTodayRecord } from '../lib/storage';
import { Mascot } from '../components/Mascot';

interface LearnViewProps {
  state: UserState;
  onStartLesson: (lesson: LessonNode) => void;
  onStartBlitz: () => void;
}

const ICON_MAP: Record<LessonIconName, React.ComponentType<{ size?: number; strokeWidth?: number }>> = {
  hand: Hand,
  sparkles: Sparkles,
  message: MessageCircle,
  coffee: Coffee,
  utensils: Utensils,
  smile: Smile,
  compass: Compass,
  train: Train,
  clock: Clock,
  home: Home,
  sun: Sun,
  heart: Heart,
  star: Star,
  music: Music,
  globe: Globe,
};

// Gentle Duolingo-style stepping-stone horizontal offsets (in px)
const PATH_OFFSETS = [0, 44, -36, 36, -44, 0];

export const LearnView: React.FC<LearnViewProps> = ({ state, onStartLesson, onStartBlitz }) => {
  const [openGuideId, setOpenGuideId] = useState<string | null>(null);

  const langMeta = LANGUAGES[state.activeLanguage];
  const units = getUnitsForLanguage(state.activeLanguage);
  const allLessons = getAllLessonsForLanguage(state.activeLanguage);
  const today = getTodayRecord(state);

  const goalPct = Math.min(100, Math.round((today.xp / state.dailyGoalXp) * 100));
  const goalComplete = today.xp >= state.dailyGoalXp;

  // Find the first uncompleted lesson as the "current" recommended lesson
  const firstUnfinishedIdx = allLessons.findIndex((l) => !state.completedLessons[l.id]);
  const nextLesson = firstUnfinishedIdx === -1 ? allLessons[0] : allLessons[firstUnfinishedIdx];
  const unlockedUpToIdx = firstUnfinishedIdx === -1 ? allLessons.length - 1 : firstUnfinishedIdx;

  // Ring geometry
  const ringR = 26;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC * (1 - goalPct / 100);

  let globalNodeIdx = 0;

  return (
    <div className="learn-view">
      {/* Minimalist Hero: Daily Goal Ring + Quick Continue */}
      <section className="hero-card" aria-label="Daily progress summary">
        <div className="hero-left">
          <div className="goal-ring-wrap" aria-label={`Daily goal ${today.xp} of ${state.dailyGoalXp} XP`}>
            <svg width="68" height="68" viewBox="0 0 68 68">
              <circle
                cx="34"
                cy="34"
                r={ringR}
                className="ring-track"
                strokeWidth="6"
                fill="none"
              />
              <circle
                cx="34"
                cy="34"
                r={ringR}
                className={`ring-fill ${goalComplete ? 'complete' : ''}`}
                strokeWidth="6"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={ringC}
                strokeDashoffset={ringOffset}
                transform="rotate(-90 34 34)"
              />
            </svg>
            <span className="ring-center-label">{goalPct}%</span>
          </div>

          <div className="hero-copy">
            <div className="hero-eyebrow">
              <span>{langMeta.name}</span>
              <span className="dot-sep">·</span>
              <span>{langMeta.nativeName}</span>
            </div>
            <h1 className="hero-title">
              {goalComplete
                ? 'Daily goal complete!'
                : today.xp > 0
                  ? `${state.dailyGoalXp - today.xp} XP to daily goal`
                  : 'Ready for a 2-minute play?'}
            </h1>
            <div className="hero-meta">
              <span className="meta-pill">
                <Flame size={14} /> {state.currentStreak}d streak
              </span>
              <span className="meta-pill">
                <Shield size={14} /> {state.streakFreezes} freeze
              </span>
              <span className="meta-pill">{today.xp} / {state.dailyGoalXp} XP today</span>
            </div>
          </div>
        </div>

        <div className="hero-actions">
          <button
            type="button"
            className="btn-tactile btn-primary"
            onClick={() => onStartLesson(nextLesson)}
          >
            <Play size={16} fill="currentColor" />
            <span>{firstUnfinishedIdx === -1 ? 'Replay Lesson' : 'Continue'}</span>
          </button>
          <button type="button" className="btn-tactile btn-ghost" onClick={onStartBlitz}>
            <Zap size={16} />
            <span>Word Blitz</span>
          </button>
        </div>
      </section>

      {/* Winding Learning Path */}
      <div className="units-stack">
        {units.map((unit) => {
          const completedInUnit = unit.lessons.filter(
            (l) => Boolean(state.completedLessons[l.id]),
          ).length;
          const isGuideOpen = openGuideId === unit.id;

          return (
            <section key={unit.id} className={`unit-section accent-${unit.accent}`}>
              <div className="unit-header">
                <div className="unit-header-main">
                  <span className="unit-kicker">
                    Unit {unit.order} · {completedInUnit}/{unit.lessons.length} done
                  </span>
                  <h2 className="unit-title">{unit.title}</h2>
                  <p className="unit-subtitle">{unit.subtitle}</p>
                </div>
                <button
                  type="button"
                  className={`guide-btn ${isGuideOpen ? 'open' : ''}`}
                  onClick={() => setOpenGuideId(isGuideOpen ? null : unit.id)}
                  aria-expanded={isGuideOpen}
                >
                  <BookOpen size={15} />
                  <span>Tip</span>
                </button>
              </div>

              {isGuideOpen && (
                <div className="unit-tip-box" role="note">
                  <Mascot mood="happy" size={40} />
                  <p>{unit.guideTip}</p>
                </div>
              )}

              <div className="path-rail">
                {unit.lessons.map((lesson) => {
                  const idx = globalNodeIdx;
                  globalNodeIdx += 1;
                  const completion = state.completedLessons[lesson.id];
                  const isCurrent = idx === unlockedUpToIdx && !completion;
                  const isUnlocked = idx <= unlockedUpToIdx + 1 || Boolean(completion);
                  const offset = PATH_OFFSETS[idx % PATH_OFFSETS.length];
                  const Icon = ICON_MAP[lesson.icon] ?? Sparkles;

                  return (
                    <div
                      key={lesson.id}
                      className="path-row"
                      style={{ transform: `translateX(${offset}px)` }}
                    >
                      {isCurrent && (
                        <div className="path-mascot-float" aria-hidden="true">
                          <Mascot mood="idle" size={56} />
                        </div>
                      )}

                      <div className="node-bundle">
                        {isCurrent && <span className="start-pill">START</span>}
                        <button
                          type="button"
                          className={`lesson-node ${
                            completion ? 'done' : isCurrent ? 'current' : isUnlocked ? 'open' : 'locked'
                          }`}
                          disabled={!isUnlocked}
                          onClick={() => onStartLesson(lesson)}
                          aria-label={`${lesson.title} — ${
                            completion
                              ? `Completed with ${completion.stars} stars`
                              : isUnlocked
                                ? 'Start lesson'
                                : 'Complete earlier lessons to unlock'
                          }`}
                        >
                          {!isUnlocked ? (
                            <Lock size={22} />
                          ) : completion ? (
                            <Check size={26} strokeWidth={3} />
                          ) : (
                            <Icon size={24} strokeWidth={2.3} />
                          )}
                        </button>

                        <div className="node-caption">
                          <span className="node-title">{lesson.title}</span>
                          {completion ? (
                            <span className="node-stars" aria-label={`${completion.stars} of 3 stars`}>
                              {[1, 2, 3].map((s) => (
                                <Star
                                  key={s}
                                  size={12}
                                  className={s <= completion.stars ? 'star-filled' : 'star-empty'}
                                  fill={s <= completion.stars ? 'currentColor' : 'none'}
                                />
                              ))}
                            </span>
                          ) : (
                            <span className="node-xp">+{lesson.xpReward} XP</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
