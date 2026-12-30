import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Layers,
  LayoutGrid,
  RotateCw,
  Search,
  Shuffle,
  Sparkles,
  Volume2,
  Zap,
} from 'lucide-react';
import type { UserState } from '../types/langlen';
import { getAllVocabForLanguage } from '../data/curriculum';
import { LANGUAGES } from '../data/languages';
import { MAX_HEARTS } from '../lib/storage';
import { playTapSound, speakPhrase } from '../lib/audio';
import { KanaStudio } from '../components/KanaStudio';
import { PracticeModeArtwork } from '../components/SceneArtwork';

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
  const [viewMode, setViewMode] = useState<'grid' | 'flashcards'>('grid');
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const lang = state.activeLanguage;
  const langMeta = LANGUAGES[lang];
  const allVocab = useMemo(() => getAllVocabForLanguage(lang), [lang]);
  const masteredSet = useMemo(() => new Set(state.masteredWords[lang]), [lang, state.masteredWords]);

  const filteredVocab = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allVocab.filter((item) => {
      if (onlyMastered && !masteredSet.has(item.id)) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        (item.reading ?? '').toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });

    if (shuffleSeed === 0) return list;
    const copy = [...list];
    let s = shuffleSeed * 2654435761;
    for (let i = copy.length - 1; i > 0; i -= 1) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const j = s % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [allVocab, masteredSet, onlyMastered, query, shuffleSeed]);

  const safeIdx = filteredVocab.length > 0 ? cardIndex % filteredVocab.length : 0;
  const activeCard = filteredVocab[safeIdx];

  const stepCard = (delta: number) => {
    if (filteredVocab.length === 0) return;
    playTapSound(state.settings.soundEnabled);
    setIsFlipped(false);
    setCardIndex((prev) => (prev + delta + filteredVocab.length) % filteredVocab.length);
  };

  return (
    <div className="practice-view">
      <header className="section-intro">
        <h1>Practice Arena</h1>
        <p>
          Play quick mini-rounds, trace Japanese kana, flip flashcards, and tap any word to hear
          natural {langMeta.name} pronunciation.
        </p>
      </header>

      {/* Illustrated Arcade Cards */}
      <div className="arcade-grid">
        <article className="arcade-card arcade-emerald">
          <div className="arcade-top-row">
            <div className="arcade-icon">
              <Zap size={22} />
            </div>
            <PracticeModeArtwork kind="blitz" />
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
          <div className="arcade-top-row">
            <div className="arcade-icon">
              <Heart size={22} fill="currentColor" />
            </div>
            <PracticeModeArtwork kind="hearts" />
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

      {/* Interactive Phrasebook with 3D Flip Flashcard Deck */}
      <section className="card-surface phrasebook-section" aria-label="Interactive phrasebook">
        <div className="card-header-row">
          <div>
            <h2 className="card-title">
              <BookOpen size={17} /> {langMeta.name} Phrasebook
            </h2>
            <p className="card-subtitle">
              {masteredSet.size} of {allVocab.length} words practiced · flip flashcards or tap to
              listen
            </p>
          </div>

          <div className="phrasebook-controls">
            <div className="view-mode-switch" role="group" aria-label="Phrasebook view mode">
              <button
                type="button"
                className={`filter-chip ${viewMode === 'grid' ? 'active' : ''}`}
                aria-pressed={viewMode === 'grid'}
                onClick={() => {
                  playTapSound(state.settings.soundEnabled);
                  setViewMode('grid');
                }}
              >
                <LayoutGrid size={13} /> Grid
              </button>
              <button
                type="button"
                className={`filter-chip ${viewMode === 'flashcards' ? 'active' : ''}`}
                aria-pressed={viewMode === 'flashcards'}
                onClick={() => {
                  playTapSound(state.settings.soundEnabled);
                  setViewMode('flashcards');
                  setIsFlipped(false);
                }}
              >
                <Layers size={13} /> Flashcards
              </button>
            </div>

            <label className="search-field">
              <Search size={15} />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCardIndex(0);
                  setIsFlipped(false);
                }}
                placeholder="Search words..."
                aria-label="Search phrasebook"
              />
            </label>
            <button
              type="button"
              className={`filter-chip ${onlyMastered ? 'active' : ''}`}
              onClick={() => {
                setOnlyMastered((v) => !v);
                setCardIndex(0);
                setIsFlipped(false);
              }}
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
        ) : viewMode === 'flashcards' && activeCard ? (
          <div className="flashcard-deck">
            <div className="flashcard-meta-bar">
              <span className="flashcard-counter">
                Card {safeIdx + 1} / {filteredVocab.length}
              </span>
              <span className="vocab-tag">{activeCard.category}</span>
            </div>

            <div className="flashcard-scene">
              <div
                role="button"
                tabIndex={0}
                aria-pressed={isFlipped}
                className={`flashcard-card ${isFlipped ? 'is-flipped' : ''}`}
                onClick={() => {
                  playTapSound(state.settings.soundEnabled);
                  setIsFlipped((f) => !f);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    playTapSound(state.settings.soundEnabled);
                    setIsFlipped((f) => !f);
                  }
                }}
                aria-label={
                  isFlipped
                    ? `Back of flashcard: ${activeCard.meaning}. Click to flip back`
                    : `Front of flashcard: ${activeCard.term}. Click to reveal meaning`
                }
              >
                <div className="flashcard-face flashcard-front" aria-hidden={isFlipped}>
                  <span className="flashcard-hint-kicker">
                    <RotateCw size={12} /> Tap card to flip
                  </span>
                  <strong className="flashcard-term">{activeCard.term}</strong>
                  {activeCard.reading && (lang !== 'ja' || state.settings.showRomaji) && (
                    <span className="flashcard-reading">{activeCard.reading}</span>
                  )}
                  {masteredSet.has(activeCard.id) && (
                    <span className="flashcard-mastered-pill">
                      <CheckCircle2 size={13} /> Mastered
                    </span>
                  )}
                </div>

                <div className="flashcard-face flashcard-back" aria-hidden={!isFlipped}>
                  <span className="flashcard-hint-kicker">Meaning &amp; Example</span>
                  <strong className="flashcard-meaning">{activeCard.meaning}</strong>
                  <p className="flashcard-example">{activeCard.example}</p>
                  {activeCard.exampleMeaning && (
                    <p className="flashcard-example-trans">{activeCard.exampleMeaning}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flashcard-controls">
              <button
                type="button"
                className="btn-tactile btn-ghost btn-sm"
                onClick={() => stepCard(-1)}
                aria-label="Previous flashcard"
              >
                <ChevronLeft size={16} /> Prev
              </button>

              <button
                type="button"
                className="audio-btn"
                onClick={() => speakPhrase(activeCard.term, lang, { enabled: true })}
                aria-label={`Hear ${activeCard.term}`}
              >
                <Volume2 size={18} />
              </button>

              <button
                type="button"
                className="btn-tactile btn-ghost btn-sm"
                onClick={() => {
                  playTapSound(state.settings.soundEnabled);
                  setShuffleSeed((s) => s + 1);
                  setCardIndex(0);
                  setIsFlipped(false);
                }}
                aria-label="Shuffle flashcards"
              >
                <Shuffle size={14} /> Shuffle
              </button>

              <button
                type="button"
                className="btn-tactile btn-primary btn-sm"
                onClick={() => stepCard(1)}
                aria-label="Next flashcard"
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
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
