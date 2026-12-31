import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Shuffle, ArrowRight, RotateCcw, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { CHEATS, INTERVIEWS, QUIZ_DATA, QuizItem, SKRIPSI_IDEAS } from '../data/curriculum';
import { SECRET_INTERVIEW_TIPS } from '../data/surpriseRewards';
import { JobApplication, JobStatus, PortfolioProject } from '../hooks/useAppState';
import { ContentSource, loadDatasetJson, SqlChallenge } from '../utils/contentLoader';
import { hapticError, hapticTap, playChime } from '../utils/native';
import SqlLabSection from '../components/SqlLabSection';
import ExcelLabSection from '../components/ExcelLabSection';
import ExcelGuideSection from '../components/ExcelGuideSection';
import PortfolioBuilderSection from '../components/PortfolioBuilderSection';
import JobTrackerSection from '../components/JobTrackerSection';

export type LabSubTab = 'sql' | 'excel' | 'excel_guide' | 'quiz' | 'cheat' | 'career';
type CareerSubTab = 'portfolio' | 'jobs' | 'interview';

const FALLBACK_SQL_CHALLENGES: SqlChallenge[] = [
  {
    id: 'sql_1',
    level: 'Mudah',
    title: '1. Produk Stok Menipis',
    prompt: 'Tampilkan kolom kode_produk, nama_produk, dan stok dari tabel produk yang stoknya kurang dari 20, urutkan dari stok paling sedikit.',
    hint: 'SELECT kode_produk, nama_produk, stok FROM produk WHERE stok < 20 ORDER BY stok ASC;',
    starterSql: 'SELECT kode_produk, nama_produk, stok\nFROM produk\nWHERE stok < 20\nORDER BY stok ASC;',
    solutionSql: 'SELECT kode_produk, nama_produk, stok FROM produk WHERE stok < 20 ORDER BY stok ASC;',
    xp: 25,
    orderMatters: true,
  },
];

interface Props {
  initialSub?: LabSubTab;
  onConsumeInitialSub?: () => void;
  quizAnswered: Record<number, boolean>;
  reviewQuizzes: number[];
  sqlSolved: Record<string, boolean>;
  excelSolved: Record<string, boolean>;
  portfolios: PortfolioProject[];
  jobApps: JobApplication[];
  unlockedTips: string[];
  remoteDataUrl: string;
  onQuizCorrect: (idx: number) => void;
  onQuizWrong: (idx: number) => void;
  onSqlSolved: (id: string, xp: number) => void;
  onExcelSolved: (id: string, xp: number) => void;
  onSavePortfolio: (project: Omit<PortfolioProject, 'id' | 'updatedAt'>, existingId?: string) => void;
  onDeletePortfolio: (id: string) => void;
  onAddJob: (job: Omit<JobApplication, 'id'>) => void;
  onUpdateJobStatus: (id: string, status: JobStatus) => void;
  onUpdateJobNotes: (id: string, notes: string) => void;
  onDeleteJob: (id: string) => void;
  notify: (msg: string) => void;
}

