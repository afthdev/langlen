import type { LanguageCode, LessonNode, Unit, VocabItem } from '../types/langlen';
import { ENGLISH_UNITS } from './englishCurriculum';
import { JAPANESE_UNITS } from './japaneseCurriculum';

export const CURRICULUM: Record<LanguageCode, Unit[]> = {
  ja: JAPANESE_UNITS,
  en: ENGLISH_UNITS,
};

export function getUnitsForLanguage(lang: LanguageCode): Unit[] {
  return CURRICULUM[lang];
}

export function getAllLessonsForLanguage(lang: LanguageCode): LessonNode[] {
  return CURRICULUM[lang].flatMap((unit) => unit.lessons);
}

export function getLessonById(lessonId: string): LessonNode | undefined {
  for (const lang of ['ja', 'en'] as const) {
    for (const unit of CURRICULUM[lang]) {
      const found = unit.lessons.find((l) => l.id === lessonId);
      if (found) return found;
    }
  }
  return undefined;
}

export function getAllVocabForLanguage(lang: LanguageCode): VocabItem[] {
  return getAllLessonsForLanguage(lang).flatMap((lesson) => lesson.vocab);
}
