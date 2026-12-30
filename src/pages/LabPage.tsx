import React, { useState } from 'react';
import { Copy, Shuffle, ArrowRight } from 'lucide-react';
import { CHEATS, INTERVIEWS, QUIZ_DATA, SKRIPSI_IDEAS } from '../data/curriculum';
import { hapticTap, playChime } from '../utils/native';

interface Props {
  quizAnswered: Record<number, boolean>;
  onQuizCorrect: (idx: number) => void;
  notify: (msg: string) => void;
}

export default function LabPage({ quizAnswered, onQuizCorrect, notify }: Props) {
  const [sub, setSub] = useState<'quiz' | 'cheat' | 'career'>('quiz');
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [cheatCat, setCheatCat] = useState<string>('all');

  const q = QUIZ_DATA[qIdx];

  const handleAnswer = (i: number) => {
    if (picked !== null) return;
    hapticTap();
    setPicked(i);
    if (i === q.ans) {
      playChime();
      onQuizCorrect(qIdx);
    }
  };

  const goNext = () => {
    hapticTap();
    setPicked(null);
    setQIdx((prev) => (prev + 1) % QUIZ_DATA.length);
  };

  const goRandom = () => {
    hapticTap();
    setPicked(null);
    setQIdx(Math.floor(Math.random() * QUIZ_DATA.length));
  };

  const filteredCheats = cheatCat === 'all' ? CHEATS : CHEATS.filter((c) => c.cat === cheatCat);

  const copyCode = (code: string) => {
    hapticTap();
    navigator.clipboard?.writeText(code).then(() => notify('Disalin ke clipboard'));
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="grid grid-cols-3 gap-1 bg-muted p-1 rounded-2xl">
        {[
          { id: 'quiz', lbl: 'Kuis Kasus' },
          { id: 'cheat', lbl: 'Cheat Sheet' },
          { id: 'career', lbl: 'Karier' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => { hapticTap(); setSub(t.id as 'quiz' | 'cheat' | 'career'); }}
            className={`py-2 rounded-xl text-xs font-bold transition ${
              sub === t.id ? 'bg-white text-ink shadow-sm' : 'text-neutral-500'
            }`}
          >
            {t.lbl}
          </button>
        ))}
      </div>

      {sub === 'quiz' && (
        <div className="bg-white rounded-[24px] p-4 border border-neutral-200/80">
          <div className="flex gap-1 mb-4">
            {QUIZ_DATA.map((_, i) => (
              <div
                key={i}
                className={`flex-1 h-1.5 rounded-full ${
                  quizAnswered[i] ? 'bg-ink' : i === qIdx ? 'bg-gold' : 'bg-muted'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-muted text-ink">
              {q.cat}
            </span>
            <span className="text-[11px] font-mono text-neutral-400">
              {qIdx + 1} / {QUIZ_DATA.length}
            </span>
          </div>

          <p className="text-sm font-bold text-ink leading-relaxed mb-4">{q.q}</p>

          <div className="space-y-2">
            {q.opts.map((opt, i) => {
              let cls = 'bg-white border-neutral-200 text-ink';
              if (picked !== null) {
                if (i === q.ans) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                else if (i === picked) cls = 'bg-red-50 border-red-400 text-red-950';
              }
              return (
                <button
                  key={i}
                  disabled={picked !== null}
                  onClick={() => handleAnswer(i)}
                  className={`w-full text-left flex items-start gap-3 p-3.5 rounded-2xl border text-xs font-medium transition ${cls}`}
                >
                  <span className="w-6 h-6 rounded-lg bg-muted text-ink font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="leading-relaxed">{opt}</span>
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div
              className={`mt-3 p-3.5 rounded-2xl text-xs leading-relaxed border ${
                picked === q.ans
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              <strong>{picked === q.ans ? 'Tepat sekali.' : 'Belum tepat.'}</strong> {q.exp}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5 mt-4">
            <button
              onClick={goRandom}
              className="h-10 rounded-xl bg-muted text-ink text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Shuffle className="w-3.5 h-3.5" /> Acak
            </button>
            <button
              onClick={goNext}
              className="h-10 rounded-xl bg-ink text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              Lanjut <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {sub === 'cheat' && (
        <div className="space-y-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {['all', 'Excel', 'SQL', 'Metrik Retail'].map((c) => (
              <button
                key={c}
                onClick={() => { hapticTap(); setCheatCat(c); }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 border ${
                  cheatCat === c ? 'bg-ink text-white border-ink' : 'bg-white text-neutral-600 border-neutral-200'
                }`}
              >
                {c === 'all' ? 'Semua' : c}
              </button>
            ))}
          </div>

          {filteredCheats.map((item) => (
            <div key={item.title} className="bg-white rounded-[20px] p-4 border border-neutral-200/80">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-extrabold text-ink">{item.title}</div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-muted text-neutral-600">
                  {item.cat}
                </span>
              </div>
              <p className="text-[11px] text-neutral-500 mt-1">{item.desc}</p>
              <pre className="mt-2.5 p-3 rounded-xl bg-ink text-neutral-100 font-mono text-[11px] overflow-x-auto whitespace-pre-wrap leading-relaxed">
                {item.code}
              </pre>
              <button
                onClick={() => copyCode(item.code)}
                className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted text-ink text-[11px] font-bold active:scale-95"
              >
                <Copy className="w-3.5 h-3.5" /> Salin Rumus
              </button>
            </div>
          ))}
        </div>
      )}

      {sub === 'career' && (
        <div className="space-y-3">
          <div className="text-[10px] font-bold tracking-[0.15em] uppercase text-neutral-400 px-1">
            Jawaban Interview (Metode STAR)
          </div>
          {INTERVIEWS.map((item) => (
            <div key={item.q} className="bg-white rounded-[20px] p-4 border border-neutral-200/80">
              <div className="text-xs font-extrabold text-ink mb-1.5">"{item.q}"</div>
              <p className="text-xs text-neutral-600 leading-relaxed">{item.a}</p>
            </div>
          ))}

          <div className="text-[10px] font-bold tracking-[0.15em] uppercase text-neutral-400 px-1 pt-2">
            Ide Skripsi Sistem Informasi (UNPAM)
          </div>
          <div className="bg-white rounded-[20px] p-4 border border-neutral-200/80 divide-y divide-neutral-100">
            {SKRIPSI_IDEAS.map((s) => (
              <div key={s.title} className="py-3 first:pt-0 last:pb-0">
                <div className="text-xs font-extrabold text-ink">{s.title}</div>
                <p className="text-[11px] text-neutral-500 mt-0.5 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
