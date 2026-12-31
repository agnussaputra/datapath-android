import React, { useEffect, useState } from 'react';
import { X, Play, Pause, RotateCcw, CheckCircle2 } from 'lucide-react';
import { hapticTap } from '../utils/native';

interface Props {
  open: boolean;
  missionLabel: string;
  onClose: () => void;
  onFinish: (studiedMinutes: number) => void;
}

export default function FocusOverlay({ open, missionLabel, onClose, onFinish }: Props) {
  const [minutes, setMinutes] = useState(45);
  const [secLeft, setSecLeft] = useState(45 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecLeft((s) => {
        if (s <= 1) {
          clearInterval(id);
          setRunning(false);
          onFinish(minutes);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, onFinish]);

  if (!open) return null;

  const totalSec = minutes * 60;
  const pct = totalSec > 0 ? ((totalSec - secLeft) / totalSec) * 100 : 0;
  const mm = String(Math.floor(secLeft / 60)).padStart(2, '0');
  const ss = String(secLeft % 60).padStart(2, '0');

  const pickPreset = (m: number) => {
    hapticTap();
    setRunning(false);
    setMinutes(m);
    setSecLeft(m * 60);
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink text-white flex flex-col justify-between px-6 pt-[max(20px,env(safe-area-inset-top))] pb-[max(24px,env(safe-area-inset-bottom))] animate-fade-in">
      <div className="flex items-center justify-between max-w-md w-full mx-auto">
        <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-gold">Mode Fokus</span>
        <button
          onClick={() => { hapticTap(); onClose(); }}
          className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center active:scale-95 transition"
          aria-label="Tutup"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="max-w-md w-full mx-auto text-center flex flex-col items-center">
        <div className="inline-grid grid-cols-4 gap-1 bg-white/10 p-1 rounded-full">
          {[15, 25, 45, 60].map((m) => (
            <button
              key={m}
              onClick={() => pickPreset(m)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                minutes === m ? 'bg-gold text-ink' : 'text-neutral-300'
              }`}
            >
              {m}m
            </button>
          ))}
        </div>

        <div className="font-mono text-6xl sm:text-7xl font-bold tracking-tight mt-8 mb-3 tabular-nums">
          {mm}:{ss}
        </div>
        <p className="text-sm text-neutral-300 max-w-xs">{missionLabel}</p>

        <div className="w-full max-w-xs h-2 bg-white/10 rounded-full overflow-hidden my-7">
          <div className="h-full bg-gold transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>

        <div className="flex items-center gap-3 w-full max-w-xs">
          <button
            onClick={() => { hapticTap(); setRunning((r) => !r); }}
            className="flex-1 h-12 rounded-2xl bg-gold text-ink font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition"
          >
            {running ? <><Pause className="w-4 h-4" /> Jeda</> : <><Play className="w-4 h-4" /> {secLeft < totalSec ? 'Lanjutkan' : 'Mulai'}</>}
          </button>
          <button
            onClick={() => { hapticTap(); setRunning(false); setSecLeft(minutes * 60); }}
            className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center active:scale-95 transition"
            aria-label="Reset"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="max-w-md w-full mx-auto">
        <button
          onClick={() => {
            setRunning(false);
            const elapsedMin = Math.round((totalSec - secLeft) / 60);
            onFinish(elapsedMin >= 5 ? elapsedMin : minutes);
            onClose();
          }}
          className="w-full h-12 rounded-2xl border border-gold/60 text-gold font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 active:scale-95 transition"
        >
          <CheckCircle2 className="w-4 h-4" /> Selesai Belajar (+30 XP &amp; Streak)
        </button>
      </div>
    </div>
  );
}