export default function LabPage({
  initialSub,
  onConsumeInitialSub,
  quizAnswered,
  reviewQuizzes,
  sqlSolved,
  excelSolved,
  portfolios,
  jobApps,
  unlockedTips,
  remoteDataUrl,
  onQuizCorrect,
  onQuizWrong,
  onSqlSolved,
  onExcelSolved,
  onSavePortfolio,
  onDeletePortfolio,
  onAddJob,
  onUpdateJobStatus,
  onUpdateJobNotes,
  onDeleteJob,
  notify,
}: Props) {
  const [sub, setSub] = useState<LabSubTab>(initialSub || 'sql');
  const [careerSub, setCareerSub] = useState<CareerSubTab>('portfolio');

  useEffect(() => {
    if (initialSub) {
      setSub(initialSub);
      onConsumeInitialSub?.();
    }
  }, [initialSub, onConsumeInitialSub]);

  const [quizzes, setQuizzes] = useState<QuizItem[]>(QUIZ_DATA);
  const [quizSource, setQuizSource] = useState<ContentSource>('local');
  const [sqlChallenges, setSqlChallenges] = useState<SqlChallenge[]>(FALLBACK_SQL_CHALLENGES);
  const [sqlSource, setSqlSource] = useState<ContentSource>('local');

  const [quizMode, setQuizMode] = useState<'all' | 'review'>('all');
  const [qPos, setQPos] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [quizShake, setQuizShake] = useState(false);
  const [cheatCat, setCheatCat] = useState<string>('all');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [quizRes, sqlRes] = await Promise.all([
        loadDatasetJson<QuizItem[]>('quizzes', 'quizzes.json', QUIZ_DATA, remoteDataUrl),
        loadDatasetJson<SqlChallenge[]>('sql_challenges', 'sql-challenges.json', FALLBACK_SQL_CHALLENGES, remoteDataUrl),
      ]);
      if (cancelled) return;
      setQuizzes(quizRes.data);
      setQuizSource(quizRes.source);
      setSqlChallenges(sqlRes.data);
      setSqlSource(sqlRes.source);
      setQPos(0);
      setPicked(null);
    })();
    return () => { cancelled = true; };
  }, [remoteDataUrl]);

  const validReviewIndices = reviewQuizzes.filter((idx) => idx >= 0 && idx < quizzes.length);
  const activeIndices = quizMode === 'review' ? validReviewIndices : quizzes.map((_, i) => i);
  const safePos = activeIndices.length ? qPos % activeIndices.length : 0;
  const actualIdx = activeIndices[safePos];
  const q = actualIdx !== undefined ? quizzes[actualIdx] : undefined;

  const handleAnswer = (i: number) => {
    if (picked !== null || !q || actualIdx === undefined) return;
    hapticTap();
    setPicked(i);
    if (i === q.ans) {
      playChime();
      onQuizCorrect(actualIdx);
    } else {
      hapticError();
      setQuizShake(true);
      window.setTimeout(() => setQuizShake(false), 450);
      onQuizWrong(actualIdx);
    }
  };

  const goNext = () => {
    hapticTap();
    setPicked(null);
    if (!activeIndices.length) return;
    setQPos((prev) => (prev + 1) % activeIndices.length);
  };

  const goRandom = () => {
    hapticTap();
    setPicked(null);
    if (!activeIndices.length) return;
    setQPos(Math.floor(Math.random() * activeIndices.length));
  };

  const filteredCheats = cheatCat === 'all' ? CHEATS : CHEATS.filter((c) => c.cat === cheatCat);

  const copyCode = (code: string) => {
    hapticTap();
    navigator.clipboard?.writeText(code).then(() => notify('Disalin ke clipboard'));
  };

  const subTabs: { id: LabSubTab; lbl: string; badge?: number }[] = [
    { id: 'sql', lbl: 'SQL Lab' },
    { id: 'excel', lbl: 'Excel Lab' },
    { id: 'excel_guide', lbl: 'Excel Guide' },
    { id: 'quiz', lbl: 'Kuis', badge: validReviewIndices.length },
    { id: 'cheat', lbl: 'Cheat' },
    { id: 'career', lbl: 'Karier' },
  ];

  const quizSourceLabel =
    quizSource === 'remote' ? 'Remote JSON' : quizSource === 'cache' ? 'Cache Offline' : 'Offline';

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Scrollable Modern Sub-Tab Bar */}
      <div className="flex gap-1 bg-muted p-1.5 rounded-2xl overflow-x-auto no-scrollbar border border-slate-200">
        {subTabs.map((t) => (
          <button
            key={t.id}
            onClick={() => { hapticTap(); setSub(t.id); }}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold transition whitespace-nowrap inline-flex items-center justify-center gap-1.5 shrink-0 active:scale-[0.98] ${
              sub === t.id ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'
            }`}
          >
            <span>{t.lbl}</span>
            {t.badge ? (
              <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold leading-none">
                {t.badge}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {sub === 'sql' && (
        <SqlLabSection
          challenges={sqlChallenges}
          source={sqlSource}
          sqlSolved={sqlSolved}
          onSolveChallenge={onSqlSolved}
          notify={notify}
        />
      )}

      {sub === 'excel' && (
        <ExcelLabSection
          excelSolved={excelSolved}
          onSolveExcel={onExcelSolved}
        />
      )}

      {sub === 'excel_guide' && (
        <ExcelGuideSection
          onGoExcelLab={() => setSub('excel')}
          notify={notify}
        />
      )}

      {sub === 'quiz' && (
        <div className="space-y-3">
          {/* Spaced Repetition Mode Switch */}
          <div className="grid grid-cols-2 gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200">
            <button
              onClick={() => { hapticTap(); setQuizMode('all'); setQPos(0); setPicked(null); }}
              className={`min-h-[42px] rounded-xl text-xs font-bold transition ${
                quizMode === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-500'
              }`}
            >
              Semua Soal ({quizzes.length})
            </button>
            <button
              onClick={() => { hapticTap(); setQuizMode('review'); setQPos(0); setPicked(null); }}
              className={`min-h-[42px] rounded-xl text-xs font-bold transition inline-flex items-center justify-center gap-1.5 ${
                quizMode === 'review' ? 'bg-rose-500 text-white' : 'text-rose-600'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Perlu Diulang ({validReviewIndices.length})
            </button>
          </div>

          {quizMode === 'review' && validReviewIndices.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="text-sm font-extrabold text-ink">Daftar "Perlu Diulang" Kosong!</div>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Setiap soal kuis yang keliru akan otomatis tersimpan di sini agar bisa kamu latih ulang hingga tuntas.
              </p>
              <button
                onClick={() => { hapticTap(); setQuizMode('all'); setQPos(0); }}
                className="mt-4 h-11 px-5 rounded-xl bg-indigo-600 text-white text-xs font-bold active:scale-[0.98]"
              >
                Kembali ke Semua Soal
              </button>
            </div>
          ) : q && actualIdx !== undefined ? (
            <motion.div
              animate={quizShake ? { x: [0, -8, 8, -6, 6, -3, 3, 0] } : { x: 0 }}
              transition={{ duration: 0.42 }}
              className="bg-white rounded-2xl p-4 border border-slate-200"
            >
              <div className="flex gap-1 mb-4">
                {activeIndices.map((idx, i) => (
                  <div
                    key={idx}
                    className={`flex-1 h-2 rounded-full ${
                      reviewQuizzes.includes(idx)
                        ? i === safePos ? 'bg-rose-500' : 'bg-rose-200'
                        : quizAnswered[idx]
                          ? 'bg-emerald-500'
                          : i === safePos
                            ? 'bg-indigo-600'
                            : 'bg-muted'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                    {q.cat}
                  </span>
                  {reviewQuizzes.includes(actualIdx) && (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700">
                      Perlu Diulang
                    </span>
                  )}
                  <span className="text-[11px] text-slate-400">{quizSourceLabel}</span>
                </div>
                <span className="text-xs font-mono font-bold text-slate-400">
                  {safePos + 1} / {activeIndices.length}
                </span>
              </div>

              <p className="text-sm font-bold text-ink leading-relaxed mb-4">{q.q}</p>

              <div className="space-y-2.5">
                {q.opts.map((opt, i) => {
                  let cls = 'bg-surface border-slate-200 text-ink';
                  if (picked !== null) {
                    if (i === q.ans) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                    else if (i === picked) cls = 'bg-rose-50 border-rose-300 text-rose-900';
                  }
                  return (
                    <button
                      key={i}
                      disabled={picked !== null}
                      onClick={() => handleAnswer(i)}
                      className={`w-full min-h-[48px] text-left flex items-start gap-3 p-3.5 rounded-xl border text-xs font-medium active:scale-[0.98] transition ${cls}`}
                    >
                      <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 text-ink font-mono text-xs font-bold flex items-center justify-center shrink-0">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="leading-relaxed">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {picked !== null && (
                <div
                  className={`mt-3.5 p-3.5 rounded-xl text-xs leading-relaxed border ${
                    picked === q.ans
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  <strong>{picked === q.ans ? 'Tepat sekali.' : 'Belum tepat (disimpan ke Perlu Diulang).'}</strong> {q.exp}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 mt-4">
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={goRandom}
                  className="h-11 rounded-xl bg-muted text-ink text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Shuffle className="w-3.5 h-3.5" /> Acak
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={goNext}
                  className="h-11 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  Lanjut <ArrowRight className="w-3.5 h-3.5" />
                </motion.button>
              </div>
            </motion.div>
          ) : null}
        </div>
      )}

      {sub === 'cheat' && (
        <div className="space-y-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {['all', 'Excel', 'SQL', 'Metrik Retail'].map((c) => (
              <button
                key={c}
                onClick={() => { hapticTap(); setCheatCat(c); }}
                className={`h-10 px-4 rounded-xl text-xs font-bold shrink-0 border active:scale-[0.98] transition ${
                  cheatCat === c ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {c === 'all' ? 'Semua' : c}
              </button>
            ))}
          </div>

          {filteredCheats.map((item) => (
            <div key={item.title} className="bg-white rounded-2xl p-4 border border-slate-200">
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-extrabold text-ink">{item.title}</div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                  {item.cat}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
              <pre className="mt-2.5 p-3.5 rounded-xl bg-[#0F172A] border border-slate-800 text-slate-100 font-mono text-xs overflow-x-auto whitespace-pre-wrap leading-relaxed">
                {item.code}
              </pre>
              <button
                onClick={() => copyCode(item.code)}
                className="mt-3 h-11 px-4 rounded-xl bg-muted text-ink text-xs font-bold inline-flex items-center gap-1.5 active:scale-[0.98] transition"
              >
                <Copy className="w-3.5 h-3.5" /> Salin Rumus
              </button>
            </div>
          ))}
        </div>
      )}

      {sub === 'career' && (
        <div className="space-y-3.5">
          <div className="grid grid-cols-3 gap-1 bg-white p-1.5 rounded-2xl border border-slate-200">
            {([
              { id: 'portfolio', lbl: `Portofolio (${portfolios.length})` },
              { id: 'jobs', lbl: `Lamaran (${jobApps.length})` },
              { id: 'interview', lbl: 'Interview' },
            ] as { id: CareerSubTab; lbl: string }[]).map((ct) => (
              <button
                key={ct.id}
                onClick={() => { hapticTap(); setCareerSub(ct.id); }}
                className={`min-h-[42px] px-1.5 rounded-xl text-xs font-bold transition truncate ${
                  careerSub === ct.id ? 'bg-indigo-600 text-white' : 'text-slate-500'
                }`}
              >
                {ct.lbl}
              </button>
            ))}
          </div>

          {careerSub === 'portfolio' && (
            <PortfolioBuilderSection
              portfolios={portfolios}
              onSavePortfolio={onSavePortfolio}
              onDeletePortfolio={onDeletePortfolio}
              notify={notify}
            />
          )}

          {careerSub === 'jobs' && (
            <JobTrackerSection
              jobApps={jobApps}
              onAddJob={onAddJob}
              onUpdateStatus={onUpdateJobStatus}
              onUpdateNotes={onUpdateJobNotes}
              onDeleteJob={onDeleteJob}
              notify={notify}
            />
          )}

          {careerSub === 'interview' && (
            <div className="space-y-3">
              {/* Unlocked Secret Interview Tips Collection (Variable Rewards) */}
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-bold tracking-wider uppercase text-amber-600 inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Koleksi Tips Rahasia ({unlockedTips.length}/{SECRET_INTERVIEW_TIPS.length})
                </span>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5">
                {unlockedTips.length === 0 ? (
                  <div className="text-center py-2">
                    <Lock className="w-5 h-5 text-slate-400 mx-auto mb-1.5" />
                    <div className="text-xs font-bold text-ink">Belum ada Tips Rahasia terbuka</div>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                      Tuntaskan 3 tantangan SQL/Excel Lab atau capai kelipatan streak 3 hari untuk membuka Kartu Kejutan!
                    </p>
                  </div>
                ) : (
                  SECRET_INTERVIEW_TIPS.filter((t) => unlockedTips.includes(t.id)).map((tip) => (
                    <div key={tip.id} className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                      <div className="text-xs font-extrabold text-amber-900">{tip.title}</div>
                      <p className="text-xs text-amber-900/90 mt-1 leading-relaxed">{tip.body}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="text-[11px] font-bold tracking-wider uppercase text-slate-400 px-1 pt-1">
                Jawaban Interview (Metode STAR)
              </div>
              {INTERVIEWS.map((item) => (
                <div key={item.q} className="bg-white rounded-2xl p-4 border border-slate-200">
                  <div className="text-sm font-extrabold text-ink mb-1.5">"{item.q}"</div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.a}</p>
                </div>
              ))}

              <div className="text-[11px] font-bold tracking-wider uppercase text-slate-400 px-1 pt-2">
                Ide Proyek Akhir &amp; Portofolio Data
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-200 divide-y divide-slate-100">
                {SKRIPSI_IDEAS.map((s) => (
                  <div key={s.title} className="py-3 first:pt-0 last:pb-0">
                    <div className="text-sm font-extrabold text-ink">{s.title}</div>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{s.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
