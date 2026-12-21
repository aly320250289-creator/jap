export type ViewTab = 'upload' | 'study' | 'translator' | 'flashcards';

export interface KanaChar {
  id: string;
  char: string;
  romaji: string;
  type: 'hiragana' | 'katakana';
  row: string;
  soundType?: 'basic' | 'dakuten' | 'handakuten' | 'combination';
}

export interface VerbItem {
  id: string;
  japanese: string;
  romaji: string;
  arabic: string;
  sourceFile?: string;
  category?: string;
}

export interface ActivityItem {
  id: string;
  japanese: string;
  romaji: string;
  arabic: string;
  sourceFile?: string;
}

export interface GrammarItem {
  id: string;
  title: string;
  explanation: string;
  pattern: string;
  examples: {
    japanese: string;
    romaji: string;
    arabic: string;
  }[];
  sourceFile?: string;
}

export interface VocabularyItem {
  id: string;
  japanese: string;
  romaji: string;
  arabic: string;
  category: string;
  sourceFile?: string;
}

export interface UploadedFileRecord {
  id: string;
  fileName: string;
  uploadDate: string;
  fileType: string;
  itemCounts: {
    grammar: number;
    verbs: number;
    activities: number;
    vocabulary: number;
  };
  summary: string;
}

export interface MistakeRecord {
  id: string;
  cardId: string;
  cardType: string;
  question: string;
  answer: string;
  romaji: string;
  timestamp: number;
}
