import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  BookOpen,
  SlidersHorizontal,
  Lock,
  ArrowRight,
  Target,
} from 'lucide-react';
import { PhaseInfo, WeekItem } from '../data/curriculum';
import { SprintPlanInfo } from '../data/roadmapPlans';
import { hapticTap } from '../utils/native';

interface Props {
  roadmapWeeks: WeekItem[];
  roadmapPhases: PhaseInfo[];
  sprintPlan: SprintPlanInfo;
  targetDate: string;
  endowedClaimed: boolean;
  activeWeek: WeekItem;
  isWeekDone: (w: WeekItem) => boolean;
  weekDoneCount: (w: WeekItem) => number;
  onOpenLesson: (w: WeekItem) => void;
  onOpenSettings: () => void;
  onOpenExcelGuide: () => void;
}

function formatDateId(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function RoadmapPage({
  roadmapWeeks,
  roadmapPhases,
  sprintPlan,
  targetDate,
  endowedClaimed,
  activeWeek,
  isWeekDone,
  weekDoneCount,
  onOpenLesson,
  onOpenSettings,
  onOpenExcelGuide,
}: Props) {
  const [expandedId, setExpandedId] = useState<number | null>(activeWeek.id);

  useEffect(() => {
    setExpandedId(activeWeek.id);
  }, [activeWeek.id, sprintPlan.weeks]);

  const totalTasks = roadmapWeeks.reduce((a, w) => a + w.tasks.length, 0);
  const doneTasks = roadmapWeeks.reduce((a, w) => a + weekDoneCount(w), 0);
  const pct = totalTasks > 0
    ? endowedClaimed
      ? Math.min(100, Math.round(10 + (doneTasks / totalTasks) * 90))
      : Math.round((doneTasks / totalTasks) * 100)
    : 0;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Dynamic Sprint Summary Header */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold">
              Sprint {sprintPlan.weeks} Minggu · {sprintPlan.badge}
            </span>
            <h2 className="text-base font-extrabold text-ink mt-1.5">
              Jalur Belajar {sprintPlan.months} Bulan
            </h2>
          </div>
          <button
            onClick={() => { hapticTap(); onOpenSettings(); }}
            className="h-11 px-3.5 rounded-xl bg-muted text-ink text-xs font-bold inline-flex items-center gap-1.5 shrink-0 active:scale-[0.98] transition"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Durasi
          </button>
        </div>

        <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1.5">
          <span>{doneTasks} dari {totalTasks} langkah selesai</span>
          <span className="font-mono font-extrabold text-indigo-600">{pct}%</span>
        </div>
        <div className="h-2.5 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-600 rounded-full transition-all duration-500"
            style={{ width: `${Math.max(pct, 2)}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-2 mt-3.5">
          <div className="rounded-xl bg-surface border border-slate-200 px-2.5 py-2">
            <div className="text-[10px] font-bold uppercase text-slate-400">Ritme</div>
            <div className="text-xs font-extrabold text-ink mt-0.5">{sprintPlan.dailyPace}</div>
          </div>
          <div className="rounded-xl bg-surface border border-slate-200 px-2.5 py-2">
            <div className="text-[10px] font-bold uppercase text-slate-400">Target</div>
            <div className="text-xs font-extrabold text-ink mt-0.5">{sprintPlan.tasksPerWeek}</div>
          </div>
          <div className="rounded-xl bg-surface border border-slate-200 px-2.5 py-2">
            <div className="text-[10px] font-bold uppercase text-slate-400">Est. Selesai</div>
            <div className="text-xs font-extrabold text-ink mt-0.5">{formatDateId(targetDate)}</div>
          </div>
        </div>
      </div>

      {/* Standalone Excel Guide Quick Banner */}
      <button
        onClick={() => { hapticTap(); onOpenExcelGuide(); }}
        className="w-full min-h-[60px] text-left flex items-center justify-between gap-3 bg-white rounded-2xl p-4 border border-slate-200 active:scale-[0.98] transition"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-extrabold text-ink truncate">Panduan Excel Mandiri (4 Level)</div>
            <div className="text-xs text-slate-500 truncate">
              Cleaning, Rumus Wajib, Pivot &amp; Dashboard Retail
            </div>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
      </button>

      {/* Duolingo-style Vertical Path Grouped by Phase */}
      {roadmapPhases.map((ph) => {
        const items = roadmapWeeks.filter((w) => w.ph === ph.id);
        const phDone = items.filter(isWeekDone).length;

        return (
          <section key={ph.id} className="space-y-3">
            <div className="flex items-baseline justify-between px-1 gap-2">
              <div>
                <div className="text-[11px] font-extrabold tracking-wider uppercase text-indigo-600">
                  {ph.code}
                </div>
                <h3 className="text-sm font-extrabold text-ink mt-0.5">{ph.title}</h3>
              </div>
              <span className="text-xs font-mono font-bold text-slate-500 shrink-0">
                {phDone}/{items.length}
              </span>
            </div>

            {/* Vertical Timeline Container */}
            <div className="relative">
              {items.map((w, idx) => {
                const done = isWeekDone(w);
                const isCur = !done && w.id === activeWeek.id;
                const isUpcoming = !done && w.id > activeWeek.id;
                const cnt = weekDoneCount(w);
                const weekPct = w.tasks.length ? Math.round((cnt / w.tasks.length) * 100) : 0;
                const isExpanded = expandedId === w.id;
                const isLast = idx === items.length - 1;

                return (
                  <div key={w.id} className="relative flex gap-3 pb-3 last:pb-0">
                    {/* Left Vertical Path Node & Connector Line */}
                    <div className="flex flex-col items-center shrink-0 pt-3">
                      <motion.button
                        whileTap={{ scale: 0.92 }}
                        onClick={() => {
                          hapticTap();
                          setExpandedId((prev) => (prev === w.id ? null : w.id));
                        }}
                        aria-label={`Minggu ${w.id}`}
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-mono text-xs font-extrabold z-10 transition ${
                          done
                            ? 'bg-emerald-500 text-white'
                            : isCur
                              ? 'bg-indigo-600 text-white ring-4 ring-indigo-100'
                              : 'bg-muted text-slate-400 border border-slate-200'
                        }`}
                      >
                        {done ? (
                          <motion.span
                            key={`chk-${w.id}`}
                            initial={{ scale: 0.4, rotate: -20 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                          >
                            <Check className="w-5 h-5 stroke-[3]" />
                          </motion.span>
                        ) : isUpcoming ? (
                          <Lock className="w-3.5 h-3.5" />
                        ) : (
                          String(w.id).padStart(2, '0')
                        )}
                      </motion.button>
                      {!isLast && (
                        <div
                          className={`w-0.5 flex-1 my-1 rounded-full ${
                            done ? 'bg-emerald-400' : 'bg-slate-200'
                          }`}
                        />
                      )}
                    </div>

                    {/* Expandable Week Card */}
                    <div
                      className={`flex-1 min-w-0 rounded-2xl border transition-all overflow-hidden ${
                        isCur
                          ? 'bg-white border-indigo-500 ring-1 ring-indigo-100'
                          : done
                            ? 'bg-white border-emerald-200'
                            : 'bg-white border-slate-200'
                      }`}
                    >
                      <button
                        onClick={() => {
                          hapticTap();
                          setExpandedId((prev) => (prev === w.id ? null : w.id));
                        }}
                        className="w-full text-left p-4 flex items-center justify-between gap-2 active:bg-surface/60 transition"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap mb-1">
                            <span className="text-[11px] font-bold text-slate-500">
                              Minggu {w.id} · {w.skill}
                            </span>
                            {done && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-extrabold">
                                Selesai
                              </span>
                            )}
                            {isCur && (
                              <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-extrabold">
                                Sedang Dipelajari
                              </span>
                            )}
                          </div>
                          <div className="text-sm font-extrabold text-ink leading-snug">{w.title}</div>
                          <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                            <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                              <Clock className="w-3 h-3" /> {w.estHours}
                            </span>
                            <span>·</span>
                            <span className="font-mono text-[11px]">{cnt}/{w.tasks.length} langkah</span>
                          </div>
                        </div>

                        <ChevronDown
                          className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {/* Smooth Framer Motion Collapsible Body */}
                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            key="body"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="px-4 pb-4 pt-1 border-t border-slate-100 space-y-3">
                              <div className="pt-2">
                                <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400 uppercase mb-1">
                                  <Target className="w-3 h-3" /> Tujuan Minggu Ini
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed">{w.goal}</p>
                              </div>

                              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    done ? 'bg-emerald-500' : 'bg-indigo-600'
                                  }`}
                                  style={{ width: `${weekPct}%` }}
                                />
                              </div>

                              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                                <span className="font-extrabold">Output: </span>
                                {w.deliverable}
                              </div>

                              <motion.button
                                whileTap={{ scale: 0.96 }}
                                onClick={() => { hapticTap(); onOpenLesson(w); }}
                                className={`w-full h-11 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                                  isCur
                                    ? 'bg-indigo-600 text-white'
                                    : done
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : 'bg-muted text-ink'
                                }`}
                              >
                                {done ? 'Tinjau Materi & Catatan' : 'Buka Materi & Tugas'}
                                <ArrowRight className="w-3.5 h-3.5" />
                              </motion.button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
