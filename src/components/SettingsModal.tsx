import React, { useState } from 'react';
import { exportBackupJSON, importBackupJSON } from '../utils/storage';
import { X, Key, Download, Upload, RefreshCw, CheckCircle2, ShieldCheck } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  onSaveApiKey: (key: string) => void;
  onReloadData: () => void;
}

export default function SettingsModal({
  isOpen,
  onClose,
  apiKey,
  onSaveApiKey,
  onReloadData,
}: SettingsModalProps) {
  const [keyInput, setKeyInput] = useState(apiKey);
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveApiKey(keyInput);
    setSuccessMsg('تم حفظ مفتاح API بنجاح.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleExport = () => {
    const jsonStr = exportBackupJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nihongo-master-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (importBackupJSON(content)) {
        onReloadData();
        setSuccessMsg('تم استعادة النسخة الاحتياطية بنجاح.');
        setTimeout(() => setSuccessMsg(''), 3000);
      } else {
        alert('فشل استيراد الملف. تأكد من صحة صيغة JSON.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 animate-fadeIn">
        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4">
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Key className="w-5 h-5 text-indigo-600" />
            إعدادات التطبيق والنسخ الاحتياطي
          </h3>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {successMsg && (
          <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3.5 rounded-xl text-emerald-800 dark:text-emerald-200 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">
              مفتاح Gemini API (اختياري / أو استخدام مفتاح النظام)
            </label>
            <input
              type="password"
              placeholder="AIzaSy..."
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-sm border-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 font-mono"
            />
            <p className="text-xs text-slate-400 mt-1">
              ملاحظة: النظام يحقن مفتاح API تلقائياً في بيئة التشغيل، ولكن يمكنك إدخال مفتاح مخصص هنا إذا رغبت.
            </p>
          </div>
          <button
            type="submit"
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm shadow-md shadow-indigo-500/20 transition"
          >
            حفظ المفتاح
          </button>
        </form>

        <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-4">
          <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm">النسخ الاحتياطي للبيانات (JSON)</h4>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleExport}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-sm transition"
            >
              <Download className="w-4 h-4" />
              تصدير النسخة الاحتياطية
            </button>
            <label className="flex-1 flex items-center justify-center gap-2 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-sm transition cursor-pointer">
              <Upload className="w-4 h-4" />
              استيراد نسخة
              <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
          </div>
        </div>

        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-sm transition"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
}
