import React, { useMemo, useState } from 'react';
import { Copy, Plus, Trash2, Edit3, Sparkles, FileText, Check } from 'lucide-react';
import { PortfolioProject } from '../hooks/useAppState';
import { hapticTap } from '../utils/native';

type ExportFormat = 'notion' | 'linkedin' | 'cv';

interface Props {
  portfolios: PortfolioProject[];
  onSavePortfolio: (project: Omit<PortfolioProject, 'id' | 'updatedAt'>, existingId?: string) => void;
  onDeletePortfolio: (id: string) => void;
  notify: (msg: string) => void;
}

const EMPTY_FORM = {
  title: '',
  problem: '',
  dataset: '',
  method: '',
  insight: '',
  recommendation: '',
};

const SAMPLE_FORM = {
  title: 'Analisis Penjualan & Pengendalian Shrinkage Retail',
  problem: 'Cabang mengalami penyusutan (shrinkage) produk Fresh sebesar 6,2% dan margin turun saat promo akhir pekan.',
  dataset: '5.400 baris transaksi POS 4 cabang (Excel/CSV) + Master 120 SKU produk periode Jan–Des 2026.',
  method: 'Data cleaning di Excel (TRIM, XLOOKUP), agregasi & deteksi dead-stock dengan SQL (JOIN, GROUP BY, HAVING), serta visualisasi dashboard di Looker Studio.',
  insight: '3 kategori menyumbang 64% omzet; 12 SKU Fresh memicu 71% total shrinkage; 18 SKU tercatat dead stock >60 hari.',
  recommendation: 'Terapkan order dinamis berbasis rata-rata harian untuk 12 SKU Fresh, ubah promo jadi bundling high-margin, dan lakukan clearance bertahap untuk 18 SKU dead stock.',
};

