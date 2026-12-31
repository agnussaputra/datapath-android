import React from 'react';
import { motion } from 'framer-motion';
import { X, ExternalLink, Check, MessageSquare, Clock, Target } from 'lucide-react';
import { WeekItem } from '../data/curriculum';
import { hapticTap } from '../utils/native';

interface Props {
  week: WeekItem | null;
  isTaskDone: (weekId: number, idx: number) => boolean;
  note: string;
  onClose: () => void;
  onToggleTask: (weekId: number, idx: number) => void;
  onSaveNote: (weekId: number, val: string) => void;
  onAskMentor: (week: WeekItem) => void;
}

export default function LessonSheet({
  week,
  isTaskDone,
  note,
  onClose,
  onToggleTask,
  onSaveNote,
  onAskMentor,
}: Props) {
  if (!week) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end justify-center"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-lg max-h-[88dvh] overflow-y-auto bg-white rounded-t-[28px] px-5 pt-3 pb-[max(24px,env(safe-area-inset-bottom))] animate-sheet-up">
        <div className="w-10 h-1 rounded-full bg-neutral-300 mx-auto mb-4" />

        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold tracking-[0.16em] uppercase text-neutral-500">
                Minggu {String(week.id).padStart(2, '0')} · {week.skill}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted text-ink font-mono text-[10px] font-bold">
                <Clock className="w-3 h-3" /> {week.estHours}
              </span>
            </div>
            <h2 className="text-lg font-extrabold text-ink leading-snug mt-1">{week.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0"
            aria-label="Tutup"
          >
            <X className="w-4 h-4 text-neutral-600" />
          </button>
        </div>

        {/* 1. Tujuan Minggu Ini */}
        <div className="p-3.5 rounded-2xl bg-surface border border-neutral-200 mb-4">
          <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-neutral-400 mb-1">
            <Target className="w-3.5 h-3.5 text-ink" /> Tujuan Minggu Ini
          </div>
          <p className="text-xs font-semibold text-ink leading-relaxed">{week.goal}</p>
          <p className="text-[11px] text-neutral-500 mt-1 leading-relaxed">{week.summary}</p>
        </div>

        {/* 2. Materi Gratis */}
        <div className="text-[10px] font-bold tracking-[0.15em] uppercase text-neutral-400 mb-2">
          Materi Gratis (Link Aktif)
        </div>
        <div className="space-y-2 mb-5">
          {week.resources.map((r) => (
            <a
              key={r.name}
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-surface border border-neutral-200 active:scale-[0.99] transition"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-ink truncate">{r.name}</div>
                <div className="text-[11px] text-neutral-500 mt-0.5">{r.why}</div>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-ink text-gold text-[10px] font-bold shrink-0">
                {r.tag} <ExternalLink className="w-3 h-3" />
              </span>
            </a>
          ))}
        </div>

        {/* 3. Langkah Praktik Konkret */}
        <div className="text-[10px] font-bold tracking-[0.15em] uppercase text-neutral-400 mb-2">
          Langkah Praktik Konkret (+20 XP / langkah)
        </div>
        <div className="space-y-2 mb-4">
          {week.tasks.map((t, idx) => {
            const checked = isTaskDone(week.id, idx);
            return (
              <motion.button
                key={idx}
                whileTap={{ scale: 0.97 }}
                onClick={() => { hapticTap(); onToggleTask(week.id, idx); }}
                className={`w-full text-left flex items-start gap-3 p-3 rounded-2xl border transition ${
                  checked ? 'bg-emerald-50/70 border-emerald-200' : 'bg-white border-neutral-200'
                }`}
              >
                <motion.div
                  animate={checked ? { scale: [0.7, 1.18, 1] } : { scale: 1 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 18 }}
                  className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 border ${
                    checked ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-neutral-300 bg-white'
                  }`}
                >
                  {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </motion.div>
                <span className={`text-xs leading-relaxed ${checked ? 'line-through text-neutral-400' : 'text-ink font-medium'}`}>
                  {t}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* 4. Target Output Portofolio */}
        <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-900 text-xs font-semibold mb-4 leading-relaxed">
          Target Output Portofolio: {week.deliverable}
        </div>

        <label className="block text-[10px] font-bold tracking-[0.14em] uppercase text-neutral-400 mb-1.5">
          Catatan / Link Proyek Minggu {week.id}
        </label>
        <textarea
          rows={2}
          defaultValue={note}
          onBlur={(e) => onSaveNote(week.id, e.target.value)}
          placeholder="Simpan link Google Drive / Notion atau catatan rumus..."
          className="w-full rounded-2xl bg-surface border border-neutral-200 px-3.5 py-2.5 text-xs text-ink outline-none focus:border-ink mb-4"
        />

        <button
          onClick={() => { hapticTap(); onAskMentor(week); }}
          className="w-full h-12 rounded-xl bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center gap-2 active:scale-[0.98] transition"
        >
          <MessageSquare className="w-4 h-4" /> Tanya Mentor AI untuk Minggu {week.id}
        </button>
      </div>
    </div>
  );
}
