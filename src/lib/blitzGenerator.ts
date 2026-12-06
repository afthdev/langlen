import { getAllVocabForLanguage } from '../data/curriculum';
import type { Exercise, LanguageCode, LessonNode, VocabItem } from '../types/langlen';

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildPracticeLesson(
  language: LanguageCode,
  mode: 'blitz' | 'hearts',
  masteredIds: string[],
): LessonNode {
  const allVocab = getAllVocabForLanguage(language);
  const masteredSet = new Set(masteredIds);
  const prioritized = allVocab.filter((v) => masteredSet.has(v.id));
  const pool: VocabItem[] = prioritized.length >= 6 ? prioritized : allVocab;
  const chosen = shuffle(pool).slice(0, 6);

  const exercises: Exercise[] = [];

  // 2 choice exercises (target -> meaning)
  chosen.slice(0, 2).forEach((item, idx) => {
    const distractors = shuffle(allVocab.filter((v) => v.id !== item.id)).slice(0, 3);
    const options = shuffle([
      { id: item.id, label: item.meaning },
      ...distractors.map((d) => ({ id: d.id, label: d.meaning })),
    ]).map((o, oIdx) => ({ ...o, badge: String(oIdx + 1) }));

    exercises.push({
      id: `${mode}-choice-${idx}-${item.id}`,
      type: 'choice',
      promptLabel: mode === 'hearts' ? 'Heart Rescue · Quick meaning' : 'Word Blitz · Tap the meaning',
      promptText: item.term,
      promptReading: item.reading,
      speakText: item.term,
      speakLang: language,
      options,
      correctOptionId: item.id,
      tip: `${item.term} (${item.reading ?? ''}) means "${item.meaning}". Example: ${item.example}`,
    });
  });

  // 1 listen exercise
  if (chosen[2]) {
    const item = chosen[2];
    const distractors = shuffle(allVocab.filter((v) => v.id !== item.id)).slice(0, 3);
    const options = shuffle([
      { id: item.id, label: item.meaning },
      ...distractors.map((d) => ({ id: d.id, label: d.meaning })),
    ]).map((o, oIdx) => ({ ...o, badge: String(oIdx + 1) }));

    exercises.push({
      id: `${mode}-listen-${item.id}`,
      type: 'listen',
      promptLabel: 'Ear Training · Listen & pick',
      speakText: item.term,
      speakLang: language,
      visualHint: item.term,
      visualReading: item.reading,
      options,
      correctOptionId: item.id,
      tip: `"${item.term}" → ${item.meaning}. Tap the turtle button anytime for slower audio!`,
    });
  }

  // 1 match pairs exercise (4 pairs)
  const matchItems = chosen.slice(0, 4);
  if (matchItems.length === 4) {
    exercises.push({
      id: `${mode}-match-${Date.now()}`,
      type: 'match',
      promptLabel: 'Pair Rush · Connect all 4',
      speakLang: language,
      pairs: matchItems.map((m) => ({
        id: m.id,
        left: m.term,
        leftSub: language === 'ja' ? m.reading : undefined,
        right: m.meaning,
      })),
      tip: 'Pairing meaning and sound together locks words into long-term memory!',
    });
  }

  // 1 reverse choice (meaning -> target)
  if (chosen[4]) {
    const item = chosen[4];
    const distractors = shuffle(allVocab.filter((v) => v.id !== item.id)).slice(0, 3);
    const options = shuffle([
      { id: item.id, label: item.term, sublabel: language === 'ja' ? item.reading : undefined },
      ...distractors.map((d) => ({
        id: d.id,
        label: d.term,
        sublabel: language === 'ja' ? d.reading : undefined,
      })),
    ]);

    exercises.push({
      id: `${mode}-rev-${item.id}`,
      type: 'choice',
      promptLabel: 'Recall Challenge · Pick the phrase',
      promptText: item.meaning,
      options,
      correctOptionId: item.id,
      tip: `Example in action: "${item.example}" — ${item.exampleMeaning}`,
    });
  }

  return {
    id: `${mode}-${language}-${Date.now()}`,
    unitId: 'practice',
    language,
    order: 0,
    title: mode === 'hearts' ? 'Heart Refill Practice' : 'Word Blitz Mix',
    subtitle:
      mode === 'hearts'
        ? 'Warm up with 5 playful questions to earn +2 hearts'
        : 'Fast, fun mixed vocabulary round for bonus XP',
    icon: mode === 'hearts' ? 'heart' : 'sparkles',
    xpReward: mode === 'hearts' ? 15 : 25,
    vocab: chosen,
    exercises,
  };
}
