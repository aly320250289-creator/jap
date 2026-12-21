import { KanaChar, VerbItem, ActivityItem, GrammarItem, VocabularyItem } from '../types';

export const STARTER_HIRAGANA: KanaChar[] = [
  // Basic A-row
  { id: 'h-a', char: 'あ', romaji: 'a', type: 'hiragana', row: 'A' },
  { id: 'h-i', char: 'い', romaji: 'i', type: 'hiragana', row: 'A' },
  { id: 'h-u', char: 'う', romaji: 'u', type: 'hiragana', row: 'A' },
  { id: 'h-e', char: 'え', romaji: 'e', type: 'hiragana', row: 'A' },
  { id: 'h-o', char: 'お', romaji: 'o', type: 'hiragana', row: 'A' },
  // Ka-row
  { id: 'h-ka', char: 'か', romaji: 'ka', type: 'hiragana', row: 'Ka' },
  { id: 'h-ki', char: 'き', romaji: 'ki', type: 'hiragana', row: 'Ka' },
  { id: 'h-ku', char: 'く', romaji: 'ku', type: 'hiragana', row: 'Ka' },
  { id: 'h-ke', char: 'け', romaji: 'ke', type: 'hiragana', row: 'Ka' },
  { id: 'h-ko', char: 'こ', romaji: 'ko', type: 'hiragana', row: 'Ka' },
  // Sa-row
  { id: 'h-sa', char: 'さ', romaji: 'sa', type: 'hiragana', row: 'Sa' },
  { id: 'h-shi', char: 'し', romaji: 'shi', type: 'hiragana', row: 'Sa' },
  { id: 'h-su', char: 'す', romaji: 'su', type: 'hiragana', row: 'Sa' },
  { id: 'h-se', char: 'せ', romaji: 'se', type: 'hiragana', row: 'Sa' },
  { id: 'h-so', char: 'そ', romaji: 'so', type: 'hiragana', row: 'Sa' },
  // Ta-row
  { id: 'h-ta', char: 'た', romaji: 'ta', type: 'hiragana', row: 'Ta' },
  { id: 'h-chi', char: 'ち', romaji: 'chi', type: 'hiragana', row: 'Ta' },
  { id: 'h-tsu', char: 'つ', romaji: 'tsu', type: 'hiragana', row: 'Ta' },
  { id: 'h-te', char: 'て', romaji: 'te', type: 'hiragana', row: 'Ta' },
  { id: 'h-to', char: 'と', romaji: 'to', type: 'hiragana', row: 'Ta' },
  // Na-row
  { id: 'h-na', char: 'な', romaji: 'na', type: 'hiragana', row: 'Na' },
  { id: 'h-ni', char: 'に', romaji: 'ni', type: 'hiragana', row: 'Na' },
  { id: 'h-nu', char: 'ぬ', romaji: 'nu', type: 'hiragana', row: 'Na' },
  { id: 'h-ne', char: 'ね', romaji: 'ne', type: 'hiragana', row: 'Na' },
  { id: 'h-no', char: 'の', romaji: 'no', type: 'hiragana', row: 'Na' },
  // Ha-row
  { id: 'h-ha', char: 'は', romaji: 'ha', type: 'hiragana', row: 'Ha' },
  { id: 'h-hi', char: 'ひ', romaji: 'hi', type: 'hiragana', row: 'Ha' },
  { id: 'h-fu', char: 'ふ', romaji: 'fu', type: 'hiragana', row: 'Ha' },
  { id: 'h-he', char: 'へ', romaji: 'he', type: 'hiragana', row: 'Ha' },
  { id: 'h-ho', char: 'ほ', romaji: 'ho', type: 'hiragana', row: 'Ha' },
  // Ma-row
  { id: 'h-ma', char: 'ま', romaji: 'ma', type: 'hiragana', row: 'Ma' },
  { id: 'h-mi', char: 'み', romaji: 'mi', type: 'hiragana', row: 'Ma' },
  { id: 'h-mu', char: 'む', romaji: 'mu', type: 'hiragana', row: 'Ma' },
  { id: 'h-me', char: 'め', romaji: 'me', type: 'hiragana', row: 'Ma' },
  { id: 'h-mo', char: 'も', romaji: 'mo', type: 'hiragana', row: 'Ma' },
  // Ya-row
  { id: 'h-ya', char: 'や', romaji: 'ya', type: 'hiragana', row: 'Ya' },
  { id: 'h-yu', char: 'ゆ', romaji: 'yu', type: 'hiragana', row: 'Ya' },
  { id: 'h-yo', char: 'よ', romaji: 'yo', type: 'hiragana', row: 'Ya' },
  // Ra-row
  { id: 'h-ra', char: 'ら', romaji: 'ra', type: 'hiragana', row: 'Ra' },
  { id: 'h-ri', char: 'り', romaji: 'ri', type: 'hiragana', row: 'Ra' },
  { id: 'h-ru', char: 'る', romaji: 'ru', type: 'hiragana', row: 'Ra' },
  { id: 'h-re', char: 'れ', romaji: 're', type: 'hiragana', row: 'Ra' },
  { id: 'h-ro', char: 'ろ', romaji: 'ro', type: 'hiragana', row: 'Ra' },
  // Wa & N
  { id: 'h-wa', char: 'わ', romaji: 'wa', type: 'hiragana', row: 'Wa' },
  { id: 'h-wo', char: 'を', romaji: 'wo', type: 'hiragana', row: 'Wa' },
  { id: 'h-n', char: 'ん', romaji: 'n', type: 'hiragana', row: 'N' },
];

