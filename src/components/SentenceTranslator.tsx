import React, { useState } from 'react';
import { playJapaneseAudio } from '../utils/audio';
import { Languages, Volume2, Sparkles, ArrowLeftRight, Loader2, BookmarkPlus, Check } from 'lucide-react';
import { VerbItem, ActivityItem, GrammarItem, VocabularyItem, UploadedFileRecord } from '../types';

interface SentenceTranslatorProps {
  apiKey: string;
  onSaveToLibrary: (data: {
    verbs: VerbItem[];
    grammar: GrammarItem[];
  }) => void;
}

interface TranslationResult {
  japanese: string;
  romaji: string;
  arabic: string;
  english: string;
  breakdown: {
    word: string;
    romaji: string;
    meaning: string;
  }[];
  explanation: string;
}

export default function SentenceTranslator({ apiKey, onSaveToLibrary }: SentenceTranslatorProps) {
  const [inputText, setInputText] = useState('');
  const [direction, setDirection] = useState<'ja-to-ar' | 'ar-to-ja'>('ja-to-ar');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleTranslate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    setIsLoading(true);
    setErrorMsg('');
    setResult(null);
    setSavedSuccess(false);

    try {
      const prompt = direction === 'ja-to-ar'
        ? `Translate the following Japanese sentence into Arabic and English. Provide Romaji pronunciation, word-by-word breakdown, and a brief grammar explanation.
Return ONLY valid JSON with this exact structure:
{
  "japanese": "الجملة باليابانية",
  "romaji": "Romaji pronunciation",
  "arabic": "الترجمة بالعربية",
  "english": "English translation",
  "breakdown": [
    { "word": "الكلمة", "romaji": "romaji", "meaning": "المعنى" }
  ],
  "explanation": "شرح نحوي مبسط"
}`
        : `Translate the following Arabic or English sentence into natural Japanese. Provide Romaji pronunciation, word-by-word breakdown, and a brief grammar explanation.
Return ONLY valid JSON with this exact structure:
{
  "japanese": "الجملة باليابانية",
  "romaji": "Romaji pronunciation",
  "arabic": "الترجمة بالعربية",
  "english": "English translation",
  "breakdown": [
    { "word": "الكلمة", "romaji": "romaji", "meaning": "المعنى" }
  ],
  "explanation": "شرح نحوي مبسط"
}`;

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `${prompt}\n\nSentence to translate: "${inputText}"`,
          apiKey: apiKey,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'تعذر إتمام الترجمة.');
      }

      setResult(data.data);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'حدث خطأ أثناء الترجمة.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveSentence = () => {
    if (!result) return;
    const newVerb: VerbItem = {
      id: 'trans-v-' + Date.now(),
      japanese: result.japanese,
      romaji: result.romaji,
      arabic: result.arabic,
      sourceFile: 'مترجم الجمل الذكي',
    };
    const newGrammar: GrammarItem = {
      id: 'trans-g-' + Date.now(),
      title: `ترجمة: ${result.arabic.slice(0, 20)}...`,
      explanation: result.explanation,
      pattern: result.japanese,
      examples: [
        { japanese: result.japanese, romaji: result.romaji, arabic: result.arabic }
      ],
      sourceFile: 'مترجم الجمل الذكي',
    };

    onSaveToLibrary({ verbs: [newVerb], grammar: [newGrammar] });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-6 px-4">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-sm font-semibold shadow-sm">
          <Languages className="w-4 h-4" />
          مترجم الجمل وتحليل القواعد الفوري
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
          ترجمة الجمل بين اليابانية والعربية والإنجليزية
        </h2>
        <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto text-sm">
          اكتب أي جملة باليابانية لتحصل على ترجمتها، نطقها (Romaji)، وتفكيك كلماتها مع الشرح النحوي والصوتي.
        </p>
      </div>

      {/* Input Form */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-sm font-bold text-slate-700 dark:text-slate-300">اتجاه الترجمة:</span>
          <button
            type="button"
            onClick={() => setDirection(prev => prev === 'ja-to-ar' ? 'ar-to-ja' : 'ja-to-ar')}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl text-sm font-medium hover:bg-indigo-100 transition"
          >
            <ArrowLeftRight className="w-4 h-4" />
            {direction === 'ja-to-ar' ? 'من اليابانية إلى العربية/الإنجليزية' : 'من العربية/الإنجليزية إلى اليابانية'}
          </button>
        </div>

        <form onSubmit={handleTranslate} className="space-y-4">
          <textarea
            rows={3}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={direction === 'ja-to-ar' ? 'اكتب جملة باليابانية (مثل: 私は日本語を勉強します)...' : 'اكتب جملة بالعربية أو الإنجليزية للترجمة لليابانية...'}
            className="w-full p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl text-base border-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 resize-none font-mono"
          />
          <button
            type="submit"
            disabled={isLoading || !inputText.trim()}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/20 transition flex items-center justify-center gap-2"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            ترجمة وتحليل الجملة فوراً
          </button>
        </form>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-4 rounded-2xl text-rose-700 text-sm text-center">
          {errorMsg}
        </div>
      )}

      {/* Result Card */}
      {result && (
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-lg border border-indigo-100 dark:border-indigo-950 space-y-6 animate-fadeIn">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-3xl font-black text-slate-800 dark:text-slate-100 font-mono block mb-1">
                {result.japanese}
              </span>
              <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 block font-mono">
                {result.romaji}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => playJapaneseAudio(result.japanese)}
                className="p-3 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-2xl hover:bg-indigo-100 transition"
                title="استماع للنطق الصوتي"
              >
                <Volume2 className="w-6 h-6" />
              </button>
              <button
                onClick={handleSaveSentence}
                disabled={savedSuccess}
                className="flex items-center gap-1.5 px-4 py-3 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-2xl font-bold text-sm hover:bg-emerald-100 transition"
              >
                {savedSuccess ? <Check className="w-5 h-5" /> : <BookmarkPlus className="w-5 h-5" />}
                {savedSuccess ? 'تم الحفظ في المكتبة' : 'حفظ في مكتبتي'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl">
              <span className="text-xs font-bold text-slate-400 block mb-1">الترجمة بالعربية:</span>
              <span className="text-base font-bold text-slate-800 dark:text-slate-200">{result.arabic}</span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl">
              <span className="text-xs font-bold text-slate-400 block mb-1">English Translation:</span>
              <span className="text-base font-bold text-slate-800 dark:text-slate-200">{result.english}</span>
            </div>
          </div>

          {/* Word by Word Breakdown */}
          {result.breakdown && result.breakdown.length > 0 && (
            <div className="space-y-3 pt-2">
              <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm">تفكيك الكلمات والمعاني:</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {result.breakdown.map((item, idx) => (
                  <div key={idx} className="bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-xl border border-slate-200/60 dark:border-slate-800 text-center space-y-1">
                    <span className="text-lg font-bold text-slate-800 dark:text-slate-100 font-mono block">{item.word}</span>
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 block">{item.romaji}</span>
                    <span className="text-xs text-slate-500 block">{item.meaning}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Grammar Explanation */}
          {result.explanation && (
            <div className="bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 p-4 rounded-2xl space-y-1">
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 block">الشرح النحوي والتوجيه:</span>
              <p className="text-sm text-slate-700 dark:text-slate-300">{result.explanation}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
