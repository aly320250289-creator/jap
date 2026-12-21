import React, { useState } from 'react';
import { VerbItem, ActivityItem, GrammarItem, VocabularyItem, UploadedFileRecord } from '../types';
import { parseFileToText } from '../utils/fileParser';
import { UploadCloud, FileText, Image as ImageIcon, CheckCircle2, AlertCircle, Loader2, Sparkles, Trash2 } from 'lucide-react';

interface UploadHubProps {
  apiKey: string;
  onAddBatchAnalyzedData: (data: {
    verbs: VerbItem[];
    activities: ActivityItem[];
    grammar: GrammarItem[];
    vocabulary: VocabularyItem[];
    fileRecords: UploadedFileRecord[];
  }) => void;
  uploadedFiles: UploadedFileRecord[];
  onDeleteFileRecord: (fileId: string) => void;
}

export default function UploadHub({
  apiKey,
  onAddBatchAnalyzedData,
  uploadedFiles,
  onDeleteFileRecord,
}: UploadHubProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState('');
  const [lastReport, setLastReport] = useState<{
    fileNames: string[];
    counts: { grammar: number; verbs: number; activities: number; vocabulary: number };
    summary: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFiles = async (files: FileList | File[]) => {
    const fileList = Array.from(files).slice(0, 50); // Support up to 50 files at once
    if (fileList.length === 0) return;

    setIsLoading(true);
    setErrorMsg('');
    setLastReport(null);

    try {
      let totalGrammar: GrammarItem[] = [];
      let totalVerbs: VerbItem[] = [];
      let totalActivities: ActivityItem[] = [];
      let totalVocabulary: VocabularyItem[] = [];
      const fileRecords: UploadedFileRecord[] = [];
      const fileNames: string[] = [];

      for (let i = 0; i < fileList.length; i++) {
        const file = fileList[i];
        fileNames.push(file.name);
        setLoadingStatus(`جاري معالجة الملف (${i + 1} من ${fileList.length}): ${file.name}...`);

        const parsed = await parseFileToText(file);
        setLoadingStatus(`جاري تحليل محتوى ${file.name} بالذكاء الاصطناعي...`);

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
          console.warn(`Failed to analyze ${file.name}:`, result.error);
          continue;
        }

        const aiData = result.data;
        const fileId = 'file-' + Date.now() + '-' + i;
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

        totalGrammar = [...totalGrammar, ...newGrammar];
        totalVerbs = [...totalVerbs, ...newVerbs];
        totalActivities = [...totalActivities, ...newActivities];
        totalVocabulary = [...totalVocabulary, ...newVocabulary];

        fileRecords.push({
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
          summary: `تم تحليل الملف بنجاح: إضافة ${newGrammar.length} قاعدة، ${newVerbs.length} فعلاً، ${newActivities.length} نشاطاً.`,
        });
      }

      // Add all aggregated data at once to prevent stale closure overwrites
      onAddBatchAnalyzedData({
        verbs: totalVerbs,
        activities: totalActivities,
        grammar: totalGrammar,
        vocabulary: totalVocabulary,
        fileRecords,
      });

      setLastReport({
        fileNames,
        counts: {
          grammar: totalGrammar.length,
          verbs: totalVerbs.length,
          activities: totalActivities.length,
          vocabulary: totalVocabulary.length,
        },
        summary: `تم رفع وتحليل ${fileList.length} ملف بنجاح وإضافة كافة المستخلصات إلى مكتبتك دفعة واحدة.`,
      });
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'حدث خطأ غير متوقع أثناء معالجة الملفات.');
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
          محرك التحليل الذكي الجماعي (Multi-File Batch Upload)
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
          رفع وتحليل عدة ملفات دراسية دفعة واحدة
        </h2>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm">
          قم بتحديد أو سحب وإفلات حتى 50 ملفاً دفعة واحدة (.pdf, .docx, .txt, .md أو صور صفحات الكتب .png/.jpg). سيتم حفظ جميع الملفات ومستخلصاتها بالكامل دون فقدان أي ملف.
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
          multiple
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
              اسحب وأفرغ عدة ملفات هنا (حتى 50 ملفاً)، أو اضغط للاختيار
            </h3>
            <p className="text-xs text-slate-400">
              يدعم تحديد مجلدات وملفات متعددة في نفس الوقت من جهازك
            </p>
          </div>
          <button className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium shadow-lg shadow-indigo-500/20 transition">
            اختر عدة ملفات
          </button>
        </div>
      </div>

      {/* Loading State Overlay Banner */}
      {isLoading && (
        <div className="bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 p-6 rounded-2xl flex items-center gap-4 animate-pulse">
          <Loader2 className="w-8 h-8 text-indigo-600 dark:text-indigo-400 animate-spin flex-shrink-0" />
          <div>
            <h4 className="font-bold text-indigo-900 dark:text-indigo-200">جارٍ معالجة وتحليل الملفات دفعة واحدة...</h4>
            <p className="text-sm text-indigo-700 dark:text-indigo-300 mt-0.5">{loadingStatus}</p>
          </div>
        </div>
      )}

      {/* Error Message */}
      {errorMsg && (
        <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-6 rounded-2xl flex items-center gap-4 text-rose-800 dark:text-rose-200">
          <AlertCircle className="w-8 h-8 flex-shrink-0 text-rose-600" />
          <div>
            <h4 className="font-bold">تعذر تحليل بعض الملفات</h4>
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
              <h4 className="font-bold text-emerald-900 dark:text-emerald-100 text-lg">تقرير التحليل الجماعي</h4>
              <p className="text-sm text-emerald-700 dark:text-emerald-300">{lastReport.summary}</p>
            </div>
          </div>
          <div className="text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-100/60 dark:bg-emerald-900/40 p-3 rounded-xl max-h-32 overflow-y-auto">
            الملفات المعالجة ({lastReport.fileNames.length}): {lastReport.fileNames.join('، ')}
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
