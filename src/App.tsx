import React, { useCallback, useEffect, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { Home, Map, FlaskConical, BookOpen, MessageSquare, Settings } from 'lucide-react';
import { TabKey, WeekItem } from './data/curriculum';
import { getLevel, todayKey, useAppState } from './hooks/useAppState';
import { hapticTap, initNativeStatusBar, isNative, setEffectsEnabled } from './utils/native';
import { APP_VERSION, checkAppUpdate, UpdateInfo } from './utils/updateChecker';
import HomePage from './pages/HomePage';
import RoadmapPage from './pages/RoadmapPage';
import LabPage, { LabSubTab } from './pages/LabPage';
import EnglishPage from './pages/EnglishPage';
import MentorPage from './pages/MentorPage';
import FocusOverlay from './components/FocusOverlay';
import LessonSheet from './components/LessonSheet';
import SettingsSheet from './components/SettingsSheet';
import OnboardingModal from './components/OnboardingModal';
import WeeklyRecapModal from './components/WeeklyRecapModal';
import UpdateModal from './components/UpdateModal';
import ErrorBoundary from './components/ErrorBoundary';
import FloatingXP, { XpBurst } from './components/FloatingXP';
import SurpriseCardModal from './components/SurpriseCardModal';
import SessionCompleteModal from './components/SessionCompleteModal';

function AppShell() {
  const [tab, setTab] = useState<TabKey>('home');
  const [pendingLabSub, setPendingLabSub] = useState<LabSubTab | undefined>(undefined);
  const [toastMsg, setToastMsg] = useState('');
  const [xpBursts, setXpBursts] = useState<XpBurst[]>([]);
  const [focusOpen, setFocusOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [recapOpen, setRecapOpen] = useState(false);
  const [surpriseReason, setSurpriseReason] = useState<string | null>(null);
  const [sessionCompleteOpen, setSessionCompleteOpen] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [openedWeekId, setOpenedWeekId] = useState<number | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const lastBackPressRef = useRef(0);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  const triggerXpBurst = useCallback((amount: number) => {
    const id = Date.now() + Math.random();
    setXpBursts((prev) => [...prev.slice(-3), { id, amount }]);
    window.setTimeout(() => {
      setXpBursts((prev) => prev.filter((b) => b.id !== id));
    }, 1250);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(''), 2400);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const {
    state,
    roadmapWeeks,
    roadmapPhases,
    sprintPlan,
    activeWeek,
    isTaskDone,
    isWeekDone,
    weekDoneCount,
    toggleTask,
    saveProfile,
    commitTodayShift,
    claimSurpriseReward,
    toggleDarkMode,
    toggleEffects,
    setShift,
    saveNote,
    finishFocusSession,
    markQuizWrong,
    markQuizCorrect,
    markSqlSolved,
    markExcelSolved,
    answerDailyCase,
    toggleMastered,
    markVocabReview,
    markEnglishQuizResult,
    addVocab,
    savePortfolio,
    deletePortfolio,
    addJobApp,
    updateJobStatus,
    updateJobNotes,
    deleteJobApp,
    saveApiSettings,
    saveRemoteDataUrl,
    importState,
  } = useAppState(notify, {
    onXpGain: triggerXpBurst,
    onTriggerSurprise: (reason) => setSurpriseReason(reason),
    onDailyComplete: () => setSessionCompleteOpen(true),
  });

  const tabTitles: Record<TabKey, string> = {
    home: 'DataPath',
    roadmap: `Roadmap ${sprintPlan.weeks} Minggu`,
    lab: 'Lab Data',
    english: 'Inggris Kerja',
    ai: 'Mentor AI',
  };

  // Sync Dark Mode class, theme-color meta, and native Android status bar
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.darkMode);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', state.darkMode ? '#0B1120' : '#F8FAFC');
    }
    initNativeStatusBar(state.darkMode);
  }, [state.darkMode]);

  // Sync Animation & Haptics preference
  useEffect(() => {
    setEffectsEnabled(state.effectsEnabled);
    document.documentElement.classList.toggle('no-motion', !state.effectsEnabled);
  }, [state.effectsEnabled]);

  // Sync IKEA Effect Accent Theme
  useEffect(() => {
    document.documentElement.dataset.accent = state.profile.accent || 'indigo';
  }, [state.profile.accent]);

  // Silent automatic update check on launch
  useEffect(() => {
    let cancelled = false;
    checkAppUpdate(4000)
      .then((res) => {
        if (!cancelled && res.status === 'update_available') {
          setUpdateInfo(res.info);
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const handleManualUpdateCheck = useCallback(async () => {
    if (checkingUpdate) return;
    setCheckingUpdate(true);
    try {
      const res = await checkAppUpdate(5000);
      if (res.status === 'update_available') {
        setSettingsOpen(false);
        setUpdateInfo(res.info);
      } else if (res.status === 'up_to_date') {
        notify(`DataPath v${APP_VERSION} sudah versi terbaru`);
      } else {
        notify('Gagal cek pembaruan. Pastikan internet aktif.');
      }
    } finally {
      setCheckingUpdate(false);
    }
  }, [checkingUpdate, notify]);

  // Native Android Hardware Back Button handling (modals -> Home -> double-back exit)
  useEffect(() => {
    if (!isNative()) return;
    const sub = CapApp.addListener('backButton', () => {
      if (focusOpen) setFocusOpen(false);
      else if (surpriseReason !== null) setSurpriseReason(null);
      else if (sessionCompleteOpen) setSessionCompleteOpen(false);
      else if (recapOpen) setRecapOpen(false);
      else if (updateInfo !== null) setUpdateInfo(null);
      else if (openedWeekId !== null) setOpenedWeekId(null);
      else if (settingsOpen) setSettingsOpen(false);
      else if (tab !== 'home') setTab('home');
      else {
        const now = Date.now();
        if (now - lastBackPressRef.current < 2000) {
          CapApp.exitApp();
        } else {
          lastBackPressRef.current = now;
          notify('Tekan sekali lagi untuk keluar');
        }
      }
    });
    return () => { sub.then((h) => h.remove()); };
  }, [focusOpen, surpriseReason, sessionCompleteOpen, recapOpen, updateInfo, openedWeekId, settingsOpen, tab, notify]);

  const openedWeek = openedWeekId !== null
    ? roadmapWeeks.find((w) => w.id === openedWeekId) || null
    : null;

  const openLesson = (w: WeekItem) => {
    setOpenedWeekId(w.id);
  };

  const closeLesson = () => {
    setOpenedWeekId(null);
  };

  const handleOpenExcelGuide = () => {
    setPendingLabSub('excel_guide');
    setTab('lab');
    window.scrollTo({ top: 0 });
  };

  const handleOpenReview = () => {
    if (state.reviewQuizzes.length > 0) {
      setPendingLabSub('quiz');
      setTab('lab');
    } else {
      setTab('english');
    }
    window.scrollTo({ top: 0 });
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
    <MotionConfig reducedMotion={state.effectsEnabled ? 'user' : 'always'}>
    <div className="min-h-dvh flex flex-col bg-surface text-ink max-w-md mx-auto relative border-x border-slate-200/70">
      {/* Clean Top App Bar (Notion/Linear style) */}
      <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur-md border-b border-slate-200 px-4 pt-[max(12px,env(safe-area-inset-top))] pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-sm">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" strokeWidth="2.8" strokeLinecap="round">
                <path d="M5 20V14M12 20V9" stroke="#FFFFFF" />
                <path d="M19 20V4" stroke="#FCD34D" />
              </svg>
            </div>
            <h1 className="text-base font-extrabold tracking-tight text-ink">{tabTitles[tab]}</h1>
          </div>

          <button
            onClick={() => { hapticTap(); setSettingsOpen(true); }}
            className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center active:scale-[0.98] transition"
            aria-label="Pengaturan"
          >
            <Settings className="w-[18px] h-[18px] text-slate-600" />
          </button>
        </div>
      </header>

      {/* Scrollable Main Content with Smooth Tab Transition */}
      <main className="flex-1 px-4 pt-4 pb-28">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
        {tab === 'home' && (
          <HomePage
            state={state}
            roadmapWeeks={roadmapWeeks}
            sprintPlan={sprintPlan}
            activeWeek={activeWeek}
            isTaskDone={isTaskDone}
            weekDoneCount={weekDoneCount}
            onSetShift={setShift}
            onCommitShift={commitTodayShift}
            onOpenLesson={openLesson}
            onOpenFocus={() => setFocusOpen(true)}
            onGoRoadmap={() => setTab('roadmap')}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenRecap={() => setRecapOpen(true)}
            onOpenSessionComplete={() => setSessionCompleteOpen(true)}
            onOpenExcelGuide={handleOpenExcelGuide}
            onOpenReview={handleOpenReview}
            onAnswerDailyCase={answerDailyCase}
            notify={notify}
          />
        )}
        {tab === 'roadmap' && (
          <RoadmapPage
            roadmapWeeks={roadmapWeeks}
            roadmapPhases={roadmapPhases}
            sprintPlan={sprintPlan}
            targetDate={state.profile.targetDate}
            endowedClaimed={state.endowedClaimed}
            activeWeek={activeWeek}
            isWeekDone={isWeekDone}
            weekDoneCount={weekDoneCount}
            onOpenLesson={openLesson}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenExcelGuide={handleOpenExcelGuide}
          />
        )}
        {tab === 'lab' && (
          <LabPage
            initialSub={pendingLabSub}
            onConsumeInitialSub={() => setPendingLabSub(undefined)}
            quizAnswered={state.quizAnswered}
            reviewQuizzes={state.reviewQuizzes}
            sqlSolved={state.sqlSolved}
            excelSolved={state.excelSolved}
            portfolios={state.portfolios}
            jobApps={state.jobApps}
            unlockedTips={state.unlockedTips}
            remoteDataUrl={state.remoteDataUrl}
            onQuizCorrect={markQuizCorrect}
            onQuizWrong={markQuizWrong}
            onSqlSolved={markSqlSolved}
            onExcelSolved={markExcelSolved}
            onSavePortfolio={savePortfolio}
            onDeletePortfolio={deletePortfolio}
            onAddJob={addJobApp}
            onUpdateJobStatus={updateJobStatus}
            onUpdateJobNotes={updateJobNotes}
            onDeleteJob={deleteJobApp}
            notify={notify}
          />
        )}
        {tab === 'english' && (
          <EnglishPage
            vocab={state.vocab}
            mastered={state.mastered}
            reviewVocab={state.reviewVocab}
            onToggleMastered={toggleMastered}
            onMarkReview={markVocabReview}
            onEnglishQuizResult={markEnglishQuizResult}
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
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating +XP Micro-interaction */}
      <FloatingXP bursts={xpBursts} enabled={state.effectsEnabled} />

      {/* Centered Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-24 inset-x-4 z-50 flex justify-center pointer-events-none">
          <div className="max-w-full px-4 py-2.5 rounded-full bg-slate-900 text-white text-xs font-bold border border-slate-700/60 shadow-md animate-fade-in text-center">
            {toastMsg}
          </div>
        </div>
      )}

      {/* Refined Modern Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-40 bg-white/90 backdrop-blur-md border-t border-slate-200 px-2 pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5 h-[68px]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <motion.button
                key={item.id}
                whileTap={{ scale: 0.96 }}
                onClick={() => { hapticTap(); setTab(item.id); window.scrollTo({ top: 0 }); }}
                className="flex flex-col items-center justify-center gap-1 transition"
              >
                <div className="relative px-3.5 py-1.5 rounded-full">
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-indigo-50"
                    />
                  )}
                  <Icon
                    className={`relative z-10 w-5 h-5 ${
                      active ? 'text-indigo-600 stroke-[2.4]' : 'text-slate-400 stroke-[1.9]'
                    }`}
                  />
                </div>
                <span className={`text-[11px] font-bold leading-none ${active ? 'text-indigo-600' : 'text-slate-500'}`}>
                  {item.label}
                </span>
              </motion.button>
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
        week={openedWeek}
        isTaskDone={isTaskDone}
        note={openedWeek ? state.notes[openedWeek.id] || '' : ''}
        onClose={closeLesson}
        onToggleTask={toggleTask}
        onSaveNote={saveNote}
        onAskMentor={handleAskMentor}
      />

      <SettingsSheet
        open={settingsOpen}
        state={state}
        checkingUpdate={checkingUpdate}
        onClose={() => setSettingsOpen(false)}
        onToggleDarkMode={toggleDarkMode}
        onToggleEffects={toggleEffects}
        onSaveProfile={saveProfile}
        onSaveApi={saveApiSettings}
        onSaveRemoteUrl={saveRemoteDataUrl}
        onCheckUpdate={handleManualUpdateCheck}
        onImport={importState}
        notify={notify}
      />

      <WeeklyRecapModal
        open={recapOpen}
        state={state}
        onClose={() => setRecapOpen(false)}
        notify={notify}
      />

      <UpdateModal
        info={updateInfo}
        onClose={() => setUpdateInfo(null)}
      />

      <SurpriseCardModal
        reason={surpriseReason}
        unlockedTips={state.unlockedTips}
        onClaim={claimSurpriseReward}
        onClose={() => setSurpriseReason(null)}
      />

      <SessionCompleteModal
        open={sessionCompleteOpen}
        name={state.profile.name}
        todayXp={state.xpLog[todayKey()] || 0}
        todayMinutes={state.minutesLog[todayKey()] || 0}
        streak={state.streak}
        rankTitle={getLevel(state.xp).cur.title}
        tomorrowPreview={
          activeWeek.tasks.find((_, i) => !isTaskDone(activeWeek.id, i)) ||
          `Minggu ${Math.min(activeWeek.id + 1, roadmapWeeks.length)}: ${
            roadmapWeeks.find((w) => w.id === activeWeek.id + 1)?.title || activeWeek.title
          }`
        }
        onClose={() => setSessionCompleteOpen(false)}
      />

      <OnboardingModal
        open={!state.profile.onboarded}
        initialProfile={state.profile}
        onComplete={(profile, defaultShift) => saveProfile(profile, defaultShift)}
      />
    </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
