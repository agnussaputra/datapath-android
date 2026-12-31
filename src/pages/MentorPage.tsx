import React, { useEffect, useRef, useState } from 'react';
import { Send, Trash2, KeyRound } from 'lucide-react';
import { AppState, getLevel } from '../hooks/useAppState';
import { SCHEDULE_PROFILES, WeekItem } from '../data/curriculum';
import { SPRINT_PLANS } from '../data/roadmapPlans';
import { hapticTap } from '../utils/native';

interface ChatMsg {
  role: 'ai' | 'user';
  text: string;
}

interface Props {
  state: AppState;
  activeWeek: WeekItem;
  pendingPrompt: string | null;
  onClearPending: () => void;
  onOpenSettings: () => void;
  notify: (msg: string) => void;
}

export default function MentorPage({
  state,
  activeWeek,
  pendingPrompt,
  onClearPending,
  onOpenSettings,
  notify,
}: Props) {
  const userName = state.profile.name || 'Analis';
  const scheduleCtx = SCHEDULE_PROFILES[state.profile.scheduleStatus];

  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'ai',
      text: `Halo ${userName}! Saya Mentor pribadi DataPath yang mengikuti progres mingguan dan jadwal belajarmu (${scheduleCtx.label}).\n\nKetuk salah satu topik cepat di atas, atau tempel rumus Excel / kueri SQL yang ingin didiskusikan.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const feedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || loading) return;
    if (!state.apiKey) {
      onOpenSettings();
      notify('Tempel Gemini API Key dulu di Pengaturan');
      return;
    }
    hapticTap();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: clean }]);
    setLoading(true);

    const plan = SPRINT_PLANS[state.profile.targetMonths] || SPRINT_PLANS[3];
    const sys = `Kamu adalah Mentor Data Analyst pribadi untuk ${userName}, seorang ${scheduleCtx.mentorContext} di Indonesia. Konteks: Level=${getLevel(state.xp).cur.title}, Mode Jadwal=${state.shift}, Paket Sprint=${plan.months} bulan (${plan.weeks} minggu, ${plan.dailyPace}), Minggu Aktif=Minggu ${activeWeek.id} (${activeWeek.title}), Streak=${state.streak} hari, Target=${state.profile.targetGoal} (${state.profile.targetDate}). Jawab ringkas, konkret, terstruktur, dalam Bahasa Indonesia.`;

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(state.model)}:generateContent?key=${encodeURIComponent(state.apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: sys + '\n\nUser: ' + clean }] }] }),
        }
      );
      const data = await res.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      setMessages((prev) => [
        ...prev,
        { role: 'ai', text: reply || `Error: ${data?.error?.message || 'Cek API Key atau nama model.'}` },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'ai', text: 'Gagal terhubung ke server AI. Pastikan internet aktif dan API Key benar.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt) {
      sendMessage(pendingPrompt);
      onClearPending();
    }
  }, [pendingPrompt]);

  const quickPrompts = [
    { lbl: 'Latihan Minggu Ini', q: 'Buatkan 1 latihan praktis langkah demi langkah sesuai minggu aktif saya hari ini bertema data retail.' },
    { lbl: 'Simulasi Interview', q: 'Ajukan 1 pertanyaan interview Junior Data Analyst untuk kandidat dari bidang retail, lalu tunggu jawaban saya.' },
    { lbl: 'Soal SQL Retail', q: 'Berikan 5 baris data transaksi toko dummy dan 2 soal SQL dasar untuk saya kerjakan.' },
    { lbl: 'Mode 15 Menit', q: 'Saya cuma punya 15 menit karena lelah habis shift, kasih 1 tugas mikro paling berdampak.' },
  ];

  return (
    <div className="flex flex-col h-[calc(100dvh-160px)] min-h-[420px] animate-fade-in">
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${state.apiKey ? 'bg-emerald-500' : 'bg-red-500'}`} />
          <span className="text-[11px] font-mono text-neutral-500">{state.model}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setMessages([{ role: 'ai', text: 'Riwayat chat dibersihkan. Ada yang ingin ditanyakan?' }])}
            className="px-2.5 py-1.5 rounded-xl bg-white border border-neutral-200 text-neutral-600 text-[11px] font-bold flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" /> Reset
          </button>
          <button
            onClick={onOpenSettings}
            className="px-2.5 py-1.5 rounded-xl bg-white border border-neutral-200 text-ink text-[11px] font-bold flex items-center gap-1"
          >
            <KeyRound className="w-3.5 h-3.5" /> API Key
          </button>
        </div>
      </div>

      {!state.apiKey && (
        <div className="mb-2.5 p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900 space-y-1.5 shrink-0">
          <div className="font-extrabold text-indigo-700">Mentor AI (BYOK — Gratis Pakai Key Sendiri)</div>
          <p className="leading-relaxed text-[11px] text-slate-600">
            1. Buka{' '}
            <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="underline font-bold text-indigo-700">
              aistudio.google.com/apikey
            </a>{' '}
            lalu klik <strong>Create API Key</strong>.<br />
            2. Tempel di tombol <strong>API Key</strong> di atas — tersimpan lokal hanya di perangkatmu.
          </p>
        </div>
      )}

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-2.5 shrink-0">
        {quickPrompts.map((p) => (
          <button
            key={p.lbl}
            onClick={() => sendMessage(p.q)}
            className="px-3 py-1.5 rounded-full bg-white border border-neutral-200 text-[11px] font-bold text-ink shrink-0 active:bg-ink active:text-white transition"
          >
            {p.lbl}
          </button>
        ))}
      </div>

      <div ref={feedRef} className="flex-1 overflow-y-auto space-y-2.5 py-2 pr-0.5">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[88%] px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
              m.role === 'user'
                ? 'ml-auto bg-ink text-white rounded-2xl rounded-br-sm'
                : 'mr-auto bg-white border border-neutral-200 text-ink rounded-2xl rounded-bl-sm'
            }`}
          >
            {m.text}
          </div>
        ))}
        {loading && (
          <div className="mr-auto bg-white border border-neutral-200 rounded-2xl px-4 py-2.5 text-xs text-neutral-400">
            Mengetik...
          </div>
        )}
      </div>

      <div className="mt-2 flex items-center gap-2 bg-white border border-slate-200 rounded-2xl pl-4 pr-1.5 py-1.5">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') sendMessage(input); }}
          placeholder="Tanya rumus Excel, SQL, atau progres..."
          className="flex-1 bg-transparent text-xs text-ink outline-none min-h-[38px]"
        />
        <button
          onClick={() => sendMessage(input)}
          disabled={loading}
          className="w-11 h-11 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 active:scale-[0.98] transition disabled:opacity-50"
          aria-label="Kirim"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
