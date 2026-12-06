import React from 'react';
import { Flame, Gem, Heart, Settings } from 'lucide-react';
import type { LanguageCode, UserState } from '../types/langlen';
import { LANGUAGES } from '../data/languages';
import { toDateKey } from '../lib/date';
import { LanguageBadge } from './LanguageBadge';

interface TopBarProps {
  state: UserState;
  onSelectLanguage: (lang: LanguageCode) => void;
  onOpenHearts: () => void;
  onOpenSettings: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  state,
  onSelectLanguage,
  onOpenHearts,
  onOpenSettings,
}) => {
  const todayKey = toDateKey();
  const practicedToday = state.lastActiveDate === todayKey && (state.dailyRecords[todayKey]?.xp ?? 0) > 0;

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand-group">
          <div className="brand-mark" aria-hidden="true">
            <span className="brand-dot" />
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
                onClick={() => onSelectLanguage(code)}
              >
                <LanguageBadge language={code} size={20} />
                <span className="lang-pill-label">{LANGUAGES[code].name}</span>
              </button>
            );
          })}
        </div>

        <div className="topbar-stats">
          <div
            className={`stat-chip stat-streak ${practicedToday ? 'lit' : ''}`}
            title={`Current streak: ${state.currentStreak} day${state.currentStreak === 1 ? '' : 's'}`}
          >
            <Flame size={16} strokeWidth={2.4} />
            <span>{state.currentStreak}</span>
          </div>

          <button
            type="button"
            className="stat-chip stat-gems"
            onClick={onOpenHearts}
            title="Gems & Streak Shop"
            aria-label={`${state.gems} gems. Open shop and heart refill`}
          >
            <Gem size={15} strokeWidth={2.4} />
            <span>{state.gems}</span>
          </button>

          <button
            type="button"
            className={`stat-chip stat-hearts ${state.hearts <= 1 ? 'low' : ''}`}
            onClick={onOpenHearts}
            title="Hearts — tap to refill"
            aria-label={`${state.hearts} hearts remaining`}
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
            <Settings size={18} strokeWidth={2.1} />
          </button>
        </div>
      </div>
    </header>
  );
};
