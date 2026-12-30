import React, { useEffect, useState } from 'react';
import { Play, Timer, Flame, Zap, Check, ChevronRight, Calendar } from 'lucide-react';
import { AppState, getLevel } from '../hooks/useAppState';
import { DAILY_QUESTS, ROADMAP, SHIFTS, ShiftKey, WeekItem } from '../data/curriculum';
import { hapticTap } from '../utils/native';

interface Props {
  state: AppState;
  activeWeek: WeekItem;
  weekDoneCount: (w: WeekItem) => number;
  onSetShift: (s: ShiftKey) => void;
  onOpenLesson: (w: WeekItem) => void;
  onOpenFocus: () => void;
  onGoRoadmap: () => void;
  notify: (msg: string) => void;
}

export default function HomePage({
  state,
  activeWeek,
  weekDoneCount,
  onSetShift,
  onOpenLesson,
  onOpenFocus,
  onGoRoadmap,
  notify,
}: Props) {
  const [cd, setCd] = useState({ d: 15, h: 0, m: 0 });

  useEffect(() => {
    const tick = () => {
      const target = new Date('2027-01-14T00:00:00+07:00').getTime();
      const diff = Math.max(0, target - Date.now());
      setCd({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
      });
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);

  const totalTasks = ROADMAP.reduce((a, w) => a + w.tasks.length, 0);
  const doneTasks = ROADMAP.reduce((a, w) => a + weekDoneCount(w), 0);
  const pct = Math.round((doneTasks / totalTasks) * 100);
  const { cur, next } = getLevel(state.xp);

  const nextTaskIdx = activeWeek.tasks.findIndex(
    (_, i) => !(state.doneTasks[`w${activeWeek.id}_${i}`] || state.doneWeeks[activeWeek.id])
  );
  const nextTaskText = nextTaskIdx >= 0 ? activeWeek.tasks[nextTaskIdx] : activeWeek.deliverable;

  // 7-day strip
  const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const now = new Date();
  const weekStrip = Array.from({ length: 7 }, (_, idx) => {
    const i = 6 - idx;
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return {
      lbl: days[d.getDay()],
      num: d.getDate(),
      active: (state.activityLog[key] || 0) > 0,
      isToday: i === 0,
    };
  });

  const downloadICS = () => {
    const sh = SHIFTS[state.shift];
    const hh = String(sh.hour).padStart(2, '0');
    const mm = String(sh.min).padStart(2, '0');
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DataPath//ID',
      'BEGIN:VEVENT', 'SUMMARY:Sesi Belajar Data Analyst (DataPath)',
      'DESCRIPTION:Sprint 12 Minggu — tuntaskan 1 langkah misi hari ini.',
      `DTSTART:20261230T${hh}${mm}00`, 'RRULE:FREQ=DAILY;COUNT=84',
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
      {/* Compact Stats Row */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-white rounded-2xl p-3 border border-neutral-200/80">
          <div className="flex items-center gap-1 text-[10px] font-bold text-neutral-400 uppercase">
            <Flame className="w-3.5 h-3.5 text-amber-500" /> Streak
          </div>
          <div className="text-lg font-extrabold text-ink mt-0.5">{state.streak} <span className="text-xs font-semibold text-neutral-400">hr</span></div>
        </div>
        <div className="bg-white rounded-2xl p-3 border border-neutral-200/80">
          <div className="flex items-center gap-1 text-[10px] font-bold text-neutral-400 uppercase">
            <Zap className="w-3.5 h-3.5 text-ink" /> Level {cur.lv}
          </div>
          <div className="text-lg font-extrabold text-ink mt-0.5">{state.xp} <span className="text-xs font-semibold text-neutral-400">XP</span></div>
        </div>
        <button
          onClick={() => { hapticTap(); onGoRoadmap(); }}
          className="bg-white rounded-2xl p-3 border border-neutral-200/80 text-left active:scale-95 transition"
        >
          <div className="text-[10px] font-bold text-neutral-400 uppercase">Sprint</div>
          <div className="text-lg font-extrabold text-emerald-700 mt-0.5">{pct}%</div>
        </button>
      </div>

      {/* Main Active Mission Card (Dark Charcoal Android Hero Card) */}
      <div className="rounded-[24px] bg-ink text-white p-5 relative overflow-hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="px-2.5 py-1 rounded-full bg-gold text-ink text-[10px] font-extrabold uppercase tracking-wider">
            Minggu {String(activeWeek.id).padStart(2, '0')} · {activeWeek.skill}
          </span>
          <span className="text-[11px] font-mono text-neutral-400">
            {next ? `${state.xp}/${next.minXp} XP` : 'MAX LV'}
          </span>
        </div>

        <h2 className="text-xl font-extrabold leading-snug mt-2">{activeWeek.title}</h2>
        <p className="text-xs text-neutral-400 mt-1 leading-relaxed">{activeWeek.summary}</p>

        <div className="mt-4 p-3.5 rounded-2xl bg-white/[0.06] border border-white/10">
          <div className="text-[10px] font-bold uppercase tracking-wider text-gold mb-1">Langkah Berikutnya</div>
          <div className="text-xs font-medium text-neutral-100 leading-relaxed">{nextTaskText}</div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mt-4">
          <button
            onClick={() => { hapticTap(); onOpenLesson(activeWeek); }}
            className="h-11 rounded-2xl bg-gold text-ink text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-95 transition"
          >
            <Play className="w-3.5 h-3.5 fill-current" /> Mulai Belajar
          </button>
          <button
            onClick={() => { hapticTap(); onOpenFocus(); }}
            className="h-11 rounded-2xl bg-white/10 text-white text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition"
          >
            <Timer className="w-4 h-4 text-gold" /> Mode Fokus
          </button>
        </div>
      </div>

      {/* 7-Day Rhythm */}
      <div className="bg-white rounded-[22px] p-4 border border-neutral-200/80">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-extrabold text-ink">Ritme 7 Hari</span>
          <span className="text-[11px] font-semibold text-neutral-400">{cur.title}</span>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {weekStrip.map((d, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <span className="text-[10px] font-semibold text-neutral-400">{d.lbl}</span>
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                  d.active
                    ? 'bg-ink text-gold'
                    : d.isToday
                      ? 'bg-amber-50 text-ink border-2 border-ink'
                      : 'bg-muted text-neutral-400'
                }`}
              >
                {d.active ? <Check className="w-4 h-4 stroke-[3]" /> : d.num}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Daily Quests */}
      <div className="bg-white rounded-[22px] p-4 border border-neutral-200/80">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-extrabold text-ink">Target Hari Ini</span>
          <span className="text-[11px] font-mono text-neutral-400">
            {DAILY_QUESTS.filter((q) => state.dailyQuests.done[q.id]).length}/{DAILY_QUESTS.length}
          </span>
        </div>
        <div className="divide-y divide-neutral-100">
          {DAILY_QUESTS.map((q) => {
            const ok = Boolean(state.dailyQuests.done[q.id]);
            return (
              <div key={q.id} className="py-2.5 flex items-center gap-3">
                <div
                  className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 ${
                    ok ? 'bg-ink border-ink text-gold' : 'border-neutral-300'
                  }`}
                >
                  {ok && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
                <span className={`text-xs flex-1 ${ok ? 'line-through text-neutral-400' : 'font-semibold text-ink'}`}>
                  {q.name}
                </span>
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${ok ? 'bg-emerald-50 text-emerald-700' : 'bg-muted text-ink'}`}>
                  {ok ? 'OK' : `+${q.xp} XP`}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Shift & Coursera */}
      <div className="bg-white rounded-[22px] p-4 border border-neutral-200/80">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-extrabold text-ink">Jadwal Shift Hari Ini</span>
          <button onClick={downloadICS} className="inline-flex items-center gap-1 text-[11px] font-bold text-neutral-500">
            <Calendar className="w-3.5 h-3.5" /> .ics
          </button>
        </div>
        <div className="grid grid-cols-4 gap-1 bg-muted p-1 rounded-xl">
          {(['pagi', 'siang', 'off', 'ujian'] as ShiftKey[]).map((k) => (
            <button
              key={k}
              onClick={() => { hapticTap(); onSetShift(k); }}
              className={`py-2 rounded-lg text-[11px] font-bold transition ${
                state.shift === k ? 'bg-ink text-white shadow-sm' : 'text-neutral-500'
              }`}
            >
              {k === 'off' ? 'Off' : k.charAt(0).toUpperCase() + k.slice(1)}
            </button>
          ))}
        </div>
        <div className="mt-3 p-3 rounded-xl bg-surface border border-neutral-200/80">
          <div className="font-mono text-xs font-bold text-ink">{SHIFTS[state.shift].slot}</div>
          <div className="text-[11px] text-neutral-500 mt-0.5">{SHIFTS[state.shift].note}</div>
        </div>
      </div>

      {/* Coursera Financial Aid Compact Card */}
      <a
        href="https://www.coursera.org/professional-certificates/google-data-analytics"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-between bg-white rounded-[22px] p-4 border border-neutral-200/80 active:scale-[0.99] transition"
      >
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
            Coursera Aid · H-{cd.d}
          </span>
          <div className="text-xs font-bold text-ink mt-1.5">Google Data Analytics Certificate</div>
          <div className="text-[11px] text-neutral-500">Estimasi hasil 14 Jan 2027 ({cd.d}h {cd.h}j {cd.m}m)</div>
        </div>
        <ChevronRight className="w-5 h-5 text-neutral-400 shrink-0" />
      </a>
    </div>
  );
}
