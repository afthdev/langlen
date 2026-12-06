import React from 'react';

export type MascotMood = 'idle' | 'happy' | 'cheer' | 'encourage';

interface MascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
}

/**
 * Lenny — LangLen's minimalist geometric owl-lens mascot.
 * Drawn purely with clean vector geometry for crispness at any DPI.
 */
export const Mascot: React.FC<MascotProps> = ({ mood = 'idle', size = 64, className = '' }) => {
  const isCheering = mood === 'cheer' || mood === 'happy';
  const isEncourage = mood === 'encourage';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle ground shadow */}
      <ellipse cx="40" cy="73" rx="22" ry="4" fill="currentColor" opacity="0.1" />

      {/* Ears / tuft */}
      <path d="M22 25 L18 13 L31 19 Z" fill="#059669" />
      <path d="M58 25 L62 13 L49 19 Z" fill="#059669" />

      {/* Rounded body */}
      <rect x="16" y="16" width="48" height="52" rx="24" fill="#10B981" />

      {/* Soft mint belly */}
      <ellipse cx="40" cy="54" rx="16" ry="11" fill="#A7F3D0" opacity="0.92" />

      {/* Wings */}
      {isCheering ? (
        <>
          <path
            d="M16 41 C8 34 8 24 17 27"
            stroke="#059669"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M64 41 C72 34 72 24 63 27"
            stroke="#059669"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path
            d="M17 38 C11 42 12 52 18 53"
            stroke="#059669"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <path
            d="M63 38 C69 42 68 52 62 53"
            stroke="#059669"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
        </>
      )}

      {/* Minimalist signature "Lens" eyeglasses framing eyes */}
      <circle cx="30.5" cy="34.5" r="9.5" fill="#FFFFFF" stroke="#065F46" strokeWidth="2.5" />
      <circle cx="49.5" cy="34.5" r="9.5" fill="#FFFFFF" stroke="#065F46" strokeWidth="2.5" />
      <line x1="40" y1="34.5" x2="40" y2="34.5" stroke="#065F46" strokeWidth="3" />

      {/* Eyes by mood */}
      {mood === 'cheer' ? (
        <>
          <path
            d="M26.5 35.5 Q30.5 30.5 34.5 35.5"
            stroke="#0F172A"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M45.5 35.5 Q49.5 30.5 53.5 35.5"
            stroke="#0F172A"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
        </>
      ) : (
        <>
          <circle cx="31" cy={isEncourage ? 35.5 : 34.5} r="4" fill="#0F172A" />
          <circle cx="50" cy={isEncourage ? 35.5 : 34.5} r="4" fill="#0F172A" />
          <circle cx="32.4" cy={isEncourage ? 34 : 33} r="1.4" fill="#FFFFFF" />
          <circle cx="51.4" cy={isEncourage ? 34 : 33} r="1.4" fill="#FFFFFF" />
        </>
      )}

      {/* Warm blush cheeks */}
      <circle cx="21" cy="43" r="3" fill="#FDA4AF" opacity="0.65" />
      <circle cx="59" cy="43" r="3" fill="#FDA4AF" opacity="0.65" />

      {/* Beak */}
      <path d="M36.5 41 L43.5 41 L40 46.5 Z" fill="#F59E0B" />

      {/* Sparkle star when cheering */}
      {mood === 'cheer' && (
        <path
          d="M66 11 L67.8 15.2 L72 17 L67.8 18.8 L66 23 L64.2 18.8 L60 17 L64.2 15.2 Z"
          fill="#F59E0B"
        />
      )}
    </svg>
  );
};
