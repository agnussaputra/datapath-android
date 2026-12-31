import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Volume2,
  Plus,
  X,
  Check,
  RotateCcw,
  CheckCircle2,
  Zap,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { VocabCategory, VocabItem } from '../data/curriculum';
import { hapticError, hapticTap, isNative, playChime } from '../utils/native';

interface Props {
  vocab: VocabItem[];
  mastered: Record<string, boolean>;
  reviewVocab: string[];
  onToggleMastered: (word: string) => void;
  onMarkReview: (word: string) => void;
  onEnglishQuizResult: (word: string, correct: boolean) => void;
  onAddVocab: (item: VocabItem) => void;
  notify: (msg: string) => void;
}

type EnglishMode = 'flashcard' | 'quiz';

interface QuickQuizQuestion {
  target: VocabItem;
  options: VocabItem[];
  correctIdx: number;
}

function buildQuickQuizQuestion(pool: VocabItem[], allVocab: VocabItem[], seed: number): QuickQuizQuestion | null {
  const source = pool.length > 0 ? pool : allVocab;
  if (source.length < 2) return null;
  const target = source[seed % source.length];
  const distractors = allVocab
    .filter((v) => v.w !== target.w)
    .sort((a, b) => {
      const ha = (a.w.charCodeAt(0) * 31 + seed * 17 + a.w.length * 7) % 97;
      const hb = (b.w.charCodeAt(0) * 31 + seed * 17 + b.w.length * 7) % 97;
      return ha - hb;
    })
    .slice(0, 3);

  const combined = [target, ...distractors].sort((a, b) => {
    const ha = (a.m.length * 13 + seed * 19 + a.w.charCodeAt(0)) % 89;
    const hb = (b.m.length * 13 + seed * 19 + b.w.charCodeAt(0)) % 89;
    return ha - hb;
  });

  return {
    target,
    options: combined,
    correctIdx: combined.findIndex((x) => x.w === target.w),
  };
}

