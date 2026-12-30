import React from 'react';
import { BarChart3, BookOpen, Compass, Zap } from 'lucide-react';
import type { AppTab } from '../types/langlen';

interface BottomNavProps {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
  unclaimedQuestsCount: number;
}

const ITEMS: Array<{
  id: AppTab;
  label: string;
  ariaLabel?: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
}> = [
  { id: 'learn', label: 'Learn', icon: Compass },
  { id: 'stories', label: 'Stories', icon: BookOpen },
  { id: 'practice', label: 'Practice', icon: Zap },
  { id: 'progress', label: 'Record', ariaLabel: 'Daily Record', icon: BarChart3 },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChangeTab,
  unclaimedQuestsCount,
}) => {
  return (
    <nav className="bottom-nav" aria-label="Primary navigation">
      <div className="bottom-nav-inner bottom-nav-4">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${active ? 'active' : ''}`}
              aria-label={item.ariaLabel}
              aria-current={active ? 'page' : undefined}
              onClick={() => onChangeTab(item.id)}
            >
              <span className="nav-icon-wrap">
                <Icon size={20} strokeWidth={active ? 2.5 : 2} />
                {item.id === 'progress' && unclaimedQuestsCount > 0 && (
                  <span
                    className="nav-badge"
                    aria-label={`${unclaimedQuestsCount} quests ready to claim`}
                  >
                    {unclaimedQuestsCount}
                  </span>
                )}
              </span>
              <span className="nav-label">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