export const STARTER_KATAKANA: KanaChar[] = [
  { id: 'k-a', char: 'ア', romaji: 'a', type: 'katakana', row: 'A' },
  { id: 'k-i', char: 'イ', romaji: 'i', type: 'katakana', row: 'A' },
  { id: 'k-u', char: 'ウ', romaji: 'u', type: 'katakana', row: 'A' },
  { id: 'k-e', char: 'エ', romaji: 'e', type: 'katakana', row: 'A' },
  { id: 'k-o', char: 'オ', romaji: 'o', type: 'katakana', row: 'A' },
  { id: 'k-ka', char: 'カ', romaji: 'ka', type: 'katakana', row: 'Ka' },
  { id: 'k-ki', char: 'キ', romaji: 'ki', type: 'katakana', row: 'Ka' },
  { id: 'k-ku', char: 'ク', romaji: 'ku', type: 'katakana', row: 'Ka' },
  { id: 'k-ke', char: 'ケ', romaji: 'ke', type: 'katakana', row: 'Ka' },
  { id: 'k-ko', char: 'コ', romaji: 'ko', type: 'katakana', row: 'Ka' },
  { id: 'k-sa', char: 'サ', romaji: 'sa', type: 'katakana', row: 'Sa' },
  { id: 'k-shi', char: 'シ', romaji: 'shi', type: 'katakana', row: 'Sa' },
  { id: 'k-su', char: 'ス', romaji: 'su', type: 'katakana', row: 'Sa' },
  { id: 'k-se', char: 'セ', romaji: 'se', type: 'katakana', row: 'Sa' },
  { id: 'k-so', char: 'ソ', romaji: 'so', type: 'katakana', row: 'Sa' },
  { id: 'k-ta', char: 'タ', romaji: 'ta', type: 'katakana', row: 'Ta' },
  { id: 'k-chi', char: 'チ', romaji: 'chi', type: 'katakana', row: 'Ta' },
  { id: 'k-tsu', char: 'ツ', romaji: 'tsu', type: 'katakana', row: 'Ta' },
  { id: 'k-te', char: 'テ', romaji: 'te', type: 'katakana', row: 'Ta' },
  { id: 'k-to', char: 'ト', romaji: 'to', type: 'katakana', row: 'Ta' },
  { id: 'k-na', char: 'ナ', romaji: 'na', type: 'katakana', row: 'Na' },
  { id: 'k-ni', char: 'ニ', romaji: 'ni', type: 'katakana', row: 'Na' },
  { id: 'k-nu', char: 'ヌ', romaji: 'nu', type: 'katakana', row: 'Na' },
  { id: 'k-ne', char: 'ネ', romaji: 'ne', type: 'katakana', row: 'Na' },
  { id: 'k-no', char: 'ノ', romaji: 'no', type: 'katakana', row: 'Na' },
  { id: 'k-ha', char: 'ハ', romaji: 'ha', type: 'katakana', row: 'Ha' },
  { id: 'k-hi', char: 'ヒ', romaji: 'hi', type: 'katakana', row: 'Ha' },
  { id: 'k-fu', char: 'フ', romaji: 'fu', type: 'katakana', row: 'Ha' },
  { id: 'k-he', char: 'ヘ', romaji: 'he', type: 'katakana', row: 'Ha' },
  { id: 'k-ho', char: 'ホ', romaji: 'ho', type: 'katakana', row: 'Ha' },
  { id: 'k-ma', char: 'マ', romaji: 'ma', type: 'katakana', row: 'Ma' },
  { id: 'k-mi', char: 'ミ', romaji: 'mi', type: 'katakana', row: 'Ma' },
  { id: 'k-mu', char: 'ム', romaji: 'mu', type: 'katakana', row: 'Ma' },
  { id: 'k-me', char: 'メ', romaji: 'me', type: 'katakana', row: 'Ma' },
  { id: 'k-mo', char: 'モ', romaji: 'mo', type: 'katakana', row: 'Ma' },
  { id: 'k-ya', char: 'ヤ', romaji: 'ya', type: 'katakana', row: 'Ya' },
  { id: 'k-yu', char: 'ユ', romaji: 'yu', type: 'katakana', row: 'Ya' },
  { id: 'k-yo', char: 'ヨ', romaji: 'yo', type: 'katakana', row: 'Ya' },
  { id: 'k-ra', char: 'ラ', romaji: 'ra', type: 'katakana', row: 'Ra' },
  { id: 'k-ri', char: 'リ', romaji: 'ri', type: 'katakana', row: 'Ra' },
  { id: 'k-ru', char: 'ル', romaji: 'ru', type: 'katakana', row: 'Ra' },
  { id: 'k-re', char: 'レ', romaji: 're', type: 'katakana', row: 'Ra' },
  { id: 'k-ro', char: 'ロ', romaji: 'ro', type: 'katakana', row: 'Ra' },
  { id: 'k-wa', char: 'ワ', romaji: 'wa', type: 'katakana', row: 'Wa' },
  { id: 'k-wo', char: 'ヲ', romaji: 'wo', type: 'katakana', row: 'Wa' },
  { id: 'k-n', char: 'ン', romaji: 'n', type: 'katakana', row: 'N' },
];

