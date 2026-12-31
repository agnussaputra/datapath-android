import React, { useMemo, useState } from 'react';
import { X, Download, Share2, Flame, Clock, Zap, CheckCircle2, Sparkles } from 'lucide-react';
import { AppState, getLevel, todayKey } from '../hooks/useAppState';
import { hapticTap } from '../utils/native';

interface Props {
  open: boolean;
  state: AppState;
  onClose: () => void;
  notify: (msg: string) => void;
}

type RecapFormat = 'feed' | 'story';

interface DaySummary {
  key: string;
  label: string;
  minutes: number;
  xp: number;
  correct: number;
  active: boolean;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function renderRecapCanvas(params: {
  format: RecapFormat;
  name: string;
  levelTitle: string;
  levelNum: number;
  rangeLabel: string;
  totalMinutes: number;
  totalXp: number;
  totalCorrect: number;
  streak: number;
  activeDays: number;
  days: DaySummary[];
}): HTMLCanvasElement {
  const width = 1080;
  const height = params.format === 'story' ? 1920 : 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Background gradient (charcoal obsidian)
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#141519');
  bg.addColorStop(1, '#1E2128');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle gold radial glow top-right
  const glow = ctx.createRadialGradient(width - 140, 160, 20, width - 140, 160, 480);
  glow.addColorStop(0, 'rgba(242, 200, 17, 0.22)');
  glow.addColorStop(1, 'rgba(242, 200, 17, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  const pad = 76;
  const topOffset = params.format === 'story' ? 190 : 84;

  // Brand logo + pill
  drawRoundedRect(ctx, pad, topOffset, 68, 68, 18);
  ctx.fillStyle = '#F2C811';
  ctx.fill();
  ctx.strokeStyle = '#181818';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(pad + 19, topOffset + 49);
  ctx.lineTo(pad + 19, topOffset + 34);
  ctx.moveTo(pad + 34, topOffset + 49);
  ctx.lineTo(pad + 34, topOffset + 25);
  ctx.moveTo(pad + 49, topOffset + 49);
  ctx.lineTo(pad + 49, topOffset + 17);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 36px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('DataPath', pad + 88, topOffset + 34);

  ctx.fillStyle = '#A1A6B3';
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('WEEKLY RECAP · ' + params.rangeLabel.toUpperCase(), pad + 88, topOffset + 64);

  // Title & user badge
  const heroY = topOffset + 150;
  ctx.fillStyle = '#F2C811';
  ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`LEVEL ${params.levelNum} · ${params.levelTitle.toUpperCase()}`, pad, heroY);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 62px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Progres ${params.name}`, pad, heroY + 74);

  ctx.fillStyle = '#B8BDC9';
  ctx.font = '500 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Aktif ${params.activeDays} dari 7 hari terakhir menuju karier Data Analyst`, pad, heroY + 124);

  // 2x2 KPI Grid
  const gridY = heroY + 185;
  const gap = 28;
  const cardW = (width - pad * 2 - gap) / 2;
  const cardH = params.format === 'story' ? 245 : 210;

  const cards = [
    { label: 'MENIT BELAJAR', value: `${params.totalMinutes}`, unit: 'menit', accent: '#F2C811' },
    { label: 'XP MINGGU INI', value: `+${params.totalXp}`, unit: 'XP', accent: '#34D399' },
    { label: 'SOAL BENAR', value: `${params.totalCorrect}`, unit: 'latihan', accent: '#60A5FA' },
    { label: 'STREAK AKTIF', value: `${params.streak}`, unit: 'hari', accent: '#FB923C' },
  ];

