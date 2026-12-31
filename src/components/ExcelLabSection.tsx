import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Lightbulb, Table2, Calculator } from 'lucide-react';
import {
  EXCEL_EXERCISES,
  EXCEL_SAMPLE_ROWS,
  checkExcelExercise,
  EvalResult,
} from '../utils/excelEval';
import { hapticError, hapticTap, playChime } from '../utils/native';

interface Props {
  excelSolved: Record<string, boolean>;
  onSolveExcel: (id: string, xp: number) => void;
}

export default function ExcelLabSection({ excelSolved, onSolveExcel }: Props) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [formula, setFormula] = useState('=');
  const [showHint, setShowHint] = useState(false);
  const [shake, setShake] = useState(false);
  const [feedback, setFeedback] = useState<{ passed: boolean; result: EvalResult; text: string } | null>(null);

  const triggerShake = () => {
    hapticError();
    setShake(true);
    window.setTimeout(() => setShake(false), 450);
  };

  const ex = EXCEL_EXERCISES[activeIdx];
  const solvedCount = EXCEL_EXERCISES.filter((item) => excelSolved[item.id]).length;

  useEffect(() => {
    setFormula(`=${ex.fn}(`);
    setShowHint(false);
    setFeedback(null);
  }, [ex.id, ex.fn]);

  const handleCheck = () => {
    hapticTap();
    try {
      const check = checkExcelExercise(formula, ex, EXCEL_SAMPLE_ROWS);
      setFeedback({ passed: check.passed, result: check.result, text: check.feedback });
      if (check.passed) {
        playChime();
        onSolveExcel(ex.id, ex.xp);
      } else {
        triggerShake();
      }
    } catch {
      triggerShake();
      setFeedback({
        passed: false,
        result: { ok: false, value: '#ERROR!', error: 'Format rumus tidak valid.' },
        text: 'Rumus belum bisa dibaca. Pastikan tanda kurung, tanda kutip, dan nama sel (mis. A2 atau E2:E9) sudah benar.',
      });
    }
  };

  return (
    <div className="space-y-3.5">
      {/* Mini Transaction Table (8 rows) with sticky header */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Table2 className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-ink">Mini Tabel Transaksi</div>
              <div className="text-[11px] text-slate-500">8 baris retail · rentang A2:F9</div>
            </div>
          </div>
          <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg bg-muted text-slate-600">
            Sheet1
          </span>
        </div>

        <div className="overflow-x-auto max-h-72 rounded-xl border border-slate-200">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 z-10">
              <tr className="bg-muted text-slate-500 font-mono text-[11px]">
                <th className="px-2.5 py-2 border-b border-r border-slate-200 text-center">#</th>
                <th className="px-3 py-2 border-b border-r border-slate-200 whitespace-nowrap">A · Produk</th>
                <th className="px-3 py-2 border-b border-r border-slate-200 whitespace-nowrap">B · Kategori</th>
                <th className="px-3 py-2 border-b border-r border-slate-200 whitespace-nowrap">C · Cabang</th>
                <th className="px-3 py-2 border-b border-r border-slate-200 text-right whitespace-nowrap">D · Qty</th>
                <th className="px-3 py-2 border-b border-r border-slate-200 text-right whitespace-nowrap">E · Omzet</th>
                <th className="px-3 py-2 border-b border-slate-200 text-right whitespace-nowrap">F · HPP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white font-mono text-[11px]">
              {EXCEL_SAMPLE_ROWS.map((row) => (
                <tr key={row.rowNum} className={row.rowNum === 9 ? 'bg-amber-50/40' : ''}>
                  <td className="px-2.5 py-2 border-r border-slate-200 text-center text-slate-400 font-bold bg-surface">
                    {row.rowNum}
                  </td>
                  <td className="px-3 py-2 border-r border-slate-100 whitespace-pre text-ink">
                    {row.rowNum === 2 ? (
                      <span className="bg-amber-100/80 px-1 py-0.5 rounded">{row.A}</span>
                    ) : (
                      row.A
                    )}
                  </td>
                  <td className="px-3 py-2 border-r border-slate-100 whitespace-nowrap text-slate-600">{row.B}</td>
                  <td className="px-3 py-2 border-r border-slate-100 whitespace-nowrap text-slate-600">{row.C}</td>
                  <td className="px-3 py-2 border-r border-slate-100 text-right text-ink">{row.D}</td>
                  <td className="px-3 py-2 border-r border-slate-100 text-right text-ink">{row.E.toLocaleString('id-ID')}</td>
                  <td className="px-3 py-2 text-right text-slate-500">{row.F.toLocaleString('id-ID')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-slate-500 mt-2.5">
          Info: Sel <span className="font-mono font-bold text-ink">A2</span> punya spasi berlebih, dan <span className="font-mono font-bold text-ink">D9</span> bernilai 0 untuk latihan IFERROR.
        </p>
      </div>

      {/* Formula Practice Card (DataCamp style) */}
      <motion.div
        animate={shake ? { x: [0, -8, 8, -6, 6, -3, 3, 0] } : { x: 0 }}
        transition={{ duration: 0.42 }}
        className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3"
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-extrabold text-ink">Latihan Rumus Interaktif</span>
          <span className="text-xs font-mono font-bold text-emerald-600">
            {solvedCount}/{EXCEL_EXERCISES.length} tuntas
          </span>
        </div>

        {/* Function Tabs */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {EXCEL_EXERCISES.map((item, i) => {
            const solved = Boolean(excelSolved[item.id]);
            const active = i === activeIdx;
            return (
              <button
                key={item.id}
                onClick={() => { hapticTap(); setActiveIdx(i); }}
                className={`h-10 px-3.5 rounded-xl text-xs font-mono font-bold shrink-0 border inline-flex items-center gap-1.5 active:scale-[0.98] transition ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : solved
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-surface text-slate-600 border-slate-200'
                }`}
              >
                {solved && <CheckCircle2 className="w-3.5 h-3.5" />}
                <span>{item.fn}</span>
              </button>
            );
          })}
        </div>

        <div className="p-3.5 rounded-xl bg-surface border border-slate-200">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-sm font-extrabold text-ink">{ex.title}</span>
            <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700">
              {excelSolved[ex.id] ? 'Selesai ✓' : `+${ex.xp} XP`}
            </span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">{ex.prompt}</p>

          <button
            onClick={() => { hapticTap(); setShowHint((h) => !h); }}
            className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600"
          >
            <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
            {showHint ? 'Sembunyikan Petunjuk' : 'Lihat Petunjuk'}
          </button>
          {showHint && (
            <div className="mt-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-mono leading-relaxed">
              {ex.hint}
            </div>
          )}
        </div>

        {/* Dark Code-Editor Formula Bar */}
        <div className="rounded-2xl bg-[#0F172A] border border-slate-800 p-3.5 space-y-2.5">
          <div className="text-[11px] font-semibold text-slate-400">
            Formula Bar (mendukung pemisah koma <span className="font-mono text-indigo-300">,</span> atau titik koma <span className="font-mono text-indigo-300">;</span>)
          </div>
          <div className="flex items-center gap-2.5 rounded-xl bg-[#0B1120] border border-slate-800 px-3.5 min-h-[48px] focus-within:border-indigo-500">
            <span className="font-mono text-sm font-extrabold text-amber-400 italic select-none">fx</span>
            <input
              value={formula}
              onChange={(e) => setFormula(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleCheck(); }}
              spellCheck={false}
              placeholder={ex.exampleFormula}
              className="flex-1 bg-transparent font-mono text-xs text-slate-100 outline-none placeholder:text-slate-500"
            />
          </div>

          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={handleCheck}
            className="w-full h-11 rounded-xl bg-emerald-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
          >
            <Calculator className="w-4 h-4" /> Evaluasi &amp; Cek Jawaban
          </motion.button>
        </div>

        {feedback && (
          <div
            className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
              feedback.passed
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            {feedback.result.ok && (
              <div className="font-mono text-xs font-bold mb-1">
                Output Sel: {typeof feedback.result.value === 'number'
                  ? feedback.result.value.toLocaleString('id-ID')
                  : `"${String(feedback.result.value)}"`}
              </div>
            )}
            <div>{feedback.text}</div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
