import type { LanguageCode, LanguageMeta, MasteryStage } from '../types/langlen';

export const LANGUAGES: Record<LanguageCode, LanguageMeta> = {
  ja: {
    code: 'ja',
    name: 'Japanese',
    nativeName: '日本語',
    tagline: 'Zero to Hero: Hiragana, Katakana, Tokyo life & fluent conversation',
    speechLocale: 'ja-JP',
    accentColor: '#F43F5E',
  },
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    tagline: 'Zero to Hero: Core foundations, daily life & confident fluency',
    speechLocale: 'en-US',
    accentColor: '#0EA5E9',
  },
};

export const LANGUAGE_LIST: LanguageMeta[] = [LANGUAGES.ja, LANGUAGES.en];

export const STAGE_META: Record<
  MasteryStage,
  { label: string; shortLabel: string; subtitle: string; order: number }
> = {
  zero: {
    label: 'Stage 1 · Zero',
    shortLabel: 'Zero',
    subtitle: 'First sounds, script & friendly survival basics',
    order: 1,
  },
  explorer: {
    label: 'Stage 2 · Explorer',
    shortLabel: 'Explorer',
    subtitle: 'Cafes, cities, travel & everyday confidence',
    order: 2,
  },
  converser: {
    label: 'Stage 3 · Converser',
    shortLabel: 'Converser',
    subtitle: 'Verbs, feelings, tenses & real conversations',
    order: 3,
  },
  hero: {
    label: 'Stage 4 · Hero',
    shortLabel: 'Hero',
    subtitle: 'Natural idioms, modern scripts & storytelling fluency',
    order: 4,
  },
};

export interface KanaEntry {
  hiragana: string;
  katakana: string;
  romaji: string;
  row: string;
  hint: string;
  exampleHira: string;
  exampleKata: string;
}

