import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Flame,
  Gem,
  Heart,
  RotateCcw,
  Sparkles,
  Star,
  Turtle,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import type { Exercise, LessonNode, MatchPair } from '../types/langlen';
import {
  playCelebrateSound,
  playCorrectSound,
  playTapSound,
  playWrongSound,
  speakPhrase,
} from '../lib/audio';
import { Mascot } from '../components/Mascot';

interface LessonPlayerProps {
  lesson: LessonNode;
  mode: 'lesson' | 'blitz' | 'hearts';
  hearts: number;
  gems: number;
  soundEnabled: boolean;
  showRomaji: boolean;
  onToggleRomaji: () => void;
  onLoseHeart: () => void;
  onBuyHeartRefill: () => void;
  onStartHeartRescue: () => void;
  onComplete: (result: {
    xpEarned: number;
    accuracy: number;
    bestCombo: number;
    minutesSpent: number;
  }) => void;
  onExit: () => void;
}

interface TileToken {
  uid: string;
  text: string;
}

function deterministicShuffle<T>(arr: T[], seedStr: string): T[] {
  const copy = [...arr];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = copy.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lesson,
  mode,
  hearts,
  gems,
  soundEnabled,
  showRomaji,
  onToggleRomaji,
  onLoseHeart,
  onBuyHeartRefill,
  onStartHeartRescue,
  onComplete,
  onExit,
}) => {
  const [queue, setQueue] = useState<Exercise[]>(() => lesson.exercises);
  const [stepIdx, setStepIdx] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [feedback, setFeedback] = useState<{ status: 'correct' | 'wrong'; tip: string; correctAnswer?: string } | null>(null);
  const [finished, setFinished] = useState(false);

  // Per-exercise interaction state
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [placedTiles, setPlacedTiles] = useState<TileToken[]>([]);
  const [peekListenText, setPeekListenText] = useState(false);

  // Match exercise state
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [wrongFlashPair, setWrongFlashPair] = useState<{ left: string; right: string } | null>(null);
  const [matchHadMistake, setMatchHadMistake] = useState(false);

  const startedAtRef = useRef(Date.now());
  const missedIdsRef = useRef<Set<string>>(new Set());

  const currentExercise = queue[stepIdx];
  const totalUnique = lesson.exercises.length;
  const progressPct = finished ? 100 : Math.min(98, Math.round((solvedCount / totalUnique) * 100));
  const outOfHearts = mode !== 'hearts' && hearts <= 0 && !finished;

  // Build shuffled tile bank for current TileExercise
  const tileBank = useMemo<TileToken[]>(() => {
    if (!currentExercise || currentExercise.type !== 'tiles') return [];
    const all = [...currentExercise.answerTokens, ...currentExercise.distractorTokens].map(
      (text, idx) => ({
        uid: `${currentExercise.id}-t-${idx}`,
        text,
      }),
    );
    return deterministicShuffle(all, `${currentExercise.id}-${stepIdx}`);
  }, [currentExercise, stepIdx]);

  // Shuffled right column for MatchExercise
  const shuffledRightPairs = useMemo<MatchPair[]>(() => {
    if (!currentExercise || currentExercise.type !== 'match') return [];
    return deterministicShuffle(currentExercise.pairs, `${currentExercise.id}-right-${stepIdx}`);
  }, [currentExercise, stepIdx]);

  // Reset per-question interaction state whenever step changes
  useEffect(() => {
    setSelectedChoiceId(null);
    setPlacedTiles([]);
    setPeekListenText(false);
    setSelectedLeftId(null);
    setMatchedPairIds([]);
    setWrongFlashPair(null);
    setMatchHadMistake(false);
    setFeedback(null);

    if (currentExercise && !finished) {
      if (currentExercise.type === 'listen') {
        speakPhrase(currentExercise.speakText, currentExercise.speakLang, {
          enabled: soundEnabled,
        });
      } else if (
        (currentExercise.type === 'choice' || currentExercise.type === 'dialogue') &&
        currentExercise.speakText &&
        currentExercise.speakLang
      ) {
        speakPhrase(currentExercise.speakText, currentExercise.speakLang, {
          enabled: soundEnabled,
        });
      }
    }
  }, [stepIdx, currentExercise, finished, soundEnabled]);

  const finishLesson = useCallback(
    (finalAttempts: number, finalFirstTry: number, finalBestCombo: number) => {
      const accuracy =
        finalAttempts > 0
          ? Math.max(50, Math.min(100, Math.round((finalFirstTry / totalUnique) * 100)))
          : 100;
      const comboBonus = Math.min(15, finalBestCombo * 2);
      const accuracyBonus = accuracy === 100 ? 10 : accuracy >= 80 ? 5 : 0;
      const xpEarned = lesson.xpReward + comboBonus + accuracyBonus;
      const minutesSpent = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 60_000));

      setFinished(true);
      playCelebrateSound(soundEnabled);
      onComplete({
        xpEarned,
        accuracy,
        bestCombo: finalBestCombo,
        minutesSpent,
      });
    },
    [lesson.xpReward, onComplete, soundEnabled, totalUnique],
  );

  const handleCorrectResult = useCallback(
    (tip: string, countAsFirstTry: boolean) => {
      const nextCombo = combo + 1;
      const nextBestCombo = Math.max(bestCombo, nextCombo);
      const nextAttempts = attempts + 1;
      const isAlreadyMissed = missedIdsRef.current.has(currentExercise.id);
      const nextFirstTry = firstTryCorrect + (countAsFirstTry && !isAlreadyMissed ? 1 : 0);

      setCombo(nextCombo);
      setBestCombo(nextBestCombo);
      setAttempts(nextAttempts);
      setFirstTryCorrect(nextFirstTry);
      setSolvedCount((c) => c + 1);
      setFeedback({ status: 'correct', tip });
      playCorrectSound(soundEnabled, nextCombo);
    },
    [attempts, bestCombo, combo, currentExercise, firstTryCorrect, soundEnabled],
  );

  const handleWrongResult = useCallback(
    (tip: string, correctAnswer: string) => {
      missedIdsRef.current.add(currentExercise.id);
      setCombo(0);
      setAttempts((a) => a + 1);
      setFeedback({ status: 'wrong', tip, correctAnswer });
      playWrongSound(soundEnabled);

      if (mode !== 'hearts') {
        onLoseHeart();
      }
      // Queue this exercise gently at the end for mastery review
      setQueue((prev) => [...prev, currentExercise]);
    },
    [currentExercise, mode, onLoseHeart, soundEnabled],
  );

  const handleCheck = useCallback(() => {
    if (!currentExercise || feedback) return;

    if (
      currentExercise.type === 'choice' ||
      currentExercise.type === 'listen' ||
      currentExercise.type === 'dialogue'
    ) {
      if (!selectedChoiceId) return;
      if (selectedChoiceId === currentExercise.correctOptionId) {
        handleCorrectResult(currentExercise.tip, true);
      } else {
        const rightOpt = currentExercise.options.find(
          (o) => o.id === currentExercise.correctOptionId,
        );
        handleWrongResult(currentExercise.tip, rightOpt?.label ?? '');
      }
      return;
    }

    if (currentExercise.type === 'tiles') {
      if (placedTiles.length === 0) return;
      const built = placedTiles.map((t) => t.text).join(' ');
      const expected = currentExercise.answerTokens.join(' ');
      if (built === expected) {
        if (currentExercise.speakText && currentExercise.speakLang) {
          speakPhrase(currentExercise.speakText, currentExercise.speakLang, {
            enabled: soundEnabled,
          });
        }
        handleCorrectResult(currentExercise.tip, true);
      } else {
        const sep = lesson.language === 'ja' ? '' : ' ';
        handleWrongResult(currentExercise.tip, currentExercise.answerTokens.join(sep));
      }
    }
  }, [
    currentExercise,
    feedback,
    handleCorrectResult,
    handleWrongResult,
    lesson.language,
    placedTiles,
    selectedChoiceId,
    soundEnabled,
  ]);

  const handleContinue = useCallback(() => {
    if (!feedback) return;
    const nextIdx = stepIdx + 1;
    if (nextIdx >= queue.length) {
      finishLesson(attempts, firstTryCorrect, bestCombo);
    } else {
      setStepIdx(nextIdx);
    }
  }, [attempts, bestCombo, feedback, finishLesson, firstTryCorrect, queue.length, stepIdx]);

  // Keyboard ergonomics (1-4 for options, Enter to check/continue when not focused on a control)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finished || outOfHearts || !currentExercise) return;
      if (e.key === 'Enter') {
        const activeEl = document.activeElement;
        if (
          activeEl instanceof HTMLElement &&
          (activeEl.tagName === 'BUTTON' ||
            activeEl.tagName === 'A' ||
            activeEl.tagName === 'INPUT' ||
            activeEl.tagName === 'SELECT' ||
            activeEl.tagName === 'TEXTAREA')
        ) {
          return;
        }
        e.preventDefault();
        if (feedback) {
          handleContinue();
        } else {
          handleCheck();
        }
        return;
      }
      if (
        !feedback &&
        (currentExercise.type === 'choice' ||
          currentExercise.type === 'listen' ||
          currentExercise.type === 'dialogue')
      ) {
        const num = Number(e.key);
        if (num >= 1 && num <= currentExercise.options.length) {
          playTapSound(soundEnabled);
          setSelectedChoiceId(currentExercise.options[num - 1].id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentExercise, feedback, finished, handleCheck, handleContinue, outOfHearts, soundEnabled]);

  const handleMatchLeftClick = (pair: MatchPair) => {
    if (feedback || matchedPairIds.includes(pair.id)) return;
    playTapSound(soundEnabled);
    setSelectedLeftId(pair.id);
    if (currentExercise?.type === 'match' && currentExercise.speakLang) {
      speakPhrase(pair.left, currentExercise.speakLang, { enabled: soundEnabled });
    }
  };

  const handleMatchRightClick = (pair: MatchPair) => {
    if (feedback || !selectedLeftId || matchedPairIds.includes(pair.id)) return;
    if (selectedLeftId === pair.id) {
      const nextMatched = [...matchedPairIds, pair.id];
      setMatchedPairIds(nextMatched);
      setSelectedLeftId(null);
      playCorrectSound(soundEnabled, nextMatched.length);

      if (currentExercise?.type === 'match' && nextMatched.length === currentExercise.pairs.length) {
        handleCorrectResult(currentExercise.tip, !matchHadMistake);
      }
    } else {
      setMatchHadMistake(true);
      setWrongFlashPair({ left: selectedLeftId, right: pair.id });
      playWrongSound(soundEnabled);
      setTimeout(() => {
        setWrongFlashPair(null);
        setSelectedLeftId(null);
      }, 420);
    }
  };

  const canCheck =
    !feedback &&
    currentExercise &&
    ((currentExercise.type === 'choice' && Boolean(selectedChoiceId)) ||
      (currentExercise.type === 'listen' && Boolean(selectedChoiceId)) ||
      (currentExercise.type === 'dialogue' && Boolean(selectedChoiceId)) ||
      (currentExercise.type === 'tiles' && placedTiles.length > 0));

  // Celebration summary screen
  if (finished) {
    const accuracy =
      attempts > 0
        ? Math.max(50, Math.min(100, Math.round((firstTryCorrect / totalUnique) * 100)))
        : 100;
    const stars: 1 | 2 | 3 = accuracy >= 95 ? 3 : accuracy >= 75 ? 2 : 1;
    const comboBonus = Math.min(15, bestCombo * 2);
    const accuracyBonus = accuracy === 100 ? 10 : accuracy >= 80 ? 5 : 0;
    const xpEarned = lesson.xpReward + comboBonus + accuracyBonus;

    return (
      <div className="lesson-shell celebration-shell">
        <div className="celebration-card">
          <div className="confetti-dots" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>

          <Mascot mood="cheer" size={96} className="mascot-bounce" />

          <div className="celebration-stars" aria-label={`Earned ${stars} out of 3 stars`}>
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                size={28}
                className={s <= stars ? 'star-filled' : 'star-empty'}
                fill={s <= stars ? 'currentColor' : 'none'}
              />
            ))}
          </div>

          <h1 className="celebration-title">
            {mode === 'hearts'
              ? 'Hearts Restored!'
              : accuracy === 100
                ? 'Flawless Lesson!'
                : 'Lesson Complete!'}
          </h1>
          <p className="celebration-sub">
            {mode === 'hearts'
              ? 'You earned +2 hearts and sharpened your memory.'
              : `You mastered "${lesson.title}" — keep the momentum rolling!`}
          </p>

          <div className="summary-grid">
            <div className="summary-tile tile-xp">
              <span className="summary-label">Total XP</span>
              <strong className="summary-value">+{xpEarned}</strong>
            </div>
            <div className="summary-tile tile-acc">
              <span className="summary-label">Accuracy</span>
              <strong className="summary-value">{accuracy}%</strong>
            </div>
            <div className="summary-tile tile-combo">
              <span className="summary-label">Best Combo</span>
              <strong className="summary-value">{bestCombo}x</strong>
            </div>
          </div>

          <button type="button" className="btn-tactile btn-primary btn-full" onClick={onExit}>
            <span>Continue Journey</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="lesson-shell">
      {/* Top Focus Header */}
      <header className="lesson-topbar">
        <button
          type="button"
          className="icon-btn"
          onClick={onExit}
          aria-label="Leave lesson"
          title="Exit lesson"
        >
          <X size={20} />
        </button>

        <div className="lesson-progress-track" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100}>
          <div
            className={`lesson-progress-fill ${combo >= 3 ? 'combo-hot' : ''}`}
            style={{ width: `${Math.max(6, progressPct)}%` }}
          />
        </div>

        <div className="lesson-topbar-right">
          {combo >= 2 && (
            <span className="combo-pill" aria-live="polite">
              <Flame size={14} /> {combo}x
            </span>
          )}
          {lesson.language === 'ja' && (
            <button
              type="button"
              className={`romaji-toggle ${showRomaji ? 'on' : ''}`}
              onClick={onToggleRomaji}
              title="Toggle Romaji pronunciation hints"
            >
              Romaji {showRomaji ? 'ON' : 'OFF'}
            </button>
          )}
          <span className="lesson-hearts" aria-label={`${hearts} hearts left`}>
            <Heart size={16} fill="currentColor" />
            <span>{mode === 'hearts' ? '∞' : hearts}</span>
          </span>
        </div>
      </header>

      {/* Out of Hearts Gentle Rescue */}
      {outOfHearts ? (
        <main className="lesson-stage rescue-stage">
          <Mascot mood="encourage" size={84} />
          <h2>Out of hearts — no stress!</h2>
          <p className="rescue-copy">
            Mistakes are how brains wire new languages. Refill your hearts for free with a quick
            warm-up round, or top up instantly with gems.
          </p>
          <div className="rescue-actions">
            <button
              type="button"
              className="btn-tactile btn-primary btn-full"
              onClick={onStartHeartRescue}
            >
              <Heart size={16} fill="currentColor" />
              <span>Practice to Earn +2 Hearts (Free)</span>
            </button>
            <button
              type="button"
              className="btn-tactile btn-ghost btn-full"
              disabled={gems < 40}
              onClick={onBuyHeartRefill}
            >
              <Gem size={16} />
              <span>Refill All Hearts (40 Gems)</span>
            </button>
            <button type="button" className="text-link-btn" onClick={onExit}>
              Back to Path
            </button>
          </div>
        </main>
      ) : (
        <>
          <main className="lesson-stage">
            {currentExercise && (
              <div className="exercise-card" key={`${currentExercise.id}-${stepIdx}`}>
                <div className="exercise-eyebrow">
                  <Sparkles size={14} />
                  <span>{currentExercise.promptLabel}</span>
                </div>

                {/* CHOICE EXERCISE */}
                {currentExercise.type === 'choice' && (
                  <div className="ex-choice">
                    <div className="prompt-bubble">
                      {currentExercise.speakText && currentExercise.speakLang && (
                        <div className="audio-controls-inline">
                          <button
                            type="button"
                            className="audio-btn"
                            onClick={() =>
                              speakPhrase(currentExercise.speakText!, currentExercise.speakLang!, {
                                enabled: true,
                              })
                            }
                            aria-label="Play pronunciation"
                          >
                            <Volume2 size={18} />
                          </button>
                          <button
                            type="button"
                            className="audio-btn slow"
                            onClick={() =>
                              speakPhrase(currentExercise.speakText!, currentExercise.speakLang!, {
                                slow: true,
                                enabled: true,
                              })
                            }
                            aria-label="Play slow pronunciation"
                            title="Slow speed"
                          >
                            <Turtle size={16} />
                          </button>
                        </div>
                      )}
                      <div>
                        <p className="prompt-main">{currentExercise.promptText}</p>
                        {currentExercise.promptReading &&
                          (lesson.language !== 'ja' || showRomaji) && (
                            <p className="prompt-reading">{currentExercise.promptReading}</p>
                          )}
                      </div>
                    </div>

                    <div className="options-grid">
                      {currentExercise.options.map((opt, idx) => {
                        const isSelected = selectedChoiceId === opt.id;
                        const isRight =
                          Boolean(feedback) && opt.id === currentExercise.correctOptionId;
                        const isWrongPick =
                          feedback?.status === 'wrong' && isSelected && !isRight;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={Boolean(feedback)}
                            className={`option-card ${isSelected ? 'selected' : ''} ${
                              isRight ? 'correct' : ''
                            } ${isWrongPick ? 'wrong' : ''}`}
                            onClick={() => {
                              playTapSound(soundEnabled);
                              setSelectedChoiceId(opt.id);
                            }}
                          >
                            <span className="option-key">{opt.badge ?? idx + 1}</span>
                            <span className="option-text">
                              <span className="option-label">{opt.label}</span>
                              {opt.sublabel && (lesson.language !== 'ja' || showRomaji) && (
                                <span className="option-sublabel">{opt.sublabel}</span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* LISTEN EXERCISE */}
                {currentExercise.type === 'listen' && (
                  <div className="ex-listen">
                    <div className="listen-deck">
                      <button
                        type="button"
                        className="listen-orb"
                        onClick={() =>
                          speakPhrase(currentExercise.speakText, currentExercise.speakLang, {
                            enabled: true,
                          })
                        }
                        aria-label="Play spoken phrase"
                      >
                        <Volume2 size={30} />
                      </button>
                      <button
                        type="button"
                        className="listen-slow-pill"
                        onClick={() =>
                          speakPhrase(currentExercise.speakText, currentExercise.speakLang, {
                            slow: true,
                            enabled: true,
                          })
                        }
                      >
                        <Turtle size={16} />
                        <span>Slow</span>
                      </button>
                      <button
                        type="button"
                        className="listen-slow-pill"
                        onClick={() => setPeekListenText((p) => !p)}
                      >
                        <Eye size={15} />
                        <span>{peekListenText ? 'Hide text' : 'Peek text'}</span>
                      </button>
                    </div>

                    {peekListenText && (
                      <div className="listen-peek-chip">
                        <strong>{currentExercise.visualHint}</strong>
                        {currentExercise.visualReading &&
                          (lesson.language !== 'ja' || showRomaji) && (
                            <span>{currentExercise.visualReading}</span>
                          )}
                      </div>
                    )}

                    <div className="options-grid">
                      {currentExercise.options.map((opt, idx) => {
                        const isSelected = selectedChoiceId === opt.id;
                        const isRight =
                          Boolean(feedback) && opt.id === currentExercise.correctOptionId;
                        const isWrongPick =
                          feedback?.status === 'wrong' && isSelected && !isRight;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={Boolean(feedback)}
                            className={`option-card ${isSelected ? 'selected' : ''} ${
                              isRight ? 'correct' : ''
                            } ${isWrongPick ? 'wrong' : ''}`}
                            onClick={() => {
                              playTapSound(soundEnabled);
                              setSelectedChoiceId(opt.id);
                            }}
                          >
                            <span className="option-key">{opt.badge ?? idx + 1}</span>
                            <span className="option-label">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* DIALOGUE EXERCISE */}
                {currentExercise.type === 'dialogue' && (
                  <div className="ex-dialogue">
                    <div className="chat-bubble-row">
                      <Mascot mood="happy" size={50} />
                      <div className="chat-bubble">
                        <div className="chat-speaker-row">
                          <span className="chat-speaker">{currentExercise.speakerName}</span>
                          <button
                            type="button"
                            className="audio-mini-btn"
                            onClick={() =>
                              speakPhrase(currentExercise.speakText, currentExercise.speakLang, {
                                enabled: true,
                              })
                            }
                            aria-label="Replay dialogue line"
                          >
                            <Volume2 size={14} />
                          </button>
                        </div>
                        <p className="chat-line">{currentExercise.speakerLine}</p>
                        {currentExercise.speakerReading &&
                          (lesson.language !== 'ja' || showRomaji) && (
                            <p className="chat-reading">{currentExercise.speakerReading}</p>
                          )}
                        <p className="chat-trans">{currentExercise.speakerTranslation}</p>
                      </div>
                    </div>

                    <p className="dialogue-reply-label">{currentExercise.replyPrompt}</p>

                    <div className="options-stack">
                      {currentExercise.options.map((opt, idx) => {
                        const isSelected = selectedChoiceId === opt.id;
                        const isRight =
                          Boolean(feedback) && opt.id === currentExercise.correctOptionId;
                        const isWrongPick =
                          feedback?.status === 'wrong' && isSelected && !isRight;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={Boolean(feedback)}
                            className={`option-card ${isSelected ? 'selected' : ''} ${
                              isRight ? 'correct' : ''
                            } ${isWrongPick ? 'wrong' : ''}`}
                            onClick={() => {
                              playTapSound(soundEnabled);
                              setSelectedChoiceId(opt.id);
                            }}
                          >
                            <span className="option-key">{idx + 1}</span>
                            <span className="option-text">
                              <span className="option-label">{opt.label}</span>
                              {opt.sublabel && (lesson.language !== 'ja' || showRomaji) && (
                                <span className="option-sublabel">{opt.sublabel}</span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* SENTENCE TILE BUILDER */}
                {currentExercise.type === 'tiles' && (
                  <div className="ex-tiles">
                    <div className="prompt-bubble">
                      {currentExercise.speakText && currentExercise.speakLang && (
                        <button
                          type="button"
                          className="audio-btn"
                          onClick={() =>
                            speakPhrase(currentExercise.speakText!, currentExercise.speakLang!, {
                              enabled: true,
                            })
                          }
                          aria-label="Hear target sentence"
                        >
                          <Volume2 size={18} />
                        </button>
                      )}
                      <div>
                        <p className="prompt-main">{currentExercise.promptText}</p>
                      </div>
                    </div>

                    <div className="tile-answer-tray" aria-label="Selected words">
                      {placedTiles.length === 0 ? (
                        <span className="tray-placeholder">Tap the word tiles below in order</span>
                      ) : (
                        placedTiles.map((tile) => (
                          <button
                            key={tile.uid}
                            type="button"
                            disabled={Boolean(feedback)}
                            className="word-tile placed"
                            onClick={() => {
                              playTapSound(soundEnabled);
                              setPlacedTiles((prev) => prev.filter((t) => t.uid !== tile.uid));
                            }}
                          >
                            <span>{tile.text}</span>
                            {showRomaji && currentExercise.tokenReadings?.[tile.text] && (
                              <span className="tile-sub">
                                {currentExercise.tokenReadings[tile.text]}
                              </span>
                            )}
                          </button>
                        ))
                      )}
                    </div>

                    {placedTiles.length > 0 && !feedback && (
                      <div className="tray-actions">
                        <button
                          type="button"
                          className="text-link-btn"
                          onClick={() => setPlacedTiles([])}
                        >
                          <RotateCcw size={13} /> Clear tiles
                        </button>
                      </div>
                    )}

                    <div className="tile-bank" aria-label="Word bank">
                      {tileBank.map((tile) => {
                        const used = placedTiles.some((p) => p.uid === tile.uid);
                        return (
                          <button
                            key={tile.uid}
                            type="button"
                            disabled={used || Boolean(feedback)}
                            className={`word-tile ${used ? 'used' : ''}`}
                            onClick={() => {
                              playTapSound(soundEnabled);
                              if (lesson.language === 'ja') {
                                speakPhrase(tile.text, 'ja', { enabled: soundEnabled });
                              }
                              setPlacedTiles((prev) => [...prev, tile]);
                            }}
                          >
                            <span>{tile.text}</span>
                            {showRomaji && currentExercise.tokenReadings?.[tile.text] && (
                              <span className="tile-sub">
                                {currentExercise.tokenReadings[tile.text]}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* MATCH PAIRS EXERCISE */}
                {currentExercise.type === 'match' && (
                  <div className="ex-match">
                    <p className="match-helper">
                      Tap a word on the left, then its matching meaning on the right.
                    </p>
                    <div className="match-columns">
                      <div className="match-col">
                        {currentExercise.pairs.map((pair) => {
                          const isMatched = matchedPairIds.includes(pair.id);
                          const isSelected = selectedLeftId === pair.id;
                          const isWrong = wrongFlashPair?.left === pair.id;
                          return (
                            <button
                              key={`l-${pair.id}`}
                              type="button"
                              disabled={isMatched}
                              className={`match-card ${isSelected ? 'selected' : ''} ${
                                isMatched ? 'matched' : ''
                              } ${isWrong ? 'wrong' : ''}`}
                              onClick={() => handleMatchLeftClick(pair)}
                            >
                              <span className="match-main">{pair.left}</span>
                              {pair.leftSub && (lesson.language !== 'ja' || showRomaji) && (
                                <span className="match-sub">{pair.leftSub}</span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <div className="match-col">
                        {shuffledRightPairs.map((pair) => {
                          const isMatched = matchedPairIds.includes(pair.id);
                          const isWrong = wrongFlashPair?.right === pair.id;
                          return (
                            <button
                              key={`r-${pair.id}`}
                              type="button"
                              disabled={isMatched || !selectedLeftId}
                              className={`match-card ${isMatched ? 'matched' : ''} ${
                                isWrong ? 'wrong' : ''
                              }`}
                              onClick={() => handleMatchRightClick(pair)}
                            >
                              <span className="match-main">{pair.right}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </main>

          {/* Bottom Check / Feedback Drawer */}
          <footer
            className={`lesson-footer ${
              feedback?.status === 'correct'
                ? 'is-correct'
                : feedback?.status === 'wrong'
                  ? 'is-wrong'
                  : ''
            }`}
          >
            <div className="lesson-footer-inner">
              {feedback ? (
                <>
                  <div className="feedback-with-mascot">
                    <Mascot
                      mood={
                        feedback.status === 'wrong'
                          ? 'encourage'
                          : combo >= 2
                            ? 'cheer'
                            : 'happy'
                      }
                      size={48}
                      className="feedback-mascot-pop"
                    />
                    <div className="feedback-copy">
                      <div className="feedback-headline">
                        {feedback.status === 'correct' ? (
                          <>
                            <CheckCircle2 size={22} />
                            <strong>
                              {combo >= 3 ? `Awesome! ${combo}x Streak!` : 'Spot on!'}
                            </strong>
                            <span className="xp-spark-badge" aria-hidden="true">
                              +{combo >= 3 ? 6 : 4} XP
                            </span>
                          </>
                        ) : (
                          <>
                            <XCircle size={22} />
                            <strong>
                              Not quite — answer: {feedback.correctAnswer}
                            </strong>
                          </>
                        )}
                      </div>
                      <p className="feedback-tip">{feedback.tip}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn-tactile ${
                      feedback.status === 'correct' ? 'btn-primary' : 'btn-danger'
                    }`}
                    onClick={handleContinue}
                  >
                    <span>Continue</span>
                  </button>
                </>
              ) : currentExercise?.type === 'match' ? (
                <div className="match-footer-note">
                  <span>
                    Matched {matchedPairIds.length} of {currentExercise.pairs.length} pairs
                  </span>
                </div>
              ) : (
                <>
                  <div className="footer-hint-text">
                    <span>Press Enter to check</span>
                  </div>
                  <button
                    type="button"
                    className="btn-tactile btn-primary"
                    disabled={!canCheck}
                    onClick={handleCheck}
                  >
                    <span>Check</span>
                  </button>
                </>
              )}
            </div>
          </footer>
        </>
      )}
    </div>
  );
};
