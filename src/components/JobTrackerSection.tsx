import React, { useMemo, useState } from 'react';
import { Plus, Trash2, ExternalLink, Briefcase, Calendar, X } from 'lucide-react';
import { JobApplication, JobStatus, todayKey } from '../hooks/useAppState';
import { hapticTap } from '../utils/native';

interface Props {
  jobApps: JobApplication[];
  onAddJob: (job: Omit<JobApplication, 'id'>) => void;
  onUpdateStatus: (id: string, status: JobStatus) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onDeleteJob: (id: string) => void;
  notify: (msg: string) => void;
}

const ALL_STATUSES: JobStatus[] = ['Terkirim', 'Tes', 'Interview', 'Offering', 'Ditolak'];

function statusStyle(status: JobStatus): string {
  switch (status) {
    case 'Terkirim':
      return 'bg-muted text-ink border-neutral-200';
    case 'Tes':
      return 'bg-sky-50 text-sky-700 border-sky-300';
    case 'Interview':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Offering':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Ditolak':
      return 'bg-red-50 text-red-800 border-red-200';
  }
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export default function JobTrackerSection({
  jobApps,
  onAddJob,
  onUpdateStatus,
  onUpdateNotes,
  onDeleteJob,
  notify,
}: Props) {
  const [filter, setFilter] = useState<'Semua' | JobStatus>('Semua');
  const [formOpen, setFormOpen] = useState(false);

  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [appliedDate, setAppliedDate] = useState(todayKey());
  const [link, setLink] = useState('');
  const [status, setStatus] = useState<JobStatus>('Terkirim');
  const [notes, setNotes] = useState('');

  const counts = useMemo(() => {
    const map: Record<JobStatus, number> = {
      Terkirim: 0,
      Tes: 0,
      Interview: 0,
      Offering: 0,
      Ditolak: 0,
    };
    jobApps.forEach((j) => {
      if (j.status in map) map[j.status]++;
    });
    return map;
  }, [jobApps]);

  const filtered = filter === 'Semua' ? jobApps : jobApps.filter((j) => j.status === filter);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    hapticTap();
    if (!company.trim() || !role.trim()) {
      notify('Isi Nama Perusahaan dan Posisi dulu');
      return;
    }
    onAddJob({
      company: company.trim(),
      role: role.trim(),
      appliedDate: appliedDate || todayKey(),
      link: link.trim(),
      status,
      notes: notes.trim(),
    });
    setCompany('');
    setRole('');
    setAppliedDate(todayKey());
    setLink('');
    setStatus('Terkirim');
    setNotes('');
    setFormOpen(false);
  };

  return (
    <div className="space-y-3">
      {/* Summary Header Card */}
      <div className="bg-white rounded-[22px] p-4 border border-neutral-200/80">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <div className="text-xs font-extrabold text-ink">Job Application Tracker</div>
            <div className="text-[11px] text-neutral-500">
              Total {jobApps.length} lamaran tercatat
            </div>
          </div>
          <button
            onClick={() => { hapticTap(); setFormOpen((o) => !o); }}
            className="h-10 px-3.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold inline-flex items-center gap-1 active:scale-[0.98] transition"
          >
            {formOpen ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            {formOpen ? 'Tutup' : 'Tambah'}
          </button>
        </div>

        {/* Status Summary Grid */}
        <div className="grid grid-cols-5 gap-1.5">
          {ALL_STATUSES.map((st) => (
            <button
              key={st}
              onClick={() => { hapticTap(); setFilter((prev) => (prev === st ? 'Semua' : st)); }}
              className={`rounded-xl p-2 border text-center transition ${
                filter === st ? 'ring-2 ring-ink' : ''
              } ${statusStyle(st)}`}
            >
              <div className="font-mono text-sm font-extrabold">{counts[st]}</div>
              <div className="text-[9px] font-bold truncate mt-0.5">{st}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Add Job Form */}
      {formOpen && (
        <form onSubmit={handleAdd} className="bg-white rounded-[22px] p-4 border border-neutral-200/80 space-y-2.5 animate-fade-in">
          <div className="text-xs font-extrabold text-ink mb-1">Catat Lamaran Baru</div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Perusahaan * (mis: PT Sumber Alfaria)"
              className="w-full rounded-xl bg-surface border border-neutral-200 px-3 py-2 text-xs text-ink outline-none focus:border-ink"
            />
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Posisi * (mis: Junior Data Analyst)"
              className="w-full rounded-xl bg-surface border border-neutral-200 px-3 py-2 text-xs text-ink outline-none focus:border-ink"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-bold text-neutral-400 uppercase block mb-1">Tanggal Lamar</label>
              <input
                type="date"
                value={appliedDate}
                onChange={(e) => setAppliedDate(e.target.value)}
                className="w-full rounded-xl bg-surface border border-neutral-200 px-3 py-2 text-xs font-mono text-ink outline-none focus:border-ink"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-neutral-400 uppercase block mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as JobStatus)}
                className="w-full rounded-xl bg-surface border border-neutral-200 px-3 py-2 text-xs font-bold text-ink outline-none focus:border-ink"
              >
                {ALL_STATUSES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          </div>

          <input
            type="url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="Link lowongan (opsional, mis: linkedin.com/jobs/...)"
            className="w-full rounded-xl bg-surface border border-neutral-200 px-3 py-2 text-xs text-ink outline-none focus:border-ink"
          />

          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Catatan (nama HR, kisaran gaji, jadwal tes SQL/Excel...)"
            className="w-full rounded-xl bg-surface border border-neutral-200 px-3 py-2 text-xs text-ink outline-none focus:border-ink resize-none"
          />

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-indigo-600 text-white text-xs font-extrabold active:scale-[0.98] transition"
          >
            Simpan Lamaran (+15 XP)
          </button>
        </form>
      )}

      {/* Filter Pills */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {(['Semua', ...ALL_STATUSES] as ('Semua' | JobStatus)[]).map((st) => (
          <button
            key={st}
            onClick={() => { hapticTap(); setFilter(st); }}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold shrink-0 border ${
              filter === st
                ? 'bg-ink text-white border-ink'
                : 'bg-white text-neutral-600 border-neutral-200'
            }`}
          >
            {st} {st === 'Semua' ? `(${jobApps.length})` : `(${counts[st]})`}
          </button>
        ))}
      </div>

      {/* Job Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 text-center">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
            <Briefcase className="w-6 h-6" />
          </div>
          <div className="text-sm font-extrabold text-ink">
            {jobApps.length === 0 ? 'Belum ada lamaran dicatat' : `Tidak ada lamaran berstatus "${filter}"`}
          </div>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            {jobApps.length === 0
              ? 'Catat setiap lamaran kerja di sini agar progres tes & interview mudah dipantau.'
              : 'Pilih filter "Semua" untuk melihat daftar lamaran lainnya.'}
          </p>
          <button
            onClick={() => {
              hapticTap();
              if (jobApps.length === 0) setFormOpen(true);
              else setFilter('Semua');
            }}
            className="mt-4 h-11 px-5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold inline-flex items-center gap-1.5 active:scale-[0.98] transition"
          >
            {jobApps.length === 0 ? (
              <>
                <Plus className="w-4 h-4" /> Catat Lamaran Pertama
              </>
            ) : (
              'Tampilkan Semua Lamaran'
            )}
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((job) => (
            <div key={job.id} className="bg-white rounded-[20px] p-4 border border-neutral-200/80 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-ink truncate">{job.role}</div>
                  <div className="text-[11px] font-semibold text-neutral-500 truncate">{job.company}</div>
                  <div className="flex items-center gap-2 mt-1 text-[10px] text-neutral-400 font-mono">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {job.appliedDate}
                    </span>
                    {job.link && (
                      <a
                        href={normalizeUrl(job.link)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-ink font-sans font-bold underline"
                      >
                        Lowongan <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => { hapticTap(); onDeleteJob(job.id); }}
                  className="w-8 h-8 rounded-lg bg-red-50 text-red-700 flex items-center justify-center shrink-0 active:scale-95"
                  aria-label="Hapus lamaran"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Inline Status Switcher */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-neutral-400 uppercase">Status:</span>
                <select
                  value={job.status}
                  onChange={(e) => {
                    hapticTap();
                    onUpdateStatus(job.id, e.target.value as JobStatus);
                  }}
                  className={`flex-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold outline-none ${statusStyle(job.status)}`}
                >
                  {ALL_STATUSES.map((st) => (
                    <option key={st} value={st} className="bg-white text-ink">
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {/* Inline Notes */}
              <textarea
                rows={2}
                defaultValue={job.notes}
                onBlur={(e) => {
                  const val = e.target.value.trim();
                  if (val !== job.notes) onUpdateNotes(job.id, val);
                }}
                placeholder="Tambah catatan follow-up / jadwal tes..."
                className="w-full rounded-xl bg-surface border border-neutral-200 px-3 py-2 text-[11px] text-ink outline-none focus:border-ink resize-none"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
