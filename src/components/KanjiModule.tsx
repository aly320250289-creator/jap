import React, { useState, useRef, useEffect } from 'react';
import { KanjiItem, KANJI_LIST } from '../data/kanjiData';
import { playJapaneseAudio } from '../utils/audio';
import { Volume2, Edit3, RotateCcw, CheckCircle, Sparkles, BookOpen, Layers } from 'lucide-react';

export default function KanjiModule() {
  const [selectedKanji, setSelectedKanji] = useState<KanjiItem>(KANJI_LIST[0]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawingMode, setDrawingMode] = useState<'practice' | 'animate'>('animate');
  const [currentStrokeStep, setCurrentStrokeStep] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Canvas drawing handlers
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, [selectedKanji]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <BookOpen className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
              مختبر تتبع وكتابة الكانجي (Kanji Lab)
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              تعلم كتابة الحروف الصينية اليابانية خطوة بخطوة مع رسوم توضيحية للضربات ولوحة التدريب اليدوية.
            </p>
          </div>
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setDrawingMode('animate')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                drawingMode === 'animate'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              ترتيب الضربات والرسوم
            </button>
            <button
              onClick={() => setDrawingMode('practice')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                drawingMode === 'practice'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              لوحة الرسم والتدريب الحر
            </button>
          </div>
        </div>

        {/* Kanji Selector Bar */}
        <div className="flex gap-3 overflow-x-auto pb-3 scrollbar-thin">
          {KANJI_LIST.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setSelectedKanji(item);
                setCurrentStrokeStep(1);
                clearCanvas();
              }}
              className={`flex-shrink-0 w-16 h-16 rounded-2xl flex flex-col items-center justify-center font-bold text-2xl transition-all ${
                selectedKanji.id === item.id
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 scale-105'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {item.kanji}
              <span className="text-[10px] font-normal opacity-80">{item.strokes} ضربات</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Kanji Detail & Practice Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Card: Info & Readings */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <span className="text-xs font-semibold px-3 py-1 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-full">
                الصف الدراسي {selectedKanji.grade}
              </span>
              <button
                onClick={() => playJapaneseAudio(selectedKanji.kanji)}
                className="p-2.5 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl hover:bg-indigo-100 transition"
                title="استماع"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            <div className="text-center my-6">
              <div className="text-8xl font-black text-slate-800 dark:text-slate-100 mb-2 font-mono">
                {selectedKanji.kanji}
              </div>
              <h3 className="text-xl font-bold text-indigo-600 dark:text-indigo-400">{selectedKanji.meaningAr}</h3>
            </div>

            <div className="space-y-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl text-sm">
              <div>
                <span className="font-bold text-slate-500 dark:text-slate-400 block mb-1">القراءة الصينية (On'yomi):</span>
                <span className="text-slate-800 dark:text-slate-200 font-medium">{selectedKanji.onyomi}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 dark:text-slate-400 block mb-1">القراءة اليابانية (Kun'yomi):</span>
                <span className="text-slate-800 dark:text-slate-200 font-medium">{selectedKanji.kunyomi}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 dark:text-slate-400 block mb-1">عدد الضربات (Strokes):</span>
                <span className="text-slate-800 dark:text-slate-200 font-bold text-lg">{selectedKanji.strokes} ضربات</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-400">
            تأكد من رسم الضربات من الأعلى لأسفل ومن اليسار ليمين.
          </div>
        </div>

        {/* Right Card: Stroke Animation or Drawing Canvas */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center">
          {drawingMode === 'animate' ? (
            <div className="w-full text-center space-y-6">
              <div className="flex justify-between items-center w-full px-4">
                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  عرض الضربات المتتالية (الخطوة {currentStrokeStep} من {selectedKanji.strokes})
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentStrokeStep(prev => Math.max(1, prev - 1))}
                    disabled={currentStrokeStep === 1}
                    className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs disabled:opacity-50"
                  >
                    السابق
                  </button>
                  <button
                    onClick={() => setCurrentStrokeStep(prev => Math.min(selectedKanji.strokes, prev + 1))}
                    disabled={currentStrokeStep === selectedKanji.strokes}
                    className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs disabled:opacity-50"
                  >
                    التالي
                  </button>
                </div>
              </div>

              {/* Animated / Step Guidance Box */}
              <div className="relative w-64 h-64 mx-auto border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-3xl flex items-center justify-center bg-slate-50 dark:bg-slate-950 shadow-inner">
                {/* Grid guidelines */}
                <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 pointer-events-none opacity-20">
                  <div className="border-r border-b border-slate-400"></div>
                  <div className="border-b border-slate-400"></div>
                  <div className="border-r border-slate-400"></div>
                  <div></div>
                </div>

                <div className="text-9xl font-black text-slate-800 dark:text-slate-100 opacity-90 transition-all transform scale-100">
                  {selectedKanji.kanji}
                </div>

                <div className="absolute bottom-3 bg-indigo-600/90 text-white text-xs px-3 py-1 rounded-full shadow">
                  الضربة رقم {currentStrokeStep}
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                اضغط على التالي لمشاهدة بناء الضربات خطوة بخطوة بالترتيب الصحيح.
              </p>
            </div>
          ) : (
            <div className="w-full text-center space-y-4">
              <div className="flex justify-between items-center w-full px-4">
                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  لوحة الرسم التفاعلية (ارسم الحرف بيدك أو بالفأرة)
                </span>
                <button
                  onClick={clearCanvas}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs hover:bg-slate-200 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  مسح اللوحة
                </button>
              </div>

              <div className="relative w-72 h-72 mx-auto border-2 border-indigo-200 dark:border-indigo-900 rounded-3xl overflow-hidden bg-white dark:bg-slate-950 shadow-lg cursor-crosshair">
                {/* Background watermark of kanji for tracing */}
                <div className="absolute inset-0 flex items-center justify-center text-9xl font-black text-slate-100 dark:text-slate-900 pointer-events-none select-none">
                  {selectedKanji.kanji}
                </div>

                {/* Grid lines */}
                <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 pointer-events-none opacity-20">
                  <div className="border-r border-b border-indigo-400"></div>
                  <div className="border-b border-indigo-400"></div>
                  <div className="border-r border-indigo-400"></div>
                  <div></div>
                </div>

                <canvas
                  ref={canvasRef}
                  width={288}
                  height={288}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="absolute inset-0 z-10 w-full h-full touch-none"
                />
              </div>

              <div className="flex justify-center items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle className="w-4 h-4" />
                اللوحة جاهزة للتدريب. حاول مطابقة شكل الحرف بدقة.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