  cards.forEach((c, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = pad + col * (cardW + gap);
    const y = gridY + row * (cardH + gap);

    drawRoundedRect(ctx, x, y, cardW, cardH, 34);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Accent dot
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.arc(x + 42, y + 48, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#A1A6B3';
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(c.label, x + 64, y + 56);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 72px "JetBrains Mono", monospace';
    ctx.fillText(c.value, x + 36, y + cardH - 56);

    const valW = ctx.measureText(c.value).width;
    ctx.fillStyle = c.accent;
    ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(c.unit, x + 48 + valW, y + cardH - 58);
  });

  // 7-day Rhythm Bar Chart Card
  const chartY = gridY + cardH * 2 + gap * 2 + 12;
  const chartH = params.format === 'story' ? 370 : 285;
  drawRoundedRect(ctx, pad, chartY, width - pad * 2, chartH, 34);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Ritme Belajar 7 Hari', pad + 38, chartY + 54);

  const maxMin = Math.max(20, ...params.days.map((d) => d.minutes));
  const barAreaX = pad + 44;
  const barAreaW = width - pad * 2 - 88;
  const barColW = barAreaW / 7;
  const maxBarH = chartH - 145;
  const barBottom = chartY + chartH - 56;

  params.days.forEach((d, idx) => {
    const cx = barAreaX + idx * barColW + barColW / 2;
    const barW = 54;
    const h = d.minutes > 0 ? Math.max(22, (d.minutes / maxMin) * maxBarH) : 14;

    drawRoundedRect(ctx, cx - barW / 2, barBottom - h, barW, h, 14);
    ctx.fillStyle = d.active ? '#F2C811' : 'rgba(255,255,255,0.12)';
    ctx.fill();

    if (d.minutes > 0) {
      ctx.fillStyle = '#D4D7DF';
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${d.minutes}m`, cx, barBottom - h - 12);
    }

    ctx.fillStyle = '#A1A6B3';
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(d.label, cx, barBottom + 34);
  });
  ctx.textAlign = 'left';

  // Footer
  const footerY = height - (params.format === 'story' ? 120 : 62);
  ctx.fillStyle = '#7E8494';
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Sprint 12 Minggu Data Analyst · Excel · SQL · BI', pad, footerY);

  ctx.fillStyle = '#F2C811';
  ctx.font = '800 24px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('#DataPathID', width - pad, footerY);
  ctx.textAlign = 'left';

  return canvas;
}

export default function WeeklyRecapModal({ open, state, onClose, notify }: Props) {
  const [format, setFormat] = useState<RecapFormat>('feed');
  const [exporting, setExporting] = useState(false);

  const summary = useMemo(() => {
    const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const now = new Date();
    const days: DaySummary[] = Array.from({ length: 7 }, (_, idx) => {
      const offset = 6 - idx;
      const d = new Date(now);
      d.setDate(now.getDate() - offset);
      const key = todayKey(d);
      const minutes = state.minutesLog[key] || 0;
      const xp = state.xpLog[key] || 0;
      const correct = state.correctLog[key] || 0;
      const active = (state.activityLog[key] || 0) > 0 || minutes > 0 || xp > 0;
      return { key, label: dayNames[d.getDay()], minutes, xp, correct, active };
    });

    const firstDate = new Date(now);
    firstDate.setDate(now.getDate() - 6);
    const fmt = (dt: Date) => dt.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    const rangeLabel = `${fmt(firstDate)} – ${fmt(now)} ${now.getFullYear()}`;

    const totalMinutes = days.reduce((a, d) => a + d.minutes, 0);
    const totalXp = days.reduce((a, d) => a + d.xp, 0);
    const totalCorrect = days.reduce((a, d) => a + d.correct, 0);
    const activeDays = days.filter((d) => d.active).length;

    return { days, rangeLabel, totalMinutes, totalXp, totalCorrect, activeDays };
  }, [state.minutesLog, state.xpLog, state.correctLog, state.activityLog]);

  if (!open) return null;

  const { cur } = getLevel(state.xp);
  const displayName = state.profile.name || 'Analis';

  const generateBlob = async (): Promise<Blob | null> => {
    const canvas = renderRecapCanvas({
      format,
      name: displayName,
      levelTitle: cur.title,
      levelNum: cur.lv,
      rangeLabel: summary.rangeLabel,
      totalMinutes: summary.totalMinutes,
      totalXp: summary.totalXp,
      totalCorrect: summary.totalCorrect,
      streak: state.streak,
      activeDays: summary.activeDays,
      days: summary.days,
    });
    return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'));
  };

  const handleDownload = async () => {
    hapticTap();
    setExporting(true);
    try {
      const blob = await generateBlob();
      if (!blob) throw new Error('Canvas gagal dibuat');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `datapath-recap-${format}-${todayKey()}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      notify('Gambar Weekly Recap (.png) diunduh!');
    } catch {
      notify('Gagal membuat gambar PNG');
    } finally {
      setExporting(false);
    }
  };

  const handleShare = async () => {
    hapticTap();
    setExporting(true);
    try {
      const blob = await generateBlob();
      if (!blob) throw new Error('Canvas gagal dibuat');
      const file = new File([blob], `datapath-recap-${todayKey()}.png`, { type: 'image/png' });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: `Weekly Recap DataPath — ${displayName}`,
          text: `Minggu ini: ${summary.totalMinutes} menit belajar, +${summary.totalXp} XP, ${summary.totalCorrect} soal benar, streak ${state.streak} hari! #DataPathID`,
          files: [file],
        });
      } else {
        await handleDownload();
      }
    } catch {
      // User cancelled share sheet
    } finally {
      setExporting(false);
    }
  };

  const maxMin = Math.max(20, ...summary.days.map((d) => d.minutes));

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[3px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-white rounded-t-[28px] sm:rounded-[28px] px-5 pt-3 pb-[max(24px,env(safe-area-inset-bottom))] animate-sheet-up">
        <div className="w-10 h-1 rounded-full bg-neutral-300 mx-auto mb-3 sm:hidden" />
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h3 className="text-base font-extrabold text-ink">Weekly Recap</h3>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Shareable Card Preview */}
        <div className="rounded-[24px] bg-[#16181D] text-white p-5 relative overflow-hidden border border-white/10 shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gold flex items-center justify-center">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#181818" strokeWidth="3" strokeLinecap="round">
                  <path d="M5 20V14M12 20V9M19 20V4" />
                </svg>
              </div>
              <span className="text-xs font-extrabold tracking-tight">DataPath</span>
            </div>
            <span className="text-[10px] font-mono text-neutral-400">{summary.rangeLabel}</span>
          </div>

          <div className="text-[10px] font-bold uppercase tracking-wider text-gold">
            Level {cur.lv} · {cur.title}
          </div>
          <div className="text-lg font-extrabold mt-0.5">Progres {displayName}</div>
          <div className="text-[11px] text-neutral-400 mb-4">
            Aktif {summary.activeDays}/7 hari terakhir
          </div>

          <div className="grid grid-cols-2 gap-2.5 mb-4">
            <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-3">
              <div className="flex items-center gap-1 text-[10px] text-neutral-400 font-bold uppercase">
                <Clock className="w-3 h-3 text-gold" /> Menit Belajar
              </div>
              <div className="font-mono text-xl font-extrabold mt-1">
                {summary.totalMinutes} <span className="text-[11px] text-gold font-sans">mnt</span>
              </div>
            </div>
            <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-3">
              <div className="flex items-center gap-1 text-[10px] text-neutral-400 font-bold uppercase">
                <Zap className="w-3 h-3 text-emerald-400" /> XP Minggu Ini
              </div>
              <div className="font-mono text-xl font-extrabold mt-1">
                +{summary.totalXp} <span className="text-[11px] text-emerald-400 font-sans">XP</span>
              </div>
            </div>
            <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-3">
              <div className="flex items-center gap-1 text-[10px] text-neutral-400 font-bold uppercase">
                <CheckCircle2 className="w-3 h-3 text-sky-400" /> Soal Benar
              </div>
              <div className="font-mono text-xl font-extrabold mt-1">
                {summary.totalCorrect} <span className="text-[11px] text-sky-400 font-sans">soal</span>
              </div>
            </div>
            <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-3">
              <div className="flex items-center gap-1 text-[10px] text-neutral-400 font-bold uppercase">
                <Flame className="w-3 h-3 text-orange-400" /> Streak Aktif
              </div>
              <div className="font-mono text-xl font-extrabold mt-1">
                {state.streak} <span className="text-[11px] text-orange-400 font-sans">hari</span>
              </div>
            </div>
          </div>

          {/* 7-day mini bars */}
          <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-3">
            <div className="grid grid-cols-7 gap-2 items-end h-16">
              {summary.days.map((d) => {
                const hPct = d.minutes > 0 ? Math.max(18, Math.round((d.minutes / maxMin) * 100)) : 12;
                return (
                  <div key={d.key} className="flex flex-col items-center justify-end h-full gap-1">
                    <div
                      className={`w-full max-w-[20px] rounded-md ${d.active ? 'bg-gold' : 'bg-white/15'}`}
                      style={{ height: `${hPct}%` }}
                    />
                    <span className="text-[9px] text-neutral-400 font-semibold">{d.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Export Format Switch */}
        <div className="grid grid-cols-2 gap-1.5 bg-muted p-1 rounded-xl mt-4">
          <button
            onClick={() => { hapticTap(); setFormat('feed'); }}
            className={`py-2 rounded-lg text-[11px] font-bold transition ${
              format === 'feed' ? 'bg-white text-ink shadow-sm' : 'text-neutral-500'
            }`}
          >
            Feed 4:5 (Threads / LinkedIn)
          </button>
          <button
            onClick={() => { hapticTap(); setFormat('story'); }}
            className={`py-2 rounded-lg text-[11px] font-bold transition ${
              format === 'story' ? 'bg-white text-ink shadow-sm' : 'text-neutral-500'
            }`}
          >
            Story 9:16 (IG Story)
          </button>
        </div>

        {/* Download & Share Buttons */}
        <div className="grid grid-cols-2 gap-2.5 mt-3">
          <button
            onClick={handleDownload}
            disabled={exporting}
            className="h-12 rounded-xl bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-[0.98] transition disabled:opacity-50"
          >
            <Download className="w-4 h-4" /> Unduh PNG
          </button>
          <button
            onClick={handleShare}
            disabled={exporting}
            className="h-12 rounded-xl bg-muted text-ink text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-[0.98] transition disabled:opacity-50"
          >
            <Share2 className="w-4 h-4" /> Bagikan
          </button>
        </div>
      </div>
    </div>
  );
}