export const KANA_CHART: KanaEntry[] = [
  // Vowels
  { hiragana: 'あ', katakana: 'ア', romaji: 'a', row: 'Vowels', hint: 'ah as in father', exampleHira: 'あめ (ame · rain)', exampleKata: 'アイス (aisu · ice cream)' },
  { hiragana: 'い', katakana: 'イ', romaji: 'i', row: 'Vowels', hint: 'ee as in meet', exampleHira: 'いぬ (inu · dog)', exampleKata: 'イタリア (itaria · Italy)' },
  { hiragana: 'う', katakana: 'ウ', romaji: 'u', row: 'Vowels', hint: 'oo as in soon', exampleHira: 'うみ (umi · sea)', exampleKata: 'ウイスキー (uisukii · whisky)' },
  { hiragana: 'え', katakana: 'エ', romaji: 'e', row: 'Vowels', hint: 'eh as in met', exampleHira: 'えき (eki · station)', exampleKata: 'エアコン (eakon · AC)' },
  { hiragana: 'お', katakana: 'オ', romaji: 'o', row: 'Vowels', hint: 'oh as in more', exampleHira: 'おちゃ (ocha · tea)', exampleKata: 'オレンジ (orenji · orange)' },
  // K-row
  { hiragana: 'か', katakana: 'カ', romaji: 'ka', row: 'K-row', hint: 'kah as in car', exampleHira: 'かさ (kasa · umbrella)', exampleKata: 'カメラ (kamera · camera)' },
  { hiragana: 'き', katakana: 'キ', romaji: 'ki', row: 'K-row', hint: 'key', exampleHira: 'き (ki · tree)', exampleKata: 'キウイ (kiui · kiwi)' },
  { hiragana: 'く', katakana: 'ク', romaji: 'ku', row: 'K-row', hint: 'koo as in cool', exampleHira: 'くも (kumo · cloud)', exampleKata: 'クラス (kurasu · class)' },
  { hiragana: 'け', katakana: 'ケ', romaji: 'ke', row: 'K-row', hint: 'keh as in kettle', exampleHira: 'けさ (kesa · this morning)', exampleKata: 'ケーキ (keeki · cake)' },
  { hiragana: 'こ', katakana: 'コ', romaji: 'ko', row: 'K-row', hint: 'koh as in coat', exampleHira: 'これ (kore · this)', exampleKata: 'コーヒー (koohii · coffee)' },
  // S-row
  { hiragana: 'さ', katakana: 'サ', romaji: 'sa', row: 'S-row', hint: 'sah', exampleHira: 'さくら (sakura · cherry blossom)', exampleKata: 'サラダ (sarada · salad)' },
  { hiragana: 'し', katakana: 'シ', romaji: 'shi', row: 'S-row', hint: 'she', exampleHira: 'しろ (shiro · white)', exampleKata: 'シャツ (shatsu · shirt)' },
  { hiragana: 'す', katakana: 'ス', romaji: 'su', row: 'S-row', hint: 'soo', exampleHira: 'すし (sushi · sushi)', exampleKata: 'スマホ (sumaho · smartphone)' },
  { hiragana: 'せ', katakana: 'セ', romaji: 'se', row: 'S-row', hint: 'seh as in set', exampleHira: 'せかい (sekai · world)', exampleKata: 'セーター (seetaa · sweater)' },
  { hiragana: 'そ', katakana: 'ソ', romaji: 'so', row: 'S-row', hint: 'soh as in solo', exampleHira: 'そら (sora · sky)', exampleKata: 'ソファ (sofa · sofa)' },
  // T-row
  { hiragana: 'た', katakana: 'タ', romaji: 'ta', row: 'T-row', hint: 'tah', exampleHira: 'たべる (taberu · eat)', exampleKata: 'タクシー (takushii · taxi)' },
  { hiragana: 'ち', katakana: 'チ', romaji: 'chi', row: 'T-row', hint: 'chee as in cheese', exampleHira: 'ちず (chizu · map)', exampleKata: 'チーズ (chiizu · cheese)' },
  { hiragana: 'つ', katakana: 'ツ', romaji: 'tsu', row: 'T-row', hint: 'tsoo (like cats)', exampleHira: 'つき (tsuki · moon)', exampleKata: 'ツアー (tsuaa · tour)' },
  { hiragana: 'て', katakana: 'テ', romaji: 'te', row: 'T-row', hint: 'teh as in ten', exampleHira: 'て (te · hand)', exampleKata: 'テスト (tesuto · test)' },
  { hiragana: 'と', katakana: 'ト', romaji: 'to', row: 'T-row', hint: 'toh as in tone', exampleHira: 'とり (tori · bird)', exampleKata: 'トマト (tomato · tomato)' },
  // N-row
  { hiragana: 'な', katakana: 'ナ', romaji: 'na', row: 'N-row', hint: 'nah', exampleHira: 'なつ (natsu · summer)', exampleKata: 'ナイフ (naifu · knife)' },
  { hiragana: 'に', katakana: 'ニ', romaji: 'ni', row: 'N-row', hint: 'knee', exampleHira: 'にほん (nihon · Japan)', exampleKata: 'ニュース (nyuusu · news)' },
  { hiragana: 'ぬ', katakana: 'ヌ', romaji: 'nu', row: 'N-row', hint: 'noo as in noodle', exampleHira: 'ぬの (nuno · cloth)', exampleKata: 'ヌードル (nuudoru · noodle)' },
  { hiragana: 'ね', katakana: 'ネ', romaji: 'ne', row: 'N-row', hint: 'neh as in net', exampleHira: 'ねこ (neko · cat)', exampleKata: 'ネクタイ (nekutai · necktie)' },
  { hiragana: 'の', katakana: 'ノ', romaji: 'no', row: 'N-row', hint: 'noh as in note', exampleHira: 'のむ (nomu · drink)', exampleKata: 'ノート (nooto · notebook)' },
  // H-row
  { hiragana: 'は', katakana: 'ハ', romaji: 'ha', row: 'H-row', hint: 'hah (wa as topic marker)', exampleHira: 'はな (hana · flower)', exampleKata: 'ハンバーガー (hanbaagaa · burger)' },
  { hiragana: 'ひ', katakana: 'ヒ', romaji: 'hi', row: 'H-row', hint: 'hee as in heat', exampleHira: 'ひと (hito · person)', exampleKata: 'ヒント (hinto · hint)' },
  { hiragana: 'ふ', katakana: 'フ', romaji: 'fu', row: 'H-row', hint: 'soft blow between f & h', exampleHira: 'ふゆ (fuyu · winter)', exampleKata: 'フルーツ (furuutsu · fruit)' },
  { hiragana: 'へ', katakana: 'ヘ', romaji: 'he', row: 'H-row', hint: 'heh as in help', exampleHira: 'へや (heya · room)', exampleKata: 'ヘルメット (herumetto · helmet)' },
  { hiragana: 'ほ', katakana: 'ホ', romaji: 'ho', row: 'H-row', hint: 'hoh as in hope', exampleHira: 'ほし (hoshi · star)', exampleKata: 'ホテル (hoteru · hotel)' },
  // M-row
  { hiragana: 'ま', katakana: 'マ', romaji: 'ma', row: 'M-row', hint: 'mah', exampleHira: 'まち (machi · town)', exampleKata: 'マスク (masuku · mask)' },
  { hiragana: 'み', katakana: 'ミ', romaji: 'mi', row: 'M-row', hint: 'me', exampleHira: 'みず (mizu · water)', exampleKata: 'ミルク (miruku · milk)' },
  { hiragana: 'む', katakana: 'ム', romaji: 'mu', row: 'M-row', hint: 'moo', exampleHira: 'むし (mushi · bug)', exampleKata: 'ムード (muudo · mood)' },
  { hiragana: 'め', katakana: 'メ', romaji: 'me', row: 'M-row', hint: 'meh as in men', exampleHira: 'め (me · eye)', exampleKata: 'メニュー (menyuu · menu)' },
  { hiragana: 'も', katakana: 'モ', romaji: 'mo', row: 'M-row', hint: 'moh as in more', exampleHira: 'もり (mori · forest)', exampleKata: 'モデル (moderu · model)' },
  // Y-row
  { hiragana: 'や', katakana: 'ヤ', romaji: 'ya', row: 'Y-row', hint: 'yah as in yard', exampleHira: 'やま (yama · mountain)', exampleKata: 'ヤシ (yashi · palm)' },
  { hiragana: 'ゆ', katakana: 'ユ', romaji: 'yu', row: 'Y-row', hint: 'you', exampleHira: 'ゆき (yuki · snow)', exampleKata: 'ユニフォーム (yunifoomu · uniform)' },
  { hiragana: 'よ', katakana: 'ヨ', romaji: 'yo', row: 'Y-row', hint: 'yoh as in yoga', exampleHira: 'よる (yoru · night)', exampleKata: 'ヨガ (yoga · yoga)' },
  // R-row
  { hiragana: 'ら', katakana: 'ラ', romaji: 'ra', row: 'R-row', hint: 'light tap between r & l', exampleHira: 'らく (raku · easy)', exampleKata: 'ラーメン (raamen · ramen)' },
  { hiragana: 'り', katakana: 'リ', romaji: 'ri', row: 'R-row', hint: 'ree (light flap)', exampleHira: 'りんご (ringo · apple)', exampleKata: 'リズム (rizumu · rhythm)' },
  { hiragana: 'る', katakana: 'ル', romaji: 'ru', row: 'R-row', hint: 'roo (light flap)', exampleHira: 'るす (rusu · away)', exampleKata: 'ルール (ruuru · rule)' },
  { hiragana: 'れ', katakana: 'レ', romaji: 're', row: 'R-row', hint: 'reh (light flap)', exampleHira: 'れきし (rekishi · history)', exampleKata: 'レモン (remon · lemon)' },
  { hiragana: 'ろ', katakana: 'ロ', romaji: 'ro', row: 'R-row', hint: 'roh (light flap)', exampleHira: 'ろく (roku · six)', exampleKata: 'ロボット (robotto · robot)' },
  // W-row & N
  { hiragana: 'わ', katakana: 'ワ', romaji: 'wa', row: 'W / N', hint: 'wah as in water', exampleHira: 'わたし (watashi · I)', exampleKata: 'ワイン (wain · wine)' },
  { hiragana: 'を', katakana: 'ヲ', romaji: 'wo', row: 'W / N', hint: 'pronounced o (object particle)', exampleHira: 'みずを (mizu o · water [obj])', exampleKata: 'ヲ (rare katakana o)' },
  { hiragana: 'ん', katakana: 'ン', romaji: 'n', row: 'W / N', hint: 'syllabic n (like song)', exampleHira: 'ほん (hon · book)', exampleKata: 'パン (pan · bread)' },
];

