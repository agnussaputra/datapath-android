import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Timer,
  Flame,
  Zap,
  Check,
  Calendar,
  Snowflake,
  Briefcase,
  BarChart3,
  BookOpen,
  RotateCcw,
  Clock,
  ChevronRight,
  Target,
  Award,
  CalendarCheck,
  Trophy,
} from 'lucide-react';
import { AppState, getLevel, todayKey } from '../hooks/useAppState';
import { DAILY_QUESTS, SCHEDULE_PROFILES, SHIFTS, ShiftKey, WeekItem } from '../data/curriculum';
import { SprintPlanInfo } from '../data/roadmapPlans';
import { getTodayStudyCase } from '../data/dailyCases';
import { COMMITMENT_MESSAGES } from '../data/surpriseRewards';
import { hapticTap } from '../utils/native';
import AvatarIcon from '../components/AvatarIcon';

interface Props {
  state: AppState;
  roadmapWeeks: WeekItem[];
  sprintPlan: SprintPlanInfo;
  activeWeek: WeekItem;
  isTaskDone: (weekId: number, idx: number) => boolean;
  weekDoneCount: (w: WeekItem) => number;
  onSetShift: (s: ShiftKey) => void;
  onCommitShift: (s: ShiftKey) => void;
  onOpenLesson: (w: WeekItem) => void;
  onOpenFocus: () => void;
  onGoRoadmap: () => void;
  onOpenSettings: () => void;
  onOpenRecap: () => void;
  onOpenSessionComplete: () => void;
  onOpenExcelGuide: () => void;
  onOpenReview: () => void;
  onAnswerDailyCase: (dateKey: string, picked: number, correct: boolean) => void;
  notify: (msg: string) => void;
}

