import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import initSqlJs, { Database, QueryExecResult, SqlJsStatic } from 'sql.js';
import {
  Play,
  RotateCcw,
  CheckCircle2,
  Lightbulb,
  Database as DbIcon,
  ChevronDown,
  ChevronUp,
  Terminal,
} from 'lucide-react';
import { SqlChallenge, ContentSource } from '../utils/contentLoader';
import { RETAIL_SCHEMA_SQL, RETAIL_TABLES_META } from '../utils/sqlSeed';
import { hapticError, hapticTap, playChime } from '../utils/native';

interface Props {
  challenges: SqlChallenge[];
  source: ContentSource;
  sqlSolved: Record<string, boolean>;
  onSolveChallenge: (id: string, xp: number) => void;
  notify: (msg: string) => void;
}

function normalizeCell(v: unknown): string {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') return String(Math.round(v * 1000) / 1000);
  return String(v).trim().toLowerCase();
}

function resultsMatch(userRes: QueryExecResult[], expectedRes: QueryExecResult[], orderMatters: boolean): boolean {
  if (!userRes.length || !expectedRes.length) return false;
  const u = userRes[0];
  const e = expectedRes[0];
  if (u.columns.length !== e.columns.length) return false;
  if (u.values.length !== e.values.length) return false;

  const uRows = u.values.map((r) => r.map(normalizeCell).join('|'));
  const eRows = e.values.map((r) => r.map(normalizeCell).join('|'));

  if (!orderMatters) {
    uRows.sort();
    eRows.sort();
  }
  return uRows.every((row, i) => row === eRows[i]);
}

