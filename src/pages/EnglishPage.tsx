import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Volume2, Plus, X, Check } from 'lucide-react';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { VocabItem } from '../data/curriculum';
import { hapticTap, isNative } from '../utils/native';

interface Props {
  vocab: VocabItem[];
  mastered: Record<string, boolean>;
  onToggleMastered: (word: string) => void;
  onAddVocab: (item: VocabItem) => void;
  notify: (msg: string) => void;
}

export default function EnglishPage({ vocab, mastered, onToggleMastered, onAddVocab, notify }: Props) {
  const [cat, setCat] = useState<string>('all');
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [nw, setNw] = useState('');
  const [nm, setNm] = useState('');
  const [ne, setNe] = useState('');

  const pool = cat === 'all' ? vocab : vocab.filter((v) => v.cat === cat);
  const safeIdx = pool.length ? idx % pool.length : 0;
  const item = pool[safeIdx];
  const isMastered = item ? Boolean(mastered[item.w]) : false;
  const totalMastered = pool.filter((v) => mastered[v.w]).length;

  const speak = async () => {
    hapticTap();
    if (!item) return;

    if (isNative()) {
      try {
        await TextToSpeech.stop().catch(() => {});
        await TextToSpeech.speak({
          text: item.w,
          lang: 'en-US',
          rate: 0.88,
          pitch: 1.0,
          volume: 1.0,
          category: 'ambient',
        });
        return;
      } catch {
        return notify('Gagal memutar suara di perangkat');
      }
    }

    if (!('speechSynthesis' in window)) return notify('Perangkat tidak mendukung suara');
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(item.w);
    u.lang = 'en-US';
    u.rate = 0.88;
    speechSynthesis.speak(u);
  };

  const handleAdd = () => {
    if (!nw.trim() || !nm.trim()) return notify('Isi istilah dan artinya dulu');
    onAddVocab({
      w: nw.trim(),
      cat: 'Data',
      m: nm.trim(),
      e: ne.trim() || 'Use this term during your data presentation.',
    });
    setNw(''); setNm(''); setNe('');
    setAddOpen(false);
    setCat('all');
    setIdx(vocab.length);
    setFlipped(false);
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {['all', 'Data', 'Retail', 'Interview'].map((c) => (
            <button
              key={c}
              onClick={() => { hapticTap(); setCat(c); setIdx(0); setFlipped(false); }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 border ${
                cat === c ? 'bg-ink text-white border-ink' : 'bg-white text-neutral-600 border-neutral-200'
              }`}
            >
              {c === 'all' ? 'Semua' : c}
            </button>
          ))}
        </div>
        <button
          onClick={() => { hapticTap(); setAddOpen(true); }}
          className="w-9 h-9 rounded-full bg-white border border-neutral-200 flex items-center justify-center shrink-0"
          aria-label="Tambah Kosakata"
        >
          <Plus className="w-4 h-4 text-ink" />
        </button>
      </div>

      <div className="flex items-center justify-between text-[11px] text-neutral-500 px-1">
        <span>{totalMastered} dari {pool.length} hafal</span>
        <span className="font-mono">{pool.length ? safeIdx + 1 : 0} / {pool.length}</span>
      </div>

      {item && (
        <>
          <div className="perspective-1200" onClick={() => { hapticTap(); setFlipped((f) => !f); }}>
            <div className={`relative w-full min-h-[250px] transition-transform duration-500 preserve-3d cursor-pointer ${flipped ? 'rotate-y-180' : ''}`}>
              {/* Front */}
              <div className="absolute inset-0 backface-hidden bg-white border border-neutral-200 rounded-[26px] p-6 flex flex-col justify-between items-center text-center shadow-sm">
                <div className="w-full flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-400">{item.cat}</span>
                  {isMastered && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                      Hafal
                    </span>
                  )}
                </div>
                <div className="text-2xl font-extrabold text-ink tracking-tight">{item.w}</div>
                <div className="text-[11px] text-neutral-400">Ketuk kartu untuk melihat arti</div>
              </div>

              {/* Back */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 bg-ink text-white rounded-[26px] p-6 flex flex-col justify-between items-center text-center">
                <div className="w-full flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-gold">Arti Indonesia</span>
                  <span className="text-[11px] text-neutral-400">{item.w}</span>
                </div>
                <div className="w-full">
                  <div className="text-base font-bold text-gold mb-2.5">{item.m}</div>
                  <div className="text-xs text-neutral-300 italic bg-white/[0.06] border border-white/10 rounded-2xl p-3">
                    "{item.e}"
                  </div>
                </div>
                <div className="text-[11px] text-neutral-500">Ketuk lagi untuk kembali</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-[48px_1fr_48px] gap-2.5">
            <button
              onClick={() => { hapticTap(); setFlipped(false); setIdx((safeIdx - 1 + pool.length) % pool.length); }}
              className="h-12 rounded-2xl bg-white border border-neutral-200 flex items-center justify-center active:scale-95"
              aria-label="Sebelumnya"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={speak}
              className="h-12 rounded-2xl bg-ink text-white text-xs font-bold flex items-center justify-center gap-2 active:scale-95"
            >
              <Volume2 className="w-4 h-4 text-gold" /> Dengarkan (en-US)
            </button>
            <button
              onClick={() => { hapticTap(); setFlipped(false); setIdx((safeIdx + 1) % pool.length); }}
              className="h-12 rounded-2xl bg-white border border-neutral-200 flex items-center justify-center active:scale-95"
              aria-label="Berikutnya"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <button
            onClick={() => onToggleMastered(item.w)}
            className={`w-full h-11 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-[0.98] ${
              isMastered ? 'bg-gold text-ink' : 'bg-white border border-neutral-200 text-ink'
            }`}
          >
            <Check className="w-4 h-4" /> {isMastered ? 'Sudah Hafal (Batalkan)' : 'Tandai Sudah Hafal (+10 XP)'}
          </button>
        </>
      )}

      {/* Add Vocab Bottom Sheet */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end justify-center"
          onClick={(e) => { if (e.target === e.currentTarget) setAddOpen(false); }}
        >
          <div className="w-full max-w-lg bg-white rounded-t-[28px] px-5 pt-3 pb-[max(24px,env(safe-area-inset-bottom))] animate-sheet-up">
            <div className="w-10 h-1 rounded-full bg-neutral-300 mx-auto mb-4" />
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-extrabold">Tambah Kosakata</h3>
              <button onClick={() => setAddOpen(false)} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input value={nw} onChange={(e) => setNw(e.target.value)} placeholder="Istilah Inggris (mis: Churn Rate)" className="w-full rounded-xl bg-surface border border-neutral-200 px-3.5 py-2.5 text-xs mb-2.5 outline-none focus:border-ink" />
            <input value={nm} onChange={(e) => setNm(e.target.value)} placeholder="Arti Indonesia" className="w-full rounded-xl bg-surface border border-neutral-200 px-3.5 py-2.5 text-xs mb-2.5 outline-none focus:border-ink" />
            <input value={ne} onChange={(e) => setNe(e.target.value)} placeholder="Contoh kalimat singkat (opsional)" className="w-full rounded-xl bg-surface border border-neutral-200 px-3.5 py-2.5 text-xs mb-4 outline-none focus:border-ink" />
            <button onClick={handleAdd} className="w-full h-11 rounded-2xl bg-ink text-white text-xs font-bold">
              Simpan Kosakata
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