export const STARTER_VERBS: VerbItem[] = [
  { id: 'v-1', japanese: 'たべます', romaji: 'tabemasu', arabic: 'يأكل', category: 'أفعال أساسية' },
  { id: 'v-2', japanese: 'のみます', romaji: 'nomimasu', arabic: 'يشرب', category: 'أفعال أساسية' },
  { id: 'v-3', japanese: 'ねます', romaji: 'nemasu', arabic: 'ينام / يذهب للفراش', category: 'أفعال أساسية' },
  { id: 'v-4', japanese: 'おきます', romaji: 'okimasu', arabic: 'يستيقظ', category: 'أفعال أساسية' },
  { id: 'v-5', japanese: 'はいります', romaji: 'hairimasu', arabic: 'يدخل / يستحم في البانيو', category: 'أفعال أساسية' },
  { id: 'v-6', japanese: 'あびます', romaji: 'abimasu', arabic: 'يأخذ / يأخذ دشاً', category: 'أفعال أساسية' },
  { id: 'v-7', japanese: 'みます', romaji: 'mimasu', arabic: 'يشاهد / يرى', category: 'أفعال أساسية' },
  { id: 'v-8', japanese: 'よみます', romaji: 'yomimasu', arabic: 'يقرأ', category: 'أفعال أساسية' },
  { id: 'v-9', japanese: 'かきます', romaji: 'kakimasu', arabic: 'يكتب / يرسم', category: 'أفعال أساسية' },
  { id: 'v-10', japanese: 'ききます', romaji: 'kikimasu', arabic: 'يسمع / يستمع / يسأل', category: 'أفعال أساسية' },
  { id: 'v-11', japanese: 'いきます', romaji: 'ikimasu', arabic: 'يذهب', category: 'أفعال أساسية' },
  { id: 'v-12', japanese: 'かえります', romaji: 'kaerimasu', arabic: 'يعود / يرجع للبيت', category: 'أفعال أساسية' },
];

