import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Zap } from 'lucide-react';

export interface XpBurst {
  id: number;
  amount: number;
}

interface Props {
  bursts: XpBurst[];
  enabled: boolean;
}

export default function FloatingXP({ bursts, enabled }: Props) {
  if (!enabled || bursts.length === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-36 z-50 pointer-events-none flex flex-col items-center gap-1.5">
      <AnimatePresence>
        {bursts.map((b) => (
          <motion.div
            key={b.id}
            initial={{ opacity: 0, y: 12, scale: 0.8 }}
            animate={{ opacity: [0, 1, 1, 0], y: -64, scale: [0.85, 1.08, 1, 0.96] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.15, ease: 'easeOut' }}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-amber-500 text-white text-xs font-extrabold font-mono shadow-lg border border-amber-300/60"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            +{b.amount} XP
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
