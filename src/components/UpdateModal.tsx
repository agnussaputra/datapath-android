import React from 'react';
import { Download, Sparkles, X, CheckCircle2 } from 'lucide-react';
import { APP_VERSION, UpdateInfo } from '../utils/updateChecker';
import { hapticTap } from '../utils/native';

interface Props {
  info: UpdateInfo | null;
  onClose: () => void;
}

export default function UpdateModal({ info, onClose }: Props) {
  if (!info) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[3px] flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-md bg-white rounded-2xl p-5 border border-slate-200 shadow-xl animate-fade-in">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-extrabold uppercase tracking-wider">
                Pembaruan Tersedia
              </span>
              <h3 className="text-base font-extrabold text-ink mt-0.5">
                DataPath v{info.version}
              </h3>
            </div>
          </div>
          <button
            onClick={() => { hapticTap(); onClose(); }}
            className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center shrink-0"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-500 mb-3">
          Versi terpasang saat ini <span className="font-mono font-bold text-ink">v{APP_VERSION}</span>. Versi baru membawa peningkatan berikut:
        </p>

        {info.releaseNotes.length > 0 && (
          <div className="p-3.5 rounded-xl bg-surface border border-slate-200 space-y-2 mb-4 max-h-48 overflow-y-auto">
            {info.releaseNotes.map((note, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-ink leading-relaxed">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>{note}</span>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => { hapticTap(); onClose(); }}
            className="h-11 rounded-xl bg-muted text-ink text-xs font-bold active:scale-[0.98] transition"
          >
            Nanti Saja
          </button>
          <a
            href={info.downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => hapticTap()}
            className="h-11 rounded-xl bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
          >
            <Download className="w-4 h-4" /> Unduh Update
          </a>
        </div>
      </div>
    </div>
  );
}
