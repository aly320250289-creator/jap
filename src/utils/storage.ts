import { VerbItem, ActivityItem, GrammarItem, VocabularyItem, UploadedFileRecord, MistakeRecord } from '../types';
import { STARTER_VERBS, STARTER_ACTIVITIES, STARTER_GRAMMAR, STARTER_VOCABULARY } from '../data/starterData';

const STORAGE_KEYS = {
  VERBS: 'nihongo_verbs_v1',
  ACTIVITIES: 'nihongo_activities_v1',
  GRAMMAR: 'nihongo_grammar_v1',
  VOCABULARY: 'nihongo_vocabulary_v1',
  UPLOADED_FILES: 'nihongo_uploaded_files_v1',
  MISTAKES: 'nihongo_mistakes_v1',
  API_KEY: 'nihongo_gemini_api_key_v1',
  THEME: 'nihongo_theme_v1',
};

export interface AppDataState {
  verbs: VerbItem[];
  activities: ActivityItem[];
  grammar: GrammarItem[];
  vocabulary: VocabularyItem[];
  uploadedFiles: UploadedFileRecord[];
  mistakes: MistakeRecord[];
  apiKey: string;
  theme: 'light' | 'dark';
}

export function loadAppData(): AppDataState {
  try {
    const verbs = JSON.parse(localStorage.getItem(STORAGE_KEYS.VERBS) || 'null') || STARTER_VERBS;
    const activities = JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVITIES) || 'null') || STARTER_ACTIVITIES;
    const grammar = JSON.parse(localStorage.getItem(STORAGE_KEYS.GRAMMAR) || 'null') || STARTER_GRAMMAR;
    const vocabulary = JSON.parse(localStorage.getItem(STORAGE_KEYS.VOCABULARY) || 'null') || STARTER_VOCABULARY;
    const uploadedFiles = JSON.parse(localStorage.getItem(STORAGE_KEYS.UPLOADED_FILES) || '[]') as UploadedFileRecord[];
    const mistakes = JSON.parse(localStorage.getItem(STORAGE_KEYS.MISTAKES) || '[]') as MistakeRecord[];
    const apiKey = localStorage.getItem(STORAGE_KEYS.API_KEY) || '';
    const theme = (localStorage.getItem(STORAGE_KEYS.THEME) as 'light' | 'dark') || 'light';

    return { verbs, activities, grammar, vocabulary, uploadedFiles, mistakes, apiKey, theme };
  } catch (e) {
    console.error('Error loading app data from localStorage:', e);
    return {
      verbs: STARTER_VERBS,
      activities: STARTER_ACTIVITIES,
      grammar: STARTER_GRAMMAR,
      vocabulary: STARTER_VOCABULARY,
      uploadedFiles: [],
      mistakes: [],
      apiKey: '',
      theme: 'light',
    };
  }
}

export function saveAppData(state: Partial<AppDataState>) {
  if (state.verbs) localStorage.setItem(STORAGE_KEYS.VERBS, JSON.stringify(state.verbs));
  if (state.activities) localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(state.activities));
  if (state.grammar) localStorage.setItem(STORAGE_KEYS.GRAMMAR, JSON.stringify(state.grammar));
  if (state.vocabulary) localStorage.setItem(STORAGE_KEYS.VOCABULARY, JSON.stringify(state.vocabulary));
  if (state.uploadedFiles) localStorage.setItem(STORAGE_KEYS.UPLOADED_FILES, JSON.stringify(state.uploadedFiles));
  if (state.mistakes) localStorage.setItem(STORAGE_KEYS.MISTAKES, JSON.stringify(state.mistakes));
  if (state.apiKey !== undefined) localStorage.setItem(STORAGE_KEYS.API_KEY, state.apiKey);
  if (state.theme) localStorage.setItem(STORAGE_KEYS.THEME, state.theme);
}

export function exportBackupJSON(): string {
  const data = {
    verbs: JSON.parse(localStorage.getItem(STORAGE_KEYS.VERBS) || '[]'),
    activities: JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVITIES) || '[]'),
    grammar: JSON.parse(localStorage.getItem(STORAGE_KEYS.GRAMMAR) || '[]'),
    vocabulary: JSON.parse(localStorage.getItem(STORAGE_KEYS.VOCABULARY) || '[]'),
    uploadedFiles: JSON.parse(localStorage.getItem(STORAGE_KEYS.UPLOADED_FILES) || '[]'),
    mistakes: JSON.parse(localStorage.getItem(STORAGE_KEYS.MISTAKES) || '[]'),
    version: '1.0',
    exportDate: new Date().toISOString(),
  };
  return JSON.stringify(data, null, 2);
}

export function importBackupJSON(jsonStr: string): boolean {
  try {
    const data = JSON.parse(jsonStr);
    if (data.verbs) localStorage.setItem(STORAGE_KEYS.VERBS, JSON.stringify(data.verbs));
    if (data.activities) localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(data.activities));
    if (data.grammar) localStorage.setItem(STORAGE_KEYS.GRAMMAR, JSON.stringify(data.grammar));
    if (data.vocabulary) localStorage.setItem(STORAGE_KEYS.VOCABULARY, JSON.stringify(data.vocabulary));
    if (data.uploadedFiles) localStorage.setItem(STORAGE_KEYS.UPLOADED_FILES, JSON.stringify(data.uploadedFiles));
    if (data.mistakes) localStorage.setItem(STORAGE_KEYS.MISTAKES, JSON.stringify(data.mistakes));
    return true;
  } catch (e) {
    console.error('Failed to import backup JSON:', e);
    return false;
  }
}
