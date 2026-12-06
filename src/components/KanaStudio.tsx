import React, { useState } from 'react';
import { Sparkles, Volume2 } from 'lucide-react';
import { KANA_CHART, type KanaEntry } from '../data/languages';
import { playTapSound, speakPhrase } from '../lib/audio';

type KanaMode = 'hiragana' | 'katakana' | 'both';

interface KanaStudioProps {
  soundEnabled: boolean;
}

export const KanaStudio: React.FC<KanaStudioProps> = ({ soundEnabled }) => {
  const [scriptMode, setScriptMode] = useState<KanaMode>('hiragana');
  const [selected, setSelected] = useState<KanaEntry>(KANA_CHART[0]);

  const handleTap = (entry: KanaEntry) => {
    playTapSound(soundEnabled);
    setSelected(entry);
    const charToSpeak = scriptMode === 'katakana' ? entry.katakana : entry.hiragana;
    speakPhrase(charToSpeak, 'ja', { enabled: true });
  };

  return (
    <section
      className="card-surface kana-section"
      aria-label="Hiragana and Katakana Alphabet Studio"
    >
      <div className="card-header-row">
        <div>
          <h2 className="card-title">
            <Sparkles size={17} /> Hiragana &amp; Katakana Alphabets
          </h2>
          <p className="card-subtitle">
            Tap any Japanese character to hear its sound with Latin romaji &amp; examples
          </p>
        </div>

        <div className="kana-mode-tabs" role="tablist" aria-label="Choose Japanese alphabet script">
          {(
            [
              { id: 'hiragana', label: 'Hiragana あ' },
              { id: 'katakana', label: 'Katakana ア' },
              { id: 'both', label: 'Both あ/ア' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={scriptMode === tab.id}
              className={`filter-chip ${scriptMode === tab.id ? 'active' : ''}`}
              onClick={() => {
                playTapSound(soundEnabled);
                setScriptMode(tab.id);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Selected character inspector with audio */}
      <div className="kana-spotlight" role="status">
        <div className="kana-spotlight-glyphs">
          <div className="spotlight-char-pair">
            <span className="spotlight-main" lang="ja">
              {scriptMode === 'katakana' ? selected.katakana : selected.hiragana}
            </span>
            <span className="spotlight-twin" lang="ja">
              {scriptMode === 'katakana' ? selected.hiragana : selected.katakana}
            </span>
          </div>
          <div className="spotlight-info">
            <div className="spotlight-romaji-row">
              <strong>{selected.romaji}</strong>
              <span className="spotlight-row-tag">{selected.row}</span>
            </div>
            <span className="spotlight-hint">Sound: {selected.hint}</span>
            <div className="spotlight-examples">
              <span>Hiragana: {selected.exampleHira}</span>
              <span>Katakana: {selected.exampleKata}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="audio-btn"
          onClick={() =>
            speakPhrase(
              scriptMode === 'katakana' ? selected.katakana : selected.hiragana,
              'ja',
              { enabled: true },
            )
          }
          aria-label={`Play sound for ${selected.romaji}`}
        >
          <Volume2 size={20} />
        </button>
      </div>

      {/* Interactive 46-character Grid */}
      <div className={`kana-grid ${scriptMode === 'both' ? 'kana-grid-both' : ''}`}>
        {KANA_CHART.map((entry) => {
          const isSelected = selected.romaji === entry.romaji;
          return (
            <button
              key={entry.romaji}
              type="button"
              className={`kana-tile ${isSelected ? 'active' : ''}`}
              onClick={() => handleTap(entry)}
              title={`${entry.hiragana} / ${entry.katakana} (${entry.romaji}) — ${entry.hint}`}
              aria-label={`${entry.hiragana} ${entry.katakana}, pronounced ${entry.romaji}`}
            >
              {scriptMode === 'both' ? (
                <span className="kana-dual-chars" lang="ja">
                  <span>{entry.hiragana}</span>
                  <span className="kana-dual-sep">/</span>
                  <span>{entry.katakana}</span>
                </span>
              ) : (
                <span className="kana-char" lang="ja">
                  {scriptMode === 'katakana' ? entry.katakana : entry.hiragana}
                </span>
              )}
              <span className="kana-romaji">{entry.romaji}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
