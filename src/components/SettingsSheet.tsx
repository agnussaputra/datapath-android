import React, { useState, useEffect } from 'react';
import { X, Download, Upload, Bell, Volume2, KeyRound, User, Globe, Moon, Sun, RefreshCw, Sparkles, Palette } from 'lucide-react';
import { AccentTheme, AppState, AvatarId, addDaysKey, todayKey, UserProfile } from '../hooks/useAppState';
import { SCHEDULE_PROFILES, ScheduleStatus, SHIFTS, ShiftKey } from '../data/curriculum';
import { SPRINT_MONTH_OPTIONS, SPRINT_PLANS, TargetMonths } from '../data/roadmapPlans';
import { hapticTap, playChime, scheduleDailyReminder } from '../utils/native';
import { APP_VERSION } from '../utils/updateChecker';
import AvatarIcon, { AVATAR_OPTIONS } from './AvatarIcon';

interface Props {
  open: boolean;
  state: AppState;
  checkingUpdate: boolean;
  onClose: () => void;
  onToggleDarkMode: () => void;
  onToggleEffects: () => void;
  onSaveProfile: (profile: Partial<UserProfile>, nextShift?: ShiftKey) => void;
  onSaveApi: (key: string, model: string) => void;
  onSaveRemoteUrl: (url: string) => void;
  onCheckUpdate: () => void;
  onImport: (data: Partial<AppState>) => void;
  notify: (msg: string) => void;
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

export default function SettingsSheet({
  open,
  state,
  checkingUpdate,
  onClose,
  onToggleDarkMode,
  onToggleEffects,
  onSaveProfile,
  onSaveApi,
  onSaveRemoteUrl,
  onCheckUpdate,
  onImport,
  notify,
}: Props) {
  const [name, setName] = useState(state.profile.name);
  const [avatar, setAvatar] = useState<AvatarId>(state.profile.avatar);
  const [accent, setAccent] = useState<AccentTheme>(state.profile.accent);
  const [motto, setMotto] = useState(state.profile.motto);
  const [scheduleStatus, setScheduleStatus] = useState<ScheduleStatus>(state.profile.scheduleStatus);
  const [targetMonths, setTargetMonths] = useState<TargetMonths>(state.profile.targetMonths);
  const [targetDate, setTargetDate] = useState(state.profile.targetDate);
  const [targetGoal, setTargetGoal] = useState(state.profile.targetGoal);
  const [apiKey, setApiKey] = useState(state.apiKey);
  const [model, setModel] = useState(state.model);
  const [remoteUrl, setRemoteUrl] = useState(state.remoteDataUrl);

  useEffect(() => {
    if (open) {
      setName(state.profile.name);
      setAvatar(state.profile.avatar);
      setAccent(state.profile.accent);
      setMotto(state.profile.motto);
      setScheduleStatus(state.profile.scheduleStatus);
      setTargetMonths(state.profile.targetMonths);
      setTargetDate(state.profile.targetDate);
      setTargetGoal(state.profile.targetGoal);
      setApiKey(state.apiKey);
      setModel(state.model);
      setRemoteUrl(state.remoteDataUrl);
    }
  }, [open, state.profile, state.apiKey, state.model, state.remoteDataUrl]);

  if (!open) return null;

  const exportJson = () => {
    const safe = {
      ...state,
      apiKey: '',
      _backupVersion: APP_VERSION,
      _exportedAt: new Date().toISOString(),
    };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(safe, null, 2)], { type: 'application/json' }));
    a.download = `datapath-backup-${todayKey()}.json`;
    a.click();
    notify('Backup lengkap (.json) diunduh');
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        onImport(parsed);
        onClose();
      } catch {
        notify('File backup tidak valid');
      }
    };
    reader.readAsText(file);
  };

  const handleReminder = async () => {
    const s = SHIFTS[state.shift];
    const msg = await scheduleDailyReminder(s.hour, s.min);
    notify(msg);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end justify-center"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-lg max-h-[88dvh] overflow-y-auto bg-white rounded-t-[28px] px-5 pt-3 pb-[max(24px,env(safe-area-inset-bottom))] animate-sheet-up">
        <div className="w-10 h-1 rounded-full bg-neutral-300 mx-auto mb-4" />
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-extrabold text-ink">Pengaturan Aplikasi</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dark Mode Toggle */}
        <div className="p-4 rounded-2xl bg-surface border border-neutral-200 mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center text-ink">
              {state.darkMode ? <Moon className="w-4 h-4 text-gold" /> : <Sun className="w-4 h-4 text-amber-500" />}
            </div>
            <div>
              <div className="text-xs font-bold text-ink">Tema Gelap (Dark Mode)</div>
              <div className="text-[11px] text-neutral-500">
                {state.darkMode ? 'Aktif — nyaman belajar malam' : 'Nonaktif — tema terang klasik'}
              </div>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={state.darkMode}
            onClick={() => { hapticTap(); onToggleDarkMode(); }}
            className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 flex items-center ${
              state.darkMode ? 'bg-indigo-600 justify-end' : 'bg-slate-300 justify-start'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
          </button>
        </div>

        {/* Animation & Haptics Toggle */}
        <div className="p-4 rounded-2xl bg-surface border border-slate-200 mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center text-ink">
              <Sparkles className={`w-4 h-4 ${state.effectsEnabled ? 'text-indigo-600' : 'text-slate-400'}`} />
            </div>
            <div>
              <div className="text-xs font-bold text-ink">Efek Animasi &amp; Getar</div>
              <div className="text-[11px] text-slate-500">
                {state.effectsEnabled ? 'Aktif — confetti, 3D flip & haptics' : 'Hemat daya untuk HP spek rendah'}
              </div>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={state.effectsEnabled}
            onClick={() => { onToggleEffects(); }}
            className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 flex items-center ${
              state.effectsEnabled ? 'bg-indigo-600 justify-end' : 'bg-slate-300 justify-start'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
          </button>
        </div>

        {/* Profil & Target Belajar */}
        <div className="p-4 rounded-2xl bg-surface border border-slate-200 mb-4">
          <div className="flex items-center gap-2 text-xs font-bold text-ink mb-2.5">
            <User className="w-4 h-4 text-indigo-600" /> Profil, Tema Aksen &amp; Target
          </div>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama panggilan"
            className="w-full h-10 rounded-xl bg-white border border-slate-200 px-3 text-xs mb-2.5 outline-none focus:border-indigo-500"
          />

          {/* Avatar Picker */}
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Avatar Profil</div>
          <div className="grid grid-cols-6 gap-1.5 mb-2.5">
            {AVATAR_OPTIONS.map((av) => {
              const active = avatar === av.id;
              return (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => { hapticTap(); setAvatar(av.id); }}
                  aria-label={av.label}
                  className={`h-10 rounded-xl border flex items-center justify-center ${
                    active ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-500 border-slate-200'
                  }`}
                >
                  <AvatarIcon id={av.id} className="w-4 h-4" />
                </button>
              );
            })}
          </div>

          {/* Accent Color Picker */}
          <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            <Palette className="w-3 h-3" /> Warna Aksen Utama
          </div>
          <div className="grid grid-cols-3 gap-1.5 mb-2.5">
            {ACCENT_OPTIONS.map((opt) => {
              const active = accent === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    hapticTap();
                    setAccent(opt.id);
                    onSaveProfile({ accent: opt.id });
                  }}
                  className={`h-10 rounded-xl border px-2 text-xs font-bold flex items-center justify-center gap-1.5 ${
                    active ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  <span className={`w-3 h-3 rounded-full ${opt.swatch}`} />
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Motto Pribadi */}
          <input
            type="text"
            value={motto}
            onChange={(e) => setMotto(e.target.value)}
            placeholder="Motto pribadi (mis: Resign & Kerja Data Analyst 2027)"
            maxLength={70}
            className="w-full h-10 rounded-xl bg-white border border-slate-200 px-3 text-xs mb-2.5 outline-none focus:border-indigo-500"
          />

          <div className="flex flex-wrap gap-1.5 mb-2.5">
            {SCHEDULE_LIST.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setScheduleStatus(key)}
                className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold border ${
                  scheduleStatus === key
                    ? 'bg-ink text-white border-ink'
                    : 'bg-white text-neutral-600 border-neutral-200'
                }`}
              >
                {SCHEDULE_PROFILES[key].shortLabel}
              </button>
            ))}
          </div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
            Target Durasi Sprint
          </div>
          <div className="space-y-1.5 mb-2.5">
            {SPRINT_MONTH_OPTIONS.map((m) => {
              const plan = SPRINT_PLANS[m];
              const active = targetMonths === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    hapticTap();
                    setTargetMonths(m);
                    setTargetDate(addDaysKey(plan.days));
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl border text-[11px] flex items-center justify-between gap-2 ${
                    active
                      ? 'bg-ink text-white border-ink font-bold'
                      : 'bg-white text-neutral-700 border-neutral-200 font-medium'
                  }`}
                >
                  <span className="truncate">{plan.label}</span>
                  <span className={`text-[10px] font-mono shrink-0 ${active ? 'text-gold' : 'text-neutral-400'}`}>
                    {plan.dailyPace}
                  </span>
                </button>
              );
            })}
          </div>
          <input
            type="text"
            value={targetGoal}
            onChange={(e) => setTargetGoal(e.target.value)}
            placeholder="Nama target belajar"
            className="w-full rounded-xl bg-white border border-neutral-200 px-3 py-2 text-xs mb-2 outline-none focus:border-ink"
          />
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full rounded-xl bg-white border border-neutral-200 px-3 py-2 text-xs font-mono mb-3 outline-none focus:border-ink"
          />
          <button
            onClick={() =>
              onSaveProfile({
                name: name.trim() || 'Analis',
                avatar,
                accent,
                motto: motto.trim(),
                scheduleStatus,
                targetMonths,
                targetDate,
                targetGoal: targetGoal.trim() || 'Target Siap Kerja Data Analyst',
              })
            }
            className="w-full h-11 rounded-xl bg-indigo-600 text-white text-xs font-extrabold active:scale-[0.98] transition"
          >
            Simpan Profil &amp; Tema
          </button>
        </div>

        {/* Mentor AI API Key (BYOK) */}
        <div className="p-4 rounded-2xl bg-surface border border-slate-200 mb-4">
          <div className="flex items-center gap-2 text-xs font-bold text-ink mb-1">
            <KeyRound className="w-4 h-4 text-indigo-600" /> Gemini API Key (BYOK Mentor AI)
          </div>
          <p className="text-[11px] text-slate-500 mb-3 leading-relaxed">
            1. Buka{' '}
            <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="underline font-bold text-indigo-600">
              aistudio.google.com/apikey
            </a>{' '}
            lalu klik <strong>Create API Key</strong>.<br />
            2. Tempel di bawah — key tersimpan lokal hanya di perangkatmu.
          </p>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Tempel AIzaSy... di sini"
            className="w-full rounded-xl bg-white border border-neutral-200 px-3 py-2.5 text-xs mb-2 outline-none focus:border-ink"
          />
          <input
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder="gemini-3.5-flash-lite"
            className="w-full rounded-xl bg-white border border-neutral-200 px-3 py-2.5 text-xs font-mono mb-3 outline-none focus:border-ink"
          />
          <button
            onClick={() => onSaveApi(apiKey, model)}
            className="w-full h-10 rounded-xl bg-ink text-white text-xs font-bold active:scale-[0.98] transition"
          >
            Simpan Pengaturan AI
          </button>
        </div>

        {/* Remote JSON Content Source */}
        <div className="p-4 rounded-2xl bg-surface border border-neutral-200 mb-4">
          <div className="flex items-center gap-2 text-xs font-bold text-ink mb-1">
            <Globe className="w-4 h-4" /> Sumber Konten JSON (Opsional)
          </div>
          <p className="text-[11px] text-neutral-500 mb-2.5">
            Kosongkan untuk memakai data lokal offline (`public/data/`). Isi URL folder JSON (berisi `quizzes.json` &amp; `sql-challenges.json`) untuk sinkronisasi online dengan fallback cache otomatis.
          </p>
          <input
            type="url"
            value={remoteUrl}
            onChange={(e) => setRemoteUrl(e.target.value)}
            placeholder="https://raw.githubusercontent.com/.../public/data"
            className="w-full rounded-xl bg-white border border-neutral-200 px-3 py-2 text-xs font-mono mb-2.5 outline-none focus:border-ink"
          />
          <button
            onClick={() => onSaveRemoteUrl(remoteUrl)}
            className="w-full h-9 rounded-xl bg-muted text-ink text-xs font-bold active:scale-[0.98] transition"
          >
            Simpan Sumber Konten
          </button>
        </div>

        {/* Native Reminder & Sound */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <button
            onClick={handleReminder}
            className="h-11 rounded-2xl bg-muted text-ink text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition"
          >
            <Bell className="w-4 h-4" /> Pasang Pengingat
          </button>
          <button
            onClick={() => { playChime(); notify('Suara alarm aktif'); }}
            className="h-11 rounded-2xl bg-muted text-ink text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition"
          >
            <Volume2 className="w-4 h-4" /> Tes Suara
          </button>
        </div>

        {/* Backup & Restore */}
        <div className="p-4 rounded-2xl bg-surface border border-slate-200 mb-4">
          <div className="text-xs font-bold text-ink mb-1">Cadangan Progres Lengkap (100%)</div>
          <p className="text-[11px] text-slate-500 mb-3 leading-relaxed">
            Menyimpan 100% state: profil, warna aksen, avatar, motto, durasi Sprint, rank/XP, streak &amp; freeze, Dark Mode, Perlu Diulang, Tips Rahasia, Portofolio, &amp; Job Tracker (tanpa API Key).
          </p>
          <button
            onClick={exportJson}
            className="w-full h-11 rounded-xl border border-slate-300 bg-white text-ink text-xs font-bold flex items-center justify-center gap-2 mb-2.5 active:scale-[0.98]"
          >
            <Download className="w-4 h-4" /> Unduh Backup (.json)
          </button>
          <label className="w-full h-11 rounded-xl bg-muted text-ink text-xs font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]">
            <Upload className="w-4 h-4" /> Pulihkan dari File (.json)
            <input type="file" accept=".json" onChange={handleFile} className="hidden" />
          </label>
        </div>

        {/* App Version & Manual Update Check */}
        <div className="p-4 rounded-2xl bg-surface border border-slate-200 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-ink">DataPath v{APP_VERSION}</div>
            <div className="text-[11px] text-slate-500">Cek rilis terbaru dari GitHub</div>
          </div>
          <button
            type="button"
            disabled={checkingUpdate}
            onClick={() => { hapticTap(); onCheckUpdate(); }}
            className="h-11 px-3.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 active:scale-[0.98] transition disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${checkingUpdate ? 'animate-spin' : ''}`} />
            {checkingUpdate ? 'Mengecek...' : 'Cek Pembaruan'}
          </button>
        </div>
      </div>
    </div>
  );
}
