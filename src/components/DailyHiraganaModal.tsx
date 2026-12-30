import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Gem, Sparkles, Volume2, X, XCircle } from 'lucide-react';
import { getDailyHiraganaChallenge } from '../data/languages';
import { toDateKey } from '../lib/date';
import { DAILY_KANA_GEMS, DAILY_KANA_XP } from '../lib/storage';
import { playCelebrateSound, playTapSound, playWrongSound, speakPhrase } from '../lib/audio';
import { Mascot } from './Mascot';

interface DailyHiraganaModalProps {
  soundEnabled: boolean;
  alreadyClaimedToday?: boolean;
  onResult: (result: { solved: boolean; kana: string; romaji: string }) => void;
  onSkip: () => void;
}

export const DailyHiraganaModal: React.FC<DailyHiraganaModalProps> = ({
  soundEnabled,
  alreadyClaimedToday = false,
  onResult,
  onSkip,
}) => {
  const todayKey = useMemo(() => toDateKey(), []);
  const challenge = useMemo(() => getDailyHiraganaChallenge(todayKey), [todayKey]);

  const [wasAlreadyClaimed] = useState(alreadyClaimedToday);
  const [pickedRomaji, setPickedRomaji] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onSkip]);

  const isCorrect = submitted && pickedRomaji === challenge.target.romaji;

  const handleSelectOption = (romaji: string) => {
    if (submitted) return;
    playTapSound(soundEnabled);
    setPickedRomaji(romaji);
    setSubmitted(true);

    const solved = romaji === challenge.target.romaji;
    if (solved) {
      playCelebrateSound(soundEnabled);
      speakPhrase(challenge.target.hiragana, 'ja', { enabled: soundEnabled });
    } else {
      playWrongSound(soundEnabled);
    }
    onResult({
      solved,
      kana: challenge.target.hiragana,
      romaji: challenge.target.romaji,
    });
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onSkip();
      }}
    >
      <div
        className="modal-card daily-kana-card"
        role="dialog"
        aria-modal="true"
        aria-label="Daily Hiragana Challenge"
      >
        <div className="modal-header">
          <span className="pill-soft">
            <Sparkles size={13} /> Daily Hiragana Spark
          </span>
          <button
            type="button"
            className="icon-btn"
            onClick={onSkip}
            aria-label="Skip daily Hiragana quiz"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body daily-kana-body">
          <div className="daily-kana-top">
            <Mascot mood={submitted ? (isCorrect ? 'cheer' : 'encourage') : 'happy'} size={58} />
            <div className="daily-kana-copy">
              <h2>Guess today&apos;s Hiragana!</h2>
              <p>
                {wasAlreadyClaimed ? (
                  <>Optional warm-up replay · today&apos;s daily bonus is already recorded.</>
                ) : (
                  <>
                    Optional 5-second warm-up · answer right to convert into{' '}
                    <strong>+{DAILY_KANA_XP} XP</strong>!
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="daily-kana-glyph-box">
            <span className="daily-kana-glyph" lang="ja">
              {challenge.target.hiragana}
            </span>
            <button
              type="button"
              className="audio-mini-btn daily-kana-audio"
              onClick={() =>
                speakPhrase(challenge.target.hiragana, 'ja', { enabled: true })
              }
              aria-label="Hear pronunciation hint"
              title="Tap to hear sound"
            >
              <Volume2 size={16} />
            </button>
          </div>

          <div className="daily-kana-options">
            {challenge.options.map((opt) => {
              const isRight = submitted && opt.romaji === challenge.target.romaji;
              const isWrongPick =
                submitted && pickedRomaji === opt.romaji && opt.romaji !== challenge.target.romaji;
              return (
                <button
                  key={opt.romaji}
                  type="button"
                  disabled={submitted}
                  className={`kana-quiz-btn ${isRight ? 'correct' : ''} ${
                    isWrongPick ? 'wrong' : ''
                  }`}
                  onClick={() => handleSelectOption(opt.romaji)}
                >
                  {opt.romaji}
                </button>
              );
            })}
          </div>

          {!submitted ? (
            <button type="button" className="text-link-btn daily-kana-skip" onClick={onSkip}>
              Skip for today
            </button>
          ) : (
            <div className={`daily-kana-feedback ${isCorrect ? 'ok' : 'miss'}`}>
              <div className="daily-kana-fb-head">
                {isCorrect ? (
                  <>
                    <CheckCircle2 size={18} />
                    <strong>
                      {wasAlreadyClaimed ? (
                        <>Spot on! Practice replay complete</>
                      ) : (
                        <>
                          Spot on! +{DAILY_KANA_XP} XP &amp; +{DAILY_KANA_GEMS}{' '}
                          <Gem size={13} />
                        </>
                      )}
                    </strong>
                  </>
                ) : (
                  <>
                    <XCircle size={18} />
                    <strong>
                      {challenge.target.hiragana} is &ldquo;{challenge.target.romaji}&rdquo;
                    </strong>
                  </>
                )}
              </div>
              <p className="daily-kana-fb-tip">
                Katakana twin: <strong>{challenge.target.katakana}</strong> · Sound:{' '}
                {challenge.target.hint} · e.g. {challenge.target.exampleHira}
              </p>
              <button
                type="button"
                className="btn-tactile btn-primary btn-full btn-sm"
                onClick={onSkip}
              >
                <span>Start Learning</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
