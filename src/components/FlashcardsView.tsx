import React, { useState, useMemo } from 'react';
import { VerbItem, ActivityItem, GrammarItem, VocabularyItem, MistakeRecord } from '../types';
import { STARTER_HIRAGANA, STARTER_KATAKANA } from '../data/starterData';
import { playJapaneseAudio } from '../utils/audio';
import { SM2CardState, SM2Rating, calculateSM2, isCardDue } from '../utils/sm2';
import { Brain, Volume2, CheckCircle2, XCircle, RotateCcw, Sparkles, Clock, ArrowRight, Award } from 'lucide-react';

interface FlashcardsViewProps {
  verbs: VerbItem[];
  activities: ActivityItem[];
  grammar: GrammarItem[];
  vocabulary: VocabularyItem[];
  sm2States: Record<string, SM2CardState>;
  onUpdateSM2State: (cardId: string, newState: SM2CardState) => void;
  mistakes: MistakeRecord[];
  onAddMistake: (mistake: Omit<MistakeRecord, 'id' | 'timestamp'>) => void;
}

interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  romaji: string;
  category: string;
}

export default function FlashcardsView({
  verbs,
  activities,
  grammar,
  vocabulary,
  sm2States,
  onUpdateSM2State,
  mistakes,
  onAddMistake,
}: FlashcardsViewProps) {
  const [selectedDeck, setSelectedDeck] = useState<'due' | 'hiragana' | 'katakana' | 'verbs' | 'activities' | 'grammar'>('due');
  const [isStudyStarted, setIsStudyStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionScore, setSessionScore] = useState({ correct: 0, wrong: 0 });
  const [isFinished, setIsFinished] = useState(false);

  // Compile deck cards
  const allCards = useMemo(() => {
    const list: FlashcardItem[] = [];
    STARTER_HIRAGANA.forEach(h => list.push({ id: h.id, front: h.char, back: `هيراغانا (${h.row})`, romaji: h.romaji, category: 'هيراغانا' }));
    STARTER_KATAKANA.forEach(k => list.push({ id: k.id, front: k.char, back: `كاتاكانا (${k.row})`, romaji: k.romaji, category: 'كاتاكانا' }));
    verbs.forEach(v => list.push({ id: v.id, front: v.japanese, back: v.arabic, romaji: v.romaji, category: 'أفعال' }));
    activities.forEach(a => list.push({ id: a.id, front: a.japanese, back: a.arabic, romaji: a.romaji, category: 'أنشطة' }));
    grammar.forEach(g => list.push({ id: g.id, front: g.title, back: g.explanation, romaji: g.pattern, category: 'قواعد' }));
    return list;
  }, [verbs, activities, grammar]);

  // Filter cards based on selected deck
  const deckCards = useMemo(() => {
    if (selectedDeck === 'due') {
      return allCards.filter(c => isCardDue(sm2States[c.id]));
    }
    if (selectedDeck === 'hiragana') return allCards.filter(c => c.category === 'هيراغانا');
    if (selectedDeck === 'katakana') return allCards.filter(c => c.category === 'كاتاكانا');
    if (selectedDeck === 'verbs') return allCards.filter(c => c.category === 'أفعال');
    if (selectedDeck === 'activities') return allCards.filter(c => c.category === 'أنشطة');
    if (selectedDeck === 'grammar') return allCards.filter(c => c.category === 'قواعد');
    return allCards;
  }, [selectedDeck, allCards, sm2States]);

  const dueCount = useMemo(() => {
    return allCards.filter(c => isCardDue(sm2States[c.id])).length;
  }, [allCards, sm2States]);

  const startSession = () => {
    if (deckCards.length === 0) return;
    setIsStudyStarted(true);
    setCurrentIndex(0);
    setIsFlipped(false);
    setSessionScore({ correct: 0, wrong: 0 });
    setIsFinished(false);
  };

  const handleRating = (rating: SM2Rating) => {
    const card = deckCards[currentIndex];
    const currentState = sm2States[card.id];
    const newState = calculateSM2(currentState, rating);
    onUpdateSM2State(card.id, newState);

    const isCorrect = rating === 'good' || rating === 'easy';
    if (isCorrect) {
      setSessionScore(prev => ({ ...prev, correct: prev.correct + 1 }));
    } else {
      setSessionScore(prev => ({ ...prev, wrong: prev.wrong + 1 }));
      onAddMistake({
        cardId: card.id,
        cardType: card.category,
        question: card.front,
        answer: card.back,
        romaji: card.romaji,
      });
    }

    if (currentIndex + 1 < deckCards.length) {
      setCurrentIndex(prev => prev + 1);
      setIsFlipped(false);
    } else {
      setIsFinished(true);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-6 px-4">
      {/* Header & Deck Selector */}
      {!isStudyStarted ? (
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-sm font-semibold">
              <Brain className="w-4 h-4" />
              نظام التكرار المتباعد (SM-2 Spaced Repetition)
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              استديو الفلاش كارد التفاعلي
            </h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto text-sm">
              اختر مجموعة البطاقات المفضلة لديك أو ابدأ مراجعة البطاقات المستحقة لليوم لتحسين الذاكرة طويلة المدى.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-4">
            <button
              onClick={() => setSelectedDeck('due')}
              className={`p-5 rounded-2xl border text-right transition flex flex-col justify-between ${
                selectedDeck === 'due'
                  ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 ring-2 ring-indigo-600/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-indigo-400'
              }`}
            >
              <div className="flex justify-between items-center mb-4">
                <Clock className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                <span className="px-2.5 py-1 bg-indigo-600 text-white text-xs font-bold rounded-full">
                  {dueCount} مستحقة
                </span>
              </div>
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-lg">مراجعة اليوم (Due Today)</h4>
                <p className="text-xs text-slate-500 mt-1">البطاقات المجدولة للمراجعة بناءً على خوارزمية SM-2.</p>
              </div>
            </button>

            <button
              onClick={() => setSelectedDeck('hiragana')}
              className={`p-5 rounded-2xl border text-right transition flex flex-col justify-between ${
                selectedDeck === 'hiragana'
                  ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 ring-2 ring-indigo-600/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-indigo-400'
              }`}
            >
              <span className="text-2xl font-bold text-indigo-600 mb-4">あ</span>
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-lg">حروف الهيراغانا</h4>
                <p className="text-xs text-slate-500 mt-1">تدرب على الحروف الأساسية الهيراغانا.</p>
              </div>
            </button>

            <button
              onClick={() => setSelectedDeck('katakana')}
              className={`p-5 rounded-2xl border text-right transition flex flex-col justify-between ${
                selectedDeck === 'katakana'
                  ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 ring-2 ring-indigo-600/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-indigo-400'
              }`}
            >
              <span className="text-2xl font-bold text-indigo-600 mb-4">ア</span>
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-lg">حروف الكاتاكانا</h4>
                <p className="text-xs text-slate-500 mt-1">تدرب على الكاتاكانا للكلمات الدخيلة.</p>
              </div>
            </button>

            <button
              onClick={() => setSelectedDeck('verbs')}
              className={`p-5 rounded-2xl border text-right transition flex flex-col justify-between ${
                selectedDeck === 'verbs'
                  ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 ring-2 ring-indigo-600/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-indigo-400'
              }`}
            >
              <span className="text-2xl font-bold text-indigo-600 mb-4">た</span>
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-lg">الأفعال</h4>
                <p className="text-xs text-slate-500 mt-1">مراجعة الأفعال الأساسية والمستخرجة.</p>
              </div>
            </button>

            <button
              onClick={() => setSelectedDeck('activities')}
              className={`p-5 rounded-2xl border text-right transition flex flex-col justify-between ${
                selectedDeck === 'activities'
                  ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 ring-2 ring-indigo-600/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-indigo-400'
              }`}
            >
              <span className="text-2xl font-bold text-indigo-600 mb-4">事</span>
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-lg">الأنشطة والأعمال</h4>
                <p className="text-xs text-slate-500 mt-1">مراجعة أنشطة الحياة اليومية.</p>
              </div>
            </button>

            <button
              onClick={() => setSelectedDeck('grammar')}
              className={`p-5 rounded-2xl border text-right transition flex flex-col justify-between ${
                selectedDeck === 'grammar'
                  ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 ring-2 ring-indigo-600/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-indigo-400'
              }`}
            >
              <span className="text-2xl font-bold text-indigo-600 mb-4">文</span>
              <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-lg">القواعد النحوية</h4>
                <p className="text-xs text-slate-500 mt-1">مراجعة قواعد وتراكيب الجمل.</p>
              </div>
            </button>
          </div>

          <div className="text-center pt-4">
            <button
              onClick={startSession}
              disabled={deckCards.length === 0}
              className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-2xl font-bold text-lg shadow-xl shadow-indigo-500/30 transition flex items-center justify-center gap-3 mx-auto"
            >
              بدء جلسة المراجعة ({deckCards.length} بطاقة)
              <ArrowRight className="w-5 h-5" />
            </button>
            {deckCards.length === 0 && (
              <p className="text-xs text-rose-500 mt-2">لا توجد بطاقات في هذه المجموعة حالياً.</p>
            )}
          </div>
        </div>
      ) : !isFinished ? (
        /* Study Session Interface */
        <div className="space-y-6">
          {/* Progress Header */}
          <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsStudyStarted(false)}
                className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-medium"
              >
                إنهاء الجلسة
              </button>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                البطاقة {currentIndex + 1} من {deckCards.length}
              </span>
            </div>
            <div className="w-48 bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-indigo-600 h-full transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / deckCards.length) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* 3D Flipping Card */}
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="relative w-full h-96 bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 p-8 flex flex-col items-center justify-center cursor-pointer transition-all hover:border-indigo-500 group select-none"
          >
            <div className="absolute top-4 right-4 px-3 py-1 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-full text-xs font-semibold">
              {deckCards[currentIndex].category}
            </div>

            <div className="absolute top-4 left-4">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  playJapaneseAudio(deckCards[currentIndex].front);
                }}
                className="p-2.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-xl hover:bg-indigo-100 transition"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            {!isFlipped ? (
              <div className="text-center space-y-4">
                <span className="text-7xl font-black text-slate-800 dark:text-slate-100 font-mono tracking-wide">
                  {deckCards[currentIndex].front}
                </span>
                <p className="text-xs text-slate-400 pt-6">اضغط على البطاقة لقلبها ومعرفة الإجابة</p>
              </div>
            ) : (
              <div className="text-center space-y-4 animate-fadeIn">
                <span className="text-3xl font-bold text-indigo-600 dark:text-indigo-400 block">
                  {deckCards[currentIndex].back}
                </span>
                <span className="text-lg font-semibold text-slate-500 dark:text-slate-400 block font-mono">
                  {deckCards[currentIndex].romaji}
                </span>
                <p className="text-xs text-slate-400 pt-4">اختر مدى سهولة التذكر أدناه:</p>
              </div>
            )}
          </div>

          {/* SM-2 Rating Buttons */}
          {isFlipped ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                onClick={() => handleRating('again')}
                className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 text-rose-700 dark:text-rose-300 rounded-2xl font-bold text-center transition shadow-sm"
              >
                <span className="block text-base">إعادة (Again)</span>
                <span className="text-[10px] font-normal opacity-80">خطأ / تكرار سريع</span>
              </button>

              <button
                onClick={() => handleRating('hard')}
                className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 text-amber-700 dark:text-amber-300 rounded-2xl font-bold text-center transition shadow-sm"
              >
                <span className="block text-base">صعب (Hard)</span>
                <span className="text-[10px] font-normal opacity-80">تذكر بصعوبة</span>
              </button>

              <button
                onClick={() => handleRating('good')}
                className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 rounded-2xl font-bold text-center transition shadow-sm"
              >
                <span className="block text-base">جيد (Good)</span>
                <span className="text-[10px] font-normal opacity-80">تذكر جيد</span>
              </button>

              <button
                onClick={() => handleRating('easy')}
                className="p-4 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 rounded-2xl font-bold text-center transition shadow-sm"
              >
                <span className="block text-base">سهل (Easy)</span>
                <span className="text-[10px] font-normal opacity-80">سهل جداً</span>
              </button>
            </div>
          ) : (
            <div className="text-center">
              <button
                onClick={() => setIsFlipped(true)}
                className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/20 transition"
              >
                إظهار الإجابة
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Results Summary Screen */
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 text-center space-y-6">
          <div className="w-20 h-20 rounded-3xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mx-auto shadow-inner">
            <Award className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">أحسنت! لقد أتممت جلسة المراجعة</h3>
            <p className="text-sm text-slate-500">تم تحديث جدول التكرار المتباعد (SM-2) بنجاح.</p>
          </div>

          <div className="flex justify-center gap-6 py-4">
            <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-6 py-4 rounded-2xl text-center">
              <span className="text-3xl font-bold text-emerald-600">{sessionScore.correct}</span>
              <span className="block text-xs text-slate-500 mt-1">إجابات صحيحة</span>
            </div>
            <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 px-6 py-4 rounded-2xl text-center">
              <span className="text-3xl font-bold text-rose-600">{sessionScore.wrong}</span>
              <span className="block text-xs text-slate-500 mt-1">تحتاج لمراجعة</span>
            </div>
          </div>

          <div className="flex justify-center gap-4 pt-4">
            <button
              onClick={() => setIsStudyStarted(false)}
              className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/20 transition"
            >
              العودة لوحة الفلاش كارد
            </button>
            <button
              onClick={startSession}
              className="px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-2xl font-bold hover:bg-slate-200 transition flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              إعادة الجلسة
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
