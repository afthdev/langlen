import React from 'react';
import type { LanguageCode } from '../types/langlen';

/**
 * Bespoke editorial animated vector illustrations for LangLen.
 * Every SVG uses GPU-friendly CSS transform/opacity animations and respects prefers-reduced-motion.
 */

export const HeroPanoramaArtwork: React.FC<{ language: LanguageCode }> = ({ language }) => {
  if (language === 'ja') {
    return (
      <svg
        viewBox="0 0 220 120"
        className="hero-panorama-svg"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Warm rising sun */}
        <circle cx="152" cy="44" r="24" fill="#F2B84B" opacity="0.28" className="vec-pulse-soft" />
        <circle cx="152" cy="44" r="15" fill="#E8725C" opacity="0.88" />

        {/* Soft drifting clouds */}
        <g className="vec-drift-slow">
          <rect x="26" y="24" width="38" height="10" rx="5" fill="var(--surface-muted)" opacity="0.9" />
          <rect x="38" y="18" width="22" height="9" rx="4.5" fill="var(--surface-muted)" opacity="0.9" />
        </g>
        <g className="vec-drift-rev">
          <rect x="166" y="20" width="34" height="8" rx="4" fill="var(--surface-muted)" opacity="0.85" />
        </g>

        {/* Mount Fuji silhouette + snow cap */}
        <path d="M58 104 L118 36 L178 104 Z" fill="#5D6F8A" opacity="0.32" />
        <path d="M101 55 L118 36 L135 55 L127 52 L118 57 L109 52 Z" fill="var(--surface)" opacity="0.92" />

        {/* Rolling horizon hill */}
        <path d="M8 106 Q72 88 130 100 T214 98 L214 114 L8 114 Z" fill="var(--brand-soft)" />

        {/* Iconic Vermilion Torii Gate */}
        <g transform="translate(36 46)">
          <path d="M0 10 Q32 2 64 10 L62 15 Q32 8 2 15 Z" fill="#D94B43" />
          <rect x="8" y="19" width="48" height="4.5" rx="2" fill="#C43B34" />
          <rect x="29.5" y="12" width="5" height="9" rx="1" fill="#1F232C" />
          <rect x="13" y="14" width="5.5" height="44" rx="2" fill="#D94B43" />
          <rect x="45.5" y="14" width="5.5" height="44" rx="2" fill="#D94B43" />
          <rect x="11" y="54" width="9.5" height="4" rx="1.5" fill="#2A3142" />
          <rect x="43.5" y="54" width="9.5" height="4" rx="1.5" fill="#2A3142" />
        </g>

        {/* Gently swaying paper lantern */}
        <g className="vec-sway" style={{ transformOrigin: '184px 52px' }}>
          <line x1="184" y1="42" x2="184" y2="54" stroke="#946008" strokeWidth="1.6" />
          <rect x="174" y="54" width="20" height="24" rx="9" fill="#E8B03A" stroke="#BD8317" strokeWidth="1.4" />
          <line x1="175" y1="62" x2="193" y2="62" stroke="#BD8317" strokeWidth="1.1" opacity="0.6" />
          <line x1="175" y1="70" x2="193" y2="70" stroke="#BD8317" strokeWidth="1.1" opacity="0.6" />
          <rect x="179" y="52" width="10" height="3" rx="1.2" fill="#2A3142" />
          <rect x="179" y="77" width="10" height="3" rx="1.2" fill="#2A3142" />
          <line x1="184" y1="80" x2="184" y2="87" stroke="#D94B43" strokeWidth="1.8" strokeLinecap="round" />
        </g>

        {/* Animated drifting Sakura petals */}
        <ellipse cx="94" cy="34" rx="4.5" ry="2.6" transform="rotate(-24 94 34)" fill="#F39BB0" className="vec-petal vec-petal-1" />
        <ellipse cx="138" cy="68" rx="4" ry="2.4" transform="rotate(18 138 68)" fill="#F6B0C2" className="vec-petal vec-petal-2" />
        <ellipse cx="196" cy="40" rx="3.8" ry="2.2" transform="rotate(-38 196 40)" fill="#F39BB0" className="vec-petal vec-petal-3" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 220 120"
      className="hero-panorama-svg"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Warm morning sun */}
      <circle cx="164" cy="38" r="22" fill="#E8B03A" opacity="0.22" className="vec-pulse-soft" />
      <circle cx="164" cy="38" r="13" fill="#E2A72E" opacity="0.9" />

      {/* Drifting clouds */}
      <g className="vec-drift-slow">
        <rect x="20" y="22" width="40" height="10" rx="5" fill="var(--surface-muted)" />
        <rect x="30" y="16" width="22" height="9" rx="4.5" fill="var(--surface-muted)" />
      </g>

      {/* Horizon */}
      <path d="M8 106 Q80 90 144 101 T214 98 L214 114 L8 114 Z" fill="var(--sky-soft)" />

      {/* Iconic Clock Tower (Big Ben silhouette) */}
      <g transform="translate(46 28)">
        <path d="M16 0 L24 18 H8 Z" fill="#3B89C4" />
        <rect x="8" y="18" width="16" height="58" rx="2" fill="#4E6580" />
        <rect x="6" y="24" width="20" height="20" rx="3" fill="#3B89C4" />
        <circle cx="16" cy="34" r="7" fill="#FFFDF8" />
        <path d="M16 34 V30 M16 34 L19 35.5" stroke="#1F232C" strokeWidth="1.4" strokeLinecap="round" />
        <rect x="11" y="49" width="3" height="20" rx="1.5" fill="#FFFDF8" opacity="0.32" />
        <rect x="18" y="49" width="3" height="20" rx="1.5" fill="#FFFDF8" opacity="0.32" />
      </g>

      {/* Steaming artisan teacup */}
      <g transform="translate(116 64)">
        <path d="M12 -2 Q15 -9 12 -15" stroke="#DF7A38" strokeWidth="1.8" strokeLinecap="round" className="vec-steam" />
        <path d="M22 -4 Q25 -11 22 -17" stroke="#DF7A38" strokeWidth="1.8" strokeLinecap="round" className="vec-steam vec-steam-2" />
        <path d="M4 6 H32 V22 C32 30 26 35 18 35 C10 35 4 30 4 22 Z" fill="#FFFFFF" stroke="#3B89C4" strokeWidth="2" />
        <path d="M32 11 H37 C41 11 41 23 36 23 H32" stroke="#3B89C4" strokeWidth="2" fill="none" />
        <ellipse cx="18" cy="37" rx="20" ry="3.5" fill="#3B89C4" opacity="0.22" />
      </g>

      {/* Floating paper plane & speech bubble */}
      <g className="vec-float-card">
        <path d="M158 64 L194 52 L175 76 L170 67 Z" fill="#E2A72E" stroke="#946008" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M104 28 H134 C138 28 140 30 140 34 V44 C140 48 138 50 134 50 H116 L108 56 V50 H104 C100 50 98 48 98 44 V34 C98 30 100 28 104 28 Z" fill="var(--surface)" stroke="#3B89C4" strokeWidth="1.7" />
        <text x="119" y="42.5" textAnchor="middle" fill="#276BA0" fontSize="10" fontWeight="800">
          Hi!
        </text>
      </g>
    </svg>
  );
};

