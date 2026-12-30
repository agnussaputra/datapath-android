import React from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { PHASES, ROADMAP, WeekItem } from '../data/curriculum';
import { hapticTap } from '../utils/native';

interface Props {
  activeWeek: WeekItem;
  isWeekDone: (w: WeekItem) => boolean;
  weekDoneCount: (w: WeekItem) => number;
  onOpenLesson: (w: WeekItem) => void;
}

export default function RoadmapPage({ activeWeek, isWeekDone, weekDoneCount, onOpenLesson }: Props) {
  const totalTasks = ROADMAP.reduce((a, w) => a + w.tasks.length, 0);
  const doneTasks = ROADMAP.reduce((a, w) => a + weekDoneCount(w), 0);
  const pct = Math.round((doneTasks / totalTasks) * 100);

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="bg-white rounded-[22px] p-4 border border-neutral-200/80">
        <div className="flex items-center justify-between mb-2">
          <div>
            <div className="text-[10px] font-bold tracking-[0.16em] uppercase text-neutral-400">Sprint 12 Minggu</div>
            <div className="text-base font-extrabold text-ink">Peta Perjalanan</div>
          </div>
          <span className="font-mono text-sm font-extrabold text-ink">{pct}%</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div className="h-full bg-ink rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
        <p className="text-[11px] text-neutral-500 mt-2">
          Ketuk minggu mana saja untuk membuka link materi gratis &amp; daftar tugas (+20 XP).
        </p>
      </div>

      {PHASES.map((ph) => {
        const items = ROADMAP.filter((w) => w.ph === ph.id);
        const phDone = items.filter(isWeekDone).length;
        return (
          <div key={ph.id}>
            <div className="flex items-baseline justify-between px-1 mb-2.5">
              <div>
                <div className="text-[10px] font-bold tracking-[0.15em] uppercase text-neutral-400">{ph.code}</div>
                <h3 className="text-sm font-extrabold text-ink">{ph.title}</h3>
              </div>
              <span className="text-[11px] font-mono text-neutral-400">{phDone}/{items.length}</span>
            </div>

            <div className="space-y-2.5">
              {items.map((w) => {
                const done = isWeekDone(w);
                const isCur = !done && w.id === activeWeek.id;
                const cnt = weekDoneCount(w);
                return (
                  <button
                    key={w.id}
                    onClick={() => { hapticTap(); onOpenLesson(w); }}
                    className={`w-full text-left p-4 rounded-[20px] border transition active:scale-[0.99] flex items-center gap-3.5 ${
                      isCur
                        ? 'bg-white border-ink shadow-sm ring-1 ring-ink/10'
                        : done
                          ? 'bg-emerald-50/40 border-emerald-200/80'
                          : 'bg-white border-neutral-200/80'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-mono text-xs font-extrabold ${
                        done
                          ? 'bg-ink text-gold'
                          : isCur
                            ? 'bg-gold text-ink'
                            : 'bg-muted text-neutral-500'
                      }`}
                    >
                      {done ? <Check className="w-5 h-5 stroke-[3]" /> : String(w.id).padStart(2, '0')}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">{w.skill}</span>
                        {isCur && (
                          <span className="px-2 py-0.5 rounded-full bg-gold text-ink text-[9px] font-extrabold uppercase">
                            Aktif
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-bold text-ink truncate mt-0.5">{w.title}</div>
                      <div className="text-[11px] text-neutral-500 mt-0.5">{cnt}/{w.tasks.length} langkah selesai</div>
                    </div>

                    <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
