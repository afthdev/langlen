import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  MapPin,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type { StoryBeat, StoryChoiceBeat, StoryEpisode } from '../types/langlen';
import {
  playCelebrateSound,
  playCorrectSound,
  playTapSound,
  playWrongSound,
  speakPhrase,
} from '../lib/audio';
import { Mascot } from '../components/Mascot';
import { StoryPostcardArtwork } from '../components/SceneArtwork';

interface StoryPlayerProps {
  episode: StoryEpisode;
  soundEnabled: boolean;
  showRomaji: boolean;
  onToggleRomaji: () => void;
  onComplete: (result: { xpEarned: number; accuracy: number }) => void;
  onExit: () => void;
}

export const StoryPlayer: React.FC<StoryPlayerProps> = ({
  episode,
  soundEnabled,
  showRomaji,
  onToggleRomaji,
  onComplete,
  onExit,
}) => {
  const [revealedCount, setRevealedCount] = useState(1);
  const [solvedChoices, setSolvedChoices] = useState<Record<string, boolean>>({});
  const [wrongOptByBeat, setWrongOptByBeat] = useState<Record<string, string | null>>({});
  const [mistakes, setMistakes] = useState(0);
  const [finished, setFinished] = useState(false);

  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);

  const visibleBeats = episode.beats.slice(0, revealedCount);
  const activeBeat: StoryBeat | undefined = episode.beats[revealedCount - 1];
  const isWaitingForChoice =
    activeBeat?.kind === 'choice' && !solvedChoices[activeBeat.id];

  const totalChoices = episode.beats.filter((b) => b.kind === 'choice').length;
  const progressPct = finished
    ? 100
    : Math.round((revealedCount / episode.beats.length) * 100);

  // Auto-speak newly revealed dialogue lines and scroll smoothly
  useEffect(() => {
    if (!activeBeat || finished) return;
    if (activeBeat.kind === 'line' && activeBeat.speakText) {
      speakPhrase(activeBeat.speakText, episode.language, { enabled: soundEnabled });
    }
    if (typeof bottomAnchorRef.current?.scrollIntoView === 'function') {
      bottomAnchorRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [revealedCount, activeBeat, episode.language, finished, soundEnabled]);

  const handleAdvance = () => {
    playTapSound(soundEnabled);
    if (revealedCount < episode.beats.length) {
      setRevealedCount((c) => c + 1);
    } else {
      const accuracy =
        totalChoices > 0
          ? Math.max(60, Math.round(((totalChoices - Math.min(mistakes, totalChoices)) / totalChoices) * 100))
          : 100;
      setFinished(true);
      playCelebrateSound(soundEnabled);
      onComplete({ xpEarned: episode.xpReward, accuracy });
    }
  };

  const handlePickChoice = (beat: StoryChoiceBeat, optionId: string) => {
    if (solvedChoices[beat.id]) return;

    if (optionId === beat.correctOptionId) {
      playCorrectSound(soundEnabled, 2);
      speakPhrase(beat.replyText, episode.language, { enabled: soundEnabled });
      setSolvedChoices((prev) => ({ ...prev, [beat.id]: true }));
      setWrongOptByBeat((prev) => ({ ...prev, [beat.id]: null }));
    } else {
      playWrongSound(soundEnabled);
      setMistakes((m) => m + 1);
      setWrongOptByBeat((prev) => ({ ...prev, [beat.id]: optionId }));
    }
  };

  if (finished) {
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

          <Mascot mood="cheer" size={92} className="mascot-bounce" />
          <span className="pill-soft">
            <BookOpen size={13} /> Chapter {episode.chapter} Complete
          </span>
          <h1 className="celebration-title">{episode.title}</h1>
          <p className="celebration-sub">
            Great storytelling! You unlocked real conversational flow in {episode.setting}.
          </p>

          <div className="summary-grid">
            <div className="summary-tile tile-xp">
              <span className="summary-label">Story XP</span>
              <strong className="summary-value">+{episode.xpReward}</strong>
            </div>
            <div className="summary-tile">
              <span className="summary-label">Bonus Gems</span>
              <strong className="summary-value">+12</strong>
            </div>
            <div className="summary-tile tile-combo">
              <span className="summary-label">Chapter</span>
              <strong className="summary-value">#{episode.chapter}</strong>
            </div>
          </div>

          <button type="button" className="btn-tactile btn-primary btn-full" onClick={onExit}>
            <span>Back to Campaign</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="lesson-shell">
      <header className="lesson-topbar">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="Exit story">
          <X size={20} />
        </button>

        <div className="lesson-progress-track">
          <div className="lesson-progress-fill" style={{ width: `${Math.max(10, progressPct)}%` }} />
        </div>

        <div className="lesson-topbar-right">
          {episode.language === 'ja' && (
            <button
              type="button"
              className={`romaji-toggle ${showRomaji ? 'on' : ''}`}
              onClick={onToggleRomaji}
            >
              Romaji {showRomaji ? 'ON' : 'OFF'}
            </button>
          )}
        </div>
      </header>

      <main className="story-stage">
        <div className="story-header-card story-header-illustrated">
          <div className="story-header-art" aria-hidden="true">
            <StoryPostcardArtwork storyId={episode.id} />
          </div>
          <div className="story-header-copy">
            <span className="story-setting">
              <MapPin size={13} /> Chapter {episode.chapter} · {episode.setting}
            </span>
            <h1>{episode.title}</h1>
          </div>
        </div>

        <div className="story-feed">
          {visibleBeats.map((beat) => {
            if (beat.kind === 'narrator') {
              return (
                <div key={beat.id} className="story-narrator-card story-beat-enter">
                  <span className="narrator-tag">{beat.translation}</span>
                  <p>{beat.text}</p>
                </div>
              );
            }

            if (beat.kind === 'line') {
              return (
                <div
                  key={beat.id}
                  className={`story-line-row story-beat-enter ${beat.side === 'right' ? 'right' : 'left'}`}
                >
                  <div className="story-bubble">
                    <div className="chat-speaker-row">
                      <span className="chat-speaker">{beat.speaker}</span>
                      {beat.speakText && (
                        <button
                          type="button"
                          className="audio-mini-btn"
                          onClick={() =>
                            speakPhrase(beat.speakText!, episode.language, { enabled: true })
                          }
                          aria-label={`Play ${beat.speaker} line`}
                        >
                          <Volume2 size={14} />
                        </button>
                      )}
                    </div>
                    <p className="story-bubble-text">{beat.text}</p>
                    {beat.reading && (episode.language !== 'ja' || showRomaji) && (
                      <p className="story-bubble-reading">{beat.reading}</p>
                    )}
                    <p className="story-bubble-trans">{beat.translation}</p>
                  </div>
                </div>
              );
            }

            if (beat.kind !== 'choice') {
              return null;
            }

            // Choice Beat
            const isSolved = Boolean(solvedChoices[beat.id]);
            const wrongId = wrongOptByBeat[beat.id];

            return (
              <div key={beat.id} className="story-choice-block">
                <div className="story-choice-prompt">
                  <Sparkles size={14} />
                  <span>{beat.prompt}</span>
                </div>

                {!isSolved ? (
                  <div className="options-stack">
                    {beat.options.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`option-card ${wrongId === opt.id ? 'wrong' : ''}`}
                        onClick={() => handlePickChoice(beat, opt.id)}
                      >
                        <span className="option-text">
                          <span className="option-label">{opt.label}</span>
                          {opt.sublabel && (episode.language !== 'ja' || showRomaji) && (
                            <span className="option-sublabel">{opt.sublabel}</span>
                          )}
                        </span>
                      </button>
                    ))}
                    {wrongId && (
                      <p className="story-try-again">Almost! Try the other response to continue.</p>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="story-line-row right">
                      <div className="story-bubble reply">
                        <div className="chat-speaker-row">
                          <span className="chat-speaker">{beat.replySpeaker}</span>
                          <button
                            type="button"
                            className="audio-mini-btn"
                            onClick={() =>
                              speakPhrase(beat.replyText, episode.language, { enabled: true })
                            }
                            aria-label="Replay your line"
                          >
                            <Volume2 size={14} />
                          </button>
                        </div>
                        <p className="story-bubble-text">{beat.replyText}</p>
                        {beat.replyReading && (episode.language !== 'ja' || showRomaji) && (
                          <p className="story-bubble-reading">{beat.replyReading}</p>
                        )}
                        <p className="story-bubble-trans">{beat.replyTranslation}</p>
                      </div>
                    </div>
                    <div className="story-tip-inline">
                      <CheckCircle2 size={15} />
                      <span>{beat.tip}</span>
                    </div>
                  </>
                )}
              </div>
            );
          })}
          <div ref={bottomAnchorRef} />
        </div>
      </main>

      <footer className="lesson-footer">
        <div className="lesson-footer-inner">
          <div className="footer-hint-text">
            <span>
              Beat {revealedCount} of {episode.beats.length}
            </span>
          </div>
          <button
            type="button"
            className="btn-tactile btn-primary"
            disabled={isWaitingForChoice}
            onClick={handleAdvance}
          >
            <span>
              {revealedCount >= episode.beats.length ? 'Finish Chapter' : 'Continue'}
            </span>
            <ArrowRight size={16} />
          </button>
        </div>
      </footer>
    </div>
  );
};
