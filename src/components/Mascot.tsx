import React, { useId, useState } from 'react';
import type { LanguageCode } from '../types/langlen';
import { playCelebrateSound, playTapSound } from '../lib/audio';

export type MascotMood = 'idle' | 'happy' | 'cheer' | 'encourage';

interface MascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
}

/**
 * Lenny — LangLen's animated, expressive geometric Raccoon mascot.
 * Features gentle GPU-accelerated tail wag, eye blink, ear twitch, and celebratory sparkle.
 */
export const Mascot: React.FC<MascotProps> = ({ mood = 'idle', size = 64, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const tailClipId = `raccoon-tail-${uid}`;
  const isCheering = mood === 'cheer' || mood === 'happy';
  const isEncourage = mood === 'encourage';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`mascot-svg mood-${mood} ${className}`}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={tailClipId}>
          {isCheering ? (
            <path d="M53 58 C68 54 76 40 71 29 C67 22 57 25 54 36 C52 44 51 52 53 58 Z" />
          ) : (
            <path d="M53 62 C67 60 76 49 72 39 C69 32 59 35 55 44 C52 51 51 57 53 62 Z" />
          )}
        </clipPath>
      </defs>

      {/* Subtle ground shadow */}
      <ellipse cx="40" cy="74" rx="22" ry="3.5" fill="currentColor" opacity="0.11" />

      {/* Ringed bushy raccoon tail with playful wag */}
      <g className="mascot-tail" style={{ transformOrigin: '54px 58px' }}>
        <g clipPath={`url(#${tailClipId})`}>
          <rect x="48" y="20" width="30" height="46" fill="#717B90" />
          {isCheering ? (
            <>
              <path d="M52 47 L75 41 L76 47 L52 53 Z" fill="#2A3142" />
              <path d="M54 35 L76 30 L77 36 L55 41 Z" fill="#2A3142" />
              <path d="M58 24 L74 21 L75 27 L58 29 Z" fill="#2A3142" />
            </>
          ) : (
            <>
              <path d="M52 52 L76 48 L77 54 L52 58 Z" fill="#2A3142" />
              <path d="M54 42 L76 38 L77 44 L55 48 Z" fill="#2A3142" />
              <path d="M58 33 L74 30 L75 35 L58 38 Z" fill="#2A3142" />
            </>
          )}
        </g>
      </g>

      {/* Rounded raccoon body */}
      <rect x="20" y="42" width="40" height="29" rx="18" fill="#5A647A" />

      {/* Warm cream belly */}
      <ellipse cx="40" cy="60" rx="13" ry="9" fill="#F3ECE3" />

      {/* Paws */}
      {isCheering ? (
        <>
          <path
            d="M22 50 C13 45 11 36 17 34"
            stroke="#2D3446"
            strokeWidth="6.5"
            strokeLinecap="round"
            className="mascot-paw-l"
          />
          <path
            d="M58 50 C67 45 69 36 63 34"
            stroke="#2D3446"
            strokeWidth="6.5"
            strokeLinecap="round"
            className="mascot-paw-r"
          />
        </>
      ) : (
        <>
          <path
            d="M22 51 C16 54 17 61 23 61"
            stroke="#2D3446"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M58 51 C64 54 63 61 57 61"
            stroke="#2D3446"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </>
      )}

      {/* Warm honey-yellow explorer scarf */}
      <rect x="23.5" y="44" width="33" height="7.5" rx="3.75" fill="#E8B03A" />
      <path d="M46 49.5 L53 58.5 L45 57.5 Z" fill="#C78D1E" className="mascot-scarf" style={{ transformOrigin: '47px 50px' }} />

      {/* Rounded raccoon ears with subtle alert twitch */}
      <g className="mascot-ear-l" style={{ transformOrigin: '24px 23px' }}>
        <path d="M17 27 C14 16 19 9 29 14 L32 20 Z" fill="#3C4559" />
        <path d="M20 24 C18.5 17 21.5 13 27.5 16.5 L29 21 Z" fill="#F3ECE3" />
        <path d="M21.5 22.5 C20.8 18.5 22.5 16 26.2 18 Z" fill="#F1B7A4" opacity="0.7" />
      </g>
      <g className="mascot-ear-r" style={{ transformOrigin: '56px 23px' }}>
        <path d="M63 27 C66 16 61 9 51 14 L48 20 Z" fill="#3C4559" />
        <path d="M60 24 C61.5 17 58.5 13 52.5 16.5 L51 21 Z" fill="#F3ECE3" />
        <path d="M58.5 22.5 C59.2 18.5 57.5 16 53.8 18 Z" fill="#F1B7A4" opacity="0.7" />
      </g>

      {/* Fluffy wide raccoon head */}
      <path
        d="M17 31 C17 19.5 27 13.5 40 13.5 C53 13.5 63 19.5 63 31 C65 34.5 64 39 59.5 41.5 C54.5 46 47.5 47.5 40 47.5 C32.5 47.5 25.5 46 20.5 41.5 C16 39 15 34.5 17 31 Z"
        fill="#667087"
      />

      {/* Forehead center stripe */}
      <rect x="37.5" y="13.8" width="5" height="12.5" rx="2.5" fill="#343D50" />

      {/* Cream brow tufts above mask */}
      <path
        d="M23 23.5 Q29 20.5 34.5 23.5"
        stroke="#F6F1EA"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M45.5 23.5 Q51 20.5 57 23.5"
        stroke="#F6F1EA"
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Signature dark raccoon bandit eye mask */}
      <ellipse
        cx="29"
        cy="31.5"
        rx="10"
        ry="7.4"
        transform="rotate(-10 29 31.5)"
        fill="#252C3D"
      />
      <ellipse
        cx="51"
        cy="31.5"
        rx="10"
        ry="7.4"
        transform="rotate(10 51 31.5)"
        fill="#252C3D"
      />
      <rect x="35.5" y="28.5" width="9" height="6" rx="3" fill="#252C3D" />

      {/* Warm cream snout & lower cheeks */}
      <ellipse cx="40" cy="40" rx="13.5" ry="7.8" fill="#F7F3EC" />

      {/* Rosy cheeks */}
      <circle cx="22.5" cy="39.5" r="2.7" fill="#F29E8E" opacity="0.68" />
      <circle cx="57.5" cy="39.5" r="2.7" fill="#F29E8E" opacity="0.68" />

      {/* Expressive eyes with natural periodic blink */}
      {mood === 'cheer' ? (
        <>
          <path
            d="M25.5 32.5 Q29.5 27.8 33.5 32.5"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M46.5 32.5 Q50.5 27.8 54.5 32.5"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
        </>
      ) : (
        <g className="mascot-eyes" style={{ transformOrigin: '40px 31.2px' }}>
          <circle cx="29.5" cy="31.2" r="4.6" fill="#FFFFFF" />
          <circle cx="50.5" cy="31.2" r="4.6" fill="#FFFFFF" />
          <circle cx="30" cy={isEncourage ? 32 : 31.2} r="2.6" fill="#181D29" />
          <circle cx="50" cy={isEncourage ? 32 : 31.2} r="2.6" fill="#181D29" />
          <circle cx="31.1" cy={isEncourage ? 30.8 : 30} r="1.05" fill="#FFFFFF" />
          <circle cx="51.1" cy={isEncourage ? 30.8 : 30} r="1.05" fill="#FFFFFF" />
        </g>
      )}

      {/* Button nose */}
      <path
        d="M36.4 36.2 Q40 34.8 43.6 36.2 Q43.1 39.8 40 40.7 Q36.9 39.8 36.4 36.2 Z"
        fill="#1E2432"
      />
      <circle cx="39" cy="37" r="0.9" fill="#FFFFFF" opacity="0.6" />

      {/* Friendly smile */}
      {isCheering ? (
        <path
          d="M35.5 42.4 Q38 45 40 42.8 Q42 45 44.5 42.4"
          stroke="#252C3D"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      ) : isEncourage ? (
        <path
          d="M37 43 Q40 44.4 43 43"
          stroke="#252C3D"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
        />
      ) : (
        <path
          d="M36.4 42.2 Q38.4 44.1 40 42.5 Q41.6 44.1 43.6 42.2"
          stroke="#252C3D"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      )}

      {/* Warm honey sparkle when cheering */}
      {mood === 'cheer' && (
        <g className="mascot-sparkle" style={{ transformOrigin: '66px 15px' }}>
          <path
            d="M66 9 L67.8 13.2 L72 15 L67.8 16.8 L66 21 L64.2 16.8 L60 15 L64.2 13.2 Z"
            fill="#E8B03A"
          />
          <circle cx="14" cy="14" r="2.2" fill="#E8B03A" opacity="0.85" />
        </g>
      )}
    </svg>
  );
};

