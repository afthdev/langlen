import React from 'react';
import {
  Award,
  Calendar,
  Check,
  Flame,
  Gem,
  Shield,
  Sparkles,
  Star,
  Target,
  Trophy,
} from 'lucide-react';
import type { DailyGoalOption, UserState } from '../types/langlen';
import { getAllLessonsForLanguage, getAllVocabForLanguage } from '../data/curriculum';
import { LANGUAGES } from '../data/languages';
import { formatFriendlyDate, getRecentDateKeys, getShortWeekday, toDateKey } from '../lib/date';
import {
  STREAK_FREEZE_COST,
  getDailyQuests,
  getLevelInfo,
  getTodayRecord,
} from '../lib/storage';
import { LanguageBadge } from '../components/LanguageBadge';

interface ProgressViewProps {
  state: UserState;
  onClaimQuest: (questId: string) => void;
  onChangeDailyGoal: (goal: DailyGoalOption) => void;
  onBuyStreakFreeze: () => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  state,
  onClaimQuest,
  onChangeDailyGoal,
  onBuyStreakFreeze,
}) => {
  const todayKey = toDateKey();
  const today = getTodayRecord(state);
  const quests = getDailyQuests(state);
  const levelInfo = getLevelInfo(state.totalXp);

  const last7Keys = getRecentDateKeys(7);
  const last14Keys = getRecentDateKeys(14);

  const weeklyPoints = last7Keys.map((key) => ({
    key,
    label: getShortWeekday(key),
    xp: state.dailyRecords[key]?.xp ?? 0,
    isToday: key === todayKey,
  }));

  const maxChartXp = Math.max(state.dailyGoalXp * 1.2, ...weeklyPoints.map((d) => d.xp), 50);
  const weeklyTotalXp = weeklyPoints.reduce((sum, d) => sum + d.xp, 0);
  const activeDaysLast14 = last14Keys.filter((k) => (state.dailyRecords[k]?.xp ?? 0) > 0).length;

  return (
    <div className="progress-view">
      <header className="section-intro">
        <h1>Daily Record & Streak</h1>
        <p>Small daily wins compound into effortless fluency.</p>
      </header>

      {/* Top KPI Grid */}
      <section className="kpi-grid" aria-label="Headline statistics">
        <div className="kpi-card kpi-streak">
          <div className="kpi-icon">
            <Flame size={20} />
          </div>
          <div>
            <span className="kpi-label">Current Streak</span>
            <strong className="kpi-value">
              {state.currentStreak} {state.currentStreak === 1 ? 'day' : 'days'}
            </strong>
            <span className="kpi-sub">Best: {state.bestStreak} days</span>
          </div>
        </div>

        <div className="kpi-card kpi-xp">
          <div className="kpi-icon">
            <Sparkles size={20} />
          </div>
          <div>
            <span className="kpi-label">Today&apos;s Score</span>
            <strong className="kpi-value">{today.xp} XP</strong>
            <span className="kpi-sub">
              Goal: {state.dailyGoalXp} XP · {today.lessonsCompleted} rounds
            </span>
          </div>
        </div>

        <div className="kpi-card kpi-level">
          <div className="kpi-icon">
            <Trophy size={20} />
          </div>
          <div>
            <span className="kpi-label">Level {levelInfo.level}</span>
            <strong className="kpi-value">{levelInfo.title}</strong>
            <span className="kpi-sub">{state.totalXp} Total XP</span>
          </div>
        </div>

        <div className="kpi-card kpi-freeze">
          <div className="kpi-icon">
            <Shield size={20} />
          </div>
          <div>
            <span className="kpi-label">Streak Freeze</span>
            <strong className="kpi-value">{state.streakFreezes} equipped</strong>
            <button
              type="button"
              className="mini-buy-btn"
              disabled={state.gems < STREAK_FREEZE_COST || state.streakFreezes >= 5}
              onClick={onBuyStreakFreeze}
            >
              <Gem size={12} /> +1 ({STREAK_FREEZE_COST})
            </button>
          </div>
        </div>
      </section>

      {/* 7-Day XP Bar Chart + Daily Goal Selector */}
      <section className="card-surface chart-card" aria-label="7-day daily XP score chart">
        <div className="card-header-row">
          <div>
            <h2 className="card-title">
              <Target size={17} /> 7-Day Daily XP
            </h2>
            <p className="card-subtitle">
              {weeklyTotalXp} XP earned in the last 7 days · dashed line = daily goal
            </p>
          </div>

          <div className="goal-pills" role="group" aria-label="Daily XP target">
            {([30, 50, 100] as const).map((goal) => (
              <button
                key={goal}
                type="button"
                className={`filter-chip ${state.dailyGoalXp === goal ? 'active' : ''}`}
                onClick={() => onChangeDailyGoal(goal)}
              >
                {goal} XP
              </button>
            ))}
          </div>
        </div>

        <div className="bar-chart-wrap">
          <div className="bars-vals-row">
            {weeklyPoints.map((pt) => (
              <span key={`${pt.key}-val`} className="bar-val">
                {pt.xp > 0 ? pt.xp : ''}
              </span>
            ))}
          </div>

          <div className="bars-plot-area">
            <div
              className="goal-line"
              style={{
                bottom: `${Math.min(100, Math.round((state.dailyGoalXp / maxChartXp) * 1000) / 10)}%`,
              }}
            >
              <span>Goal {state.dailyGoalXp}</span>
            </div>

            <div className="bars-track-row">
              {weeklyPoints.map((pt) => {
                const heightPct =
                  pt.xp > 0
                    ? Math.max(8, Math.round((pt.xp / maxChartXp) * 1000) / 10)
                    : 4;
                const hitGoal = pt.xp >= state.dailyGoalXp;
                return (
                  <div key={pt.key} className="bar-track">
                    <div
                      className={`bar-fill ${hitGoal ? 'hit' : pt.xp > 0 ? 'partial' : 'empty'} ${
                        pt.isToday ? 'today' : ''
                      }`}
                      style={{ height: `${heightPct}%` }}
                      title={`${formatFriendlyDate(pt.key)}: ${pt.xp} XP`}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bars-days-row">
            {weeklyPoints.map((pt) => (
              <span key={`${pt.key}-day`} className={`bar-day ${pt.isToday ? 'today' : ''}`}>
                {pt.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 14-Day Streak Calendar Strip */}
      <section className="card-surface" aria-label="14-day streak history">
        <div className="card-header-row">
          <div>
            <h2 className="card-title">
              <Calendar size={17} /> 14-Day Streak Calendar
            </h2>
            <p className="card-subtitle">
              {activeDaysLast14} active {activeDaysLast14 === 1 ? 'day' : 'days'} in the past two
              weeks
            </p>
          </div>
        </div>

        <div className="streak-strip">
          {last14Keys.map((key) => {
            const rec = state.dailyRecords[key];
            const xp = rec?.xp ?? 0;
            const status =
              xp >= state.dailyGoalXp ? 'goal' : xp > 0 ? 'active' : 'idle';
            const isToday = key === todayKey;
            return (
              <div
                key={key}
                className={`streak-day ${status} ${isToday ? 'is-today' : ''}`}
                title={`${formatFriendlyDate(key)} — ${xp} XP`}
              >
                <span className="streak-day-dow">{getShortWeekday(key)}</span>
                <span className="streak-day-dot">
                  {status === 'goal' ? (
                    <Flame size={14} />
                  ) : status === 'active' ? (
                    <Check size={13} strokeWidth={3} />
                  ) : (
                    <span>{key.slice(-2)}</span>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Daily Quests */}
      <section className="card-surface" aria-label="Daily quests">
        <div className="card-header-row">
          <div>
            <h2 className="card-title">
              <Award size={17} /> Daily Quests
            </h2>
            <p className="card-subtitle">Complete bite-sized goals for bonus gems & XP</p>
          </div>
        </div>

        <div className="quests-list">
          {quests.map((q) => {
            const pct = Math.min(100, Math.round((q.current / q.target) * 100));
            const ready = q.current >= q.target && !q.claimed;
            return (
              <div key={q.id} className={`quest-row ${q.claimed ? 'claimed' : ''}`}>
                <div className="quest-main">
                  <div className="quest-top">
                    <strong>{q.title}</strong>
                    <span className="quest-progress-text">
                      {q.current} / {q.target}
                    </span>
                  </div>
                  <p className="quest-desc">{q.description}</p>
                  <div className="quest-bar-track">
                    <div className="quest-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="quest-action">
                  {q.claimed ? (
                    <span className="claimed-badge">
                      <Check size={14} /> Claimed
                    </span>
                  ) : ready ? (
                    <button
                      type="button"
                      className="btn-tactile btn-primary btn-sm"
                      onClick={() => onClaimQuest(q.id)}
                    >
                      <span>
                        Claim +{q.rewardGems} <Gem size={12} />
                      </span>
                    </button>
                  ) : (
                    <span className="quest-reward-pill">
                      +{q.rewardGems} <Gem size={12} /> · +{q.rewardXp} XP
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Language Mastery Split (Japanese & English) */}
      <section className="lang-progress-grid" aria-label="Progress per language">
        {(['ja', 'en'] as const).map((code) => {
          const meta = LANGUAGES[code];
          const lessons = getAllLessonsForLanguage(code);
          const doneLessons = lessons.filter((l) => Boolean(state.completedLessons[l.id])).length;
          const totalVocab = getAllVocabForLanguage(code).length;
          const masteredCount = state.masteredWords[code].length;
          const pct = lessons.length > 0 ? Math.round((doneLessons / lessons.length) * 100) : 0;

          return (
            <div key={code} className="card-surface lang-stat-card">
              <div className="lang-stat-head">
                <LanguageBadge language={code} size={28} />
                <div>
                  <h3>{meta.name}</h3>
                  <span>{state.xpByLanguage[code]} XP</span>
                </div>
                <strong className="lang-pct">{pct}%</strong>
              </div>
              <div className="quest-bar-track">
                <div className="quest-bar-fill" style={{ width: `${pct}%` }} />
              </div>
              <div className="lang-stat-foot">
                <span>
                  {doneLessons}/{lessons.length} lessons
                </span>
                <span>
                  {masteredCount}/{totalVocab} words
                </span>
              </div>
            </div>
          );
        })}
      </section>

      {/* Recent Activity Log */}
      <section className="card-surface" aria-label="Recent sessions">
        <div className="card-header-row">
          <div>
            <h2 className="card-title">Recent Sessions</h2>
            <p className="card-subtitle">Your latest scores across English and Japanese</p>
          </div>
        </div>

        {state.recentSessions.length === 0 ? (
          <div className="empty-inline">
            <p>Play your first lesson to record your score and ignite your streak!</p>
          </div>
        ) : (
          <div className="sessions-list">
            {state.recentSessions.slice(0, 8).map((s) => (
              <div key={s.id} className="session-row">
                <LanguageBadge language={s.language} size={24} />
                <div className="session-info">
                  <strong>{s.lessonTitle}</strong>
                  <span>
                    {formatFriendlyDate(s.dateKey)} · {s.accuracy}% accuracy · {s.bestCombo}x combo
                  </span>
                </div>
                <div className="session-right">
                  <span className="session-xp">+{s.xpEarned} XP</span>
                  <span className="session-stars">
                    {[1, 2, 3].map((st) => (
                      <Star
                        key={st}
                        size={11}
                        className={st <= s.stars ? 'star-filled' : 'star-empty'}
                        fill={st <= s.stars ? 'currentColor' : 'none'}
                      />
                    ))}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
