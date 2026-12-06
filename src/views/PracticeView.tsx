import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Heart, Search, Sparkles, Volume2, Zap } from 'lucide-react';
import type { UserState } from '../types/langlen';
import { getAllVocabForLanguage } from '../data/curriculum';
import { LANGUAGES } from '../data/languages';
import { MAX_HEARTS } from '../lib/storage';
import { speakPhrase } from '../lib/audio';
import { KanaStudio } from '../components/KanaStudio';

interface PracticeViewProps {
  state: UserState;
  onStartBlitz: () => void;
  onStartHeartRescue: () => void;
  onOpenDailyKana?: () => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  state,
  onStartBlitz,
  onStartHeartRescue,
  onOpenDailyKana,
}) => {
  const [query, setQuery] = useState('');
  const [onlyMastered, setOnlyMastered] = useState(false);

  const lang = state.activeLanguage;
  const langMeta = LANGUAGES[lang];
  const allVocab = useMemo(() => getAllVocabForLanguage(lang), [lang]);
  const masteredSet = useMemo(() => new Set(state.masteredWords[lang]), [lang, state.masteredWords]);

  const filteredVocab = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allVocab.filter((item) => {
      if (onlyMastered && !masteredSet.has(item.id)) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        (item.reading ?? '').toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [allVocab, masteredSet, onlyMastered, query]);

  return (
    <div className="practice-view">
      <header className="section-intro">
        <h1>Practice Arena</h1>
        <p>
          Play quick mini-rounds, explore alphabets, and tap any word to hear natural{' '}
          {langMeta.name} pronunciation.
        </p>
      </header>

      {/* Arcade Cards */}
      <div className="arcade-grid">
        <article className="arcade-card arcade-emerald">
          <div className="arcade-icon">
            <Zap size={22} />
          </div>
          <div className="arcade-body">
            <h2>Word Blitz</h2>
            <p>
              5 rapid-fire mixed questions from your {langMeta.name} deck. Great for building daily
              XP &amp; combos!
            </p>
          </div>
          <button type="button" className="btn-tactile btn-primary" onClick={onStartBlitz}>
            <span>Play Blitz (+25 XP)</span>
          </button>
        </article>

        <article className="arcade-card arcade-rose">
          <div className="arcade-icon">
            <Heart size={22} fill="currentColor" />
          </div>
          <div className="arcade-body">
            <h2>Heart Refill Practice</h2>
            <p>
              {state.hearts >= MAX_HEARTS
                ? 'Your hearts are full (5/5), and you can still play anytime for bonus XP!'
                : `You have ${state.hearts}/${MAX_HEARTS} hearts. Finish a gentle warm-up to restore +2 hearts free!`}
            </p>
          </div>
          <button type="button" className="btn-tactile btn-ghost" onClick={onStartHeartRescue}>
            <span>Practice (+2 Hearts)</span>
          </button>
        </article>
      </div>

      {/* Hiragana & Katakana Alphabet Studio (Japanese) */}
      {lang === 'ja' && (
        <>
          <KanaStudio soundEnabled={state.settings.soundEnabled} />
          {onOpenDailyKana && (
            <div className="daily-kana-revisit-bar">
              <div>
                <strong>
                  <Sparkles size={15} /> Daily Hiragana Spark
                </strong>
                <span>
                  Solved {state.dailyKanaSolvedCount} daily{' '}
                  {state.dailyKanaSolvedCount === 1 ? 'challenge' : 'challenges'} so far
                </span>
              </div>
              <button
                type="button"
                className="btn-tactile btn-ghost btn-sm"
                onClick={onOpenDailyKana}
              >
                Open Today&apos;s Kana
              </button>
            </div>
          )}
        </>
      )}

      {/* Interactive Phrasebook */}
      <section className="card-surface phrasebook-section" aria-label="Interactive phrasebook">
        <div className="card-header-row">
          <div>
            <h2 className="card-title">
              <BookOpen size={17} /> {langMeta.name} Phrasebook
            </h2>
            <p className="card-subtitle">
              {masteredSet.size} of {allVocab.length} words practiced · tap speaker to listen
            </p>
          </div>

          <div className="phrasebook-controls">
            <label className="search-field">
              <Search size={15} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search words..."
                aria-label="Search phrasebook"
              />
            </label>
            <button
              type="button"
              className={`filter-chip ${onlyMastered ? 'active' : ''}`}
              onClick={() => setOnlyMastered((v) => !v)}
            >
              Mastered ({masteredSet.size})
            </button>
          </div>
        </div>

        {filteredVocab.length === 0 ? (
          <div className="empty-inline">
            <p>
              {onlyMastered
                ? 'Complete your first lesson to start unlocking mastered phrases!'
                : 'No matching words found. Try another search term.'}
            </p>
          </div>
        ) : (
          <div className="vocab-grid">
            {filteredVocab.map((item) => {
              const mastered = masteredSet.has(item.id);
              return (
                <div key={item.id} className={`vocab-card ${mastered ? 'mastered' : ''}`}>
                  <div className="vocab-card-top">
                    <div>
                      <div className="vocab-term-row">
                        <span className="vocab-term">{item.term}</span>
                        {mastered && (
                          <CheckCircle2
                            size={15}
                            className="vocab-check"
                            aria-label="Mastered"
                          />
                        )}
                      </div>
                      {item.reading && (lang !== 'ja' || state.settings.showRomaji) && (
                        <span className="vocab-reading">{item.reading}</span>
                      )}
                    </div>
                    <button
                      type="button"
                      className="audio-mini-btn"
                      onClick={() => speakPhrase(item.term, lang, { enabled: true })}
                      aria-label={`Hear ${item.term}`}
                    >
                      <Volume2 size={15} />
                    </button>
                  </div>
                  <p className="vocab-meaning">{item.meaning}</p>
                  <p className="vocab-example">{item.example}</p>
                  <span className="vocab-tag">{item.category}</span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