const MASCOT_CHEERS: Record<LanguageCode, string[]> = {
  ja: [
    'がんばって！(Ganbatte!) You’ve got this!',
    'すごい！(Sugoi!) Every phrase builds fluency.',
    'いっしょに！(Issho ni!) Let’s practice together!',
    'たのしいね！(Tanoshii ne!) Learning is fun!',
  ],
  en: [
    'You’ve got this! One bite-sized round at a time.',
    'High five! Consistency beats cramming every day.',
    'Ready for a 2-minute win? Let’s dive in!',
    'Brilliant work — your brain loves daily sparks!',
  ],
};

interface InteractiveMascotProps {
  language: LanguageCode;
  soundEnabled: boolean;
  size?: number;
}

/**
 * Tappable Lenny companion that reacts with a cheerful animation, sound chime,
 * and rotating bilingual encouragement bubble.
 */
export const InteractiveMascot: React.FC<InteractiveMascotProps> = ({
  language,
  soundEnabled,
  size = 64,
}) => {
  const [tapCount, setTapCount] = useState(0);
  const [excited, setExcited] = useState(false);

  const lines = MASCOT_CHEERS[language];
  const activeQuote = tapCount > 0 ? lines[(tapCount - 1) % lines.length] : null;

  const handleBoop = () => {
    const next = tapCount + 1;
    setTapCount(next);
    setExcited(true);
    if (next % 3 === 0) {
      playCelebrateSound(soundEnabled);
    } else {
      playTapSound(soundEnabled);
    }
    window.setTimeout(() => setExcited(false), 1400);
  };

  return (
    <div className="interactive-mascot-wrap">
      {activeQuote && (
        <div className="mascot-speech-bubble" role="status" aria-live="polite" key={tapCount}>
          <span>{activeQuote}</span>
        </div>
      )}
      <button
        type="button"
        className={`mascot-tap-btn ${excited ? 'is-excited' : ''}`}
        onClick={handleBoop}
        aria-label="Say hi to Lenny the raccoon"
        title="Tap Lenny for encouragement!"
      >
        <Mascot mood={excited ? 'cheer' : 'happy'} size={size} />
      </button>
    </div>
  );
};