function formatDateId(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function HomePage({
  state,
  roadmapWeeks,
  sprintPlan,
  activeWeek,
  isTaskDone,
  weekDoneCount,
  onSetShift,
  onCommitShift,
  onOpenLesson,
  onOpenFocus,
  onGoRoadmap,
  onOpenSettings,
  onOpenRecap,
  onOpenSessionComplete,
  onOpenExcelGuide,
  onOpenReview,
  onAnswerDailyCase,
  notify,
}: Props) {
  const [cd, setCd] = useState({ d: 0, h: 0, m: 0, passed: false });
  const [editingCommitment, setEditingCommitment] = useState(false);
  const tk = todayKey();
  const dailyCase = getTodayStudyCase(tk);
  const caseRecord = state.dailyCaseDone[tk];

  useEffect(() => {
    const tick = () => {
      const target = new Date(`${state.profile.targetDate}T00:00:00`).getTime();
      if (Number.isNaN(target)) {
        setCd({ d: 0, h: 0, m: 0, passed: false });
        return;
      }
      const rawDiff = target - Date.now();
      const diff = Math.max(0, rawDiff);
      setCd({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        passed: rawDiff <= 0,
      });
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, [state.profile.targetDate]);

  const totalTasks = roadmapWeeks.reduce((a, w) => a + w.tasks.length, 0);
  const doneTasks = roadmapWeeks.reduce((a, w) => a + weekDoneCount(w), 0);
  // Endowed Progress Effect: +10% starting momentum after onboarding
  const pct = totalTasks > 0
    ? state.endowedClaimed
      ? Math.min(100, Math.round(10 + (doneTasks / totalTasks) * 90))
      : Math.round((doneTasks / totalTasks) * 100)
    : 0;
  const { cur, next } = getLevel(state.xp);
  const xpToNextRank = next ? Math.max(0, next.minXp - state.xp) : 0;
  const rankPct = next
    ? Math.min(100, Math.max(6, Math.round(((state.xp - cur.minXp) / (next.minXp - cur.minXp)) * 100)))
    : 100;
  const scheduleInfo = SCHEDULE_PROFILES[state.profile.scheduleStatus];
  const displayName = state.profile.name || 'Analis';
  const committedToday = state.dailyCommitment?.date === tk ? state.dailyCommitment : null;

  const nextTaskIdx = activeWeek.tasks.findIndex((_, i) => !isTaskDone(activeWeek.id, i));
  const nextTaskText = nextTaskIdx >= 0 ? activeWeek.tasks[nextTaskIdx] : activeWeek.deliverable;

  // Psychological cues: Streak active today & Zeigarnik trigger
  const studiedToday = (state.activityLog[tk] || 0) > 0;
  const doneQuestsCount = DAILY_QUESTS.filter((q) => state.dailyQuests.done[q.id]).length;
  const questsLeft = DAILY_QUESTS.length - doneQuestsCount;
  const activeWeekLeft = activeWeek.tasks.length - weekDoneCount(activeWeek);

  const zeigarnikText =
    questsLeft === 0
      ? 'Semua target hari ini tuntas! Pertahankan ritme besok.'
      : questsLeft === 1
        ? 'Tinggal 1 misi lagi target hari ini tuntas!'
        : activeWeekLeft === 1
          ? `Tinggal 1 langkah lagi Minggu ${activeWeek.id} tuntas!`
          : !studiedToday
            ? 'Nyalakan streak hari ini dengan 1 langkah cepat!'
            : `Mantap! Selesaikan ${questsLeft} misi tersisa untuk bonus XP penuh.`;

  // Spaced Repetition total pending items
  const reviewVocabCount = state.reviewVocab.filter((w) => !state.mastered[w]).length;
  const totalReviewItems = state.reviewQuizzes.length + reviewVocabCount;

  // 7-day strip + total minutes this week
  const { weekStrip, weeklyMinutes } = useMemo(() => {
    const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const now = new Date();
    const savedSet = new Set(state.streakFreeze.savedDates);
    let mins = 0;
    const strip = Array.from({ length: 7 }, (_, idx) => {
      const i = 6 - idx;
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = todayKey(d);
      mins += state.minutesLog[key] || 0;
      return {
        lbl: days[d.getDay()],
        num: d.getDate(),
        active: (state.activityLog[key] || 0) > 0,
        frozen: savedSet.has(key),
        isToday: i === 0,
      };
    });
    return { weekStrip: strip, weeklyMinutes: mins };
  }, [state.activityLog, state.minutesLog, state.streakFreeze.savedDates]);

  const downloadICS = () => {
    const sh = SHIFTS[state.shift];
    const hh = String(sh.hour).padStart(2, '0');
    const mm = String(sh.min).padStart(2, '0');
    const startCompact = tk.replace(/-/g, '');
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DataPath//ID',
      'BEGIN:VEVENT', `SUMMARY:Sesi Belajar Data Analyst — ${displayName} (DataPath)`,
      `DESCRIPTION:Sprint ${sprintPlan.weeks} Minggu (${sprintPlan.dailyPace}) — tuntaskan 1 langkah misi hari ini.`,
      `DTSTART:${startCompact}T${hh}${mm}00`, `RRULE:FREQ=DAILY;COUNT=${sprintPlan.days}`,
      'BEGIN:VALARM', 'TRIGGER:-PT5M', 'ACTION:DISPLAY', 'DESCRIPTION:Waktunya belajar DataPath', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'jadwal-datapath.ics';
    a.click();
    notify('File jadwal-datapath.ics diunduh');
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* 1. IKEA Effect Avatar + Greeting + Motto + 2 Status Pills (Streak & XP) */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={() => { hapticTap(); onOpenSettings(); }}
            aria-label="Edit profil dan avatar"
            className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center shrink-0"
          >
            <AvatarIcon id={state.profile.avatar} className="w-5 h-5" />
          </motion.button>
          <div className="min-w-0">
            <h2 className="text-base font-extrabold text-ink truncate">Halo, {displayName}</h2>
            <p className="text-xs text-slate-500 truncate">
              {state.profile.motto ? `"${state.profile.motto}"` : `${scheduleInfo.shortLabel} · ${sprintPlan.shortLabel}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              hapticTap();
              notify(
                !studiedToday
                  ? 'Nyalakan streak hari ini! Selesaikan 1 kuis, langkah, atau fokus.'
                  : state.streakFreeze.used
                    ? `Streak ${state.streak} hari aktif · Freeze minggu ini sudah dipakai`
                    : `Streak ${state.streak} hari aktif · Streak Freeze 1/1 siap melindungi`
              );
            }}
            className={`h-9 px-3 rounded-full border text-xs font-extrabold inline-flex items-center gap-1 transition ${
              studiedToday
                ? 'bg-amber-50 border-amber-200 text-amber-700'
                : 'bg-muted border-slate-200 text-slate-500'
            }`}
          >
            <motion.span
              animate={studiedToday && state.effectsEnabled ? { scale: [1, 1.18, 1] } : { scale: 1 }}
              transition={studiedToday && state.effectsEnabled ? { duration: 1.8, repeat: Infinity, ease: 'easeInOut' } : undefined}
              className="inline-flex"
            >
              <Flame
                className={`w-3.5 h-3.5 ${
                  studiedToday ? 'text-amber-500 fill-amber-500' : 'text-slate-400 opacity-60'
                }`}
              />
            </motion.span>
            <span className="font-mono">{state.streak}</span>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => { hapticTap(); onOpenRecap(); }}
            className="h-9 px-3 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-extrabold inline-flex items-center gap-1 transition"
          >
            <Zap className="w-3.5 h-3.5 text-indigo-600 fill-indigo-600" />
            <span className="font-mono">{state.xp} XP</span>
          </motion.button>
        </div>
      </div>

      {/* 1b. Implementation Intention: Daily Shift Commitment Card */}
      {(!committedToday || editingCommitment) ? (
        <div className="bg-white rounded-2xl p-4 border border-indigo-200 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <CalendarCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-ink">Jadwalmu hari ini apa?</div>
                <div className="text-[11px] text-slate-500">Bantu siapkan komitmen jam belajarmu hari ini</div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {([
              { id: 'pagi', label: 'Shift Pagi' },
              { id: 'siang', label: 'Shift Siang' },
              { id: 'off', label: 'Libur / Off' },
              { id: 'ujian', label: 'Kuliah / Umum' },
            ] as { id: ShiftKey; label: string }[]).map((opt) => (
              <motion.button
                key={opt.id}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  onCommitShift(opt.id);
                  setEditingCommitment(false);
                }}
                className="h-11 rounded-xl bg-surface border border-slate-200 text-xs font-bold text-ink hover:border-indigo-500 active:bg-indigo-50 transition"
              >
                {opt.label}
              </motion.button>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-indigo-50 border border-indigo-200 rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <CalendarCheck className="w-4 h-4 text-indigo-600 shrink-0" />
            <p className="text-xs font-bold text-indigo-700 leading-snug">
              {COMMITMENT_MESSAGES[committedToday.shift]?.message}
            </p>
          </div>
          <button
            onClick={() => { hapticTap(); setEditingCommitment(true); }}
            className="text-[11px] font-bold text-indigo-600 underline shrink-0"
          >
            Ubah
          </button>
        </div>
      )}

      {/* 1c. Goal-Gradient Effect: Rank Badge + Mini Progress Bar */}
      <div className="bg-white rounded-2xl p-3.5 border border-slate-200">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Pangkat · Level {cur.lv}
              </div>
              <div className="text-sm font-extrabold text-ink leading-tight">{cur.title}</div>
            </div>
          </div>
          <span className="text-xs font-mono font-extrabold text-indigo-600">
            {next ? `${state.xp}/${next.minXp} XP` : 'MAX RANK'}
          </span>
        </div>

        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            initial={false}
            animate={{ width: `${rankPct}%` }}
            transition={{ type: 'spring', stiffness: 140, damping: 20 }}
            className="h-full bg-indigo-600 rounded-full"
          />
        </div>
        <div className="text-[11px] font-semibold text-slate-500 mt-1.5">
          {next
            ? `Kurang ${xpToNextRank} XP lagi untuk naik ke ${next.title}!`
            : 'Selamat! Kamu sudah mencapai pangkat tertinggi: Job Ready!'}
        </div>
      </div>

      {/* 2. Hero Card "Target Hari Ini" (Duolingo CTA + Apple Health Progress + Zeigarnik) */}
      <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white p-5 border border-indigo-500/30">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="px-2.5 py-1 rounded-full bg-white/15 text-white text-[11px] font-bold tracking-wide">
            Target Hari Ini · Minggu {activeWeek.id}/{sprintPlan.weeks}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-100">
            <Clock className="w-3.5 h-3.5" /> {sprintPlan.dailyPace}
          </span>
        </div>

        <h3 className="text-lg font-extrabold leading-snug">{activeWeek.title}</h3>
        <p className="text-xs text-indigo-100/90 mt-1.5 leading-relaxed line-clamp-2">
          {nextTaskText}
        </p>

        {/* Zeigarnik / Streak Nudge Banner */}
        <div className="mt-3 px-3 py-2 rounded-xl bg-white/12 border border-white/15 text-[11px] font-semibold text-white flex items-center gap-2">
          <Flame className={`w-3.5 h-3.5 shrink-0 ${studiedToday ? 'text-amber-300 fill-amber-300' : 'text-indigo-200 opacity-75'}`} />
          <span>{zeigarnikText}</span>
        </div>

        {/* Thick Progress Bar with Subtle Shimmer + Endowed Progress Badge */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs font-bold mb-1.5">
            <span className="text-indigo-100">
              Progres Sprint {sprintPlan.months} Bln{state.endowedClaimed && doneTasks === 0 ? ' (Modal Awal +10%)' : ''}
            </span>
            <span className="font-mono">{pct}% ({doneTasks}/{totalTasks})</span>
          </div>
          <div className="h-3 bg-white/20 rounded-full overflow-hidden">
            <motion.div
              initial={false}
              animate={{ width: `${Math.max(pct, 5)}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              className="h-full bg-emerald-400 rounded-full shimmer-surface"
            />
          </div>
        </div>

        {/* Primary Big CTA with Shimmer + Focus Button */}
        <div className="mt-4 space-y-2">
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => { hapticTap(); onOpenLesson(activeWeek); }}
            className="w-full h-12 rounded-xl bg-white text-indigo-600 text-sm font-extrabold flex items-center justify-center gap-2 shimmer-surface transition"
          >
            Lanjut Belajar <ArrowRight className="w-4 h-4 stroke-[2.6]" />
          </motion.button>
          <div className="grid grid-cols-2 gap-2">
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => { hapticTap(); onOpenFocus(); }}
              className="h-11 rounded-xl bg-white/15 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
            >
              <Timer className="w-4 h-4" /> Mode Fokus
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => { hapticTap(); onGoRoadmap(); }}
              className="h-11 rounded-xl bg-white/15 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
            >
              Lihat Roadmap
            </motion.button>
          </div>
        </div>
      </div>

      {/* 3. Quick-Access 2-Column Metric Cards (Strava / Apple Health style) */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => { hapticTap(); onOpenReview(); }}
          className="bg-white rounded-2xl p-4 border border-slate-200 text-left active:scale-[0.98] transition"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <RotateCcw className="w-4 h-4" />
            </div>
            {totalReviewItems > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[11px] font-extrabold font-mono">
                {totalReviewItems}
              </span>
            )}
          </div>
          <div className="text-sm font-extrabold text-ink">Perlu Diulang</div>
          <div className="text-xs text-slate-500 mt-0.5">
            {totalReviewItems > 0 ? `${totalReviewItems} soal & kosakata` : 'Semua aman ✓'}
          </div>
        </button>

        <button
          onClick={() => { hapticTap(); onOpenExcelGuide(); }}
          className="bg-white rounded-2xl p-4 border border-slate-200 text-left active:scale-[0.98] transition"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-sm font-extrabold text-ink">Excel Guide</div>
          <div className="text-xs text-slate-500 mt-0.5">Panduan 4 Level</div>
        </button>

        <button
          onClick={() => { hapticTap(); onOpenRecap(); }}
          className="bg-white rounded-2xl p-4 border border-slate-200 text-left active:scale-[0.98] transition"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-mono font-bold text-indigo-600">PNG</span>
          </div>
          <div className="text-sm font-extrabold text-ink">Weekly Recap</div>
          <div className="text-xs text-slate-500 mt-0.5">{weeklyMinutes} mnt minggu ini</div>
        </button>

        <button
          onClick={() => { hapticTap(); onOpenSettings(); }}
          className="bg-white rounded-2xl p-4 border border-slate-200 text-left active:scale-[0.98] transition"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Target className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-mono font-bold text-amber-700">
              {cd.passed ? 'H-0' : `H-${cd.d}`}
            </span>
          </div>
          <div className="text-sm font-extrabold text-ink">Target Selesai</div>
          <div className="text-xs text-slate-500 mt-0.5 truncate">{formatDateId(state.profile.targetDate)}</div>
        </button>
      </div>

      {/* 4. 7-Day Rhythm + Streak Freeze Card */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="text-sm font-extrabold text-ink">Ritme 7 Hari</div>
            <div className="text-xs text-slate-500">Level {cur.lv} · {cur.title}</div>
          </div>
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
              state.streakFreeze.used
                ? 'bg-muted border-slate-200 text-slate-500'
                : 'bg-sky-50 border-sky-200 text-sky-700'
            }`}
          >
            <Snowflake className="w-3.5 h-3.5" />
            {state.streakFreeze.used ? 'Freeze 0/1' : 'Freeze 1/1'}
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {weekStrip.map((d, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-400">{d.lbl}</span>
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${
                  d.active
                    ? 'bg-emerald-500 text-white'
                    : d.frozen
                      ? 'bg-sky-100 text-sky-700 border border-sky-300'
                      : d.isToday
                        ? 'bg-indigo-50 text-indigo-600 border-2 border-indigo-600'
                        : 'bg-muted text-slate-400'
                }`}
              >
                {d.active ? (
                  <Check className="w-4 h-4 stroke-[3]" />
                ) : d.frozen ? (
                  <Snowflake className="w-4 h-4" />
                ) : (
                  d.num
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Daily Quests + Peak-End Trigger */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-extrabold text-ink">Misi Harian</span>
          <div className="flex items-center gap-2">
            {questsLeft === 0 && (
              <button
                onClick={() => { hapticTap(); onOpenSessionComplete(); }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold"
              >
                <Trophy className="w-3 h-3" /> Sesi Tuntas
              </button>
            )}
            <span className="text-xs font-mono font-bold text-slate-500">
              {doneQuestsCount}/{DAILY_QUESTS.length}
            </span>
          </div>
        </div>
        <div className="divide-y divide-slate-100">
          {DAILY_QUESTS.map((q) => {
            const ok = Boolean(state.dailyQuests.done[q.id]);
            return (
              <div key={q.id} className="py-3 flex items-center gap-3">
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center border shrink-0 ${
                    ok ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 bg-surface'
                  }`}
                >
                  {ok && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
                <span className={`text-xs flex-1 leading-snug ${ok ? 'line-through text-slate-400' : 'font-semibold text-ink'}`}>
                  {q.name}
                </span>
                <span
                  className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                    ok ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {ok ? 'OK' : `+${q.xp} XP`}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 6. Mini-Study Case Harian (5 Menit) */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-ink">Mini-Study Case (5 Menit)</div>
              <div className="text-[11px] text-slate-500">{dailyCase.tag}</div>
            </div>
          </div>
          {caseRecord && (
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
              Selesai ✓
            </span>
          )}
        </div>

        <div className="text-sm font-extrabold text-ink leading-snug">{dailyCase.title}</div>
        <p className="text-xs text-slate-600 leading-relaxed mt-1.5">{dailyCase.scenario}</p>

        <div className="grid grid-cols-3 gap-2 my-3.5">
          {dailyCase.metrics.map((m) => (
            <div key={m.label} className="rounded-xl bg-surface border border-slate-200 px-2.5 py-2 text-center">
              <div className="text-[10px] font-bold uppercase text-slate-400">{m.label}</div>
              <div className="font-mono text-xs font-extrabold text-ink mt-0.5">{m.value}</div>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          {dailyCase.options.map((opt, idx) => {
            const answered = Boolean(caseRecord);
            let cls = 'bg-surface border-slate-200 text-ink';
            if (answered) {
              if (idx === dailyCase.bestIdx) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
              else if (idx === caseRecord?.picked) cls = 'bg-rose-50 border-rose-300 text-rose-900';
            }
            return (
              <button
                key={idx}
                disabled={answered}
                onClick={() => {
                  hapticTap();
                  onAnswerDailyCase(tk, idx, idx === dailyCase.bestIdx);
                }}
                className={`w-full min-h-[44px] text-left flex items-start gap-2.5 p-3 rounded-xl border text-xs leading-relaxed active:scale-[0.98] transition ${cls}`}
              >
                <span className="w-6 h-6 rounded-lg bg-white border border-slate-200 font-mono text-[11px] font-bold text-ink flex items-center justify-center shrink-0 mt-0.5">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {caseRecord && (
          <div className="mt-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
            <div className="font-extrabold mb-1">
              {caseRecord.correct ? 'Keputusan Tepat! (+25 XP)' : 'Pembahasan Pola Pikir (+10 XP)'}
            </div>
            {dailyCase.analysis}
          </div>
        )}
      </div>

      {/* 7. Study Schedule Card */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-extrabold text-ink">Jadwal Belajar Hari Ini</span>
          <button
            onClick={downloadICS}
            className="h-9 px-3 rounded-xl bg-muted text-slate-700 inline-flex items-center gap-1.5 text-xs font-bold active:scale-[0.98] transition"
          >
            <Calendar className="w-3.5 h-3.5" /> .ics
          </button>
        </div>
        <div className="grid grid-cols-4 gap-1 bg-muted p-1 rounded-xl">
          {(['pagi', 'siang', 'off', 'ujian'] as ShiftKey[]).map((k) => (
            <button
              key={k}
              onClick={() => { hapticTap(); onSetShift(k); }}
              className={`min-h-[40px] rounded-lg text-xs font-bold transition ${
                state.shift === k ? 'bg-indigo-600 text-white' : 'text-slate-500'
              }`}
            >
              {k === 'off' ? 'Off' : k.charAt(0).toUpperCase() + k.slice(1)}
            </button>
          ))}
        </div>
        <div className="mt-3 p-3.5 rounded-xl bg-surface border border-slate-200">
          <div className="font-mono text-xs font-extrabold text-indigo-600">{SHIFTS[state.shift].slot}</div>
          <div className="text-xs text-slate-600 mt-1 leading-relaxed">{SHIFTS[state.shift].note}</div>
        </div>
      </div>
    </div>
  );
}
