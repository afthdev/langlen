import type { LanguageCode } from '../types/langlen';
import { LANGUAGES } from '../data/languages';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  startOffsetSec = 0,
  type: OscillatorType = 'sine',
  gainPeak = 0.09,
): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + startOffsetSec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Fail silently on restricted browsers
  }
}

export function playTapSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(540, 0.055, 0, 'triangle', 0.045);
}

export function playCorrectSound(enabled: boolean, combo = 1): void {
  if (!enabled) return;
  const pitchBoost = Math.min(combo - 1, 5) * 35;
  playTone(523.25 + pitchBoost, 0.13, 0, 'sine', 0.09);
  playTone(659.25 + pitchBoost, 0.16, 0.08, 'sine', 0.09);
  if (combo >= 3) {
    playTone(783.99 + pitchBoost, 0.2, 0.16, 'triangle', 0.08);
  }
}

export function playWrongSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(260, 0.14, 0, 'triangle', 0.07);
  playTone(215, 0.18, 0.1, 'triangle', 0.065);
}

export function playCelebrateSound(enabled: boolean): void {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playTone(n, 0.22, idx * 0.09, 'sine', 0.085);
  });
}

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakPhrase(
  text: string,
  language: LanguageCode,
  options?: { slow?: boolean; enabled?: boolean },
): boolean {
  if (options?.enabled === false) return false;
  if (!canSpeak() || !text.trim()) return false;

  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const targetLocale = LANGUAGES[language].speechLocale;
    utterance.lang = targetLocale;
    utterance.rate = options?.slow ? 0.68 : 0.96;
    utterance.pitch = 1.02;

    const voices = synth.getVoices();
    const preferred =
      voices.find((v) => v.lang.toLowerCase() === targetLocale.toLowerCase()) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(language));
    if (preferred) {
      utterance.voice = preferred;
    }

    synth.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
