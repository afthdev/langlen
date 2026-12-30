import React, { useEffect, useState } from 'react';
import {
  Gem,
  Heart,
  Monitor,
  Moon,
  RotateCcw,
  Shield,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { DailyGoalOption, ThemePreference, UserState } from '../types/langlen';
import { HEART_REFILL_COST, MAX_HEARTS, STREAK_FREEZE_COST } from '../lib/storage';

interface SettingsModalProps {
  state: UserState;
  onClose: () => void;
  onToggleSound: () => void;
  onToggleRomaji: () => void;
  onChangeTheme: (theme: ThemePreference) => void;
  onChangeDailyGoal: (goal: DailyGoalOption) => void;
  onResetProgress: () => void;
}

function useModalAccessibility(onClose: () => void) {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  state,
  onClose,
  onToggleSound,
  onToggleRomaji,
  onChangeTheme,
  onChangeDailyGoal,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  useModalAccessibility(onClose);

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card" role="dialog" aria-modal="true" aria-label="Settings">
        <div className="modal-header">
          <h2>Settings</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close settings">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="setting-row">
            <div>
              <strong>Sound & Pronunciation</strong>
              <p>Chimes and spoken voice cues</p>
            </div>
            <button
              type="button"
              className={`toggle-pill ${state.settings.soundEnabled ? 'on' : ''}`}
              aria-pressed={state.settings.soundEnabled}
              onClick={onToggleSound}
            >
              {state.settings.soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              <span>{state.settings.soundEnabled ? 'On' : 'Muted'}</span>
            </button>
          </div>

          <div className="setting-row">
            <div>
              <strong>Japanese Romaji Hints</strong>
              <p>Show Latin pronunciation under Japanese text</p>
            </div>
            <button
              type="button"
              className={`toggle-pill ${state.settings.showRomaji ? 'on' : ''}`}
              aria-pressed={state.settings.showRomaji}
              onClick={onToggleRomaji}
            >
              <span>{state.settings.showRomaji ? 'Shown' : 'Hidden'}</span>
            </button>
          </div>

          <div className="setting-block">
            <strong>Daily XP Goal</strong>
            <div className="segmented-row">
              {([30, 50, 100] as const).map((goal) => (
                <button
                  key={goal}
                  type="button"
                  className={`seg-btn ${state.dailyGoalXp === goal ? 'active' : ''}`}
                  onClick={() => onChangeDailyGoal(goal)}
                >
                  {goal === 30 ? 'Casual · 30' : goal === 50 ? 'Regular · 50' : 'Focused · 100'}
                </button>
              ))}
            </div>
          </div>

          <div className="setting-block">
            <strong>Appearance</strong>
            <div className="segmented-row">
              {(
                [
                  { id: 'light', label: 'Light', Icon: Sun },
                  { id: 'dark', label: 'Dark', Icon: Moon },
                  { id: 'system', label: 'Auto', Icon: Monitor },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  className={`seg-btn ${state.settings.theme === id ? 'active' : ''}`}
                  onClick={() => onChangeTheme(id)}
                >
                  <Icon size={14} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="setting-danger-zone">
            {!confirmReset ? (
              <button
                type="button"
                className="text-danger-btn"
                onClick={() => setConfirmReset(true)}
              >
                <RotateCcw size={14} /> Reset all local progress
              </button>
            ) : (
              <div className="confirm-reset-box">
                <p>Reset your XP, streaks, and completed lessons on this device?</p>
                <div className="confirm-reset-actions">
                  <button
                    type="button"
                    className="btn-tactile btn-danger btn-sm"
                    onClick={() => {
                      onResetProgress();
                      onClose();
                    }}
                  >
                    Yes, Reset
                  </button>
                  <button
                    type="button"
                    className="btn-tactile btn-ghost btn-sm"
                    onClick={() => setConfirmReset(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface HeartsShopModalProps {
  state: UserState;
  onClose: () => void;
  onStartHeartRescue: () => void;
  onBuyHeartRefill: () => void;
  onBuyStreakFreeze: () => void;
}

export const HeartsShopModal: React.FC<HeartsShopModalProps> = ({
  state,
  onClose,
  onStartHeartRescue,
  onBuyHeartRefill,
  onBuyStreakFreeze,
}) => {
  useModalAccessibility(onClose);

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card" role="dialog" aria-modal="true" aria-label="Hearts and Boosts">
        <div className="modal-header">
          <h2>Hearts & Boosts</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close shop">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="shop-balance">
            <span className="shop-pill hearts">
              <Heart size={15} fill="currentColor" /> {state.hearts} / {MAX_HEARTS} Hearts
            </span>
            <span className="shop-pill gems">
              <Gem size={15} /> {state.gems} Gems
            </span>
          </div>

          <div className="shop-item">
            <div className="shop-item-copy">
              <strong>Heart Refill Practice</strong>
              <p>Play a 5-question warm-up to restore +2 hearts for free.</p>
            </div>
            <button
              type="button"
              className="btn-tactile btn-primary btn-sm"
              onClick={() => {
                onClose();
                onStartHeartRescue();
              }}
            >
              Free
            </button>
          </div>

          <div className="shop-item">
            <div className="shop-item-copy">
              <strong>Full Heart Refill</strong>
              <p>Instantly top up all {MAX_HEARTS} hearts.</p>
            </div>
            <button
              type="button"
              className="btn-tactile btn-ghost btn-sm"
              disabled={state.hearts >= MAX_HEARTS || state.gems < HEART_REFILL_COST}
              onClick={onBuyHeartRefill}
            >
              <Gem size={13} /> {HEART_REFILL_COST}
            </button>
          </div>

          <div className="shop-item">
            <div className="shop-item-copy">
              <strong>
                <Shield size={14} /> Streak Freeze ({state.streakFreezes}/5)
              </strong>
              <p>Automatically protects your daily streak if you miss 1 day.</p>
            </div>
            <button
              type="button"
              className="btn-tactile btn-ghost btn-sm"
              disabled={state.streakFreezes >= 5 || state.gems < STREAK_FREEZE_COST}
              onClick={onBuyStreakFreeze}
            >
              <Gem size={13} /> {STREAK_FREEZE_COST}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
