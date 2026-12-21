import React, { useState } from 'react';
import { VerbItem, ActivityItem, GrammarItem, VocabularyItem, UploadedFileRecord } from '../types';
import { parseFileToText } from '../utils/fileParser';
import { UploadCloud, FileText, Image as ImageIcon, CheckCircle2, AlertCircle, Loader2, Sparkles, Trash2, Undo2 } from 'lucide-react';

interface UploadHubProps {
  apiKey: string;
  onAddAnalyzedData: (data: {
    verbs: VerbItem[];
    activities: ActivityItem[];
    grammar: GrammarItem[];
    vocabulary: VocabularyItem[];
    fileRecord: UploadedFileRecord;
  }) => void;
  uploadedFiles: UploadedFileRecord[];
  onDeleteFileRecord: (fileId: string) => void;
}

export default function UploadHub({
  apiKey,
  onAddAnalyzedData,
  uploadedFiles,
  onDeleteFileRecord,
}: UploadHubProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState('');
  const [lastReport, setLastReport] = useState<{
    fileName: string;
    counts: { grammar: number; verbs: number; activities: number; vocabulary: number };
    summary: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFiles = async (files: FileList | File[]) => {
    if (files.length === 0) return;
    setIsLoading(true);
    setErrorMsg('');
    setLastReport(null);

    try {
      const file = files[0];
      setLoadingStatus(`جاري قراءة وتحليل الملف: ${file.name}...`);

      const parsed = await parseFileToText(file);
      setLoadingStatus(`جاري تحليل المحتوى بالذكاء الاصطناعي (Gemini)...`);

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: parsed.text,
          imageBase64: parsed.imageBase64,
          mimeType: parsed.mimeType,
          apiKey: apiKey,
        }),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || 'فشل تحليل الملف بواسطة الذكاء الاصطناعي.');
      }

      const aiData = result.data;
      const fileId = 'file-' + Date.now();
      const fileName = file.name;

      const newVerbs: VerbItem[] = (aiData.verbs || []).map((v: any, idx: number) => ({
        id: `v-ai-${fileId}-${idx}`,
        japanese: v.japanese,
        romaji: v.romaji,
        arabic: v.arabic,
        sourceFile: fileName,
        category: 'أفعال مستخرجة بالذكاء الاصطناعي',
      }));

      const newActivities: ActivityItem[] = (aiData.activities || []).map((a: any, idx: number) => ({
        id: `a-ai-${fileId}-${idx}`,
        japanese: a.japanese,
        romaji: a.romaji,
        arabic: a.arabic,
        sourceFile: fileName,
      }));

      const newGrammar: GrammarItem[] = (aiData.grammar || []).map((g: any, idx: number) => ({
        id: `g-ai-${fileId}-${idx}`,
        title: g.title,
        explanation: g.explanation,
        pattern: g.pattern,
        examples: g.examples || [],
        sourceFile: fileName,
      }));

      const newVocabulary: VocabularyItem[] = (aiData.vocabulary || []).map((voc: any, idx: number) => ({
        id: `voc-ai-${fileId}-${idx}`,
        japanese: voc.japanese,
        romaji: voc.romaji,
        arabic: voc.arabic,
        category: voc.category || 'مفردات عامة',
        sourceFile: fileName,
      }));

      const fileRecord: UploadedFileRecord = {
        id: fileId,
        fileName: fileName,
        uploadDate: new Date().toLocaleDateString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
        fileType: file.type || 'document',
        itemCounts: {
          grammar: newGrammar.length,
          verbs: newVerbs.length,
          activities: newActivities.length,
          vocabulary: newVocabulary.length,
        },
        summary: `تم تحليل الملف بنجاح: إضافة ${newGrammar.length} قاعدة، ${newVerbs.length} فعلاً، ${newActivities.length} نشاطاً، و ${newVocabulary.length} كلمة.`,
      };

      onAddAnalyzedData({
        verbs: newVerbs,
        activities: newActivities,
        grammar: newGrammar,
        vocabulary: newVocabulary,
        fileRecord,
      });

      setLastReport({
        fileName,
        counts: fileRecord.itemCounts,
        summary: fileRecord.summary,
      });
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'حدث خطأ غير متوقع أثناء معالجة الملف.');
    } finally {
      setIsLoading(false);
      setLoadingStatus('');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-6">
      {/* Hero Intro */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-sm font-semibold shadow-sm">
          <Sparkles className="w-4 h-4" />
          محرك التحليل الذكي التلقائي
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
          رفع وتحليل ملفات الدراسة اليابانية تلقائياً
        </h2>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm">
          قم بسحب وإفلات أي ملف (.pdf, .docx, .txt, .md, .csv) أو صور صفحات الكتب (.png, .jpg). سيقوم الذكاء الاصطناعي باستخراج القواعد، الأفعال، والأنشطة وحفظها في مكتبتك فوراً.
        </p>
      </div>

      {/* Drag & Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-3xl p-10 text-center transition-all ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20 scale-[1.01]'
            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400 shadow-sm'
        }`}
      >
        <input
          type="file"
          accept=".pdf,.docx,.txt,.md,.csv,.json,.png,.jpg,.jpeg,.webp"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />

        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="w-20 h-20 rounded-3xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-inner">
            <UploadCloud className="w-10 h-10 animate-bounce" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">
              اسحب وأفرغ ملفات الدراسة هنا، أو اضغط للاختيار
            </h3>
            <p className="text-xs text-slate-400">
              يدعم ملفات PDF، Word (.docx)، النصوص (.txt)، وصور صفحات الكتب (PNG, JPG)
            </p>
          </div>
          <button className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium shadow-lg shadow-indigo-500/20 transition">
            استعراض الملفات
          </button>
        </div>
      </div>

      {/* Loading State Overlay Banner */}
      {isLoading && (
        <div className="bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 p-6 rounded-2xl flex items-center gap-4 animate-pulse">
          <Loader2 className="w-8 h-8 text-indigo-600 dark:text-indigo-400 animate-spin flex-shrink-0" />
          <div>
            <h4 className="font-bold text-indigo-900 dark:text-indigo-200">جارٍ المعالجة بالذكاء الاصطناعي...</h4>
            <p className="text-sm text-indigo-700 dark:text-indigo-300 mt-0.5">{loadingStatus}</p>
          </div>
        </div>
      )}

      {/* Error Message */}
      {errorMsg && (
        <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-6 rounded-2xl flex items-center gap-4 text-rose-800 dark:text-rose-200">
          <AlertCircle className="w-8 h-8 flex-shrink-0 text-rose-600" />
          <div>
            <h4 className="font-bold">تعذر تحليل الملف</h4>
            <p className="text-sm mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Success Import Summary Report */}
      {lastReport && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-7 h-7 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
            <div>
              <h4 className="font-bold text-emerald-900 dark:text-emerald-100 text-lg">تقرير التحليل التلقائي</h4>
              <p className="text-sm text-emerald-700 dark:text-emerald-300">{lastReport.summary}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-emerald-100 dark:border-emerald-900 text-center">
              <span className="text-2xl font-bold text-emerald-600">{lastReport.counts.grammar}</span>
              <span className="block text-xs text-slate-500 mt-1">قواعد نحوية</span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-emerald-100 dark:border-emerald-900 text-center">
              <span className="text-2xl font-bold text-emerald-600">{lastReport.counts.verbs}</span>
              <span className="block text-xs text-slate-500 mt-1">أفعال جديدة</span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-emerald-100 dark:border-emerald-900 text-center">
              <span className="text-2xl font-bold text-emerald-600">{lastReport.counts.activities}</span>
              <span className="block text-xs text-slate-500 mt-1">أنشطة وحركات</span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-emerald-100 dark:border-emerald-900 text-center">
              <span className="text-2xl font-bold text-emerald-600">{lastReport.counts.vocabulary}</span>
              <span className="block text-xs text-slate-500 mt-1">مفردات كاتاكانا</span>
            </div>
          </div>
        </div>
      )}

      {/* Uploaded Files History Log */}
      {uploadedFiles.length > 0 && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            سجل الملفات المرفوعة ومكتبة الاستيراد ({uploadedFiles.length})
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {uploadedFiles.map((file) => (
              <div key={file.id} className="py-3.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    {file.fileName}
                    <span className="text-[10px] px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-md">
                      {file.uploadDate}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{file.summary}</p>
                </div>
                <button
                  onClick={() => onDeleteFileRecord(file.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 rounded-xl text-xs hover:bg-rose-100 transition"
                  title="حذف هذا الملف ومستخرجاته"
                >
                  <Trash2 className="w-4 h-4" />
                  حذف المستخرجات
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