const SQL_CHIPS = ['SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT JOIN', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT'];

export default function SqlLabSection({ challenges, source, sqlSolved, onSolveChallenge, notify }: Props) {
  const sqlModuleRef = useRef<SqlJsStatic | null>(null);
  const dbRef = useRef<Database | null>(null);

  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [query, setQuery] = useState(challenges[0]?.starterSql || 'SELECT * FROM produk;');
  const [result, setResult] = useState<QueryExecResult | null>(null);
  const [execError, setExecError] = useState<string | null>(null);
  const [checkMsg, setCheckMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [shake, setShake] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showSchema, setShowSchema] = useState(false);

  const triggerShake = () => {
    hapticError();
    setShake(true);
    window.setTimeout(() => setShake(false), 450);
  };

  const challenge = challenges[activeIdx] || challenges[0];

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const SQL = await initSqlJs({
          locateFile: () => './sql-wasm.wasm',
        });
        if (cancelled) return;
        sqlModuleRef.current = SQL;
        const db = new SQL.Database();
        db.run(RETAIL_SCHEMA_SQL);
        dbRef.current = db;
        setDbReady(true);
      } catch (err) {
        if (!cancelled) {
          setDbError(err instanceof Error ? err.message : 'Gagal memuat SQLite WASM.');
        }
      }
    })();

    return () => {
      cancelled = true;
      dbRef.current?.close();
      dbRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (challenge) {
      setQuery(challenge.starterSql);
      setCheckMsg(null);
      setShowHint(false);
      setExecError(null);
    }
  }, [challenge?.id]);

  const runQuery = (sqlToRun = query) => {
    hapticTap();
    setExecError(null);
    setCheckMsg(null);
    const db = dbRef.current;
    if (!db) {
      setExecError('Database SQLite belum siap.');
      return null;
    }
    const clean = sqlToRun.trim();
    if (!clean) {
      setExecError('Tulis kueri SQL terlebih dahulu.');
      return null;
    }
    try {
      const res = db.exec(clean);
      if (res.length > 0) {
        setResult(res[0]);
      } else {
        setResult({ columns: ['Info'], values: [['Kueri berhasil dijalankan (0 baris hasil).']] });
      }
      return res;
    } catch (err) {
      setResult(null);
      const rawMsg = err instanceof Error ? err.message : 'Sintaks SQL error.';
      const friendly = /no such table/i.test(rawMsg)
        ? `${rawMsg} — Klik "Reset DB" untuk memulihkan tabel produk, transaksi, dan cabang.`
        : rawMsg;
      setExecError(friendly);
      return null;
    }
  };

  const resetDb = async () => {
    hapticTap();
    setExecError(null);
    setCheckMsg(null);
    try {
      let SQL = sqlModuleRef.current;
      if (!SQL) {
        SQL = await initSqlJs({ locateFile: () => './sql-wasm.wasm' });
        sqlModuleRef.current = SQL;
      }
      try {
        dbRef.current?.close();
      } catch {
        // Ignore close error on broken DB handle
      }
      const fresh = new SQL.Database();
      fresh.run(RETAIL_SCHEMA_SQL);
      dbRef.current = fresh;
      setDbReady(true);
      setDbError(null);
      if (challenge) setQuery(challenge.starterSql);
      setResult(null);
      notify('Database retail berhasil di-reset');
    } catch (err) {
      setExecError(
        err instanceof Error ? `Gagal reset DB: ${err.message}` : 'Gagal me-reset database SQLite.'
      );
    }
  };

  const checkAnswer = () => {
    if (!challenge) return;
    const userRes = runQuery(query);
    if (!userRes) return;

    const SQL = sqlModuleRef.current;
    if (!SQL) {
      setExecError('Engine SQLite belum siap. Coba klik Reset DB.');
      return;
    }
    let refDb: Database | null = null;
    try {
      refDb = new SQL.Database();
      refDb.run(RETAIL_SCHEMA_SQL);
      const expectedRes = refDb.exec(challenge.solutionSql);
      const ok = resultsMatch(userRes, expectedRes, challenge.orderMatters);
      if (ok) {
        playChime();
        onSolveChallenge(challenge.id, challenge.xp);
        setCheckMsg({
          ok: true,
          text: `Benar! Output kuerimu cocok 100% dengan target (${expectedRes[0]?.values.length || 0} baris).`,
        });
      } else {
        triggerShake();
        const expRows = expectedRes[0]?.values.length || 0;
        const expCols = expectedRes[0]?.columns.length || 0;
        setCheckMsg({
          ok: false,
          text: `Belum tepat. Target mengharapkan ${expRows} baris & ${expCols} kolom${challenge.orderMatters ? ' dengan urutan yang sesuai' : ''}. Cek kembali kolom, filter, atau ORDER BY.`,
        });
      }
    } catch (err) {
      triggerShake();
      setExecError(
        err instanceof Error
          ? `Gagal mengevaluasi jawaban: ${err.message}. Coba klik Reset DB.`
          : 'Terjadi kendala saat mengecek jawaban. Klik Reset DB lalu coba lagi.'
      );
    } finally {
      try {
        refDb?.close();
      } catch {
        // Ignore close error
      }
    }
  };

  const inspectTable = (tableName: string) => {
    const q = `SELECT * FROM ${tableName} LIMIT 8;`;
    setQuery(q);
    runQuery(q);
  };

  const insertKeyword = (kw: string) => {
    hapticTap();
    setQuery((prev) => (prev.endsWith(' ') || prev.endsWith('\n') || prev === '' ? `${prev}${kw} ` : `${prev} ${kw} `));
  };

  const solvedCount = challenges.filter((c) => sqlSolved[c.id]).length;
  const sourceLabel = source === 'remote' ? 'Remote JSON' : source === 'cache' ? 'Cache Offline' : 'Offline';

  return (
    <div className="space-y-3.5">
      {/* Challenge Card */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <div className="text-sm font-extrabold text-ink">SQL Lab (SQLite)</div>
            <div className="text-xs text-slate-500">
              {solvedCount}/{challenges.length} tantangan tuntas · {sourceLabel}
            </div>
          </div>
          <button
            onClick={() => { hapticTap(); setShowSchema((s) => !s); }}
            className="h-10 px-3 rounded-xl bg-muted text-ink text-xs font-bold inline-flex items-center gap-1.5 active:scale-[0.98] transition"
          >
            <DbIcon className="w-3.5 h-3.5 text-indigo-600" />
            Skema
            {showSchema ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Collapsible Retail Schema */}
        {showSchema && (
          <div className="mb-3.5 p-3 rounded-xl bg-surface border border-slate-200 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Dataset Retail (Ketuk tabel untuk intip isi)
            </div>
            {RETAIL_TABLES_META.map((t) => (
              <div key={t.name} className="bg-white rounded-xl p-3 border border-slate-200">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-extrabold text-indigo-600">{t.name}</span>
                  <button
                    onClick={() => inspectTable(t.name)}
                    disabled={!dbReady}
                    className="h-8 px-2.5 rounded-lg bg-indigo-50 text-indigo-700 text-[11px] font-bold disabled:opacity-50 active:scale-95"
                  >
                    Intip isi
                  </button>
                </div>
                <div className="font-mono text-[11px] text-slate-600 mt-1 break-words">
                  {t.cols.join(', ')}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">{t.desc}</div>
              </div>
            ))}
          </div>
        )}

        {/* Challenge Selector Pills */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {challenges.map((c, i) => {
            const solved = Boolean(sqlSolved[c.id]);
            const active = i === activeIdx;
            return (
              <button
                key={c.id}
                onClick={() => { hapticTap(); setActiveIdx(i); }}
                className={`h-10 px-3.5 rounded-xl text-xs font-bold shrink-0 border inline-flex items-center gap-1.5 active:scale-[0.98] transition ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : solved
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-surface text-slate-600 border-slate-200'
                }`}
              >
                {solved && <CheckCircle2 className="w-3.5 h-3.5" />}
                <span>Soal {i + 1}</span>
              </button>
            );
          })}
        </div>

        {/* Active Challenge Prompt */}
        {challenge && (
          <div className="mt-3 p-3.5 rounded-xl bg-surface border border-slate-200">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                  challenge.level === 'Mudah'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {challenge.level}
              </span>
              <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700">
                {sqlSolved[challenge.id] ? 'Selesai ✓' : `+${challenge.xp} XP`}
              </span>
            </div>
            <div className="text-sm font-extrabold text-ink">{challenge.title}</div>
            <p className="text-xs text-slate-600 leading-relaxed mt-1">{challenge.prompt}</p>

            <button
              onClick={() => { hapticTap(); setShowHint((h) => !h); }}
              className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600"
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
              {showHint ? 'Sembunyikan Petunjuk' : 'Lihat Petunjuk'}
            </button>
            {showHint && (
              <div className="mt-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-mono leading-relaxed">
                {challenge.hint}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mimo / DataCamp Code Editor Panel */}
      <motion.div
        animate={shake ? { x: [0, -8, 8, -6, 6, -3, 3, 0] } : { x: 0 }}
        transition={{ duration: 0.42 }}
        className="rounded-2xl bg-[#0F172A] border border-slate-800 overflow-hidden"
      >
        {/* Editor Header Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#162033] border-b border-slate-800">
          <div className="flex items-center gap-2 text-slate-300">
            <Terminal className="w-3.5 h-3.5 text-indigo-400" />
            <span className="font-mono text-xs font-bold">query.sql</span>
          </div>
          <button
            onClick={resetDb}
            className="h-8 px-2.5 rounded-lg bg-slate-800 text-slate-200 text-[11px] font-bold inline-flex items-center gap-1 active:scale-95"
          >
            <RotateCcw className="w-3 h-3" /> Reset DB
          </button>
        </div>

        <div className="p-3.5">
          {dbError ? (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-200">
              Gagal memuat engine SQLite: {dbError}
            </div>
          ) : !dbReady ? (
            <div className="py-8 text-center text-xs text-slate-400 font-medium">
              Menyiapkan database SQLite offline...
            </div>
          ) : (
            <>
              {/* Quick Keyword Chips */}
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-2.5">
                {SQL_CHIPS.map((kw) => (
                  <button
                    key={kw}
                    onClick={() => insertKeyword(kw)}
                    className="h-8 px-2.5 rounded-lg bg-slate-800/90 border border-slate-700 font-mono text-[11px] font-bold text-indigo-300 shrink-0 active:bg-indigo-600 active:text-white transition"
                  >
                    {kw}
                  </button>
                ))}
              </div>

              {/* Monospace Code Textarea */}
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                rows={5}
                spellCheck={false}
                placeholder="SELECT * FROM produk;"
                className="w-full rounded-xl bg-[#0B1120] border border-slate-800 text-slate-100 font-mono text-xs p-3.5 outline-none focus:border-indigo-500 leading-relaxed resize-y"
              />

              {/* High-Contrast Action Buttons */}
              <div className="grid grid-cols-2 gap-2.5 mt-3">
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={() => runQuery(query)}
                  className="h-11 rounded-xl bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
                >
                  <Play className="w-3.5 h-3.5 fill-current" /> Jalankan
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={checkAnswer}
                  className="h-11 rounded-xl bg-emerald-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
                >
                  <CheckCircle2 className="w-4 h-4" /> Cek Jawaban
                </motion.button>
              </div>
            </>
          )}
        </div>
      </motion.div>

      {/* Execution Feedback & Result Table */}
      {execError && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-mono break-words">
          Error SQL: {execError}
        </div>
      )}

      {checkMsg && (
        <div
          className={`p-3.5 rounded-2xl text-xs leading-relaxed border ${
            checkMsg.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-semibold'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          {checkMsg.text}
        </div>
      )}

      {result && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200">
          <div className="flex items-center justify-between text-xs mb-2.5">
            <span className="font-extrabold text-ink">Tabel Hasil Kueri</span>
            <span className="font-mono text-slate-500">{result.values.length} baris</span>
          </div>
          <div className="overflow-x-auto max-h-72 rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 z-10">
                <tr className="bg-muted text-ink">
                  {result.columns.map((col, idx) => (
                    <th
                      key={idx}
                      className="px-3.5 py-2.5 font-mono text-[11px] font-bold border-b border-slate-200 whitespace-nowrap"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {result.values.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-3.5 py-2.5 font-mono text-[11px] text-slate-700 whitespace-nowrap">
                        {cell === null ? <span className="text-slate-400 italic">NULL</span> : String(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
