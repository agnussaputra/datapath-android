import React, { useState } from 'react';
import { Sparkles, Calendar, Briefcase, User, Clock } from 'lucide-react';
import { SCHEDULE_PROFILES, ScheduleStatus, ShiftKey } from '../data/curriculum';
import { SPRINT_MONTH_OPTIONS, SPRINT_PLANS, TargetMonths } from '../data/roadmapPlans';
import { addDaysKey, UserProfile } from '../hooks/useAppState';
import { hapticTap } from '../utils/native';

interface Props {
  open: boolean;
  initialProfile: UserProfile;
  onComplete: (profile: Partial<UserProfile>, defaultShift: ShiftKey) => void;
}

const SCHEDULE_LIST: ScheduleStatus[] = [
  'kerja_shift',
  'kerja_reguler',
  'kuliah',
  'kerja_kuliah',
  'full_belajar',
];

export default function OnboardingModal({ open, initialProfile, onComplete }: Props) {
  const [name, setName] = useState(initialProfile.name || '');
  const [scheduleStatus, setScheduleStatus] = useState<ScheduleStatus>(initialProfile.scheduleStatus);
  const [targetMonths, setTargetMonths] = useState<TargetMonths>(initialProfile.targetMonths || 4);
  const [targetDate, setTargetDate] = useState(
    initialProfile.targetDate || addDaysKey(SPRINT_PLANS[initialProfile.targetMonths || 4].days)
  );
  const [targetGoal, setTargetGoal] = useState(initialProfile.targetGoal || 'Target Siap Kerja Data Analyst');

  if (!open) return null;

  const selectedPlan = SPRINT_PLANS[targetMonths];

  const handleSelectMonths = (m: TargetMonths) => {
    hapticTap();
    setTargetMonths(m);
    setTargetDate(addDaysKey(SPRINT_PLANS[m].days));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    hapticTap();
    const chosenShift = SCHEDULE_PROFILES[scheduleStatus].defaultShift;
    onComplete(
      {
        name: name.trim() || 'Analis',
        scheduleStatus,
        targetMonths,
        targetDate: targetDate || addDaysKey(selectedPlan.days),
        targetGoal: targetGoal.trim() || 'Target Siap Kerja Data Analyst',
        onboarded: true,
      },
      chosenShift
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[3px] flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-white rounded-[28px] p-5 shadow-2xl animate-fade-in"
      >
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-10 h-10 rounded-2xl bg-ink text-gold flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-neutral-400">
              DataPath v1.5
            </div>
            <h2 className="text-base font-extrabold text-ink leading-tight">
              Atur Profil &amp; Target Sprint
            </h2>
          </div>
        </div>

        <p className="text-xs text-neutral-500 leading-relaxed mb-4">
          Sesuaikan panggilan, rutinitas harian, dan durasi belajar agar Roadmap serta ritme harian pas dengan waktumu.
        </p>

        {/* 1. Nama Panggilan */}
        <div className="mb-3.5">
          <label className="flex items-center gap-1.5 text-[11px] font-bold text-ink mb-1.5">
            <User className="w-3.5 h-3.5 text-neutral-500" /> Nama Panggilan
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Misal: Rina, Budi, Dimas..."
            maxLength={32}
            className="w-full rounded-xl bg-surface border border-neutral-200 px-3.5 py-2.5 text-xs text-ink outline-none focus:border-ink"
          />
        </div>

        {/* 2. Status Jadwal Kerja / Kuliah */}
        <div className="mb-3.5">
          <label className="flex items-center gap-1.5 text-[11px] font-bold text-ink mb-1.5">
            <Briefcase className="w-3.5 h-3.5 text-neutral-500" /> Status Jadwal Kerja / Kuliah
          </label>
          <div className="flex flex-wrap gap-1.5">
            {SCHEDULE_LIST.map((key) => {
              const info = SCHEDULE_PROFILES[key];
              const active = scheduleStatus === key;
              return (
                <button
                  type="button"
                  key={key}
                  onClick={() => { hapticTap(); setScheduleStatus(key); }}
                  className={`px-3 py-2 rounded-xl text-[11px] font-bold border transition ${
                    active
                      ? 'bg-ink text-white border-ink'
                      : 'bg-surface text-neutral-600 border-neutral-200'
                  }`}
                >
                  {info.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Target Durasi Sprint */}
        <div className="mb-3.5">
          <label className="flex items-center gap-1.5 text-[11px] font-bold text-ink mb-1.5">
            <Clock className="w-3.5 h-3.5 text-neutral-500" /> Target Durasi Sprint Belajar
          </label>
          <div className="space-y-1.5">
            {SPRINT_MONTH_OPTIONS.map((m) => {
              const plan = SPRINT_PLANS[m];
              const active = targetMonths === m;
              return (
                <button
                  type="button"
                  key={m}
                  onClick={() => handleSelectMonths(m)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition flex items-center justify-between gap-2 ${
                    active
                      ? 'bg-ink text-white border-ink'
                      : 'bg-surface text-ink border-neutral-200'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold leading-snug">{plan.label}</div>
                    <div className={`text-[10px] mt-0.5 ${active ? 'text-neutral-300' : 'text-neutral-500'}`}>
                      {plan.dailyPace} · {plan.tasksPerWeek}
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-mono font-extrabold px-2 py-0.5 rounded-md shrink-0 ${
                      active ? 'bg-gold text-ink' : 'bg-muted text-neutral-600'
                    }`}
                  >
                    {plan.weeks} mgg
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Target Tanggal Selesai */}
        <div className="mb-3.5">
          <label className="flex items-center gap-1.5 text-[11px] font-bold text-ink mb-1.5">
            <Calendar className="w-3.5 h-3.5 text-neutral-500" /> Estimasi Tanggal Selesai
          </label>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full rounded-xl bg-surface border border-neutral-200 px-3.5 py-2.5 text-xs font-mono text-ink outline-none focus:border-ink"
          />
        </div>

        {/* Fokus Target */}
        <div className="mb-5">
          <label className="text-[11px] font-bold text-ink block mb-1.5">
            Nama Target (opsional)
          </label>
          <input
            type="text"
            value={targetGoal}
            onChange={(e) => setTargetGoal(e.target.value)}
            placeholder="Misal: Siap Lamar Junior Data Analyst"
            maxLength={60}
            className="w-full rounded-xl bg-surface border border-neutral-200 px-3.5 py-2.5 text-xs text-ink outline-none focus:border-ink"
          />
        </div>

        <button
          type="submit"
          className="w-full h-12 rounded-xl bg-indigo-600 text-white text-sm font-extrabold active:scale-[0.98] transition"
        >
          Mulai Sprint {selectedPlan.weeks} Minggu
        </button>
      </form>
    </div>
  );
}