export const UnitArtwork: React.FC<{ unitId: string }> = ({ unitId }) => {
  switch (unitId) {
    case 'ja-u0':
      return (
        <svg viewBox="0 0 72 60" className="unit-art-svg" aria-hidden="true">
          <rect x="10" y="10" width="38" height="42" rx="9" fill="var(--brand-soft)" stroke="var(--brand)" strokeWidth="1.8" />
          <text x="29" y="38" textAnchor="middle" fill="var(--brand-ink)" fontSize="22" fontWeight="800">
            あ
          </text>
          <g className="vec-float-card">
            <path d="M56 10 L58.2 15.2 L63.5 17.5 L58.2 19.8 L56 25 L53.8 19.8 L48.5 17.5 L53.8 15.2 Z" fill="#E2A72E" />
          </g>
          <circle cx="55" cy="44" r="5" fill="#F39BB0" opacity="0.7" />
        </svg>
      );

    case 'ja-u1':
      return (
        <svg viewBox="0 0 72 60" className="unit-art-svg" aria-hidden="true">
          <rect x="8" y="12" width="36" height="24" rx="10" fill="var(--sky-soft)" stroke="#3B89C4" strokeWidth="1.8" />
          <line x1="16" y1="21" x2="35" y2="21" stroke="#3B89C4" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="16" y1="27.5" x2="29" y2="27.5" stroke="#3B89C4" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
          <g className="vec-float-card">
            <rect x="28" y="28" width="36" height="22" rx="10" fill="#3B89C4" />
            <text x="46" y="42.5" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800">
              やあ!
            </text>
          </g>
        </svg>
      );

    case 'ja-u2':
      return (
        <svg viewBox="0 0 72 60" className="unit-art-svg" aria-hidden="true">
          <path d="M26 15 Q29 10 26 6" stroke="#DF7A38" strokeWidth="1.8" strokeLinecap="round" className="vec-steam" />
          <path d="M36 14 Q39 9 36 5" stroke="#DF7A38" strokeWidth="1.8" strokeLinecap="round" className="vec-steam vec-steam-2" />
          <path d="M46 15 Q49 10 46 6" stroke="#DF7A38" strokeWidth="1.8" strokeLinecap="round" className="vec-steam" />
          <line x1="14" y1="23" x2="58" y2="17" stroke="#946008" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="15" y1="27" x2="59" y2="22" stroke="#BD8317" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 28 H60 C59 44 49 52 36 52 C23 52 13 44 12 28 Z" fill="#DF7A38" />
          <path d="M16 33 H56" stroke="#FFF3EA" strokeWidth="2" strokeDasharray="4 4" />
          <rect x="25" y="51" width="22" height="4" rx="2" fill="#B35318" />
        </svg>
      );

    case 'ja-u3':
      return (
        <svg viewBox="0 0 72 60" className="unit-art-svg" aria-hidden="true">
          <path d="M8 46 H64" stroke="var(--border-strong)" strokeWidth="2.5" strokeLinecap="round" />
          <g className="vec-drift-slow">
            <path d="M10 42 H58 C63 42 65 37 60 32 L46 22 H16 C12 22 10 25 10 29 Z" fill="var(--surface)" stroke="#3B89C4" strokeWidth="2" />
            <path d="M12 35 H60" stroke="#3B89C4" strokeWidth="3.2" />
            <rect x="18" y="26" width="9" height="6" rx="2" fill="#3B89C4" opacity="0.35" />
            <rect x="31" y="26" width="9" height="6" rx="2" fill="#3B89C4" opacity="0.35" />
            <path d="M44 26 L53 31 H44 Z" fill="#3B89C4" opacity="0.55" />
          </g>
        </svg>
      );

    case 'ja-u4':
      return (
        <svg viewBox="0 0 72 60" className="unit-art-svg" aria-hidden="true">
          <g className="vec-sway" style={{ transformOrigin: '36px 8px' }}>
            <line x1="36" y1="6" x2="36" y2="14" stroke="#7F60B0" strokeWidth="2" />
            <rect x="28" y="13" width="16" height="4" rx="2" fill="#2A3142" />
            <rect x="21" y="16" width="30" height="28" rx="13" fill="#7F60B0" />
            <line x1="22" y1="25" x2="50" y2="25" stroke="#F5F1FB" strokeWidth="1.5" opacity="0.5" />
            <line x1="22" y1="35" x2="50" y2="35" stroke="#F5F1FB" strokeWidth="1.5" opacity="0.5" />
            <rect x="28" y="43" width="16" height="4" rx="2" fill="#2A3142" />
            <line x1="36" y1="47" x2="36" y2="54" stroke="#E2A72E" strokeWidth="2.2" strokeLinecap="round" />
          </g>
          <circle cx="56" cy="18" r="3" fill="#E2A72E" className="vec-pulse-soft" />
        </svg>
      );

    case 'ja-u5':
      return (
        <svg viewBox="0 0 72 60" className="unit-art-svg" aria-hidden="true">
          <path d="M12 50 L36 16 L60 50 Z" fill="#E2556B" opacity="0.2" />
          <path d="M27 29 L36 16 L45 29 L40 27 L36 30 L32 27 Z" fill="#E2556B" />
          <g className="vec-float-card">
            <path d="M36 6 L38.5 11.5 L44 14 L38.5 16.5 L36 22 L33.5 16.5 L28 14 L33.5 11.5 Z" fill="#E2A72E" />
          </g>
          <text x="36" y="46" textAnchor="middle" fill="#C43850" fontSize="12" fontWeight="800">
            カタカナ
          </text>
        </svg>
      );

    case 'en-u0':
      return (
        <svg viewBox="0 0 72 60" className="unit-art-svg" aria-hidden="true">
          <rect x="10" y="18" width="24" height="26" rx="6" fill="var(--brand)" />
          <text x="22" y="36" textAnchor="middle" fill="#231D11" fontSize="14" fontWeight="900">
            A
          </text>
          <g className="vec-float-card">
            <rect x="38" y="12" width="24" height="26" rx="6" fill="var(--surface)" stroke="var(--brand)" strokeWidth="2" />
            <text x="50" y="30" textAnchor="middle" fill="var(--brand-ink)" fontSize="14" fontWeight="900">
              B
            </text>
          </g>
        </svg>
      );

    case 'en-u1':
      return (
        <svg viewBox="0 0 72 60" className="unit-art-svg" aria-hidden="true">
          <rect x="8" y="12" width="38" height="24" rx="11" fill="#3B89C4" />
          <text x="27" y="28" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800">
            Hello!
          </text>
          <g className="vec-float-card">
            <rect x="28" y="30" width="36" height="20" rx="10" fill="var(--sky-soft)" stroke="#3B89C4" strokeWidth="1.8" />
            <circle cx="40" cy="40" r="2.2" fill="#3B89C4" />
            <circle cx="46" cy="40" r="2.2" fill="#3B89C4" />
            <circle cx="52" cy="40" r="2.2" fill="#3B89C4" />
          </g>
        </svg>
      );

    case 'en-u2':
      return (
        <svg viewBox="0 0 72 60" className="unit-art-svg" aria-hidden="true">
          <path d="M28 16 Q31 11 28 7" stroke="#DF7A38" strokeWidth="1.8" strokeLinecap="round" className="vec-steam" />
          <path d="M38 15 Q41 10 38 6" stroke="#DF7A38" strokeWidth="1.8" strokeLinecap="round" className="vec-steam vec-steam-2" />
          <path d="M18 22 H48 V37 C48 45 42 50 33 50 C24 50 18 45 18 37 Z" fill="#DF7A38" />
          <path d="M48 26 H54 C58 26 58 38 53 38 H48" stroke="#DF7A38" strokeWidth="2.6" fill="none" />
          <ellipse cx="33" cy="52" rx="18" ry="3" fill="#B35318" opacity="0.28" />
        </svg>
      );

    case 'en-u3':
      return (
        <svg viewBox="0 0 72 60" className="unit-art-svg" aria-hidden="true">
          <rect x="12" y="14" width="48" height="34" rx="6" fill="var(--violet-soft)" stroke="#7F60B0" strokeWidth="1.8" />
          <line x1="36" y1="14" x2="36" y2="48" stroke="#7F60B0" strokeWidth="1.6" />
          <line x1="18" y1="24" x2="30" y2="24" stroke="#7F60B0" strokeWidth="2" strokeLinecap="round" />
          <line x1="18" y1="31" x2="28" y2="31" stroke="#7F60B0" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
          <circle cx="48" cy="30" r="7" fill="#7F60B0" className="vec-pulse-soft" />
          <path d="M48 26 V30 L51 32" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 72 60" className="unit-art-svg" aria-hidden="true">
          <circle cx="36" cy="32" r="18" fill="var(--brand-soft)" stroke="var(--brand)" strokeWidth="2" />
          <ellipse cx="36" cy="32" rx="8" ry="18" fill="none" stroke="var(--brand)" strokeWidth="1.6" />
          <line x1="18" y1="32" x2="54" y2="32" stroke="var(--brand)" strokeWidth="1.6" />
          <g className="vec-float-card">
            <path d="M55 9 L57 13.5 L61.5 15.5 L57 17.5 L55 22 L53 17.5 L48.5 15.5 L53 13.5 Z" fill="#E2A72E" />
          </g>
        </svg>
      );
  }
};

