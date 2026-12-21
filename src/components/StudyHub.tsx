import React, { useState } from 'react';
import { VerbItem, ActivityItem, GrammarItem, VocabularyItem } from '../types';
import { STARTER_HIRAGANA, STARTER_KATAKANA } from '../data/starterData';
import { playJapaneseAudio } from '../utils/audio';
import KanjiModule from './KanjiModule';
import { BookOpen, Volume2, Search, Filter, Sparkles, CheckCircle, Layers, PenTool, ArrowUpDown, Clock } from 'lucide-react';

interface StudyHubProps {
  verbs: VerbItem[];
  activities: ActivityItem[];
  grammar: GrammarItem[];
  vocabulary: VocabularyItem[];
  onDeleteItem: (type: 'verbs' | 'activities' | 'grammar' | 'vocabulary', id: string) => void;
}

type SortOption = 'newest' | 'oldest' | 'alphabetical' | 'source';

export default function StudyHub({
  verbs,
  activities,
  grammar,
  vocabulary,
  onDeleteItem,
}: StudyHubProps) {
  const [activeSubTab, setActiveSubTab] = useState<'kana' | 'verbs' | 'activities' | 'grammar' | 'kanji'>('kana');
  const [kanaType, setKanaType] = useState<'hiragana' | 'katakana'>('hiragana');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  // Sorting helper
  const sortItems = <T extends { id: string; japanese?: string; title?: string; sourceFile?: string }>(items: T[]): T[] => {
    return [...items].sort((a, b) => {
      if (sortBy === 'newest') {
        // Compare IDs or timestamps encoded in IDs (e.g. timestamp in id if ai generated)
        return b.id.localeCompare(a.id);
      }
      if (sortBy === 'oldest') {
        return a.id.localeCompare(b.id);
      }
      if (sortBy === 'alphabetical') {
        const textA = a.japanese || a.title || '';
        const textB = b.japanese || b.title || '';
        return textA.localeCompare(textB);
      }
      if (sortBy === 'source') {
        const srcA = a.sourceFile || 'مستند أساسي';
        const srcB = b.sourceFile || 'مستند أساسي';
        return srcA.localeCompare(srcB);
      }
      return 0;
    });
  };

  const filteredVerbs = sortItems(
    verbs.filter(v =>
      v.japanese.includes(searchTerm) ||
      v.romaji.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.arabic.includes(searchTerm)
    )
  );

  const filteredActivities = sortItems(
    activities.filter(a =>
      a.japanese.includes(searchTerm) ||
      a.romaji.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.arabic.includes(searchTerm)
    )
  );

  const filteredGrammar = sortItems(
    grammar.filter(g =>
      g.title.includes(searchTerm) ||
      g.explanation.includes(searchTerm)
    )
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6 py-6 px-4 sm:px-6">
      {/* Sub-Tabs Navigation */}
      <div className="flex bg-white dark:bg-slate-900 p-2 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-x-auto scrollbar-thin">
        <button
          onClick={() => setActiveSubTab('kana')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition whitespace-nowrap ${
            activeSubTab === 'kana'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          حروف الهيإراغانا والكاتاكانا
        </button>

        <button
          onClick={() => setActiveSubTab('verbs')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition whitespace-nowrap ${
            activeSubTab === 'verbs'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          الأفعال ({verbs.length})
        </button>

        <button
          onClick={() => setActiveSubTab('activities')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition whitespace-nowrap ${
            activeSubTab === 'activities'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          الأنشطة (~을します) ({activities.length})
        </button>

        <button
          onClick={() => setActiveSubTab('grammar')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition whitespace-nowrap ${
            activeSubTab === 'grammar'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          مكتبة القواعد ({grammar.length})
        </button>

        <button
          onClick={() => setActiveSubTab('kanji')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition whitespace-nowrap ${
            activeSubTab === 'kanji'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <PenTool className="w-4 h-4" />
          مختبر الكانجي والضربات (Kanji Lab)
        </button>
      </div>

      {/* 1. Kana Charts View */}
      {activeSubTab === 'kana' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">مخطط الحروف اليابانية (Kana)</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">اضغط على أي حرف للاستماع إلى النطق الصوتي الفوري.</p>
            </div>
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                onClick={() => setKanaType('hiragana')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  kanaType === 'hiragana'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                هيراغانا (Hiragana)
              </button>
              <button
                onClick={() => setKanaType('katakana')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  kanaType === 'katakana'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                كاتاكانا (Katakana)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {(kanaType === 'hiragana' ? STARTER_HIRAGANA : STARTER_KATAKANA).map((item) => (
              <div
                key={item.id}
                onClick={() => playJapaneseAudio(item.char)}
                className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 cursor-pointer transition group flex flex-col items-center justify-center text-center relative overflow-hidden"
              >
                <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition text-indigo-600 dark:text-indigo-400">
                  <Volume2 className="w-4 h-4" />
                </div>
                <span className="text-4xl font-bold text-slate-800 dark:text-slate-100 mb-2 group-hover:scale-110 transition">
                  {item.char}
                </span>
                <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">{item.romaji}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Verbs View */}
      {activeSubTab === 'verbs' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">قائمة الأفعال الأساسية والمستخرجة</h3>
            
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
              {/* Search input */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute right-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="بحث في الأفعال..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pr-10 pl-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-sm border-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
                />
              </div>

              {/* Sort Dropdown */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <ArrowUpDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="w-full sm:w-auto px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-sm font-medium border-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
                >
                  <option value="newest">المضاف حديثاً (Recent)</option>
                  <option value="oldest">الأقدم أولاً (Oldest)</option>
                  <option value="alphabetical">الأبجدية اليابانية (Alphabetical)</option>
                  <option value="source">حسب اسم الملف المصدر (Source File)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredVerbs.map((v) => (
              <div
                key={v.id}
                className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-4 hover:shadow-md transition"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-2xl font-bold text-slate-800 dark:text-slate-100 font-mono">{v.japanese}</span>
                    <span className="block text-sm font-semibold text-indigo-600 dark:text-indigo-400 mt-1">{v.romaji}</span>
                  </div>
                  <button
                    onClick={() => playJapaneseAudio(v.japanese)}
                    className="p-2.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-xl hover:bg-indigo-100 transition"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-sm">
                  <span className="font-bold text-slate-700 dark:text-slate-300">{v.arabic}</span>
                  {v.sourceFile && (
                    <span className="text-[10px] px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-full font-medium">
                      {v.sourceFile}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Activities View */}
      {activeSubTab === 'activities' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">الأنشطة والأعمال (～をします)</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">الأنشطة اليومية المستخدمة مع الفعل する (يفعل).</p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="absolute right-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="بحث في الأنشطة..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pr-10 pl-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-sm border-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <ArrowUpDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="w-full sm:w-auto px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-sm font-medium border-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
                >
                  <option value="newest">المضاف حديثاً (Recent)</option>
                  <option value="oldest">الأقدم أولاً (Oldest)</option>
                  <option value="alphabetical">الأبجدية اليابانية (Alphabetical)</option>
                  <option value="source">حسب اسم الملف المصدر (Source File)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredActivities.map((a) => (
              <div
                key={a.id}
                className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-4 hover:shadow-md transition"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-2xl font-bold text-slate-800 dark:text-slate-100 font-mono">{a.japanese}</span>
                    <span className="block text-sm font-semibold text-indigo-600 dark:text-indigo-400 mt-1">{a.romaji}</span>
                  </div>
                  <button
                    onClick={() => playJapaneseAudio(a.japanese)}
                    className="p-2.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-xl hover:bg-indigo-100 transition"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-sm">
                  <span className="font-bold text-slate-700 dark:text-slate-300">{a.arabic}</span>
                  {a.sourceFile && (
                    <span className="text-[10px] px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-full font-medium">
                      {a.sourceFile}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Grammar Library View */}
      {activeSubTab === 'grammar' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">مكتبة القواعد النحوية</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">ملخصات القواعد والأمثلة التوضيحية مع النطق الصوتي.</p>
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <ArrowUpDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full sm:w-auto px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-sm font-medium border-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
              >
                <option value="newest">المضاف حديثاً (Recent)</option>
                <option value="oldest">الأقدم أولاً (Oldest)</option>
                <option value="alphabetical">الأبجدية اليابانية (Alphabetical)</option>
                <option value="source">حسب اسم الملف المصدر (Source File)</option>
              </select>
            </div>
          </div>

          <div className="space-y-4">
            {filteredGrammar.map((g) => (
              <div
                key={g.id}
                className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 space-y-4"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{g.title}</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{g.explanation}</p>
                  </div>
                  {g.sourceFile && (
                    <span className="text-xs px-3 py-1 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-full font-medium">
                      {g.sourceFile}
                    </span>
                  )}
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl font-mono text-sm text-slate-800 dark:text-slate-200">
                  <span className="text-xs text-slate-400 block mb-1">التركيب (Pattern):</span>
                  {g.pattern}
                </div>

                <div className="space-y-2 pt-2">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block">أمثلة توضيحية:</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {g.examples.map((ex, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-50 dark:bg-slate-800/30 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800 flex justify-between items-center"
                      >
                        <div>
                          <span className="font-bold text-slate-800 dark:text-slate-100 font-mono block">{ex.japanese}</span>
                          <span className="text-xs text-indigo-600 dark:text-indigo-400">{ex.romaji}</span>
                          <span className="text-xs text-slate-500 block mt-0.5">{ex.arabic}</span>
                        </div>
                        <button
                          onClick={() => playJapaneseAudio(ex.japanese)}
                          className="p-2 bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 rounded-lg shadow-sm hover:bg-indigo-50 transition"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Kanji Lab View */}
      {activeSubTab === 'kanji' && <KanjiModule />}
    </div>
  );
}