export const STARTER_ACTIVITIES: ActivityItem[] = [
  { id: 'a-1', japanese: 'しごと', romaji: 'shigoto', arabic: 'العمل / يعمل' },
  { id: 'a-2', japanese: 'ざんぎょう', romaji: 'zangyō', arabic: 'العمل الإضافي' },
  { id: 'a-3', japanese: 'べんきょう', romaji: 'benkyō', arabic: 'المذاكرة / يذاكر' },
  { id: 'a-4', japanese: 'しょくじ', romaji: 'shokuji', arabic: 'تناول الوجبة / الأكل' },
  { id: 'a-5', japanese: 'かじ', romaji: 'kaji', arabic: 'أعمال المنزل' },
  { id: 'a-6', japanese: 'かいもの', romaji: 'kaimono', arabic: 'التسوق / يتسوق' },
  { id: 'a-7', japanese: 'うんどう', romaji: 'undō', arabic: 'الرياضة / يتمرن' },
  { id: 'a-8', japanese: 'さんぽ', romaji: 'sanpo', arabic: 'التنزه / يتمشى' },
];

export const STARTER_GRAMMAR: GrammarItem[] = [
  {
    id: 'g-1',
    title: 'أداة المفعول به (を - o)',
    explanation: 'تُستخدم الأداة を للإشارة إلى المفعول به الذي يقع عليه الفعل المباشر.',
    pattern: '[اسم المفعول به] + を + [الفعل]',
    examples: [
      { japanese: 'ごはんをたべます', romaji: 'Gohan o tabemasu', arabic: 'آكل الوجبة/الطعام' },
      { japanese: 'みずをのみます', romaji: 'Mizu o nomimasu', arabic: 'أشرب الماء' },
      { japanese: '本をよみます', romaji: 'Hon o yomimasu', arabic: 'أقرا الكتاب' }
    ]
  },
  {
    id: 'g-2',
    title: 'أداة الوجهة أو الاتجاه (に - ni)',
    explanation: 'تُستخدم الأداة に لتحديد مكان الوجهة أو الذهاب إليها مع أفعال الحركة مثل (يذهب، يعود).',
    pattern: '[مكان الوجهة] + に + [いきます / かえります]',
    examples: [
      { japanese: 'gakkō ni ikimasu', romaji: 'أذهب إلى المدرسة', arabic: 'がっこうにいきます' },
      { japanese: 'uchi ni kaerimasu', romaji: 'أعود إلى البيت', arabic: 'うちにかえります' }
    ]
  }
];

export const STARTER_VOCABULARY: VocabularyItem[] = [
  { id: 'voc-1', japanese: 'コーヒー', romaji: 'kōhī', arabic: 'قهوة', category: 'كاتاكانا' },
  { id: 'voc-2', japanese: 'ジュース', romaji: 'jūsu', arabic: 'عصير', category: 'كاتاكانا' },
  { id: 'voc-3', japanese: 'パン', romaji: 'pan', arabic: 'خبز', category: 'كاتاكانا' },
  { id: 'voc-4', japanese: 'テレビ', romaji: 'terebi', arabic: 'تلفاز', category: 'كاتاكانا' },
];