export const StoryPostcardArtwork: React.FC<{ storyId: string }> = ({ storyId }) => {
  switch (storyId) {
    case 'ja-story-1':
      return (
        <svg viewBox="0 0 112 72" className="story-art-svg" aria-hidden="true">
          <rect width="112" height="72" rx="14" fill="var(--brand-soft)" />
          <circle cx="82" cy="24" r="14" fill="#E8725C" opacity="0.85" />
          <path d="M8 58 H104" stroke="var(--brand-border)" strokeWidth="2" strokeDasharray="5 4" />
          <g className="vec-drift-slow">
            <path d="M22 36 L68 24 L58 38 L70 42 L48 42 L36 50 L36 40 L22 36 Z" fill="#2A3142" />
          </g>
        </svg>
      );

    case 'ja-story-2':
      return (
        <svg viewBox="0 0 112 72" className="story-art-svg" aria-hidden="true">
          <rect width="112" height="72" rx="14" fill="var(--amber-soft)" />
          <path d="M46 22 Q49 16 46 11" stroke="#DF7A38" strokeWidth="1.8" strokeLinecap="round" className="vec-steam" />
          <path d="M58 21 Q61 15 58 10" stroke="#DF7A38" strokeWidth="1.8" strokeLinecap="round" className="vec-steam vec-steam-2" />
          <rect x="34" y="28" width="40" height="28" rx="9" fill="#FFFFFF" stroke="#DF7A38" strokeWidth="2" />
          <circle cx="54" cy="42" r="7" fill="#2F9A71" opacity="0.85" />
          <path d="M74 34 H81 C85 34 85 48 80 48 H74" stroke="#DF7A38" strokeWidth="2.4" fill="none" />
        </svg>
      );

    case 'ja-story-3':
      return (
        <svg viewBox="0 0 112 72" className="story-art-svg" aria-hidden="true">
          <rect width="112" height="72" rx="14" fill="var(--sky-soft)" />
          <rect x="18" y="14" width="76" height="16" rx="4" fill="#2A3142" />
          <circle cx="30" cy="22" r="4" fill="#2F9A71" />
          <line x1="40" y1="22" x2="82" y2="22" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          <g className="vec-drift-slow">
            <path d="M14 54 H86 C93 54 94 48 88 43 L74 36 H22 C16 36 14 40 14 44 Z" fill="#FFFFFF" stroke="#3B89C4" strokeWidth="2" />
            <line x1="16" y1="47" x2="88" y2="47" stroke="#3B89C4" strokeWidth="3" />
          </g>
        </svg>
      );

    case 'ja-story-4':
      return (
        <svg viewBox="0 0 112 72" className="story-art-svg" aria-hidden="true">
          <rect width="112" height="72" rx="14" fill="#23202A" />
          <line x1="12" y1="16" x2="100" y2="16" stroke="#E2A72E" strokeWidth="1.5" />
          <g className="vec-sway" style={{ transformOrigin: '34px 16px' }}>
            <rect x="24" y="20" width="20" height="26" rx="9" fill="#E2556B" />
            <line x1="25" y1="29" x2="43" y2="29" stroke="#FFD6DD" strokeWidth="1.2" opacity="0.6" />
            <line x1="25" y1="37" x2="43" y2="37" stroke="#FFD6DD" strokeWidth="1.2" opacity="0.6" />
          </g>
          <g className="vec-sway" style={{ transformOrigin: '76px 16px', animationDelay: '0.6s' }}>
            <rect x="66" y="22" width="20" height="24" rx="9" fill="#E8B03A" />
            <line x1="67" y1="31" x2="85" y2="31" stroke="#FFF4D6" strokeWidth="1.2" opacity="0.65" />
          </g>
          <path d="M40 56 H72 C71 63 64 67 56 67 C48 67 41 63 40 56 Z" fill="#DF7A38" />
        </svg>
      );

    case 'ja-story-5':
      return (
        <svg viewBox="0 0 112 72" className="story-art-svg" aria-hidden="true">
          <rect width="112" height="72" rx="14" fill="var(--violet-soft)" />
          <line x1="24" y1="10" x2="18" y2="24" stroke="#3B89C4" strokeWidth="1.8" strokeLinecap="round" className="vec-petal" />
          <line x1="88" y1="12" x2="82" y2="26" stroke="#3B89C4" strokeWidth="1.8" strokeLinecap="round" className="vec-petal vec-petal-2" />
          <path d="M28 42 C28 24 41 16 56 16 C71 16 84 24 84 42 Z" fill="#7F60B0" />
          <path d="M56 16 V56 C56 61 49 61 49 56" stroke="#2A3142" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'ja-story-6':
      return (
        <svg viewBox="0 0 112 72" className="story-art-svg" aria-hidden="true">
          <rect width="112" height="72" rx="14" fill="var(--rose-soft)" />
          <circle cx="56" cy="40" r="22" fill="#E88848" opacity="0.55" className="vec-pulse-soft" />
          {/* Kyoto Pagoda silhouette */}
          <path d="M56 12 V20 M40 24 L56 18 L72 24 H40 Z M46 24 H66 V32 H46 Z M36 36 L56 30 L76 36 H36 Z M44 36 H68 V46 H44 Z M32 50 L56 44 L80 50 H32 Z M44 50 H68 V64 H44 Z" fill="#3B2B3A" />
          <ellipse cx="26" cy="24" rx="4" ry="2.2" transform="rotate(-20 26 24)" fill="#F39BB0" className="vec-petal" />
          <ellipse cx="88" cy="28" rx="4" ry="2.2" transform="rotate(24 88 28)" fill="#F39BB0" className="vec-petal vec-petal-2" />
        </svg>
      );

    case 'en-story-1':
      return (
        <svg viewBox="0 0 112 72" className="story-art-svg" aria-hidden="true">
          <rect width="112" height="72" rx="14" fill="var(--sky-soft)" />
          <circle cx="84" cy="22" r="11" fill="#E2A72E" />
          <path d="M44 12 L52 24 H36 Z" fill="#3B89C4" />
          <rect x="36" y="24" width="16" height="40" fill="#4E6580" />
          <circle cx="44" cy="35" r="5.5" fill="#FFFFFF" />
          <path d="M44 35 V32 M44 35 L46.5 36" stroke="#1F232C" strokeWidth="1.2" />
        </svg>
      );

    case 'en-story-2':
      return (
        <svg viewBox="0 0 112 72" className="story-art-svg" aria-hidden="true">
          <rect width="112" height="72" rx="14" fill="var(--amber-soft)" />
          <path d="M50 20 Q53 14 50 9" stroke="#DF7A38" strokeWidth="1.8" strokeLinecap="round" className="vec-steam" />
          <path d="M60 19 Q63 13 60 8" stroke="#DF7A38" strokeWidth="1.8" strokeLinecap="round" className="vec-steam vec-steam-2" />
          <path d="M36 28 H72 V44 C72 52 65 58 54 58 C43 58 36 52 36 44 Z" fill="#DF7A38" />
          <path d="M72 33 H79 C83 33 83 45 78 45 H72" stroke="#DF7A38" strokeWidth="2.6" fill="none" />
        </svg>
      );

    case 'en-story-3':
      return (
        <svg viewBox="0 0 112 72" className="story-art-svg" aria-hidden="true">
          <rect width="112" height="72" rx="14" fill="var(--sky-soft)" />
          <path d="M16 58 A40 36 0 0 1 96 58" fill="none" stroke="#3B89C4" strokeWidth="2.2" opacity="0.4" />
          <g className="vec-drift-slow">
            <rect x="24" y="34" width="64" height="22" rx="8" fill="#3B89C4" />
            <rect x="32" y="40" width="12" height="8" rx="2" fill="#FFFFFF" />
            <rect x="49" y="40" width="12" height="8" rx="2" fill="#FFFFFF" />
            <rect x="66" y="40" width="12" height="8" rx="2" fill="#FFFFFF" />
          </g>
        </svg>
      );

    case 'en-story-4':
      return (
        <svg viewBox="0 0 112 72" className="story-art-svg" aria-hidden="true">
          <rect width="112" height="72" rx="14" fill="var(--brand-soft)" />
          <path d="M16 18 H96 L92 32 H20 Z" fill="#DF7A38" />
          <rect x="28" y="18" width="12" height="14" fill="#FFFFFF" opacity="0.7" />
          <rect x="52" y="18" width="12" height="14" fill="#FFFFFF" opacity="0.7" />
          <rect x="76" y="18" width="12" height="14" fill="#FFFFFF" opacity="0.7" />
          <rect x="24" y="32" width="64" height="28" rx="4" fill="var(--surface)" stroke="#DF7A38" strokeWidth="1.8" />
          <circle cx="56" cy="46" r="8" fill="#E2A72E" />
        </svg>
      );

    case 'en-story-5':
      return (
        <svg viewBox="0 0 112 72" className="story-art-svg" aria-hidden="true">
          <rect width="112" height="72" rx="14" fill="var(--success-soft)" />
          <path d="M8 62 L40 26 L70 62 Z" fill="#2F9A71" opacity="0.45" />
          <path d="M46 62 L76 22 L106 62 Z" fill="#2F9A71" opacity="0.78" />
          <circle cx="28" cy="20" r="8" fill="#E2A72E" className="vec-pulse-soft" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 112 72" className="story-art-svg" aria-hidden="true">
          <rect width="112" height="72" rx="14" fill="#232234" />
          <path d="M12 20 Q56 32 100 20" stroke="#E2A72E" strokeWidth="1.5" fill="none" />
          <circle cx="28" cy="24" r="3" fill="#F5C963" className="vec-pulse-soft" />
          <circle cx="56" cy="27" r="3.4" fill="#F5C963" className="vec-pulse-soft" />
          <circle cx="84" cy="24" r="3" fill="#F5C963" className="vec-pulse-soft" />
          <rect x="20" y="42" width="18" height="24" rx="2" fill="#434766" />
          <rect x="44" y="34" width="24" height="32" rx="2" fill="#575B80" />
          <rect x="74" y="44" width="18" height="22" rx="2" fill="#434766" />
        </svg>
      );
  }
};

export const PracticeModeArtwork: React.FC<{ kind: 'blitz' | 'hearts' }> = ({ kind }) => {
  if (kind === 'blitz') {
    return (
      <svg viewBox="0 0 88 64" className="practice-art-svg" aria-hidden="true">
        <rect x="14" y="14" width="34" height="40" rx="8" transform="rotate(-8 31 34)" fill="var(--brand-soft)" stroke="var(--brand)" strokeWidth="1.8" />
        <rect x="38" y="12" width="34" height="40" rx="8" transform="rotate(6 55 32)" fill="var(--surface)" stroke="var(--brand)" strokeWidth="1.8" />
        <g className="vec-float-card">
          <circle cx="44" cy="32" r="15" fill="var(--brand)" />
          <path d="M46 21 L37 33 H44 L42 43 L51 31 H44 Z" fill="#231D11" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 88 64" className="practice-art-svg" aria-hidden="true">
      <circle cx="44" cy="32" r="24" fill="var(--rose-soft)" className="vec-pulse-soft" />
      <g className="vec-float-card">
        <path
          d="M44 47 C44 47 24 35.5 24 24.5 C24 18.5 28.8 14 34.5 14 C38.4 14 41.8 16 44 19 C46.2 16 49.6 14 53.5 14 C59.2 14 64 18.5 64 24.5 C64 35.5 44 47 44 47 Z"
          fill="#E2556B"
        />
      </g>
      <path d="M68 12 L69.8 16 L73.8 17.8 L69.8 19.6 L68 23.6 L66.2 19.6 L62.2 17.8 L66.2 16 Z" fill="#E2A72E" />
    </svg>
  );
};