export const KANA_ROW_NAMES = [
  'Vowels',
  'K-row',
  'S-row',
  'T-row',
  'N-row',
  'H-row',
  'M-row',
  'Y-row',
  'R-row',
  'W / N',
] as const;

export function getDailyHiraganaChallenge(dateKey: string): {
  target: KanaEntry;
  options: KanaEntry[];
} {
  let seed = 0;
  for (let i = 0; i < dateKey.length; i += 1) {
    seed = (seed * 37 + dateKey.charCodeAt(i)) >>> 0;
  }
  const targetIdx = seed % KANA_CHART.length;
  const target = KANA_CHART[targetIdx];

  // Pick 3 distinct distractors deterministically
  const picked = new Set<number>([targetIdx]);
  const distractors: KanaEntry[] = [];
  let cursor = seed;
  while (distractors.length < 3) {
    cursor = (cursor * 1664525 + 1013904223) >>> 0;
    const idx = cursor % KANA_CHART.length;
    if (!picked.has(idx)) {
      picked.add(idx);
      distractors.push(KANA_CHART[idx]);
    }
  }

  // Deterministic option order
  const all = [target, ...distractors];
  for (let i = all.length - 1; i > 0; i -= 1) {
    cursor = (cursor * 1664525 + 1013904223) >>> 0;
    const j = cursor % (i + 1);
    [all[i], all[j]] = [all[j], all[i]];
  }

  return { target, options: all };
}
