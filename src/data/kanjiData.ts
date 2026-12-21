export interface KanjiItem {
  id: string;
  kanji: string;
  onyomi: string;
  kunyomi: string;
  meaningAr: string;
  strokes: number;
  grade: number;
  strokeSvgPaths?: string[]; // SVG paths or steps for stroke guide animation
}

export const KANJI_LIST: KanjiItem[] = [
  {
    id: 'k-1',
    kanji: '日',
    onyomi: 'ニチ、ジツ (Nichi, Jitsu)',
    kunyomi: 'ひ、-び、-か (Hi, Bi)',
    meaningAr: 'شمس / يوم',
    strokes: 4,
    grade: 1,
  },
  {
    id: 'k-2',
    kanji: '月',
    onyomi: 'ゲツ、ガツ (Getsu, Gatsu)',
    kunyomi: 'つき (Tsuki)',
    meaningAr: 'قمر / شهر',
    strokes: 4,
    grade: 1,
  },
  {
    id: 'k-3',
    kanji: '水',
    onyomi: 'スイ (Sui)',
    kunyomi: 'みず (Mizu)',
    meaningAr: 'ماء',
    strokes: 4,
    grade: 1,
  },
  {
    id: 'k-4',
    kanji: '火',
    onyomi: 'カ (Ka)',
    kunyomi: 'ひ、-び、ほ- (Hi)',
    meaningAr: 'نار',
    strokes: 4,
    grade: 1,
  },
  {
    id: 'k-5',
    kanji: '木',
    onyomi: 'モク、ボク (Moku, Boku)',
    kunyomi: 'き、こ- (Ki)',
    meaningAr: 'شجرة / خشب',
    strokes: 4,
    grade: 1,
  },
  {
    id: 'k-6',
    kanji: '人',
    onyomi: 'ジン、ニン (Jin, Nin)',
    kunyomi: 'ひと (Hito)',
    meaningAr: 'شنسان / إنسان',
    strokes: 2,
    grade: 1,
  },
  {
    id: 'k-7',
    kanji: '学',
    onyomi: 'ガク (Gaku)',
    kunyomi: 'まな.ぶ (Manabu)',
    meaningAr: 'يدرس / يتعلم',
    strokes: 8,
    grade: 1,
  },
  {
    id: 'k-8',
    kanji: '本',
    onyomi: 'ホン (Hon)',
    kunyomi: 'もと (Moto)',
    meaningAr: 'كتاب / أصل',
    strokes: 5,
    grade: 1,
  },
  {
    id: 'k-9',
    kanji: '語',
    onyomi: 'ゴ (Go)',
    kunyomi: 'かた.る (Kataru)',
    meaningAr: 'لغة / كلام',
    strokes: 14,
    grade: 2,
  },
  {
    id: 'k-10',
    kanji: '語',
    onyomi: 'セイ、ショウ (Sei, Shō)',
    kunyomi: 'いき.る、う.まれる (Ikiru)',
    meaningAr: 'حياة / ميلاد',
    strokes: 5,
    grade: 1,
  }
];
