import { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, X } from 'lucide-react';
import type {
  AppTab,
  DailyGoalOption,
  LanguageCode,
  LessonNode,
  StoryEpisode,
  ThemePreference,
  UserState,
} from './types/langlen';
import {
  HEART_REFILL_COST,
  MAX_HEARTS,
  STREAK_FREEZE_COST,
  claimDailyQuest,
  clearUserState,
  getDailyQuests,
  loadUserState,
  markDailyHiraganaResult,
  recordCompletedSession,
  saveUserState,
  shouldShowDailyHiraganaPopup,
} from './lib/storage';
import { buildPracticeLesson } from './lib/blitzGenerator';
import { playCelebrateSound, playTapSound } from './lib/audio';
import { toDateKey } from './lib/date';
import { TopBar } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { HeartsShopModal, SettingsModal } from './components/Modals';
import { DailyHiraganaModal } from './components/DailyHiraganaModal';
import { LearnView } from './views/LearnView';
import { StoriesView } from './views/StoriesView';
import { PracticeView } from './views/PracticeView';
import { ProgressView } from './views/ProgressView';
import { LessonPlayer } from './views/LessonPlayer';
import { StoryPlayer } from './views/StoryPlayer';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface ActiveSession {
  lesson: LessonNode;
  mode: 'lesson' | 'blitz' | 'hearts';
}

