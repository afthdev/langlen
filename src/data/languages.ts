import type { LanguageCode, LanguageMeta } from '../types/langlen';

export const LANGUAGES: Record<LanguageCode, LanguageMeta> = {
  ja: {
    code: 'ja',
    name: 'Japanese',
    nativeName: '日本語',
    tagline: 'Hiragana, polite phrases & everyday Tokyo life',
    speechLocale: 'ja-JP',
    accentColor: '#F43F5E',
  },
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    tagline: 'Natural conversation, everyday phrases & fluency',
    speechLocale: 'en-US',
    accentColor: '#0EA5E9',
  },
};

export const LANGUAGE_LIST: LanguageMeta[] = [LANGUAGES.ja, LANGUAGES.en];

export interface KanaEntry {
  kana: string;
  romaji: string;
  row: string;
  hint: string;
}

export const KANA_BASICS: KanaEntry[] = [
  { kana: 'あ', romaji: 'a', row: 'Vowels', hint: 'ah as in father' },
  { kana: 'い', romaji: 'i', row: 'Vowels', hint: 'ee as in meet' },
  { kana: 'う', romaji: 'u', row: 'Vowels', hint: 'oo as in soon' },
  { kana: 'え', romaji: 'e', row: 'Vowels', hint: 'eh as in met' },
  { kana: 'お', romaji: 'o', row: 'Vowels', hint: 'oh as in more' },
  { kana: 'か', romaji: 'ka', row: 'K-row', hint: 'kah' },
  { kana: 'き', romaji: 'ki', row: 'K-row', hint: 'key' },
  { kana: 'く', romaji: 'ku', row: 'K-row', hint: 'koo' },
  { kana: 'け', romaji: 'ke', row: 'K-row', hint: 'keh' },
  { kana: 'こ', romaji: 'ko', row: 'K-row', hint: 'koh' },
  { kana: 'さ', romaji: 'sa', row: 'S-row', hint: 'sah' },
  { kana: 'し', romaji: 'shi', row: 'S-row', hint: 'she' },
  { kana: 'す', romaji: 'su', row: 'S-row', hint: 'soo' },
  { kana: 'せ', romaji: 'se', row: 'S-row', hint: 'seh' },
  { kana: 'そ', romaji: 'so', row: 'S-row', hint: 'soh' },
  { kana: 'た', romaji: 'ta', row: 'T-row', hint: 'tah' },
  { kana: 'ち', romaji: 'chi', row: 'T-row', hint: 'chee' },
  { kana: 'つ', romaji: 'tsu', row: 'T-row', hint: 'tsoo (like cats)' },
  { kana: 'て', romaji: 'te', row: 'T-row', hint: 'teh' },
  { kana: 'と', romaji: 'to', row: 'T-row', hint: 'toh' },
  { kana: 'な', romaji: 'na', row: 'N-row', hint: 'nah' },
  { kana: 'に', romaji: 'ni', row: 'N-row', hint: 'knee' },
  { kana: 'ぬ', romaji: 'nu', row: 'N-row', hint: 'noo' },
  { kana: 'ね', romaji: 'ne', row: 'N-row', hint: 'neh' },
  { kana: 'の', romaji: 'no', row: 'N-row', hint: 'noh' },
  { kana: 'は', romaji: 'ha', row: 'H-row', hint: 'hah (wa as particle)' },
  { kana: 'ひ', romaji: 'hi', row: 'H-row', hint: 'hee' },
  { kana: 'ふ', romaji: 'fu', row: 'H-row', hint: 'soft blow between f & h' },
  { kana: 'へ', romaji: 'he', row: 'H-row', hint: 'heh' },
  { kana: 'ほ', romaji: 'ho', row: 'H-row', hint: 'hoh' },
  { kana: 'ま', romaji: 'ma', row: 'M-row', hint: 'mah' },
  { kana: 'み', romaji: 'mi', row: 'M-row', hint: 'me' },
  { kana: 'む', romaji: 'mu', row: 'M-row', hint: 'moo' },
  { kana: 'め', romaji: 'me', row: 'M-row', hint: 'meh' },
  { kana: 'も', romaji: 'mo', row: 'M-row', hint: 'moh' },
  { kana: 'や', romaji: 'ya', row: 'Y-row', hint: 'yah' },
  { kana: 'ゆ', romaji: 'yu', row: 'Y-row', hint: 'you' },
  { kana: 'よ', romaji: 'yo', row: 'Y-row', hint: 'yoh' },
  { kana: 'ら', romaji: 'ra', row: 'R-row', hint: 'light tap between r & l' },
  { kana: 'り', romaji: 'ri', row: 'R-row', hint: 'ree' },
  { kana: 'る', romaji: 'ru', row: 'R-row', hint: 'roo' },
  { kana: 'れ', romaji: 're', row: 'R-row', hint: 'reh' },
  { kana: 'ろ', romaji: 'ro', row: 'R-row', hint: 'roh' },
  { kana: 'わ', romaji: 'wa', row: 'W-row', hint: 'wah' },
  { kana: 'を', romaji: 'wo', row: 'W-row', hint: 'pronounced o (object marker)' },
  { kana: 'ん', romaji: 'n', row: 'N', hint: 'syllabic n' },
];