/**
 * Compact geometric Raccoon emblem for the app TopBar brand mark.
 */
export const RaccoonMark: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <rect width="36" height="36" rx="11" fill="#E2A72E" />
    {/* Ears */}
    <path d="M7.5 14 C6.5 9.2 9 6.5 13.5 8.5 L15 11.5 Z" fill="#2A3142" />
    <path d="M28.5 14 C29.5 9.2 27 6.5 22.5 8.5 L21 11.5 Z" fill="#2A3142" />
    <path d="M9.2 12.6 C8.7 10 10.2 8.5 12.6 9.8 Z" fill="#F7F3EC" />
    <path d="M26.8 12.6 C27.3 10 25.8 8.5 23.4 9.8 Z" fill="#F7F3EC" />
    {/* Head */}
    <ellipse cx="18" cy="19.5" rx="11.2" ry="9.2" fill="#5D667B" />
    {/* Bandit mask */}
    <ellipse cx="12.8" cy="19" rx="4.8" ry="3.6" transform="rotate(-10 12.8 19)" fill="#222938" />
    <ellipse cx="23.2" cy="19" rx="4.8" ry="3.6" transform="rotate(10 23.2 19)" fill="#222938" />
    {/* Snout */}
    <ellipse cx="18" cy="24" rx="6.4" ry="4" fill="#F9F6F0" />
    {/* Eyes */}
    <circle cx="13" cy="18.8" r="2.2" fill="#FFFFFF" />
    <circle cx="23" cy="18.8" r="2.2" fill="#FFFFFF" />
    <circle cx="13.3" cy="18.8" r="1.2" fill="#181D29" />
    <circle cx="22.7" cy="18.8" r="1.2" fill="#181D29" />
    {/* Nose */}
    <ellipse cx="18" cy="22.6" rx="2" ry="1.4" fill="#1E2432" />
    {/* Charcoal collar accent */}
    <rect x="12.5" y="28.4" width="11" height="2.4" rx="1.2" fill="#2A3142" />
  </svg>
);