export function App() {
  const [state, setState] = useState<UserState>(() => loadUserState());
  const [activeTab, setActiveTab] = useState<AppTab>('learn');
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
  const [activeStory, setActiveStory] = useState<StoryEpisode | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showHeartsShop, setShowHeartsShop] = useState(false);
  const [showDailyKana, setShowDailyKana] = useState<boolean>(() =>
    shouldShowDailyHiraganaPopup(loadUserState()),
  );
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissInstall, setDismissInstall] = useState(false);

  // Persist user state on every change
  useEffect(() => {
    saveUserState(state);
  }, [state]);

  // Apply light/dark theme attribute to document root
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'system') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', state.settings.theme);
    }
  }, [state.settings.theme]);

  // Capture PWA install event when available
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const unclaimedQuestsCount = useMemo(() => {
    return getDailyQuests(state).filter((q) => !q.claimed && q.current >= q.target).length;
  }, [state]);

  const handleSelectLanguage = useCallback(
    (lang: LanguageCode) => {
      playTapSound(state.settings.soundEnabled);
      setState((prev) => {
        const next = { ...prev, activeLanguage: lang };
        if (lang === 'ja' && shouldShowDailyHiraganaPopup(next)) {
          setShowDailyKana(true);
        } else if (lang !== 'ja') {
          setShowDailyKana(false);
        }
        return next;
      });
    },
    [state.settings.soundEnabled],
  );

  const handleStartLesson = useCallback(
    (lesson: LessonNode) => {
      playTapSound(state.settings.soundEnabled);
      setActiveSession({ lesson, mode: 'lesson' });
    },
    [state.settings.soundEnabled],
  );

  const handleStartStory = useCallback(
    (episode: StoryEpisode) => {
      playTapSound(state.settings.soundEnabled);
      setActiveStory(episode);
    },
    [state.settings.soundEnabled],
  );

  const handleStartBlitz = useCallback(() => {
    playTapSound(state.settings.soundEnabled);
    const blitz = buildPracticeLesson(
      state.activeLanguage,
      'blitz',
      state.masteredWords[state.activeLanguage],
    );
    setActiveSession({ lesson: blitz, mode: 'blitz' });
  }, [state.activeLanguage, state.masteredWords, state.settings.soundEnabled]);

  const handleStartHeartRescue = useCallback(() => {
    playTapSound(state.settings.soundEnabled);
    const rescue = buildPracticeLesson(
      state.activeLanguage,
      'hearts',
      state.masteredWords[state.activeLanguage],
    );
    setActiveSession({ lesson: rescue, mode: 'hearts' });
  }, [state.activeLanguage, state.masteredWords, state.settings.soundEnabled]);

  const handleLoseHeart = useCallback(() => {
    setState((prev) => ({
      ...prev,
      hearts: Math.max(0, prev.hearts - 1),
      lastHeartRefillAt: prev.hearts === MAX_HEARTS ? Date.now() : prev.lastHeartRefillAt,
    }));
  }, []);

  const handleBuyHeartRefill = useCallback(() => {
    setState((prev) => {
      if (prev.hearts >= MAX_HEARTS || prev.gems < HEART_REFILL_COST) return prev;
      playCelebrateSound(prev.settings.soundEnabled);
      return {
        ...prev,
        hearts: MAX_HEARTS,
        gems: prev.gems - HEART_REFILL_COST,
        lastHeartRefillAt: Date.now(),
      };
    });
  }, []);

  const handleBuyStreakFreeze = useCallback(() => {
    setState((prev) => {
      if (prev.streakFreezes >= 5 || prev.gems < STREAK_FREEZE_COST) return prev;
      playCelebrateSound(prev.settings.soundEnabled);
      return {
        ...prev,
        streakFreezes: prev.streakFreezes + 1,
        gems: prev.gems - STREAK_FREEZE_COST,
      };
    });
  }, []);

  const handleCompleteSession = useCallback(
    (result: { xpEarned: number; accuracy: number; bestCombo: number; minutesSpent: number }) => {
      if (!activeSession) return;
      setState((prev) =>
        recordCompletedSession(prev, {
          language: activeSession.lesson.language,
          lessonId: activeSession.lesson.id,
          lessonTitle: activeSession.lesson.title,
          mode: activeSession.mode,
          xpEarned: result.xpEarned,
          accuracy: result.accuracy,
          bestCombo: result.bestCombo,
          vocabIds: activeSession.lesson.vocab.map((v) => v.id),
          minutesSpent: result.minutesSpent,
        }),
      );
    },
    [activeSession],
  );

  const handleCompleteStory = useCallback(
    (result: { xpEarned: number; accuracy: number }) => {
      if (!activeStory) return;
      setState((prev) =>
        recordCompletedSession(prev, {
          language: activeStory.language,
          lessonId: activeStory.id,
          lessonTitle: `Story Ch.${activeStory.chapter}: ${activeStory.title}`,
          mode: 'story',
          xpEarned: result.xpEarned,
          accuracy: result.accuracy,
          bestCombo: 3,
          vocabIds: [],
          minutesSpent: activeStory.durationMin,
        }),
      );
    },
    [activeStory],
  );

  const handleDailyKanaResult = useCallback(
    (result: { solved: boolean; kana: string; romaji: string }) => {
      setState((prev) => markDailyHiraganaResult(prev, result));
    },
    [],
  );

  const handleSkipDailyKana = useCallback(() => {
    setState((prev) =>
      markDailyHiraganaResult(prev, { solved: false, kana: '', romaji: '' }),
    );
    setShowDailyKana(false);
  }, []);

  const handleClaimQuest = useCallback((questId: string) => {
    setState((prev) => {
      const updated = claimDailyQuest(prev, questId);
      if (updated !== prev) {
        playCelebrateSound(prev.settings.soundEnabled);
      }
      return updated;
    });
  }, []);

  const handleChangeDailyGoal = useCallback((goal: DailyGoalOption) => {
    setState((prev) => ({ ...prev, dailyGoalXp: goal }));
  }, []);

  const handleChangeTheme = useCallback((theme: ThemePreference) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, theme },
    }));
  }, []);

  const handleToggleSound = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, soundEnabled: !prev.settings.soundEnabled },
    }));
  }, []);

  const handleToggleRomaji = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, showRomaji: !prev.settings.showRomaji },
    }));
  }, []);

  const handleResetProgress = useCallback(() => {
    const fresh = clearUserState();
    setState(fresh);
    setActiveSession(null);
    setActiveStory(null);
    setActiveTab('learn');
    setShowDailyKana(shouldShowDailyHiraganaPopup(fresh));
  }, []);

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  if (activeSession) {
    return (
      <LessonPlayer
        key={activeSession.lesson.id}
        lesson={activeSession.lesson}
        mode={activeSession.mode}
        hearts={state.hearts}
        gems={state.gems}
        soundEnabled={state.settings.soundEnabled}
        showRomaji={state.settings.showRomaji}
        onToggleRomaji={handleToggleRomaji}
        onLoseHeart={handleLoseHeart}
        onBuyHeartRefill={handleBuyHeartRefill}
        onStartHeartRescue={handleStartHeartRescue}
        onComplete={handleCompleteSession}
        onExit={() => setActiveSession(null)}
      />
    );
  }

  if (activeStory) {
    return (
      <StoryPlayer
        key={activeStory.id}
        episode={activeStory}
        soundEnabled={state.settings.soundEnabled}
        showRomaji={state.settings.showRomaji}
        onToggleRomaji={handleToggleRomaji}
        onComplete={handleCompleteStory}
        onExit={() => setActiveStory(null)}
      />
    );
  }

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <TopBar
        state={state}
        onSelectLanguage={handleSelectLanguage}
        onOpenHearts={() => setShowHeartsShop(true)}
        onOpenSettings={() => setShowSettings(true)}
      />

      {installPrompt && !dismissInstall && (
        <div className="install-banner">
          <span>Install LangLen for offline daily practice</span>
          <div className="install-banner-actions">
            <button
              type="button"
              className="btn-tactile btn-primary btn-sm"
              onClick={handleInstallPwa}
            >
              <Download size={14} /> Install
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setDismissInstall(true)}
              aria-label="Dismiss install banner"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      <main id="main-content" className="main-container" tabIndex={-1}>
        {activeTab === 'learn' && (
          <LearnView
            state={state}
            onStartLesson={handleStartLesson}
            onStartBlitz={handleStartBlitz}
            onStartStory={handleStartStory}
            onGoToPractice={() => setActiveTab('practice')}
          />
        )}
        {activeTab === 'stories' && (
          <StoriesView state={state} onStartStory={handleStartStory} />
        )}
        {activeTab === 'practice' && (
          <PracticeView
            state={state}
            onStartBlitz={handleStartBlitz}
            onStartHeartRescue={handleStartHeartRescue}
            onOpenDailyKana={() => setShowDailyKana(true)}
          />
        )}
        {activeTab === 'progress' && (
          <ProgressView
            state={state}
            onClaimQuest={handleClaimQuest}
            onChangeDailyGoal={handleChangeDailyGoal}
            onBuyStreakFreeze={handleBuyStreakFreeze}
          />
        )}
      </main>

      <footer className="app-watermark">
        <span>Crafted by afthdev.ai</span>
      </footer>

      <BottomNav
        activeTab={activeTab}
        onChangeTab={(tab) => {
          playTapSound(state.settings.soundEnabled);
          setActiveTab(tab);
        }}
        unclaimedQuestsCount={unclaimedQuestsCount}
      />

      {showDailyKana && state.activeLanguage === 'ja' && (
        <DailyHiraganaModal
          soundEnabled={state.settings.soundEnabled}
          alreadyClaimedToday={state.dailyKanaHandledDate === toDateKey()}
          onResult={handleDailyKanaResult}
          onSkip={handleSkipDailyKana}
        />
      )}

      {showSettings && (
        <SettingsModal
          state={state}
          onClose={() => setShowSettings(false)}
          onToggleSound={handleToggleSound}
          onToggleRomaji={handleToggleRomaji}
          onChangeTheme={handleChangeTheme}
          onChangeDailyGoal={handleChangeDailyGoal}
          onResetProgress={handleResetProgress}
        />
      )}

      {showHeartsShop && (
        <HeartsShopModal
          state={state}
          onClose={() => setShowHeartsShop(false)}
          onStartHeartRescue={handleStartHeartRescue}
          onBuyHeartRefill={handleBuyHeartRefill}
          onBuyStreakFreeze={handleBuyStreakFreeze}
        />
      )}
    </div>
  );
}

export default App;
