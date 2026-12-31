import React, { useState } from 'react';
import { Copy, Check, ArrowRight, BookOpen, Calculator } from 'lucide-react';
import { EXCEL_GUIDE_LEVELS } from '../data/excelGuide';
import { hapticTap } from '../utils/native';

interface Props {
  onGoExcelLab: () => void;
  notify: (msg: string) => void;
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export default function ExcelGuideSection({ onGoExcelLab, notify }: Props) {
  const [activeLevel, setActiveLevel] = useState(1);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const current = EXCEL_GUIDE_LEVELS.find((l) => l.level === activeLevel) || EXCEL_GUIDE_LEVELS[0];

  const handleCopy = async (id: string, code: string) => {
    hapticTap();
    const ok = await copyTextSafe(code);
    if (ok) {
      setCopiedId(id);
      notify('Rumus disalin ke clipboard');
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    } else {
      notify('Gagal menyalin otomatis');
    }
  };

  return (
    <div className="space-y-3.5">
      {/* Header & Level Selector */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200">
        <div className="flex items-start gap-2.5 mb-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-ink">Panduan Excel Mandiri (4 Level)</h2>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              Urutan belajar dari Cleaning, Rumus Wajib, Pivot, sampai Dashboard Retail 1 halaman.
            </p>
          </div>
        </div>

        {/* 4-Level Tabs */}
        <div className="grid grid-cols-4 gap-1.5 mb-3">
          {EXCEL_GUIDE_LEVELS.map((lv) => {
            const active = lv.level === activeLevel;
            return (
              <button
                key={lv.level}
                onClick={() => { hapticTap(); setActiveLevel(lv.level); }}
                className={`min-h-[48px] py-2 px-1 rounded-xl border text-center active:scale-[0.98] transition ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-surface text-slate-600 border-slate-200'
                }`}
              >
                <div className="font-mono text-[11px] font-extrabold">Lv.{lv.level}</div>
                <div className="text-[10px] font-semibold truncate mt-0.5">
                  {lv.level === 1 ? 'Cleaning' : lv.level === 2 ? 'Rumus' : lv.level === 3 ? 'Analisis' : 'Dashboard'}
                </div>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => { hapticTap(); onGoExcelLab(); }}
          className="w-full h-11 rounded-xl bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
        >
          <Calculator className="w-4 h-4" /> Latihan di Excel Lab <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Active Level Header */}
      <div className="px-1">
        <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600">
          {current.badge} · {current.topics.length} Materi
        </div>
        <div className="text-sm font-extrabold text-ink mt-0.5">{current.title}</div>
        <p className="text-xs text-slate-500 mt-0.5">{current.subtitle}</p>
      </div>

      {/* Topics List */}
      <div className="space-y-3">
        {current.topics.map((t, idx) => (
          <div key={t.id} className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="text-sm font-extrabold text-ink leading-snug">
                {idx + 1}. {t.name}
              </div>
              <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 shrink-0">
                Lv.{current.level}
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">{t.summary}</p>

            <div className="p-3 rounded-xl bg-surface border border-slate-200 text-xs text-slate-600 leading-relaxed">
              <span className="font-bold text-ink">Contoh Kasus Retail: </span>
              {t.retailCase}
            </div>

            <pre className="p-3.5 rounded-xl bg-[#0F172A] border border-slate-800 text-slate-100 font-mono text-xs overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {t.syntax}
            </pre>

            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 leading-relaxed">
              <span className="font-extrabold">Contoh Hasil: </span>
              <span className="font-mono">{t.exampleResult}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <button
                onClick={() => handleCopy(t.id, t.syntax)}
                className="h-11 rounded-xl bg-muted text-ink text-xs font-bold inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
              >
                {copiedId === t.id ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                {copiedId === t.id ? 'Tersalin' : 'Salin Rumus'}
              </button>
              <button
                onClick={() => { hapticTap(); onGoExcelLab(); }}
                className="h-11 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold inline-flex items-center justify-center gap-1 active:scale-[0.98] transition"
              >
                Coba di Lab <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
