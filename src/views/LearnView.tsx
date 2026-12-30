import React, { useState } from 'react';
import {
  ArrowRight,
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
import type { LessonIconName, LessonNode, MasteryStage, StoryEpisode, UserState } from '../types/langlen';
import { getAllLessonsForLanguage, getUnitsForLanguage } from '../data/curriculum';
import { LANGUAGES, STAGE_META } from '../data/languages';
import { getStoriesForLanguage } from '../data/stories';
import { getTodayRecord } from '../lib/storage';
import { InteractiveMascot, Mascot } from '../components/Mascot';
import { FootprintTrail, type FootprintTrailState } from '../components/FootprintTrail';
import { HeroPanoramaArtwork, UnitArtwork } from '../components/SceneArtwork';

interface LearnViewProps {
  state: UserState;
  onStartLesson: (lesson: LessonNode) => void;
  onStartBlitz: () => void;
  onStartStory: (episode: StoryEpisode) => void;
  onGoToPractice: () => void;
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

const PATH_OFFSETS = [0, 44, -36, 36, -44, 0];
const STAGES_ORDER: MasteryStage[] = ['zero', 'explorer', 'converser', 'hero'];

export const LearnView: React.FC<LearnViewProps> = ({
  state,
  onStartLesson,
  onStartBlitz,
  onStartStory,
  onGoToPractice,
}) => {
  const [openGuideId, setOpenGuideId] = useState<string | null>(null);

  const langMeta = LANGUAGES[state.activeLanguage];
  const units = getUnitsForLanguage(state.activeLanguage);
  const allLessons = getAllLessonsForLanguage(state.activeLanguage);
  const stories = getStoriesForLanguage(state.activeLanguage);
  const today = getTodayRecord(state);

  const goalPct = Math.min(100, Math.round((today.xp / state.dailyGoalXp) * 100));
  const goalComplete = today.xp >= state.dailyGoalXp;

  const firstUnfinishedIdx = allLessons.findIndex((l) => !state.completedLessons[l.id]);
  const nextLesson = firstUnfinishedIdx === -1 ? allLessons[0] : allLessons[firstUnfinishedIdx];
  const unlockedUpToIdx = firstUnfinishedIdx === -1 ? allLessons.length - 1 : firstUnfinishedIdx;

  // Next uncompleted story chapter
  const nextStory = stories.find((s) => !state.completedStories[s.id]) ?? stories[0];

  // Determine current Zero -> Hero stage
  const currentStage: MasteryStage = (() => {
    const unitForNext = units.find((u) => u.id === nextLesson.unitId);
    if (firstUnfinishedIdx === -1) return 'hero';
    return unitForNext?.stage ?? 'zero';
  })();
  const currentStageOrder = STAGE_META[currentStage].order;

  const ringR = 26;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC * (1 - goalPct / 100);

  let globalNodeIdx = 0;
  let lastRenderedStage: MasteryStage | null = null;

  return (
    <div className="learn-view">
      {/* Illustrated Editorial Hero: Cultural Panorama + Interactive Lenny + Daily Goal */}
      <section className="hero-card hero-card-illustrated" aria-label="Daily progress summary">
        <div className="hero-top-grid">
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
                <span>Zero to Hero</span>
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

          <div className="hero-visual-stage">
            <HeroPanoramaArtwork language={state.activeLanguage} />
            <div className="hero-mascot-dock">
              <InteractiveMascot
                language={state.activeLanguage}
                soundEnabled={state.settings.soundEnabled}
                size={68}
              />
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

      {/* Zero -> Hero Milestone Stepper */}
      <section className="roadmap-strip" aria-label="Zero to Hero mastery roadmap">
        <div className="roadmap-steps">
          {STAGES_ORDER.map((stageKey) => {
            const meta = STAGE_META[stageKey];
            const isPast = meta.order < currentStageOrder || firstUnfinishedIdx === -1;
            const isNow = meta.order === currentStageOrder && firstUnfinishedIdx !== -1;
            return (
              <div
                key={stageKey}
                className={`roadmap-step ${isNow ? 'now' : ''} ${isPast ? 'past' : ''}`}
              >
                <span className="roadmap-dot">
                  {isPast ? <Check size={12} strokeWidth={3} /> : meta.order}
                </span>
                <span className="roadmap-label">{meta.shortLabel}</span>
              </div>
            );
          })}
        </div>

        <div className="roadmap-shortcuts">
          {state.activeLanguage === 'ja' && (
            <button type="button" className="shortcut-pill" onClick={onGoToPractice}>
              <span>あ / ア Kana Alphabets</span>
              <ArrowRight size={13} />
            </button>
          )}
          {nextStory && (
            <button
              type="button"
              className="shortcut-pill story-shortcut"
              onClick={() => onStartStory(nextStory)}
            >
              <BookOpen size={13} />
              <span>
                Story Ch.{nextStory.chapter}: {nextStory.title}
              </span>
              <ArrowRight size={13} />
            </button>
          )}
        </div>
      </section>

      {/* Winding Learning Path grouped with Zero -> Hero Stage Dividers */}
      <div className="units-stack">
        {units.map((unit, unitIndex) => {
          const completedInUnit = unit.lessons.filter(
            (l) => Boolean(state.completedLessons[l.id]),
          ).length;
          const isGuideOpen = openGuideId === unit.id;
          const showStageDivider = lastRenderedStage !== unit.stage;
          lastRenderedStage = unit.stage;
          const stageMeta = STAGE_META[unit.stage];

          const unitNodes = unit.lessons.map((lesson) => {
            const idx = globalNodeIdx;
            globalNodeIdx += 1;
            const completion = state.completedLessons[lesson.id];
            const isCurrent = idx === unlockedUpToIdx && !completion;
            const isUnlocked = idx <= unlockedUpToIdx + 1 || Boolean(completion);
            const offset = PATH_OFFSETS[idx % PATH_OFFSETS.length];
            return { lesson, idx, completion, isCurrent, isUnlocked, offset };
          });

          const firstNode = unitNodes[0];
          const lastNode = unitNodes[unitNodes.length - 1];
          const hasNextUnit = unitIndex < units.length - 1;

          const entryTrailState: FootprintTrailState = firstNode?.completion
            ? 'done'
            : firstNode && (firstNode.isCurrent || firstNode.isUnlocked)
              ? 'active'
              : 'locked';

          const exitTrailState: FootprintTrailState = lastNode?.completion
            ? 'done'
            : lastNode && lastNode.idx + 1 <= unlockedUpToIdx + 1
              ? 'active'
              : 'locked';

          return (
            <React.Fragment key={unit.id}>
              {showStageDivider && (
                <div className="stage-divider">
                  <span className="stage-divider-badge">{stageMeta.label}</span>
                  <span className="stage-divider-sub">{stageMeta.subtitle}</span>
                </div>
              )}

              <section className={`unit-section accent-${unit.accent}`}>
                <div className="unit-header">
                  <div className="unit-art-badge" aria-hidden="true">
                    <UnitArtwork unitId={unit.id} />
                  </div>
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
                    <Mascot mood="happy" size={44} />
                    <p>{unit.guideTip}</p>
                  </div>
                )}

                <div className="path-rail">
                  {firstNode && (
                    <FootprintTrail
                      variant="entry"
                      fromOffset={Math.round(firstNode.offset * 0.35)}
                      toOffset={firstNode.offset}
                      state={entryTrailState}
                      startSide={unitIndex % 2 === 0 ? 1 : -1}
                    />
                  )}

                  {unitNodes.map((node, nodeIdx) => {
                    const { lesson, idx, completion, isCurrent, isUnlocked, offset } = node;
                    const Icon = ICON_MAP[lesson.icon] ?? Sparkles;
                    const nextNode = unitNodes[nodeIdx + 1];
                    const stepTrailState: FootprintTrailState =
                      completion && nextNode?.completion
                        ? 'done'
                        : completion || nextNode?.isCurrent || nextNode?.isUnlocked
                          ? 'active'
                          : 'locked';

                    return (
                      <React.Fragment key={lesson.id}>
                        <div
                          className={`path-row ${isCurrent ? 'has-start-pill' : ''}`}
                          style={{ '--node-offset': `${offset}px` } as React.CSSProperties}
                        >
                          {isCurrent && (
                            <div
                              className={`path-mascot-float ${offset < 0 ? 'dock-right' : 'dock-left'}`}
                              aria-hidden="true"
                            >
                              <Mascot mood="idle" size={58} />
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

                        {nextNode && (
                          <FootprintTrail
                            variant="step"
                            fromOffset={offset}
                            toOffset={nextNode.offset}
                            state={stepTrailState}
                            startSide={idx % 2 === 0 ? 1 : -1}
                          />
                        )}
                      </React.Fragment>
                    );
                  })}

                  {lastNode && hasNextUnit && (
                    <FootprintTrail
                      variant="exit"
                      fromOffset={lastNode.offset}
                      toOffset={Math.round(lastNode.offset * 0.4)}
                      state={exitTrailState}
                      startSide={lastNode.idx % 2 === 0 ? -1 : 1}
                    />
                  )}
                </div>
              </section>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
