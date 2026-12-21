import React, { useState, useEffect } from 'react';
import { ViewTab, VerbItem, ActivityItem, GrammarItem, VocabularyItem, UploadedFileRecord, MistakeRecord } from './types';
import { loadAppData, saveAppData } from './utils/storage';
import { SM2CardState } from './utils/sm2';
import Navbar from './components/Navbar';
import UploadHub from './components/UploadHub';
import StudyHub from './components/StudyHub';
import SentenceTranslator from './components/SentenceTranslator';
import FlashcardsView from './components/FlashcardsView';
import SettingsModal from './components/SettingsModal';

export default function App() {
  const [appData, setAppData] = useState(() => loadAppData());
  const [currentTab, setCurrentTab] = useState<ViewTab>('study');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [sm2States, setSm2States] = useState<Record<string, SM2CardState>>(() => {
    try {
      return JSON.parse(localStorage.getItem('nihongo_sm2_states_v1') || '{}');
    } catch {
      return {};
    }
  });

  // Theme effect
  useEffect(() => {
    if (appData.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [appData.theme]);

  const handleToggleTheme = () => {
    const newTheme = appData.theme === 'light' ? 'dark' : 'light';
    setAppData(prev => ({ ...prev, theme: newTheme }));
    saveAppData({ theme: newTheme });
  };

  const handleSaveApiKey = (key: string) => {
    setAppData(prev => ({ ...prev, apiKey: key }));
    saveAppData({ apiKey: key });
  };

  const handleAddBatchAnalyzedData = (data: {
    verbs: VerbItem[];
    activities: ActivityItem[];
    grammar: GrammarItem[];
    vocabulary: VocabularyItem[];
    fileRecords: UploadedFileRecord[];
  }) => {
    setAppData(prev => {
      // Strict Deduplication by Japanese text / title
      const existingVerbKeys = new Set(prev.verbs.map(v => v.japanese));
      const uniqueVerbs = data.verbs.filter(v => {
        if (existingVerbKeys.has(v.japanese)) return false;
        existingVerbKeys.add(v.japanese);
        return true;
      });

      const existingActivityKeys = new Set(prev.activities.map(a => a.japanese));
      const uniqueActivities = data.activities.filter(a => {
        if (existingActivityKeys.has(a.japanese)) return false;
        existingActivityKeys.add(a.japanese);
        return true;
      });

      const existingGrammarKeys = new Set(prev.grammar.map(g => g.title));
      const uniqueGrammar = data.grammar.filter(g => {
        if (existingGrammarKeys.has(g.title)) return false;
        existingGrammarKeys.add(g.title);
        return true;
      });

      const existingVocabKeys = new Set(prev.vocabulary.map(voc => voc.japanese));
      const uniqueVocab = data.vocabulary.filter(voc => {
        if (existingVocabKeys.has(voc.japanese)) return false;
        existingVocabKeys.add(voc.japanese);
        return true;
      });

      const updatedVerbs = [...uniqueVerbs, ...prev.verbs];
      const updatedActivities = [...uniqueActivities, ...prev.activities];
      const updatedGrammar = [...uniqueGrammar, ...prev.grammar];
      const updatedVocabulary = [...uniqueVocab, ...prev.vocabulary];
      const updatedFiles = [...data.fileRecords, ...prev.uploadedFiles];

      const newState = {
        ...prev,
        verbs: updatedVerbs,
        activities: updatedActivities,
        grammar: updatedGrammar,
        vocabulary: updatedVocabulary,
        uploadedFiles: updatedFiles,
      };

      saveAppData({
        verbs: updatedVerbs,
        activities: updatedActivities,
        grammar: updatedGrammar,
        vocabulary: updatedVocabulary,
        uploadedFiles: updatedFiles,
      });

      return newState;
    });
  };

  const handleSaveTranslatedData = (data: { verbs: VerbItem[]; grammar: GrammarItem[] }) => {
    handleAddBatchAnalyzedData({
      verbs: data.verbs,
      activities: [],
      grammar: data.grammar,
      vocabulary: [],
      fileRecords: [{
        id: 'file-trans-' + Date.now(),
        fileName: 'ترجمة جملة ذكية',
        uploadDate: new Date().toLocaleDateString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
        fileType: 'text/translation',
        itemCounts: { grammar: data.grammar.length, verbs: data.verbs.length, activities: 0, vocabulary: 0 },
        summary: 'تم حفظ الجملة المترجمة ومستخلصاتها في مكتبتك.',
      }],
    });
  };

  const handleDeleteFileRecord = (fileId: string) => {
    const fileRecord = appData.uploadedFiles.find(f => f.id === fileId);
    if (!fileRecord) return;
    const fileName = fileRecord.fileName;

    const updatedFiles = appData.uploadedFiles.filter(f => f.id !== fileId);
    const updatedVerbs = appData.verbs.filter(v => v.sourceFile !== fileName);
    const updatedActivities = appData.activities.filter(a => a.sourceFile !== fileName);
    const updatedGrammar = appData.grammar.filter(g => g.sourceFile !== fileName);
    const updatedVocabulary = appData.vocabulary.filter(voc => voc.sourceFile !== fileName);

    setAppData(prev => ({
      ...prev,
      uploadedFiles: updatedFiles,
      verbs: updatedVerbs,
      activities: updatedActivities,
      grammar: updatedGrammar,
      vocabulary: updatedVocabulary,
    }));

    saveAppData({
      uploadedFiles: updatedFiles,
      verbs: updatedVerbs,
      activities: updatedActivities,
      grammar: updatedGrammar,
      vocabulary: updatedVocabulary,
    });
  };

  const handleDeleteItem = (type: 'verbs' | 'activities' | 'grammar' | 'vocabulary', id: string) => {
    const updated = (appData[type] as any[]).filter(item => item.id !== id);
    setAppData(prev => ({ ...prev, [type]: updated }));
    saveAppData({ [type]: updated });
  };

  const handleUpdateSM2State = (cardId: string, newState: SM2CardState) => {
    const updated = { ...sm2States, [cardId]: newState };
    setSm2States(updated);
    localStorage.setItem('nihongo_sm2_states_v1', JSON.stringify(updated));
  };

  const handleAddMistake = (mistake: Omit<MistakeRecord, 'id' | 'timestamp'>) => {
    const newMistake: MistakeRecord = {
      ...mistake,
      id: 'm-' + Date.now() + Math.random(),
      timestamp: Date.now(),
    };
    const updated = [newMistake, ...appData.mistakes];
    setAppData(prev => ({ ...prev, mistakes: updated }));
    saveAppData({ mistakes: updated });
  };

  const handleReloadData = () => {
    setAppData(loadAppData());
  };

  // Calculate due cards count for navbar badge
  const dueCardsCount = React.useMemo(() => {
    const allIds: string[] = [];
    appData.verbs.forEach(v => allIds.push(v.id));
    appData.activities.forEach(a => allIds.push(a.id));
    appData.grammar.forEach(g => allIds.push(g.id));
    return allIds.filter(id => {
      const state = sm2States[id];
      if (!state) return true;
      return Date.now() >= state.dueDate;
    }).length;
  }, [appData, sm2States]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <Navbar
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        theme={appData.theme}
        onToggleTheme={handleToggleTheme}
        onOpenSettings={() => setIsSettingsOpen(true)}
        dueCardsCount={dueCardsCount}
      />

      <main className="flex-grow pb-16">
        {currentTab === 'upload' && (
          <UploadHub
            apiKey={appData.apiKey}
            onAddBatchAnalyzedData={handleAddBatchAnalyzedData}
            uploadedFiles={appData.uploadedFiles}
            onDeleteFileRecord={handleDeleteFileRecord}
          />
        )}

        {currentTab === 'study' && (
          <StudyHub
            verbs={appData.verbs}
            activities={appData.activities}
            grammar={appData.grammar}
            vocabulary={appData.vocabulary}
            onDeleteItem={handleDeleteItem}
          />
        )}

        {currentTab === 'translator' && (
          <SentenceTranslator
            apiKey={appData.apiKey}
            onSaveToLibrary={handleSaveTranslatedData}
          />
        )}

        {currentTab === 'flashcards' && (
          <FlashcardsView
            verbs={appData.verbs}
            activities={appData.activities}
            grammar={appData.grammar}
            vocabulary={appData.vocabulary}
            sm2States={sm2States}
            onUpdateSM2State={handleUpdateSM2State}
            mistakes={appData.mistakes}
            onAddMistake={handleAddMistake}
          />
        )}
      </main>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        apiKey={appData.apiKey}
        onSaveApiKey={handleSaveApiKey}
        onReloadData={handleReloadData}
      />
    </div>
  );
}
