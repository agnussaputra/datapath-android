import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Flame, Zap, Clock, ArrowRight, X } from 'lucide-react';
import { hapticTap } from '../utils/native';

interface Props {
  open: boolean;
  name: string;
  todayXp: number;
  todayMinutes: number;
  streak: number;
  rankTitle: string;
  tomorrowPreview: string;
  onClose: () => void;
}

export default function SessionCompleteModal({
  open,
  name,
  todayXp,
  todayMinutes,
  streak,
  rankTitle,
  tomorrowPreview,
  onClose,
}: Props) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[3px] flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 280, damping: 24 }}
        className="w-full max-w-sm bg-white rounded-2xl p-5 border border-slate-200 shadow-2xl relative"
      >
        <button
          onClick={() => { hapticTap(); onClose(); }}
          className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-muted flex items-center justify-center"
          aria-label="Tutup"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center pt-2">
          <motion.div
            initial={{ scale: 0.5, rotate: -12 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 16 }}
            className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto mb-3"
          >
            <Trophy className="w-8 h-8" />
          </motion.div>

          <span className="inline-block px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-extrabold uppercase tracking-wider">
            Target Harian Tercapai
          </span>
          <h3 className="text-lg font-extrabold text-ink mt-1.5">Sesi Hari Ini Tuntas!</h3>
          <p className="text-xs text-slate-500 mt-1">
            Kerja bagus, <strong className="text-ink">{name || 'Analis'}</strong>! Pangkatmu saat ini <strong className="text-indigo-600">{rankTitle}</strong>.
          </p>
        </div>

        {/* Today's Peak-End Summary */}
        <div className="grid grid-cols-3 gap-2 my-4">
          <div className="rounded-xl bg-surface border border-slate-200 p-2.5 text-center">
            <Zap className="w-4 h-4 text-indigo-600 mx-auto mb-1" />
            <div className="font-mono text-sm font-extrabold text-ink">+{todayXp}</div>
            <div className="text-[10px] text-slate-500 font-semibold">XP Hari Ini</div>
          </div>
          <div className="rounded-xl bg-surface border border-slate-200 p-2.5 text-center">
            <Flame className="w-4 h-4 text-amber-500 fill-amber-500 mx-auto mb-1" />
            <div className="font-mono text-sm font-extrabold text-ink">{streak} hr</div>
            <div className="text-[10px] text-slate-500 font-semibold">Streak Aktif</div>
          </div>
          <div className="rounded-xl bg-surface border border-slate-200 p-2.5 text-center">
            <Clock className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
            <div className="font-mono text-sm font-extrabold text-ink">{todayMinutes}m</div>
            <div className="text-[10px] text-slate-500 font-semibold">Belajar</div>
          </div>
        </div>

        {/* Tomorrow Preview */}
        <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs mb-4">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 mb-1 flex items-center gap-1">
            <ArrowRight className="w-3 h-3" /> Pratinjau Materi Besok
          </div>
          <p className="text-ink font-semibold leading-relaxed line-clamp-2">{tomorrowPreview}</p>
        </div>

        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => { hapticTap(); onClose(); }}
          className="w-full h-12 rounded-xl bg-indigo-600 text-white text-xs font-extrabold transition"
        >
          Istirahat &amp; Lanjut Besok
        </motion.button>
      </motion.div>
    </div>
  );
}
