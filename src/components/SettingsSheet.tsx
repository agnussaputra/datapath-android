import React, { useState, useEffect } from 'react';
import { X, Download, Upload, Bell, Volume2, KeyRound } from 'lucide-react';
import { AppState, todayKey } from '../hooks/useAppState';
import { SHIFTS } from '../data/curriculum';
import { playChime, scheduleDailyReminder } from '../utils/native';

interface Props {
  open: boolean;
  state: AppState;
  onClose: () => void;
  onSaveApi: (key: string, model: string) => void;
  onImport: (data: Partial<AppState>) => void;
  notify: (msg: string) => void;
}

export default function SettingsSheet({ open, state, onClose, onSaveApi, onImport, notify }: Props) {
  const [apiKey, setApiKey] = useState(state.apiKey);
  const [model, setModel] = useState(state.model);

  useEffect(() => {
    if (open) {
      setApiKey(state.apiKey);
      setModel(state.model);
    }
  }, [open, state.apiKey, state.model]);

  if (!open) return null;

  const exportJson = () => {
    const safe = { ...state, apiKey: '' };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(safe, null, 2)], { type: 'application/json' }));
    a.download = `datapath-backup-${todayKey()}.json`;
    a.click();
    notify('Backup progres diunduh');
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        onImport(parsed);
        onClose();
      } catch {
        notify('File backup tidak valid');
      }
    };
    reader.readAsText(file);
  };

  const handleReminder = async () => {
    const s = SHIFTS[state.shift];
    const msg = await scheduleDailyReminder(s.hour, s.min);
    notify(msg);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end justify-center"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-lg max-h-[88dvh] overflow-y-auto bg-white rounded-t-[28px] px-5 pt-3 pb-[max(24px,env(safe-area-inset-bottom))] animate-sheet-up">
        <div className="w-10 h-1 rounded-full bg-neutral-300 mx-auto mb-4" />
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-extrabold text-ink">Pengaturan Aplikasi</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mentor AI API Key */}
        <div className="p-4 rounded-2xl bg-surface border border-neutral-200 mb-4">
          <div className="flex items-center gap-2 text-xs font-bold text-ink mb-1">
            <KeyRound className="w-4 h-4" /> Gemini API Key (Mentor AI)
          </div>
          <p className="text-[11px] text-neutral-500 mb-3">
            Ambil gratis di{' '}
            <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="underline font-bold text-ink">
              aistudio.google.com/apikey
            </a>
            . Tersimpan lokal hanya di HP kamu.
          </p>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Tempel AIzaSy... di sini"
            className="w-full rounded-xl bg-white border border-neutral-200 px-3 py-2.5 text-xs mb-2 outline-none focus:border-ink"
          />
          <input
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder="gemini-3.5-flash-lite"
            className="w-full rounded-xl bg-white border border-neutral-200 px-3 py-2.5 text-xs font-mono mb-3 outline-none focus:border-ink"
          />
          <button
            onClick={() => onSaveApi(apiKey, model)}
            className="w-full h-10 rounded-xl bg-ink text-white text-xs font-bold active:scale-[0.98] transition"
          >
            Simpan Pengaturan AI
          </button>
        </div>

        {/* Native Reminder & Sound */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <button
            onClick={handleReminder}
            className="h-11 rounded-2xl bg-muted text-ink text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition"
          >
            <Bell className="w-4 h-4" /> Pasang Pengingat
          </button>
          <button
            onClick={() => { playChime(); notify('Suara alarm aktif'); }}
            className="h-11 rounded-2xl bg-muted text-ink text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition"
          >
            <Volume2 className="w-4 h-4" /> Tes Suara
          </button>
        </div>

        {/* Backup & Restore */}
        <div className="p-4 rounded-2xl bg-surface border border-neutral-200">
          <div className="text-xs font-bold text-ink mb-2">Cadangan Progres</div>
          <button
            onClick={exportJson}
            className="w-full h-10 rounded-xl border border-neutral-300 bg-white text-ink text-xs font-bold flex items-center justify-center gap-2 mb-3 active:scale-[0.98]"
          >
            <Download className="w-4 h-4" /> Unduh Backup (.json)
          </button>
          <label className="w-full h-10 rounded-xl bg-muted text-ink text-xs font-bold flex items-center justify-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" /> Pulihkan dari File (.json)
            <input type="file" accept=".json" onChange={handleFile} className="hidden" />
          </label>
        </div>
      </div>
    </div>
  );
}
