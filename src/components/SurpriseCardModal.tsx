import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Gift, Sparkles, Zap, Lock, CheckCircle2, X } from 'lucide-react';
import { rollSurpriseReward, SurpriseReward } from '../data/surpriseRewards';
import { hapticTap } from '../utils/native';

interface Props {
  reason: string | null;
  unlockedTips: string[];
  onClaim: (reward: SurpriseReward) => void;
  onClose: () => void;
}

export default function SurpriseCardModal({ reason, unlockedTips, onClaim, onClose }: Props) {
  const [opened, setOpened] = useState(false);
  const [reward, setReward] = useState<SurpriseReward | null>(null);

  useEffect(() => {
    if (reason) {
      setOpened(false);
      setReward(null);
    }
  }, [reason]);

  if (!reason) return null;

  const handleOpenCard = () => {
    if (opened) return;
    hapticTap();
    const rolled = rollSurpriseReward(unlockedTips);
    setReward(rolled);
    setOpened(true);
    onClaim(rolled);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[3px] flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && opened) onClose();
      }}
    >
      <div className="w-full max-w-sm bg-white rounded-2xl p-5 border border-slate-200 shadow-2xl animate-fade-in">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3 h-3" /> Kartu Kejutan
            </span>
            <h3 className="text-base font-extrabold text-ink mt-1">{reason}</h3>
          </div>
          {opened && (
            <button
              onClick={() => { hapticTap(); onClose(); }}
              className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center shrink-0"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Interactive 3D Mystery Card */}
        <div className="perspective-1200 my-2">
          <motion.div
            animate={{ rotateY: opened ? 180 : 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 22 }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative w-full min-h-[225px]"
          >
            {/* Closed Front */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={handleOpenCard}
              className="absolute inset-0 backface-hidden w-full rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white p-6 flex flex-col items-center justify-center text-center border border-indigo-400/40 shimmer-surface"
            >
              <motion.div
                animate={{ scale: [1, 1.09, 1], rotate: [0, -4, 4, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="w-16 h-16 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center mb-3"
              >
                <Gift className="w-8 h-8 text-amber-300" />
              </motion.div>
              <div className="text-base font-extrabold">Ketuk untuk Buka Hadiah!</div>
              <p className="text-xs text-indigo-100 mt-1">
                Berisi bonus +30 XP, +50 XP, atau Tips Rahasia Interview Data Analyst.
              </p>
            </motion.button>

            {/* Opened Back */}
            <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl bg-surface border border-slate-200 p-5 flex flex-col items-center justify-center text-center">
              {reward?.type === 'xp' && (
                <>
                  <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mb-3">
                    <Zap className="w-7 h-7 fill-amber-500 text-amber-500" />
                  </div>
                  <div className="text-lg font-extrabold text-ink">{reward.label}</div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{reward.desc}</p>
                </>
              )}
              {reward?.type === 'tip' && (
                <>
                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-extrabold uppercase mb-2">
                    <Lock className="w-3 h-3" /> Tips Rahasia Terbuka
                  </div>
                  <div className="text-sm font-extrabold text-ink leading-snug">{reward.tip.title}</div>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{reward.tip.body}</p>
                  <div className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Tersimpan di Koleksi Tips (Lab → Karier)
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>

        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={opened ? onClose : handleOpenCard}
          className="mt-3 w-full h-12 rounded-xl bg-indigo-600 text-white text-xs font-extrabold transition"
        >
          {opened ? 'Mantap, Lanjut Belajar!' : 'Buka Kartu Kejutan'}
        </motion.button>
      </div>
    </div>
  );
}
