import React, { useState } from 'react';
import { Sparkles, Calendar, Briefcase, User, Clock, Palette, Quote } from 'lucide-react';
import { SCHEDULE_PROFILES, ScheduleStatus, ShiftKey } from '../data/curriculum';
import { SPRINT_MONTH_OPTIONS, SPRINT_PLANS, TargetMonths } from '../data/roadmapPlans';
import { AccentTheme, addDaysKey, AvatarId, UserProfile } from '../hooks/useAppState';
import { hapticTap } from '../utils/native';
import AvatarIcon, { AVATAR_OPTIONS } from './AvatarIcon';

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

const ACCENT_OPTIONS: { id: AccentTheme; label: string; swatch: string }[] = [
  { id: 'indigo', label: 'Indigo', swatch: 'bg-[#4F46E5]' },
  { id: 'emerald', label: 'Emerald', swatch: 'bg-[#059669]' },
  { id: 'amber', label: 'Amber', swatch: 'bg-[#D97706]' },
];

export default function OnboardingModal({ open, initialProfile, onComplete }: Props) {
  const [name, setName] = useState(initialProfile.name || '');
  const [avatar, setAvatar] = useState<AvatarId>(initialProfile.avatar || 'rocket');
  const [accent, setAccent] = useState<AccentTheme>(initialProfile.accent || 'indigo');
  const [motto, setMotto] = useState(initialProfile.motto || '');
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

  const handleSelectAccent = (nextAccent: AccentTheme) => {
    hapticTap();
    setAccent(nextAccent);
    document.documentElement.dataset.accent = nextAccent;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    hapticTap();
    const chosenShift = SCHEDULE_PROFILES[scheduleStatus].defaultShift;
    onComplete(
      {
        name: name.trim() || 'Analis',
        avatar,
        accent,
        motto: motto.trim(),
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
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-white rounded-3xl p-5 shadow-2xl animate-fade-in"
      >
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
            <AvatarIcon id={avatar} className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-indigo-600">
              DataPath v1.6
            </div>
            <h2 className="text-base font-extrabold text-ink leading-tight">
              Rancang Ruang Belajarmu
            </h2>
          </div>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed mb-4">
          Atur avatar, warna tema, motto, dan durasi belajar sesuai gayamu — langsung dapat <strong>+10% modal awal &amp; +25 XP</strong>!
        </p>

        {/* 1. Nama Panggilan */}
        <div className="mb-3.5">
          <label className="flex items-center gap-1.5 text-[11px] font-bold text-ink mb-1.5">
            <User className="w-3.5 h-3.5 text-slate-500" /> Nama Panggilan
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Misal: Rina, Budi, Dimas..."
            maxLength={32}
            className="w-full h-11 rounded-xl bg-surface border border-slate-200 px-3.5 text-xs text-ink outline-none focus:border-indigo-500"
          />
        </div>

        {/* 2. Avatar & Warna Aksen (IKEA Effect) */}
        <div className="mb-3.5">
          <label className="flex items-center gap-1.5 text-[11px] font-bold text-ink mb-1.5">
            <Sparkles className="w-3.5 h-3.5 text-slate-500" /> Pilih Avatar Profil
          </label>
          <div className="grid grid-cols-6 gap-1.5">
            {AVATAR_OPTIONS.map((av) => {
              const active = avatar === av.id;
              return (
                <button
                  type="button"
                  key={av.id}
                  onClick={() => { hapticTap(); setAvatar(av.id); }}
                  aria-label={av.label}
                  className={`h-11 rounded-xl border flex items-center justify-center transition ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-surface text-slate-500 border-slate-200'
                  }`}
                >
                  <AvatarIcon id={av.id} className="w-4 h-4" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-3.5">
          <label className="flex items-center gap-1.5 text-[11px] font-bold text-ink mb-1.5">
            <Palette className="w-3.5 h-3.5 text-slate-500" /> Warna Aksen Tema
          </label>
          <div className="grid grid-cols-3 gap-2">
            {ACCENT_OPTIONS.map((opt) => {
              const active = accent === opt.id;
              return (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => handleSelectAccent(opt.id)}
                  className={`h-11 rounded-xl border px-3 text-xs font-bold flex items-center justify-center gap-2 transition ${
                    active
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                      : 'bg-surface border-slate-200 text-slate-600'
                  }`}
                >
                  <span className={`w-3.5 h-3.5 rounded-full ${opt.swatch}`} />
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Motto Pribadi */}
        <div className="mb-3.5">
          <label className="flex items-center gap-1.5 text-[11px] font-bold text-ink mb-1.5">
            <Quote className="w-3.5 h-3.5 text-slate-500" /> Motto / Target Pribadi (1 Kalimat)
          </label>
          <input
            type="text"
            value={motto}
            onChange={(e) => setMotto(e.target.value)}
            placeholder="Misal: Resign & Kerja Data Analyst 2027"
            maxLength={70}
            className="w-full h-11 rounded-xl bg-surface border border-slate-200 px-3.5 text-xs text-ink outline-none focus:border-indigo-500"
          />
        </div>

        {/* 3. Status Jadwal Kerja / Kuliah */}
        <div className="mb-3.5">
          <label className="flex items-center gap-1.5 text-[11px] font-bold text-ink mb-1.5">
            <Briefcase className="w-3.5 h-3.5 text-slate-500" /> Status Jadwal Kerja / Kuliah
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
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-surface text-slate-600 border-slate-200'
                  }`}
                >
                  {info.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Target Durasi Sprint */}
        <div className="mb-3.5">
          <label className="flex items-center gap-1.5 text-[11px] font-bold text-ink mb-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-500" /> Target Durasi Sprint Belajar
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
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-surface text-ink border-slate-200'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold leading-snug">{plan.label}</div>
                    <div className={`text-[10px] mt-0.5 ${active ? 'text-white/80' : 'text-slate-500'}`}>
                      {plan.dailyPace} · {plan.tasksPerWeek}
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-mono font-extrabold px-2 py-0.5 rounded-md shrink-0 ${
                      active ? 'bg-white/20 text-white' : 'bg-muted text-slate-600'
                    }`}
                  >
                    {plan.weeks} mgg
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 5. Target Tanggal Selesai */}
        <div className="mb-4">
          <label className="flex items-center gap-1.5 text-[11px] font-bold text-ink mb-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-500" /> Estimasi Tanggal Selesai
          </label>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full h-11 rounded-xl bg-surface border border-slate-200 px-3.5 text-xs font-mono text-ink outline-none focus:border-indigo-500"
          />
          <input
            type="text"
            value={targetGoal}
            onChange={(e) => setTargetGoal(e.target.value)}
            placeholder="Nama target (opsional)"
            maxLength={60}
            className="w-full h-11 rounded-xl bg-surface border border-slate-200 px-3.5 text-xs text-ink outline-none focus:border-indigo-500 mt-2"
          />
        </div>

        <button
          type="submit"
          className="w-full h-12 rounded-xl bg-indigo-600 text-white text-xs font-extrabold active:scale-[0.98] transition"
        >
          Mulai Sprint {selectedPlan.weeks} Minggu (+10% &amp; +25 XP)
        </button>
      </form>
    </div>
  );
}
