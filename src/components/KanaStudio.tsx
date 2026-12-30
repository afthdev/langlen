import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Eraser, PenTool, Sparkles, Volume2 } from 'lucide-react';
import { KANA_CHART, type KanaEntry } from '../data/languages';
import { playCelebrateSound, playTapSound, speakPhrase } from '../lib/audio';

type KanaMode = 'hiragana' | 'katakana' | 'both';

interface KanaStudioProps {
  soundEnabled: boolean;
}

export const KanaStudio: React.FC<KanaStudioProps> = ({ soundEnabled }) => {
  const [scriptMode, setScriptMode] = useState<KanaMode>('hiragana');
  const [selected, setSelected] = useState<KanaEntry>(KANA_CHART[0]);
  const [showTracePad, setShowTracePad] = useState(true);
  const [strokeCount, setStrokeCount] = useState(0);
  const [tracedBurst, setTracedBurst] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dprRef = useRef(1);
  const burstTimerRef = useRef<number | null>(null);
  const isDrawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  const activeGlyph = scriptMode === 'katakana' ? selected.katakana : selected.hiragana;

  const syncCanvasResolution = useCallback(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const rect = stage.getBoundingClientRect();
    const cssWidth = rect.width > 0 ? rect.width : 180;
    const cssHeight = rect.height > 0 ? rect.height : 132;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const targetW = Math.max(1, Math.round(cssWidth * dpr));
    const targetH = Math.max(1, Math.round(cssHeight * dpr));
    dprRef.current = dpr;
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      setStrokeCount(0);
    }
  }, []);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save?.();
    ctx.setTransform?.(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore?.();
    setStrokeCount(0);
    setTracedBurst(false);
  }, []);

  // Keep canvas backing store matched to CSS rect * devicePixelRatio for crisp 1:1 strokes
  useEffect(() => {
    if (!showTracePad) return;
    syncCanvasResolution();
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      syncCanvasResolution();
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, [showTracePad, syncCanvasResolution]);

  // Clear burst timeout on unmount
  useEffect(() => {
    return () => {
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
    };
  }, []);

  // Clear ink pad whenever user switches character or script
  useEffect(() => {
    clearCanvas();
  }, [activeGlyph, clearCanvas]);

  const handleTap = (entry: KanaEntry) => {
    playTapSound(soundEnabled);
    setSelected(entry);
    const charToSpeak = scriptMode === 'katakana' ? entry.katakana : entry.hiragana;
    speakPhrase(charToSpeak, 'ja', { enabled: true });
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    syncCanvasResolution();
    canvas.setPointerCapture?.(e.pointerId);
    const pt = getCanvasPoint(e);
    isDrawingRef.current = true;
    lastPtRef.current = pt;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      const dpr = dprRef.current;
      ctx.setTransform?.(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#E2A72E';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    setStrokeCount((c) => c + 1);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas || !lastPtRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = dprRef.current;
    const pt = getCanvasPoint(e);
    ctx.setTransform?.(dpr, 0, 0, dpr, 0, 0);
    ctx.strokeStyle = '#E2A72E';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPtRef.current = pt;
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPtRef.current = null;
  };

  const handleStampNice = () => {
    if (strokeCount === 0) return;
    setTracedBurst(true);
    playCelebrateSound(soundEnabled);
    speakPhrase(activeGlyph, 'ja', { enabled: soundEnabled });
    if (burstTimerRef.current !== null) {
      window.clearTimeout(burstTimerRef.current);
    }
    burstTimerRef.current = window.setTimeout(() => {
      setTracedBurst(false);
      burstTimerRef.current = null;
    }, 1400);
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
            Tap any Japanese character to hear its sound, then trace it on the calligraphy pad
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

      {/* Selected character inspector with audio & interactive calligraphy tracing pad */}
      <div className="kana-spotlight-grid">
        <div className="kana-spotlight" role="status">
          <div className="kana-spotlight-glyphs">
            <div className="spotlight-char-pair">
              <span className="spotlight-main" lang="ja" key={activeGlyph}>
                {activeGlyph}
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

          <div className="spotlight-btn-col">
            <button
              type="button"
              className="audio-btn"
              onClick={() => speakPhrase(activeGlyph, 'ja', { enabled: true })}
              aria-label={`Play sound for ${selected.romaji}`}
            >
              <Volume2 size={20} />
            </button>
            <button
              type="button"
              className={`filter-chip trace-toggle-btn ${showTracePad ? 'active' : ''}`}
              onClick={() => setShowTracePad((v) => !v)}
              aria-pressed={showTracePad}
            >
              <PenTool size={13} />
              <span>Trace</span>
            </button>
          </div>
        </div>

        {showTracePad && (
          <div className={`kana-trace-card ${tracedBurst ? 'is-burst' : ''}`}>
            <div className="kana-trace-head">
              <span className="kana-trace-label">
                <PenTool size={13} /> Trace &ldquo;{activeGlyph}&rdquo; ({selected.romaji})
              </span>
              <div className="kana-trace-actions">
                <button
                  type="button"
                  className="trace-mini-btn"
                  onClick={clearCanvas}
                  aria-label="Clear tracing canvas"
                  title="Clear"
                >
                  <Eraser size={13} />
                </button>
                <button
                  type="button"
                  className="trace-mini-btn trace-check-btn"
                  disabled={strokeCount === 0}
                  onClick={handleStampNice}
                  aria-label="Check traced character"
                  title="Celebrate trace"
                >
                  <Check size={13} />
                </button>
              </div>
            </div>

            <div className="kana-trace-stage" ref={stageRef}>
              <span className="kana-trace-guide" lang="ja" aria-hidden="true">
                {activeGlyph}
              </span>
              <canvas
                ref={canvasRef}
                width={180}
                height={132}
                className="kana-trace-canvas"
                aria-label={`Interactive tracing canvas for ${activeGlyph}`}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
              />
              {tracedBurst && (
                <span className="trace-stamp" role="status">
                  きれい! Nice!
                </span>
              )}
            </div>
          </div>
        )}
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