export default function EnglishPage({
  vocab,
  mastered,
  reviewVocab,
  onToggleMastered,
  onMarkReview,
  onEnglishQuizResult,
  onAddVocab,
  notify,
}: Props) {
  const [mode, setMode] = useState<EnglishMode>('flashcard');
  const [cat, setCat] = useState<string>('all');
  const [idx, setIdx] = useState(0);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [flipped, setFlipped] = useState(false);

  // Quick Quiz state
  const [quizSeed, setQuizSeed] = useState(() => Math.floor(Math.random() * 100));
  const [quizPicked, setQuizPicked] = useState<number | null>(null);
  const [quizShake, setQuizShake] = useState(false);
  const [quizScore, setQuizScore] = useState({ right: 0, total: 0 });

  // Add vocab modal
  const [addOpen, setAddOpen] = useState(false);
  const [nw, setNw] = useState('');
  const [nCat, setNCat] = useState<VocabCategory>('Data');
  const [nPhonetic, setNPhonetic] = useState('');
  const [nm, setNm] = useState('');
  const [ne, setNe] = useState('');
  const [nTip, setNTip] = useState('');

  const reviewSet = useMemo(() => new Set(reviewVocab), [reviewVocab]);
  const needReviewPool = useMemo(
    () => vocab.filter((v) => !mastered[v.w] || reviewSet.has(v.w)),
    [vocab, mastered, reviewSet]
  );
  const explicitReviewCount = useMemo(
    () => vocab.filter((v) => reviewSet.has(v.w) && !mastered[v.w]).length,
    [vocab, reviewSet, mastered]
  );

  const pool = useMemo(() => {
    if (cat === 'all') return vocab;
    if (cat === 'review') return needReviewPool;
    return vocab.filter((v) => v.cat === cat);
  }, [cat, vocab, needReviewPool]);

  const safeIdx = pool.length ? idx % pool.length : 0;
  const item = pool[safeIdx];
  const isMastered = item ? Boolean(mastered[item.w]) : false;
  const isReview = item ? reviewSet.has(item.w) && !isMastered : false;
  const totalMastered = pool.filter((v) => mastered[v.w]).length;

  const quizQuestion = useMemo(
    () => buildQuickQuizQuestion(needReviewPool.length ? needReviewPool : vocab, vocab, quizSeed),
    [needReviewPool, vocab, quizSeed]
  );

  const speakText = async (text: string) => {
    hapticTap();
    if (!text) return;

    if (isNative()) {
      try {
        await TextToSpeech.stop().catch(() => {});
        await TextToSpeech.speak({
          text,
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
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.88;
    speechSynthesis.speak(u);
  };

  const handleAdd = () => {
    if (!nw.trim() || !nm.trim()) return notify('Isi istilah dan artinya dulu');
    onAddVocab({
      w: nw.trim(),
      cat: nCat,
      phonetic: nPhonetic.trim() || undefined,
      m: nm.trim(),
      e: ne.trim() || 'Use this term during your data presentation.',
      tip: nTip.trim() || undefined,
    });
    setNw('');
    setNPhonetic('');
    setNm('');
    setNe('');
    setNTip('');
    setAddOpen(false);
    setCat('all');
    setIdx(vocab.length);
    setFlipped(false);
  };

  const handleMarkReview = () => {
    if (!item) return;
    hapticTap();
    onMarkReview(item.w);
    setFlipped(false);
    if (pool.length > 1) {
      setSlideDir(1);
      setIdx((safeIdx + 1) % pool.length);
    }
  };

  const handleQuizPick = (optIdx: number) => {
    if (quizPicked !== null || !quizQuestion) return;
    hapticTap();
    setQuizPicked(optIdx);
    const ok = optIdx === quizQuestion.correctIdx;
    if (ok) {
      playChime();
    } else {
      hapticError();
      setQuizShake(true);
      window.setTimeout(() => setQuizShake(false), 450);
    }
    setQuizScore((s) => ({ right: s.right + (ok ? 1 : 0), total: s.total + 1 }));
    onEnglishQuizResult(quizQuestion.target.w, ok);
  };

  const nextQuiz = () => {
    hapticTap();
    setQuizPicked(null);
    setQuizSeed((s) => s + 1);
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Mode Switch: Flashcard vs Kuis Cepat Inggris */}
      <div className="grid grid-cols-2 gap-1.5 bg-muted p-1.5 rounded-2xl border border-slate-200">
        <button
          onClick={() => { hapticTap(); setMode('flashcard'); }}
          className={`min-h-[42px] rounded-xl text-xs font-bold transition active:scale-[0.98] ${
            mode === 'flashcard' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'
          }`}
        >
          Flashcard ({vocab.length})
        </button>
        <button
          onClick={() => { hapticTap(); setMode('quiz'); }}
          className={`min-h-[42px] rounded-xl text-xs font-bold transition inline-flex items-center justify-center gap-1.5 active:scale-[0.98] ${
            mode === 'quiz' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'
          }`}
        >
          <Zap className="w-3.5 h-3.5 text-amber-500" /> Kuis Cepat
        </button>
      </div>

      {mode === 'flashcard' && (
        <>
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              {[
                { id: 'all', label: `Semua (${vocab.length})` },
                { id: 'review', label: `Perlu Diulang (${needReviewPool.length})` },
                { id: 'Data', label: 'Data' },
                { id: 'Excel/SQL', label: 'Excel/SQL' },
                { id: 'Retail', label: 'Retail' },
                { id: 'Interview', label: 'Interview' },
              ].map((c) => (
                <button
                  key={c.id}
                  onClick={() => { hapticTap(); setCat(c.id); setIdx(0); setFlipped(false); }}
                  className={`h-10 px-3.5 rounded-xl text-xs font-bold shrink-0 border active:scale-[0.98] transition ${
                    cat === c.id
                      ? c.id === 'review'
                        ? 'bg-rose-500 text-white border-rose-500'
                        : 'bg-indigo-600 text-white border-indigo-600'
                      : c.id === 'review' && explicitReviewCount > 0
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => { hapticTap(); setAddOpen(true); }}
              className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 active:scale-[0.98] transition"
              aria-label="Tambah Kosakata"
            >
              <Plus className="w-4 h-4 text-ink" />
            </button>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span>
              {cat === 'review'
                ? `${needReviewPool.length} belum hafal · ${explicitReviewCount} ditandai ulang`
                : `${totalMastered} dari ${pool.length} hafal`}
            </span>
            <span className="font-mono font-bold">{pool.length ? safeIdx + 1 : 0} / {pool.length}</span>
          </div>

          {cat === 'review' && pool.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="text-sm font-extrabold text-ink">Semua Kosakata Hafal!</div>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Uji ingatanmu lewat mode "Kuis Cepat" atau tambahkan istilah kerja baru.
              </p>
              <button
                onClick={() => { hapticTap(); setMode('quiz'); }}
                className="mt-4 h-11 px-5 rounded-xl bg-indigo-600 text-white text-xs font-bold active:scale-[0.98]"
              >
                Mulai Kuis Cepat
              </button>
            </div>
          ) : item ? (
            <>
              {/* Physical 3D Flip Flashcard with Slide Transition */}
              <div className="perspective-1200 overflow-hidden py-0.5">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${cat}_${item.w}`}
                    initial={{ x: slideDir * 44, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -slideDir * 44, opacity: 0 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    onClick={() => { hapticTap(); setFlipped((f) => !f); }}
                    className="cursor-pointer"
                  >
                    <motion.div
                      animate={{ rotateY: flipped ? 180 : 0 }}
                      transition={{ type: 'spring', stiffness: 240, damping: 24 }}
                      style={{ transformStyle: 'preserve-3d' }}
                      className="relative w-full min-h-[305px]"
                    >
                      {/* Front Face */}
                      <div className="absolute inset-0 backface-hidden bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between items-center text-center shadow-sm">
                        <div className="w-full flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                            {item.cat}
                          </span>
                          {isMastered ? (
                            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                              Hafal ✓
                            </span>
                          ) : isReview ? (
                            <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 text-[11px] font-bold">
                              Perlu Diulang
                            </span>
                          ) : null}
                        </div>

                        <div className="my-3 px-2">
                          <div className="text-3xl font-extrabold text-ink tracking-tight leading-tight">
                            {item.w}
                          </div>
                          {item.phonetic && (
                            <div className="mt-3 inline-block px-3.5 py-1 rounded-full bg-surface border border-slate-200 font-mono text-xs text-slate-500">
                              /{item.phonetic}/
                            </div>
                          )}
                        </div>

                        <div className="text-xs font-medium text-slate-400">
                          Ketuk kartu untuk balik 3D &amp; lihat tips interview
                        </div>
                      </div>

                      {/* Back Face */}
                      <div className="absolute inset-0 backface-hidden rotate-y-180 bg-[#0F172A] border border-slate-800 text-white rounded-2xl p-5 flex flex-col justify-between items-center text-center overflow-y-auto shadow-sm">
                        <div className="w-full flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                            Arti &amp; Konteks Kerja
                          </span>
                          <span className="text-xs text-slate-400 truncate font-semibold">{item.w}</span>
                        </div>

                        <div className="w-full space-y-2.5 my-2">
                          <div className="text-base font-extrabold text-white leading-snug">{item.m}</div>
                          <div className="text-xs text-slate-200 italic bg-white/[0.06] border border-white/10 rounded-xl p-3 leading-relaxed">
                            "{item.e}"
                          </div>
                          {item.tip && (
                            <div className="text-left text-xs text-amber-100 bg-amber-500/15 border border-amber-400/30 rounded-xl p-3 leading-relaxed">
                              <span className="font-extrabold text-amber-300 inline-flex items-center gap-1 mr-1">
                                <Sparkles className="w-3.5 h-3.5" /> Tips Interview:
                              </span>
                              {item.tip}
                            </div>
                          )}
                        </div>

                        <div className="text-[11px] text-slate-400">Ketuk lagi untuk kembali</div>
                      </div>
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Clean Tactile Navigation & Audio Row (48px height) */}
              <div className="grid grid-cols-[52px_1fr_52px] gap-2.5">
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={() => { hapticTap(); setFlipped(false); setSlideDir(-1); setIdx((safeIdx - 1 + pool.length) % pool.length); }}
                  className="h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center transition"
                  aria-label="Sebelumnya"
                >
                  <ChevronLeft className="w-5 h-5 text-ink" />
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={() => speakText(item.w)}
                  className="h-12 rounded-xl bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center gap-2 transition"
                >
                  <Volume2 className="w-4 h-4" /> Dengarkan (en-US)
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={() => { hapticTap(); setFlipped(false); setSlideDir(1); setIdx((safeIdx + 1) % pool.length); }}
                  className="h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center transition"
                  aria-label="Berikutnya"
                >
                  <ChevronRight className="w-5 h-5 text-ink" />
                </motion.button>
              </div>

              {/* Spaced Repetition Controls (48px height) */}
              <div className="grid grid-cols-2 gap-2.5">
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={handleMarkReview}
                  className={`h-12 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition ${
                    isReview
                      ? 'bg-rose-50 border-rose-300 text-rose-700'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <RotateCcw className="w-4 h-4 text-rose-500" /> Perlu Diulang
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onToggleMastered(item.w)}
                  className={`h-12 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                    isMastered
                      ? 'bg-emerald-500 text-white'
                      : 'bg-white border border-slate-200 text-ink'
                  }`}
                >
                  <Check className="w-4 h-4" /> {isMastered ? 'Hafal (Batal)' : 'Hafal (+10 XP)'}
                </motion.button>
              </div>
            </>
          ) : null}
        </>
      )}

      {/* Quick English Quiz Mode with Shake on Wrong */}
      {mode === 'quiz' && quizQuestion && (
        <motion.div
          animate={quizShake ? { x: [0, -8, 8, -6, 6, -3, 3, 0] } : { x: 0 }}
          transition={{ duration: 0.42 }}
          className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
              Tebak Arti · {quizQuestion.target.cat}
            </span>
            <span className="text-xs font-mono font-bold text-slate-500">
              Skor: {quizScore.right}/{quizScore.total}
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-surface border border-slate-200 text-center">
            <div className="text-2xl font-extrabold text-ink">{quizQuestion.target.w}</div>
            {quizQuestion.target.phonetic && (
              <div className="font-mono text-xs text-slate-500 mt-1.5">/{quizQuestion.target.phonetic}/</div>
            )}
            <button
              onClick={() => speakText(quizQuestion.target.w)}
              className="mt-3.5 h-10 px-4 rounded-xl bg-indigo-600 text-white text-xs font-bold inline-flex items-center gap-1.5 active:scale-[0.98] transition"
            >
              <Volume2 className="w-4 h-4" /> Dengarkan
            </button>
          </div>

          <div className="space-y-2.5">
            {quizQuestion.options.map((opt, i) => {
              let cls = 'bg-surface border-slate-200 text-ink';
              if (quizPicked !== null) {
                if (i === quizQuestion.correctIdx) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                else if (i === quizPicked) cls = 'bg-rose-50 border-rose-300 text-rose-900';
              }
              return (
                <button
                  key={opt.w}
                  disabled={quizPicked !== null}
                  onClick={() => handleQuizPick(i)}
                  className={`w-full min-h-[48px] text-left flex items-start gap-2.5 p-3.5 rounded-xl border text-xs leading-relaxed active:scale-[0.98] transition ${cls}`}
                >
                  <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-ink font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span>{opt.m}</span>
                </button>
              );
            })}
          </div>

          {quizPicked !== null && (
            <div
              className={`p-3.5 rounded-xl text-xs leading-relaxed border space-y-1.5 ${
                quizPicked === quizQuestion.correctIdx
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              <div className="font-extrabold">
                {quizPicked === quizQuestion.correctIdx
                  ? 'Tepat sekali! (+10 XP)'
                  : 'Belum tepat — otomatis masuk daftar Perlu Diulang.'}
              </div>
              <div className="italic opacity-90">"{quizQuestion.target.e}"</div>
              {quizQuestion.target.tip && (
                <div className="text-xs opacity-90">
                  <strong>Tips Interview:</strong> {quizQuestion.target.tip}
                </div>
              )}
            </div>
          )}

          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={nextQuiz}
            className="w-full h-12 rounded-xl bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
          >
            Soal Berikutnya <ArrowRight className="w-4 h-4" />
          </motion.button>
        </motion.div>
      )}

      {/* Add Vocab Bottom Sheet */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end justify-center"
          onClick={(e) => { if (e.target === e.currentTarget) setAddOpen(false); }}
        >
          <div className="w-full max-w-lg max-h-[88dvh] overflow-y-auto bg-white rounded-t-3xl px-5 pt-3 pb-[max(24px,env(safe-area-inset-bottom))] animate-sheet-up">
            <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto mb-4" />
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-extrabold text-ink">Tambah Kosakata</h3>
              <button onClick={() => setAddOpen(false)} className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex gap-1.5 mb-3 overflow-x-auto no-scrollbar">
              {(['Data', 'Excel/SQL', 'Retail', 'Interview'] as VocabCategory[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setNCat(c)}
                  className={`h-10 px-3.5 rounded-xl text-xs font-bold border shrink-0 ${
                    nCat === c ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-surface text-slate-600 border-slate-200'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <input value={nw} onChange={(e) => setNw(e.target.value)} placeholder="Istilah Inggris (mis: Churn Rate)" className="w-full h-11 rounded-xl bg-surface border border-slate-200 px-3.5 text-xs mb-2.5 outline-none focus:border-indigo-500" />
            <input value={nPhonetic} onChange={(e) => setNPhonetic(e.target.value)} placeholder="Fonetik sederhana (opsional, mis: chern reit)" className="w-full h-11 rounded-xl bg-surface border border-slate-200 px-3.5 text-xs font-mono mb-2.5 outline-none focus:border-indigo-500" />
            <input value={nm} onChange={(e) => setNm(e.target.value)} placeholder="Arti Indonesia" className="w-full h-11 rounded-xl bg-surface border border-slate-200 px-3.5 text-xs mb-2.5 outline-none focus:border-indigo-500" />
            <input value={ne} onChange={(e) => setNe(e.target.value)} placeholder="Contoh kalimat kerja (opsional)" className="w-full h-11 rounded-xl bg-surface border border-slate-200 px-3.5 text-xs mb-2.5 outline-none focus:border-indigo-500" />
            <input value={nTip} onChange={(e) => setNTip(e.target.value)} placeholder="Tips pemakaian saat interview (opsional)" className="w-full h-11 rounded-xl bg-surface border border-slate-200 px-3.5 text-xs mb-4 outline-none focus:border-indigo-500" />
            <button onClick={handleAdd} className="w-full h-12 rounded-xl bg-indigo-600 text-white text-xs font-extrabold active:scale-[0.98]">
              Simpan Kosakata
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
