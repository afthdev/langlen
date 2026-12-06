import React from 'react';
import { Flame, Heart, Settings } from 'lucide-react';
import type { LanguageCode, UserState } from '../types/langlen';
import { LANGUAGES } from '../data/languages';
import { toDateKey } from '../lib/date';
import { LanguageBadge } from './LanguageBadge';
import { RaccoonMark } from './Mascot';

interface TopBarProps {
  state: UserState;
  onSelectLanguage: (lang: LanguageCode) => void;
  onOpenHearts: () => void;
  onOpenSettings: () => void;
}

const SHORT_LANG_LABELS: Record<LanguageCode, string> = {
  ja: 'JP',
  en: 'EN',
};

export const TopBar: React.FC<TopBarProps> = ({
  state,
  onSelectLanguage,
  onOpenHearts,
  onOpenSettings,
}) => {
  const todayKey = toDateKey();
  const practicedToday =
    state.lastActiveDate === todayKey && (state.dailyRecords[todayKey]?.xp ?? 0) > 0;

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand-group">
          <div className="brand-mark" aria-hidden="true">
            <RaccoonMark size={28} />
          </div>
          <span className="brand-name">LangLen</span>
        </div>

        <div className="lang-switcher" role="group" aria-label="Choose learning language">
          {(['ja', 'en'] as const).map((code) => {
            const active = state.activeLanguage === code;
            return (
              <button
                key={code}
                type="button"
                className={`lang-pill ${active ? 'active' : ''}`}
                aria-pressed={active}
                aria-label={LANGUAGES[code].name}
                onClick={() => onSelectLanguage(code)}
              >
                <LanguageBadge language={code} size={18} />
                <span className="lang-pill-full">{LANGUAGES[code].name}</span>
                <span className="lang-pill-short" aria-hidden="true">
                  {SHORT_LANG_LABELS[code]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="topbar-stats">
          <div
            className={`stat-chip stat-streak ${practicedToday ? 'lit' : ''}`}
            title={`Current streak: ${state.currentStreak} day${state.currentStreak === 1 ? '' : 's'}`}
          >
            <Flame size={15} strokeWidth={2.4} />
            <span>{state.currentStreak}</span>
          </div>

          <button
            type="button"
            className={`stat-chip stat-hearts ${state.hearts <= 1 ? 'low' : ''}`}
            onClick={onOpenHearts}
            title={`Hearts (${state.hearts}) & ${state.gems} Gems — tap to open shop`}
            aria-label={`${state.hearts} hearts and ${state.gems} gems. Open hearts and boosts`}
          >
            <Heart size={15} strokeWidth={2.4} fill="currentColor" />
            <span>{state.hearts}</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onOpenSettings}
            aria-label="Open settings"
            title="Settings"
          >
            <Settings size={17} strokeWidth={2.1} />
          </button>
        </div>
      </div>
    </header>
  );
};
