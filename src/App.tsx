import React, { useCallback, useEffect, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Home, Map, FlaskConical, BookOpen, MessageSquare, Settings } from 'lucide-react';
import { TabKey, WeekItem } from './data/curriculum';
import { useAppState } from './hooks/useAppState';
import { hapticTap, initNativeStatusBar, isNative } from './utils/native';
import HomePage from './pages/HomePage';
import RoadmapPage from './pages/RoadmapPage';
import LabPage from './pages/LabPage';
import EnglishPage from './pages/EnglishPage';
import MentorPage from './pages/MentorPage';
import FocusOverlay from './components/FocusOverlay';
import LessonSheet from './components/LessonSheet';
import SettingsSheet from './components/SettingsSheet';

const TAB_TITLES: Record<TabKey, string> = {
  home: 'DataPath',
  roadmap: 'Roadmap 12 Minggu',
  lab: 'Lab Data',
  english: 'Inggris Kerja',
  ai: 'Mentor AI',
};

export default function App() {
  const [tab, setTab] = useState<TabKey>('home');
  const [toastMsg, setToastMsg] = useState('');
  const [focusOpen, setFocusOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [openedWeekId, setOpenedWeekId] = useState<number | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(''), 2400);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const {
    state,
    activeWeek,
    isWeekDone,
    weekDoneCount,
    toggleTask,
    setShift,
    saveNote,
    finishFocusSession,
    markQuizCorrect,
    toggleMastered,
    addVocab,
    saveApiSettings,
    importState,
  } = useAppState(notify);

  // Native Android Status Bar & Hardware Back Button handling
  useEffect(() => {
    initNativeStatusBar();
    if (!isNative()) return;
    const sub = CapApp.addListener('backButton', () => {
      if (focusOpen) setFocusOpen(false);
      else if (openedWeekId !== null) setOpenedWeekId(null);
      else if (settingsOpen) setSettingsOpen(false);
      else if (tab !== 'home') setTab('home');
      else CapApp.exitApp();
    });
    return () => { sub.then((h) => h.remove()); };
  }, [focusOpen, openedWeekId, settingsOpen, tab]);

  const openedWeek = openedWeekId !== null
    ? (activeWeek.id === openedWeekId ? activeWeek : undefined)
    : null;

  // Lookup any week by ID for LessonSheet
  const [selectedWeek, setSelectedWeek] = useState<WeekItem | null>(null);

  const openLesson = (w: WeekItem) => {
    setSelectedWeek(w);
    setOpenedWeekId(w.id);
  };

  const closeLesson = () => {
    setSelectedWeek(null);
    setOpenedWeekId(null);
  };

  const handleAskMentor = (w: WeekItem) => {
    closeLesson();
    setTab('ai');
    setPendingPrompt(`Pandu saya memahami Minggu ${w.id} (${w.title}) dengan bahasa sederhana dan contoh kasus toko retail, lalu beri 1 latihan singkat.`);
  };

  const navItems: { id: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: 'Beranda', icon: Home },
    { id: 'roadmap', label: 'Roadmap', icon: Map },
    { id: 'lab', label: 'Lab', icon: FlaskConical },
    { id: 'english', label: 'Inggris', icon: BookOpen },
    { id: 'ai', label: 'Mentor', icon: MessageSquare },
  ];

  return (
    <div className="min-h-dvh flex flex-col bg-surface text-ink max-w-md mx-auto relative shadow-2xl shadow-black/5">
      {/* Native-style Android Top App Bar */}
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-neutral-200/70 px-4 pt-[max(12px,env(safe-area-inset-top))] pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-ink flex items-center justify-center">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" strokeWidth="2.8" strokeLinecap="round">
                <path d="M5 20V14M12 20V9" stroke="#FAF9F6" />
                <path d="M19 20V4" stroke="#F2C811" />
              </svg>
            </div>
            <h1 className="text-base font-extrabold tracking-tight text-ink">{TAB_TITLES[tab]}</h1>
          </div>

          <button
            onClick={() => { hapticTap(); setSettingsOpen(true); }}
            className="w-9 h-9 rounded-full bg-white border border-neutral-200 flex items-center justify-center active:scale-95 transition"
            aria-label="Pengaturan"
          >
            <Settings className="w-4 h-4 text-neutral-700" />
          </button>
        </div>
      </header>

      {/* Scrollable Main Content */}
      <main className="flex-1 px-4 pt-4 pb-24">
        {tab === 'home' && (
          <HomePage
            state={state}
            activeWeek={activeWeek}
            weekDoneCount={weekDoneCount}
            onSetShift={setShift}
            onOpenLesson={openLesson}
            onOpenFocus={() => setFocusOpen(true)}
            onGoRoadmap={() => setTab('roadmap')}
            notify={notify}
          />
        )}
        {tab === 'roadmap' && (
          <RoadmapPage
            activeWeek={activeWeek}
            isWeekDone={isWeekDone}
            weekDoneCount={weekDoneCount}
            onOpenLesson={openLesson}
          />
        )}
        {tab === 'lab' && (
          <LabPage
            quizAnswered={state.quizAnswered}
            onQuizCorrect={markQuizCorrect}
            notify={notify}
          />
        )}
        {tab === 'english' && (
          <EnglishPage
            vocab={state.vocab}
            mastered={state.mastered}
            onToggleMastered={toggleMastered}
            onAddVocab={addVocab}
            notify={notify}
          />
        )}
        {tab === 'ai' && (
          <MentorPage
            state={state}
            activeWeek={activeWeek}
            pendingPrompt={pendingPrompt}
            onClearPending={() => setPendingPrompt(null)}
            onOpenSettings={() => setSettingsOpen(true)}
            notify={notify}
          />
        )}
      </main>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-24 inset-x-4 z-50 flex justify-center pointer-events-none">
          <div className="max-w-full px-4 py-2.5 rounded-full bg-ink text-white text-xs font-bold shadow-lg animate-fade-in text-center">
            {toastMsg}
          </div>
        </div>
      )}

      {/* Material 3 Style Android Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-40 bg-white/95 backdrop-blur-md border-t border-neutral-200 px-2 pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5 h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { hapticTap(); setTab(item.id); window.scrollTo({ top: 0 }); }}
                className="flex flex-col items-center justify-center gap-1"
              >
                <div
                  className={`px-4 py-1 rounded-full transition-colors ${
                    active ? 'bg-gold/30 text-ink' : 'text-neutral-400'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
                </div>
                <span className={`text-[10px] font-bold ${active ? 'text-ink' : 'text-neutral-400'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Overlays & Bottom Sheets */}
      <FocusOverlay
        open={focusOpen}
        missionLabel={`Minggu ${activeWeek.id}: ${activeWeek.title}`}
        onClose={() => setFocusOpen(false)}
        onFinish={finishFocusSession}
      />

      <LessonSheet
        week={selectedWeek || openedWeek || null}
        doneTasks={state.doneTasks}
        doneWeeks={state.doneWeeks}
        note={selectedWeek ? state.notes[selectedWeek.id] || '' : ''}
        onClose={closeLesson}
        onToggleTask={toggleTask}
        onSaveNote={saveNote}
        onAskMentor={handleAskMentor}
      />

      <SettingsSheet
        open={settingsOpen}
        state={state}
        onClose={() => setSettingsOpen(false)}
        onSaveApi={saveApiSettings}
        onImport={importState}
        notify={notify}
      />
    </div>
  );
}
