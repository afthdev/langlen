import React from 'react';
import type { LanguageCode } from '../types/langlen';

interface LanguageBadgeProps {
  language: LanguageCode;
  size?: number;
}

/**
 * Crisp minimalist vector emblems for Japanese and English.
 */
export const LanguageBadge: React.FC<LanguageBadgeProps> = ({ language, size = 24 }) => {
  if (language === 'ja') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="lang-badge-svg"
      >
        <rect
          x="1"
          y="1"
          width="26"
          height="26"
          rx="8"
          fill="#FFFFFF"
          stroke="#E5E7EB"
          strokeWidth="1.5"
        />
        <circle cx="14" cy="14" r="6.2" fill="#E11D48" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="lang-badge-svg"
    >
      <rect x="1" y="1" width="26" height="26" rx="8" fill="#0284C7" />
      <text
        x="14"
        y="17.8"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="10.5"
        fontWeight="800"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        EN
      </text>
    </svg>
  );
};