function formatPortfolioText(p: Omit<PortfolioProject, 'id' | 'updatedAt'>, format: ExportFormat): string {
  const title = p.title.trim() || 'Judul Proyek Data';
  const problem = p.problem.trim() || '-';
  const dataset = p.dataset.trim() || '-';
  const method = p.method.trim() || '-';
  const insight = p.insight.trim() || '-';
  const recommendation = p.recommendation.trim() || '-';

  if (format === 'notion') {
    return [
      `# ${title}`,
      '',
      `## 1. Masalah Bisnis`,
      problem,
      '',
      `## 2. Data yang Dipakai`,
      dataset,
      '',
      `## 3. Cara Pengolahan & Tools`,
      method,
      '',
      `## 4. Insight Utama`,
      insight,
      '',
      `## 5. Rekomendasi Aksi`,
      recommendation,
    ].join('\n');
  }

  if (format === 'linkedin') {
    return [
      `📊 Studi Kasus Portofolio Data: ${title}`,
      '',
      `🎯 Masalah:`,
      problem,
      '',
      `🗂️ Data & Cara Olah:`,
      `${dataset} — diolah menggunakan ${method}`,
      '',
      `💡 Insight Utama:`,
      insight,
      '',
      `🚀 Rekomendasi Bisnis:`,
      recommendation,
      '',
      `Terbuka untuk masukan & diskusi seputar Data Analytics!`,
      `#DataAnalytics #Portfolio #Excel #SQL #DataAnalyst`,
    ].join('\n');
  }

  // ATS CV format
  return [
    `${title.toUpperCase()}`,
    `• Menganalisis ${dataset} menggunakan ${method} untuk menjawab tantangan: ${problem}`,
    `• Menemukan insight kunci: ${insight}`,
    `• Menyusun rekomendasi operasional: ${recommendation}`,
  ].join('\n');
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for restricted WebViews
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export default function PortfolioBuilderSection({
  portfolios,
  onSavePortfolio,
  onDeletePortfolio,
  notify,
}: Props) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [format, setFormat] = useState<ExportFormat>('notion');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const previewText = useMemo(() => formatPortfolioText(form, format), [form, format]);
  const hasContent = Boolean(form.title.trim() || form.problem.trim() || form.insight.trim());

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    hapticTap();
    if (!form.title.trim() || !form.problem.trim()) {
      notify('Isi minimal Judul Proyek dan Masalah dulu');
      return;
    }
    onSavePortfolio(
      {
        title: form.title.trim(),
        problem: form.problem.trim(),
        dataset: form.dataset.trim(),
        method: form.method.trim(),
        insight: form.insight.trim(),
        recommendation: form.recommendation.trim(),
      },
      editingId || undefined
    );
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleCopy = async (text: string, label: string, key: string) => {
    hapticTap();
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(key);
      notify(`Format ${label} disalin ke clipboard`);
      window.setTimeout(() => setCopiedId((prev) => (prev === key ? null : prev)), 1800);
    } else {
      notify('Gagal menyalin otomatis — silakan salin manual dari kotak pratinjau');
    }
  };

  const startEdit = (p: PortfolioProject) => {
    hapticTap();
    setEditingId(p.id);
    setForm({
      title: p.title,
      problem: p.problem,
      dataset: p.dataset,
      method: p.method,
      insight: p.insight,
      recommendation: p.recommendation,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-3">
      {/* Builder Form */}
      <form onSubmit={handleSave} className="bg-white rounded-[22px] p-4 border border-neutral-200/80 space-y-2.5">
        <div className="flex items-center justify-between gap-2 mb-1">
          <div>
            <div className="text-xs font-extrabold text-ink">
              {editingId ? 'Edit Proyek Portofolio' : 'Portfolio Builder'}
            </div>
            <div className="text-[11px] text-neutral-500">
              Susun studi kasus terstruktur siap salin ke Notion, LinkedIn, &amp; CV.
            </div>
          </div>
          <button
            type="button"
            onClick={() => { hapticTap(); setForm(SAMPLE_FORM); notify('Contoh proyek retail dimuat'); }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-muted text-ink text-[10px] font-bold shrink-0 active:scale-95"
          >
            <Sparkles className="w-3 h-3 text-amber-500" /> Contoh
          </button>
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">
            Judul Proyek *
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Misal: Dashboard Penjualan & Shrinkage Retail"
            className="w-full rounded-xl bg-surface border border-neutral-200 px-3 py-2 text-xs text-ink outline-none focus:border-ink"
          />
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">
            Masalah Bisnis *
          </label>
          <textarea
            rows={2}
            value={form.problem}
            onChange={(e) => setForm({ ...form, problem: e.target.value })}
            placeholder="Masalah apa yang ingin diselesaikan dengan data?"
            className="w-full rounded-xl bg-surface border border-neutral-200 px-3 py-2 text-xs text-ink outline-none focus:border-ink resize-none"
          />
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">
            Data yang Dipakai
          </label>
          <input
            type="text"
            value={form.dataset}
            onChange={(e) => setForm({ ...form, dataset: e.target.value })}
            placeholder="Misal: 5.000 baris transaksi CSV + Master 120 SKU"
            className="w-full rounded-xl bg-surface border border-neutral-200 px-3 py-2 text-xs text-ink outline-none focus:border-ink"
          />
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">
            Cara Olah &amp; Tools
          </label>
          <textarea
            rows={2}
            value={form.method}
            onChange={(e) => setForm({ ...form, method: e.target.value })}
            placeholder="Misal: Cleaning Excel (TRIM/XLOOKUP), SQL (JOIN/GROUP BY), Looker Studio"
            className="w-full rounded-xl bg-surface border border-neutral-200 px-3 py-2 text-xs text-ink outline-none focus:border-ink resize-none"
          />
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">
            Insight Utama
          </label>
          <textarea
            rows={2}
            value={form.insight}
            onChange={(e) => setForm({ ...form, insight: e.target.value })}
            placeholder="Temuan angka kunci yang ditemukan dari data"
            className="w-full rounded-xl bg-surface border border-neutral-200 px-3 py-2 text-xs text-ink outline-none focus:border-ink resize-none"
          />
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-1">
            Rekomendasi Aksi
          </label>
          <textarea
            rows={2}
            value={form.recommendation}
            onChange={(e) => setForm({ ...form, recommendation: e.target.value })}
            placeholder="Keputusan konkret apa yang disarankan ke tim bisnis?"
            className="w-full rounded-xl bg-surface border border-neutral-200 px-3 py-2 text-xs text-ink outline-none focus:border-ink resize-none"
          />
        </div>

        <div className="flex gap-2 pt-1">
          {editingId && (
            <button
              type="button"
              onClick={() => { hapticTap(); setEditingId(null); setForm(EMPTY_FORM); }}
              className="px-4 h-10 rounded-xl bg-muted text-ink text-xs font-bold"
            >
              Batal
            </button>
          )}
          <button
            type="submit"
            className="flex-1 h-11 rounded-xl bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
          >
            <Plus className="w-4 h-4" />
            {editingId ? 'Perbarui Proyek' : 'Simpan Proyek (+30 XP)'}
          </button>
        </div>
      </form>

      {/* Auto-Generated Copy-Paste Preview */}
      {hasContent && (
        <div className="bg-white rounded-[22px] p-4 border border-neutral-200/80">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-extrabold text-ink">Pratinjau Siap Copy-Paste</span>
            <div className="flex gap-1 bg-muted p-0.5 rounded-lg">
              {([
                { id: 'notion', lbl: 'Notion' },
                { id: 'linkedin', lbl: 'LinkedIn' },
                { id: 'cv', lbl: 'CV ATS' },
              ] as { id: ExportFormat; lbl: string }[]).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => { hapticTap(); setFormat(tab.id); }}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition ${
                    format === tab.id ? 'bg-white text-ink shadow-sm' : 'text-neutral-500'
                  }`}
                >
                  {tab.lbl}
                </button>
              ))}
            </div>
          </div>

          <pre className="p-3 rounded-xl bg-surface border border-neutral-200 text-ink font-mono text-[11px] whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
            {previewText}
          </pre>

          <button
            type="button"
            onClick={() => handleCopy(previewText, format.toUpperCase(), 'preview')}
            className="mt-2.5 w-full h-11 rounded-xl bg-emerald-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
          >
            {copiedId === 'preview' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedId === 'preview' ? 'Tersalin!' : `Salin Format ${format === 'cv' ? 'CV ATS' : format === 'notion' ? 'Notion' : 'LinkedIn'}`}
          </button>
        </div>
      )}

      {/* Saved Portfolios List */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-bold tracking-[0.15em] uppercase text-neutral-400">
            Proyek Tersimpan ({portfolios.length})
          </span>
        </div>

        {portfolios.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 text-center">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
              <FileText className="w-6 h-6" />
            </div>
            <div className="text-sm font-extrabold text-ink">Belum ada proyek tersimpan</div>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Susun studi kasus pertamamu agar langsung siap copy-paste ke Notion, LinkedIn, atau CV ATS.
            </p>
            <button
              type="button"
              onClick={() => {
                hapticTap();
                setForm(SAMPLE_FORM);
                window.scrollTo({ top: 0, behavior: 'smooth' });
                notify('Contoh proyek retail dimuat ke formulir');
              }}
              className="mt-4 h-11 px-5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold inline-flex items-center gap-1.5 active:scale-[0.98] transition"
            >
              <Sparkles className="w-4 h-4" /> Isi Contoh Proyek Retail
            </button>
          </div>
        ) : (
          portfolios.map((p) => (
            <div key={p.id} className="bg-white rounded-[20px] p-4 border border-neutral-200/80 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-ink leading-snug">{p.title}</div>
                  <p className="text-[11px] text-neutral-500 mt-0.5 line-clamp-2">{p.insight || p.problem}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => startEdit(p)}
                    className="w-8 h-8 rounded-lg bg-muted text-ink flex items-center justify-center active:scale-95"
                    aria-label="Edit proyek"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => { hapticTap(); onDeletePortfolio(p.id); }}
                    className="w-8 h-8 rounded-lg bg-red-50 text-red-700 flex items-center justify-center active:scale-95"
                    aria-label="Hapus proyek"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {([
                  { id: 'notion', lbl: 'Salin Notion' },
                  { id: 'linkedin', lbl: 'Salin LinkedIn' },
                  { id: 'cv', lbl: 'Salin CV' },
                ] as { id: ExportFormat; lbl: string }[]).map((btn) => {
                  const key = `${p.id}_${btn.id}`;
                  return (
                    <button
                      key={btn.id}
                      onClick={() => handleCopy(formatPortfolioText(p, btn.id), btn.lbl, key)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface border border-neutral-200 text-ink text-[10px] font-bold active:scale-95"
                    >
                      {copiedId === key ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      {btn.lbl}
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
