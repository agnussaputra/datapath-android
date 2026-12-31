import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  DEFAULT_VOCAB,
  DAILY_QUESTS,
  LEVELS,
  SCHEDULE_PROFILES,
  ScheduleStatus,
  ShiftKey,
  VocabItem,
  WeekItem,
} from '../data/curriculum';
import { getRoadmapConfig, SPRINT_PLANS, TargetMonths } from '../data/roadmapPlans';
import { COMMITMENT_MESSAGES, SurpriseReward } from '../data/surpriseRewards';
import { fireConfetti, hapticSuccess, playChime } from '../utils/native';

export type AccentTheme = 'indigo' | 'emerald' | 'amber';
export type AvatarId = 'rocket' | 'chart' | 'laptop' | 'star' | 'compass' | 'brain';

export interface UserProfile {
  name: string;
  scheduleStatus: ScheduleStatus;
  targetMonths: TargetMonths;
  targetDate: string; // YYYY-MM-DD
  targetGoal: string;
  accent: AccentTheme;
  avatar: AvatarId;
  motto: string;
  onboarded: boolean;
}

export interface StreakFreezeState {
  weekKey: string; // e.g. 2026-W53
  used: boolean;
  savedDates: string[];
}

export interface DailyCaseRecord {
  picked: number;
  correct: boolean;
}

export interface PortfolioProject {
  id: string;
  title: string;
  problem: string;
  dataset: string;
  method: string;
  insight: string;
  recommendation: string;
  updatedAt: string;
}

export type JobStatus = 'Terkirim' | 'Tes' | 'Interview' | 'Offering' | 'Ditolak';

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  appliedDate: string; // YYYY-MM-DD
  link: string;
  status: JobStatus;
  notes: string;
}

export interface DailyCommitment {
  date: string;
  shift: ShiftKey;
}

export interface AppState {
  profile: UserProfile;
  darkMode: boolean;
  effectsEnabled: boolean;
  endowedClaimed: boolean;
  labChallengeStreak: number;
  lastStreakRewardAt: number;
  unlockedTips: string[];
  dailyCommitment: DailyCommitment | null;
  sessionClosedDate: string;
  shift: ShiftKey;
  streak: number;
  lastActiveDate: string;
  streakFreeze: StreakFreezeState;
  xp: number;
  doneWeeks: Record<number, boolean>;
  doneTasks: Record<string, boolean>;
  notes: Record<number, string>;
  vocab: VocabItem[];
  mastered: Record<string, boolean>;
  reviewQuizzes: number[];
  reviewVocab: string[];
  dailyCaseDone: Record<string, DailyCaseRecord>;
  portfolios: PortfolioProject[];
  jobApps: JobApplication[];
  apiKey: string;
  model: string;
  remoteDataUrl: string;
  activityLog: Record<string, number>;
  minutesLog: Record<string, number>;
  xpLog: Record<string, number>;
  correctLog: Record<string, number>;
  dailyQuests: { date: string; done: Record<string, boolean> };
  quizAnswered: Record<number, boolean>;
  sqlSolved: Record<string, boolean>;
  excelSolved: Record<string, boolean>;
}

export function todayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function addDaysKey(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return todayKey(d);
}

export function isoWeekKey(date = new Date()): string {
  const tmp = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = tmp.getDay() || 7; // Mon=1 .. Sun=7
  tmp.setDate(tmp.getDate() + 4 - day);
  const yearStart = new Date(tmp.getFullYear(), 0, 1);
  const weekNo = Math.ceil((((tmp.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${tmp.getFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function daysBetweenKeys(fromKey: string, toKey: string): number {
  if (!fromKey || !toKey) return 0;
  const a = new Date(`${fromKey}T00:00:00`).getTime();
  const b = new Date(`${toKey}T00:00:00`).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  return Math.round((b - a) / 86400000);
}

function parseAccent(val: unknown): AccentTheme {
  if (val === 'indigo' || val === 'emerald' || val === 'amber') return val;
  return 'indigo';
}

function parseAvatar(val: unknown): AvatarId {
  if (val === 'rocket' || val === 'chart' || val === 'laptop' || val === 'star' || val === 'compass' || val === 'brain') {
    return val;
  }
  return 'rocket';
}

function defaultProfile(): UserProfile {
  return {
    name: '',
    scheduleStatus: 'kerja_shift',
    targetMonths: 4,
    targetDate: addDaysKey(SPRINT_PLANS[4].days),
    targetGoal: 'Target Siap Kerja Data Analyst',
    accent: 'indigo',
    avatar: 'rocket',
    motto: '',
    onboarded: false,
  };
}

function mergeVocabWithDefaults(rawVocab: unknown): VocabItem[] {
  if (!Array.isArray(rawVocab) || rawVocab.length === 0) return DEFAULT_VOCAB;
  const defaultKeys = new Set(DEFAULT_VOCAB.map((v) => v.w.toLowerCase()));
  const customOnly: VocabItem[] = [];
  for (const item of rawVocab as VocabItem[]) {
    if (!item || typeof item.w !== 'string') continue;
    if (!defaultKeys.has(item.w.toLowerCase())) {
      customOnly.push({
        w: item.w,
        cat: item.cat || 'Data',
        phonetic: item.phonetic,
        m: item.m || '',
        e: item.e || '',
        tip: item.tip,
      });
    }
  }
  return [...DEFAULT_VOCAB, ...customOnly];
}

function parseTargetMonths(val: unknown): TargetMonths {
  if (val === 2 || val === 3 || val === 4 || val === 6) return val;
  return 3;
}

function defaultFreeze(): StreakFreezeState {
  return {
    weekKey: isoWeekKey(),
    used: false,
    savedDates: [],
  };
}

function loadInitialState(): AppState {
  const fallbackProfile = defaultProfile();
  const fallbackFreeze = defaultFreeze();
  try {
    const raw = JSON.parse(localStorage.getItem('datapath_v2') || '{}');
    const dq = raw.dailyQuests && raw.dailyQuests.date === todayKey()
      ? raw.dailyQuests
      : { date: todayKey(), done: {} };
    const vocab: VocabItem[] = mergeVocabWithDefaults(raw.vocab);

    const rawProfile = raw.profile || {};
    const validStatus: ScheduleStatus =
      rawProfile.scheduleStatus && rawProfile.scheduleStatus in SCHEDULE_PROFILES
        ? rawProfile.scheduleStatus
        : fallbackProfile.scheduleStatus;
    const targetMonths = rawProfile.targetMonths !== undefined
      ? parseTargetMonths(rawProfile.targetMonths)
      : fallbackProfile.targetMonths;

    const profile: UserProfile = {
      name: typeof rawProfile.name === 'string' ? rawProfile.name : '',
      scheduleStatus: validStatus,
      targetMonths,
      targetDate: typeof rawProfile.targetDate === 'string' && rawProfile.targetDate
        ? rawProfile.targetDate
        : addDaysKey(SPRINT_PLANS[targetMonths].days),
      targetGoal: typeof rawProfile.targetGoal === 'string' && rawProfile.targetGoal.trim()
        ? rawProfile.targetGoal
        : fallbackProfile.targetGoal,
      accent: parseAccent(rawProfile.accent),
      avatar: parseAvatar(rawProfile.avatar),
      motto: typeof rawProfile.motto === 'string' ? rawProfile.motto : '',
      onboarded: Boolean(rawProfile.onboarded),
    };

    const currentWeek = isoWeekKey();
    const rawFreeze = raw.streakFreeze;
    const streakFreeze: StreakFreezeState =
      rawFreeze && rawFreeze.weekKey === currentWeek
        ? {
            weekKey: currentWeek,
            used: Boolean(rawFreeze.used),
            savedDates: Array.isArray(rawFreeze.savedDates) ? rawFreeze.savedDates : [],
          }
        : fallbackFreeze;

    return {
      profile,
      darkMode: Boolean(raw.darkMode),
      effectsEnabled: raw.effectsEnabled !== undefined ? Boolean(raw.effectsEnabled) : true,
      endowedClaimed: Boolean(raw.endowedClaimed || profile.onboarded),
      labChallengeStreak: typeof raw.labChallengeStreak === 'number' ? raw.labChallengeStreak : 0,
      lastStreakRewardAt: typeof raw.lastStreakRewardAt === 'number' ? raw.lastStreakRewardAt : 0,
      unlockedTips: Array.isArray(raw.unlockedTips) ? raw.unlockedTips : [],
      dailyCommitment:
        raw.dailyCommitment && typeof raw.dailyCommitment.date === 'string' && raw.dailyCommitment.shift
          ? raw.dailyCommitment
          : null,
      sessionClosedDate: typeof raw.sessionClosedDate === 'string' ? raw.sessionClosedDate : '',
      shift: raw.shift || 'pagi',
      streak: raw.streak || 0,
      lastActiveDate: typeof raw.lastActiveDate === 'string' ? raw.lastActiveDate : '',
      streakFreeze,
      xp: raw.xp || 0,
      doneWeeks: raw.doneWeeks || {},
      doneTasks: raw.doneTasks || {},
      notes: raw.notes || {},
      vocab,
      mastered: raw.mastered || {},
      reviewQuizzes: Array.isArray(raw.reviewQuizzes) ? raw.reviewQuizzes : [],
      reviewVocab: Array.isArray(raw.reviewVocab) ? raw.reviewVocab : [],
      dailyCaseDone: raw.dailyCaseDone || {},
      portfolios: Array.isArray(raw.portfolios) ? raw.portfolios : [],
      jobApps: Array.isArray(raw.jobApps) ? raw.jobApps : [],
      apiKey: raw.apiKey || '',
      model: raw.model || 'gemini-3.5-flash-lite',
      remoteDataUrl: typeof raw.remoteDataUrl === 'string' ? raw.remoteDataUrl : '',
      activityLog: raw.activityLog || {},
      minutesLog: raw.minutesLog || {},
      xpLog: raw.xpLog || {},
      correctLog: raw.correctLog || {},
      dailyQuests: dq,
      quizAnswered: raw.quizAnswered || {},
      sqlSolved: raw.sqlSolved || {},
      excelSolved: raw.excelSolved || {},
    };
  } catch {
    return {
      profile: fallbackProfile,
      darkMode: false,
      effectsEnabled: true,
      endowedClaimed: false,
      labChallengeStreak: 0,
      lastStreakRewardAt: 0,
      unlockedTips: [],
      dailyCommitment: null,
      sessionClosedDate: '',
      shift: 'pagi',
      streak: 0,
      lastActiveDate: '',
      streakFreeze: fallbackFreeze,
      xp: 0,
      doneWeeks: {},
      doneTasks: {},
      notes: {},
      vocab: DEFAULT_VOCAB,
      mastered: {},
      reviewQuizzes: [],
      reviewVocab: [],
      dailyCaseDone: {},
      portfolios: [],
      jobApps: [],
      apiKey: '',
      model: 'gemini-3.5-flash-lite',
      remoteDataUrl: '',
      activityLog: {},
      minutesLog: {},
      xpLog: {},
      correctLog: {},
      dailyQuests: { date: todayKey(), done: {} },
      quizAnswered: {},
      sqlSolved: {},
      excelSolved: {},
    };
  }
}

export function getLevel(xp: number) {
  let cur = LEVELS[0];
  let next = LEVELS[1] || null;
  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].minXp) {
      cur = LEVELS[i];
      next = LEVELS[i + 1] || null;
    }
  }
  return { cur, next };
}

function withDailyActivity(
  prev: AppState,
  opts: { xpDelta?: number; minutesDelta?: number; correctDelta?: number; activityDelta?: number }
): AppState {
  const tk = todayKey();
  const xpDelta = opts.xpDelta || 0;
  const minutesDelta = opts.minutesDelta || 0;
  const correctDelta = opts.correctDelta || 0;
  const activityDelta = opts.activityDelta ?? 1;

  // Automatically advance streak on first learning activity of a new day
  let nextStreak = prev.streak;
  if (prev.lastActiveDate !== tk) {
    const gap = prev.lastActiveDate ? daysBetweenKeys(prev.lastActiveDate, tk) : 0;
    if (!prev.lastActiveDate || gap === 1) {
      nextStreak = prev.streak + 1;
    } else if (gap > 1) {
      nextStreak = 1;
    }
  }

  return {
    ...prev,
    streak: nextStreak,
    lastActiveDate: tk,
    xp: prev.xp + xpDelta,
    activityLog: { ...prev.activityLog, [tk]: (prev.activityLog[tk] || 0) + activityDelta },
    minutesLog: minutesDelta
      ? { ...prev.minutesLog, [tk]: (prev.minutesLog[tk] || 0) + minutesDelta }
      : prev.minutesLog,
    xpLog: xpDelta
      ? { ...prev.xpLog, [tk]: (prev.xpLog[tk] || 0) + xpDelta }
      : prev.xpLog,
    correctLog: correctDelta
      ? { ...prev.correctLog, [tk]: (prev.correctLog[tk] || 0) + correctDelta }
      : prev.correctLog,
  };
}

export interface AppStateCallbacks {
  onXpGain?: (amount: number) => void;
  onTriggerSurprise?: (reason: string) => void;
  onDailyComplete?: () => void;
}

export function useAppState(notify: (msg: string) => void, callbacks?: AppStateCallbacks) {
  const onXpGain = callbacks?.onXpGain;
  const onTriggerSurprise = callbacks?.onTriggerSurprise;
  const onDailyComplete = callbacks?.onDailyComplete;
  const [state, setState] = useState<AppState>(loadInitialState);
  const freezeCheckedRef = useRef(false);

  useEffect(() => {
    localStorage.setItem('datapath_v2', JSON.stringify(state));
  }, [state]);

  // Automatic Streak Freeze check on app launch (1x per week saves a 1-day absence)
  useEffect(() => {
    if (freezeCheckedRef.current) return;
    freezeCheckedRef.current = true;

    const tk = todayKey();
    const currentWeek = isoWeekKey();

    setState((prev) => {
      const freeze: StreakFreezeState =
        prev.streakFreeze.weekKey === currentWeek
          ? prev.streakFreeze
          : { weekKey: currentWeek, used: false, savedDates: [] };

      if (prev.streak <= 0 || !prev.lastActiveDate) {
        return freeze !== prev.streakFreeze ? { ...prev, streakFreeze: freeze } : prev;
      }

      const gap = daysBetweenKeys(prev.lastActiveDate, tk);
      if (gap === 2) {
        const yesterday = addDaysKey(-1);
        if (!freeze.used) {
          notify(`Streak Freeze menyelamatkan streak ${prev.streak} harimu!`);
          return {
            ...prev,
            lastActiveDate: yesterday,
            streakFreeze: {
              weekKey: currentWeek,
              used: true,
              savedDates: [...freeze.savedDates, yesterday],
            },
          };
        }
        notify('Streak terputus — Streak Freeze minggu ini sudah terpakai.');
        return { ...prev, streak: 0, streakFreeze: freeze };
      }

      if (gap > 2) {
        return { ...prev, streak: 0, streakFreeze: freeze };
      }

      return freeze !== prev.streakFreeze ? { ...prev, streakFreeze: freeze } : prev;
    });
  }, [notify]);

  // Trigger Variable Reward Surprise Card on every 3-day streak milestone (3, 6, 9, ...)
  useEffect(() => {
    if (state.streak >= 3 && state.streak % 3 === 0 && state.streak > state.lastStreakRewardAt) {
      const milestone = state.streak;
      setState((prev) => ({ ...prev, lastStreakRewardAt: milestone }));
      onTriggerSurprise?.(`Streak ${milestone} Hari Tercapai!`);
    }
  }, [state.streak, state.lastStreakRewardAt, onTriggerSurprise]);

  const roadmapConfig = useMemo(
    () => getRoadmapConfig(state.profile.targetMonths),
    [state.profile.targetMonths]
  );

  const taskPrefix = state.profile.targetMonths === 3 ? '' : `m${state.profile.targetMonths}_`;

  const getTaskKey = useCallback(
    (weekId: number, idx: number) => `${taskPrefix}w${weekId}_${idx}`,
    [taskPrefix]
  );

  const isTaskDone = useCallback(
    (weekId: number, idx: number) =>
      Boolean(state.doneTasks[getTaskKey(weekId, idx)]) ||
      (state.profile.targetMonths === 3 && Boolean(state.doneWeeks[weekId])),
    [state.doneTasks, state.doneWeeks, state.profile.targetMonths, getTaskKey]
  );

  const isWeekDone = useCallback(
    (w: WeekItem) =>
      (state.profile.targetMonths === 3 && Boolean(state.doneWeeks[w.id])) ||
      w.tasks.every((_, i) => Boolean(state.doneTasks[getTaskKey(w.id, i)])),
    [state.doneWeeks, state.doneTasks, state.profile.targetMonths, getTaskKey]
  );

  const weekDoneCount = useCallback(
    (w: WeekItem) =>
      state.profile.targetMonths === 3 && state.doneWeeks[w.id]
        ? w.tasks.length
        : w.tasks.filter((_, i) => Boolean(state.doneTasks[getTaskKey(w.id, i)])).length,
    [state.doneWeeks, state.doneTasks, state.profile.targetMonths, getTaskKey]
  );

  const activeWeek =
    roadmapConfig.weeks.find((w) => !isWeekDone(w)) ||
    roadmapConfig.weeks[roadmapConfig.weeks.length - 1];

  const addXp = useCallback(
    (amount: number, reason?: string, minutesDelta = 0, correctDelta = 0) => {
      if (amount > 0) onXpGain?.(amount);
      setState((prev) => {
        const prevLv = getLevel(prev.xp).cur.lv;
        const nextXp = prev.xp + amount;
        const nextLv = getLevel(nextXp).cur;
        if (nextLv.lv > prevLv) {
          playChime();
          hapticSuccess();
          fireConfetti('big');
          notify(`Naik Level ${nextLv.lv}: ${nextLv.title}!`);
        } else if (reason) {
          notify(`+${amount} XP · ${reason}`);
        }
        return withDailyActivity(prev, {
          xpDelta: amount,
          minutesDelta,
          correctDelta,
          activityDelta: 1,
        });
      });
    },
    [notify, onXpGain]
  );

  const markQuest = useCallback(
    (questId: string) => {
      let earnedBonus = 0;
      let justFinishedAllDaily = false;
      setState((prev) => {
        const tk = todayKey();
        const dq = prev.dailyQuests.date === tk ? prev.dailyQuests : { date: tk, done: {} };
        if (dq.done[questId]) return prev;
        const q = DAILY_QUESTS.find((x) => x.id === questId);
        const bonus = q ? q.xp : 0;
        earnedBonus = bonus;
        const nextDone = { ...dq.done, [questId]: true };
        const allDoneNow = DAILY_QUESTS.every((item) => Boolean(nextDone[item.id]));
        if (allDoneNow && prev.sessionClosedDate !== tk) {
          justFinishedAllDaily = true;
        }
        notify(`+${bonus} XP · Target harian selesai`);
        const updated = withDailyActivity(prev, { xpDelta: bonus, activityDelta: 1 });
        return {
          ...updated,
          sessionClosedDate: justFinishedAllDaily ? tk : prev.sessionClosedDate,
          dailyQuests: { date: tk, done: nextDone },
        };
      });
      if (earnedBonus > 0) {
        onXpGain?.(earnedBonus);
        hapticSuccess();
        fireConfetti(justFinishedAllDaily ? 'big' : 'small');
      }
      if (justFinishedAllDaily) {
        window.setTimeout(() => onDailyComplete?.(), 550);
      }
    },
    [notify, onXpGain, onDailyComplete]
  );

  const toggleTask = useCallback(
    (weekId: number, idx: number) => {
      const key = getTaskKey(weekId, idx);
      const w = roadmapConfig.weeks.find((x) => x.id === weekId);
      if (!w) return;
      let justCompletedTask = false;
      let justCompletedWeek = false;

      setState((prev) => {
        const nextDoneTasks = { ...prev.doneTasks };
        const nextDoneWeeks = { ...prev.doneWeeks };
        if (prev.profile.targetMonths === 3 && nextDoneWeeks[weekId]) {
          w.tasks.forEach((_, i) => { nextDoneTasks[getTaskKey(weekId, i)] = true; });
          delete nextDoneWeeks[weekId];
        }
        const was = Boolean(nextDoneTasks[key]);
        nextDoneTasks[key] = !was;
        if (!was) {
          justCompletedTask = true;
          if (w.tasks.every((_, i) => Boolean(nextDoneTasks[getTaskKey(weekId, i)]))) {
            justCompletedWeek = true;
          }
        }
        return { ...prev, doneTasks: nextDoneTasks, doneWeeks: nextDoneWeeks };
      });

      if (justCompletedTask) {
        hapticSuccess();
        addXp(20, 'Langkah selesai', 10, 0);
        markQuest('q_step');
      }
      if (justCompletedWeek) {
        playChime();
        addXp(50, `Minggu ${weekId} tuntas!`, 15, 0);
      }
    },
    [addXp, markQuest, roadmapConfig.weeks, getTaskKey]
  );

  const saveProfile = useCallback(
    (patch: Partial<UserProfile>, nextShift?: ShiftKey) => {
      let grantedEndowed = false;
      setState((prev) => {
        const merged: UserProfile = {
          ...prev.profile,
          ...patch,
          name: (patch.name ?? prev.profile.name).trim(),
          motto: (patch.motto ?? prev.profile.motto).trim(),
          targetGoal: (patch.targetGoal ?? prev.profile.targetGoal).trim() || 'Target Siap Kerja Data Analyst',
          accent: patch.accent ?? prev.profile.accent,
          avatar: patch.avatar ?? prev.profile.avatar,
          onboarded: true,
        };
        if (!prev.endowedClaimed) {
          grantedEndowed = true;
          const boosted = withDailyActivity(
            { ...prev, profile: merged, shift: nextShift || prev.shift, endowedClaimed: true },
            { xpDelta: 25, minutesDelta: 5, activityDelta: 1 }
          );
          return boosted;
        }
        return {
          ...prev,
          profile: merged,
          shift: nextShift || prev.shift,
        };
      });
      if (grantedEndowed) {
        onXpGain?.(25);
        hapticSuccess();
        playChime();
        fireConfetti('big');
        notify('Langkah Awal Selesai (+10%) · Bonus +25 XP!');
      } else {
        const displayName = patch.name?.trim();
        notify(displayName ? `Profil ${displayName} tersimpan` : 'Profil belajar tersimpan');
      }
    },
    [notify, onXpGain]
  );

  const commitTodayShift = useCallback(
    (shift: ShiftKey) => {
      const tk = todayKey();
      setState((prev) => ({
        ...prev,
        shift,
        dailyCommitment: { date: tk, shift },
      }));
      hapticSuccess();
      const msg = COMMITMENT_MESSAGES[shift]?.message || 'Komitmen jadwal belajar hari ini tersimpan!';
      notify(msg);
    },
    [notify]
  );

  const claimSurpriseReward = useCallback(
    (reward: SurpriseReward) => {
      if (reward.type === 'xp') {
        hapticSuccess();
        playChime();
        fireConfetti('big');
        addXp(reward.amount, 'Hadiah Kartu Kejutan!', 0, 0);
      } else {
        hapticSuccess();
        playChime();
        fireConfetti('small');
        setState((prev) => ({
          ...prev,
          unlockedTips: prev.unlockedTips.includes(reward.tip.id)
            ? prev.unlockedTips
            : [reward.tip.id, ...prev.unlockedTips],
        }));
        notify('Tips Rahasia Interview tersimpan ke koleksi!');
      }
    },
    [addXp, notify]
  );

  const toggleDarkMode = useCallback(() => {
    setState((prev) => {
      const next = !prev.darkMode;
      notify(next ? 'Tema Gelap aktif' : 'Tema Terang aktif');
      return { ...prev, darkMode: next };
    });
  }, [notify]);

  const toggleEffects = useCallback(() => {
    setState((prev) => {
      const next = !prev.effectsEnabled;
      notify(next ? 'Efek Animasi & Getar diaktifkan' : 'Mode Hemat Animasi aktif');
      return { ...prev, effectsEnabled: next };
    });
  }, [notify]);

  const setShift = useCallback((shift: ShiftKey) => {
    setState((prev) => ({ ...prev, shift }));
  }, []);

  const saveNote = useCallback((weekId: number, text: string) => {
    setState((prev) => ({ ...prev, notes: { ...prev.notes, [weekId]: text } }));
    notify('Catatan tersimpan');
  }, [notify]);

  const finishFocusSession = useCallback((studiedMinutes = 25) => {
    hapticSuccess();
    playChime();
    fireConfetti('big');
    onXpGain?.(30);
    setState((prev) => {
      const updated = withDailyActivity(prev, {
        xpDelta: 30,
        minutesDelta: Math.max(5, Math.round(studiedMinutes)),
        activityDelta: 2,
      });
      notify(`+30 XP · ${Math.max(5, Math.round(studiedMinutes))} mnt fokus · Streak ${updated.streak} hr!`);
      return updated;
    });
  }, [notify, onXpGain]);

  const markQuizWrong = useCallback((idx: number) => {
    setState((prev) => {
      if (prev.reviewQuizzes.includes(idx)) return prev;
      return {
        ...prev,
        reviewQuizzes: [...prev.reviewQuizzes, idx],
      };
    });
    notify('Masuk daftar "Perlu Diulang"');
  }, [notify]);

  const markQuizCorrect = useCallback((idx: number) => {
    let firstTime = false;
    let clearedReview = false;
    setState((prev) => {
      if (!prev.quizAnswered[idx]) firstTime = true;
      if (prev.reviewQuizzes.includes(idx)) clearedReview = true;
      return {
        ...prev,
        quizAnswered: { ...prev.quizAnswered, [idx]: true },
        reviewQuizzes: prev.reviewQuizzes.filter((x) => x !== idx),
      };
    });
    if (firstTime) {
      addXp(25, clearedReview ? 'Soal diulang & benar!' : 'Jawaban kuis benar', 5, 1);
    } else if (clearedReview) {
      addXp(10, 'Soal "Perlu Diulang" tuntas!', 3, 1);
    } else {
      setState((prev) => withDailyActivity(prev, { minutesDelta: 3, correctDelta: 1, activityDelta: 1 }));
    }
    markQuest('q_quiz');
  }, [addXp, markQuest]);

  const markSqlSolved = useCallback((challengeId: string, xp: number) => {
    let firstTime = false;
    let triggerSurprise = false;
    setState((prev) => {
      if (prev.sqlSolved[challengeId]) return prev;
      firstTime = true;
      const nextCount = prev.labChallengeStreak + 1;
      if (nextCount % 3 === 0) triggerSurprise = true;
      return {
        ...prev,
        sqlSolved: { ...prev.sqlSolved, [challengeId]: true },
        labChallengeStreak: nextCount,
      };
    });
    if (firstTime) {
      hapticSuccess();
      fireConfetti('small');
      addXp(xp, 'Tantangan SQL tuntas', 8, 1);
      if (triggerSurprise) {
        window.setTimeout(() => onTriggerSurprise?.('3 Tantangan Lab Tuntas Berturut-turut!'), 650);
      }
    } else {
      hapticSuccess();
      setState((prev) => withDailyActivity(prev, { minutesDelta: 3, correctDelta: 1, activityDelta: 1 }));
      notify('Jawaban SQL tepat!');
    }
    markQuest('q_quiz');
  }, [addXp, markQuest, notify, onTriggerSurprise]);

  const markExcelSolved = useCallback((exerciseId: string, xp: number) => {
    let firstTime = false;
    let triggerSurprise = false;
    setState((prev) => {
      if (prev.excelSolved[exerciseId]) return prev;
      firstTime = true;
      const nextCount = prev.labChallengeStreak + 1;
      if (nextCount % 3 === 0) triggerSurprise = true;
      return {
        ...prev,
        excelSolved: { ...prev.excelSolved, [exerciseId]: true },
        labChallengeStreak: nextCount,
      };
    });
    if (firstTime) {
      hapticSuccess();
      fireConfetti('small');
      addXp(xp, 'Latihan Excel tuntas', 5, 1);
      if (triggerSurprise) {
        window.setTimeout(() => onTriggerSurprise?.('3 Tantangan Lab Tuntas Berturut-turut!'), 650);
      }
    } else {
      hapticSuccess();
      setState((prev) => withDailyActivity(prev, { minutesDelta: 3, correctDelta: 1, activityDelta: 1 }));
      notify('Rumus Excel tepat!');
    }
    markQuest('q_quiz');
  }, [addXp, markQuest, notify, onTriggerSurprise]);

  const answerDailyCase = useCallback((dateKey: string, picked: number, correct: boolean) => {
    let firstTime = false;
    setState((prev) => {
      if (prev.dailyCaseDone[dateKey]) return prev;
      firstTime = true;
      return {
        ...prev,
        dailyCaseDone: { ...prev.dailyCaseDone, [dateKey]: { picked, correct } },
      };
    });
    if (firstTime) {
      if (correct) {
        playChime();
        hapticSuccess();
        addXp(25, 'Mini-Study Case tepat!', 5, 1);
      } else {
        addXp(10, 'Selesai bedah studi kasus', 5, 0);
      }
    }
  }, [addXp]);

  const toggleMastered = useCallback((word: string) => {
    let becameMastered = false;
    setState((prev) => {
      const was = Boolean(prev.mastered[word]);
      if (!was) becameMastered = true;
      const nextReview = !was
        ? prev.reviewVocab.filter((w) => w !== word)
        : prev.reviewVocab.includes(word)
          ? prev.reviewVocab
          : [...prev.reviewVocab, word];
      return {
        ...prev,
        mastered: { ...prev.mastered, [word]: !was },
        reviewVocab: nextReview,
      };
    });
    if (becameMastered) {
      hapticSuccess();
      addXp(10, `Hafal "${word}"`, 2, 1);
      markQuest('q_vocab');
    } else {
      notify(`"${word}" masuk daftar Perlu Diulang`);
    }
  }, [addXp, markQuest, notify]);

  const markVocabReview = useCallback((word: string) => {
    setState((prev) => {
      const already = prev.reviewVocab.includes(word);
      return {
        ...prev,
        mastered: { ...prev.mastered, [word]: false },
        reviewVocab: already ? prev.reviewVocab : [...prev.reviewVocab, word],
      };
    });
    notify(`"${word}" ditandai Perlu Diulang`);
  }, [notify]);

  const markEnglishQuizResult = useCallback((word: string, correct: boolean) => {
    if (correct) {
      setState((prev) => ({
        ...prev,
        reviewVocab: prev.reviewVocab.filter((w) => w !== word),
      }));
      addXp(10, `Kuis Inggris benar: "${word}"`, 2, 1);
      markQuest('q_vocab');
    } else {
      setState((prev) => ({
        ...prev,
        mastered: { ...prev.mastered, [word]: false },
        reviewVocab: prev.reviewVocab.includes(word) ? prev.reviewVocab : [...prev.reviewVocab, word],
      }));
      notify(`"${word}" masuk daftar Perlu Diulang`);
    }
  }, [addXp, markQuest, notify]);

  const addVocab = useCallback((item: VocabItem) => {
    setState((prev) => ({ ...prev, vocab: [...prev.vocab, item] }));
    addXp(10, `Kosakata "${item.w}" disimpan`, 2, 0);
  }, [addXp]);

  const savePortfolio = useCallback((project: Omit<PortfolioProject, 'id' | 'updatedAt'>, existingId?: string) => {
    const nowIso = new Date().toISOString();
    let isNew = false;
    setState((prev) => {
      if (existingId) {
        return {
          ...prev,
          portfolios: prev.portfolios.map((p) =>
            p.id === existingId ? { ...project, id: existingId, updatedAt: nowIso } : p
          ),
        };
      }
      isNew = true;
      const newItem: PortfolioProject = {
        ...project,
        id: `pf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        updatedAt: nowIso,
      };
      return { ...prev, portfolios: [newItem, ...prev.portfolios] };
    });
    if (isNew) {
      hapticSuccess();
      addXp(30, 'Proyek portofolio tersimpan', 10, 0);
    } else {
      notify('Proyek portofolio diperbarui');
    }
  }, [addXp, notify]);

  const deletePortfolio = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      portfolios: prev.portfolios.filter((p) => p.id !== id),
    }));
    notify('Proyek portofolio dihapus');
  }, [notify]);

  const addJobApp = useCallback((job: Omit<JobApplication, 'id'>) => {
    const newJob: JobApplication = {
      ...job,
      id: `job_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    };
    setState((prev) => ({
      ...prev,
      jobApps: [newJob, ...prev.jobApps],
    }));
    hapticSuccess();
    addXp(15, `Lamaran ${job.company} dicatat`, 5, 0);
  }, [addXp]);

  const updateJobStatus = useCallback((id: string, status: JobStatus) => {
    setState((prev) => ({
      ...prev,
      jobApps: prev.jobApps.map((j) => (j.id === id ? { ...j, status } : j)),
    }));
    notify(`Status diubah ke ${status}`);
  }, [notify]);

  const updateJobNotes = useCallback((id: string, notes: string) => {
    setState((prev) => ({
      ...prev,
      jobApps: prev.jobApps.map((j) => (j.id === id ? { ...j, notes } : j)),
    }));
    notify('Catatan lamaran tersimpan');
  }, [notify]);

  const deleteJobApp = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      jobApps: prev.jobApps.filter((j) => j.id !== id),
    }));
    notify('Data lamaran dihapus');
  }, [notify]);

  const saveApiSettings = useCallback((apiKey: string, model: string) => {
    setState((prev) => ({ ...prev, apiKey: apiKey.trim(), model: model.trim() || 'gemini-3.5-flash-lite' }));
    notify(apiKey.trim() ? 'API Key tersimpan' : 'API Key dihapus');
  }, [notify]);

  const saveRemoteDataUrl = useCallback((url: string) => {
    const clean = url.trim().replace(/\/+$/, '');
    setState((prev) => ({ ...prev, remoteDataUrl: clean }));
    notify(clean ? 'URL Remote JSON tersimpan' : 'Kembali ke data lokal offline');
  }, [notify]);

  const importState = useCallback((parsed: Partial<AppState>) => {
    if (!parsed || typeof parsed !== 'object') {
      notify('File backup tidak valid');
      return;
    }
    setState((prev) => {
      const rawP = parsed.profile || prev.profile;
      const validSchedule: ScheduleStatus =
        rawP.scheduleStatus && rawP.scheduleStatus in SCHEDULE_PROFILES
          ? rawP.scheduleStatus
          : prev.profile.scheduleStatus;
      const targetMonths =
        rawP.targetMonths !== undefined
          ? parseTargetMonths(rawP.targetMonths)
          : prev.profile.targetMonths;

      const restoredFreeze: StreakFreezeState =
        parsed.streakFreeze && typeof parsed.streakFreeze === 'object'
          ? {
              weekKey:
                typeof parsed.streakFreeze.weekKey === 'string' && parsed.streakFreeze.weekKey
                  ? parsed.streakFreeze.weekKey
                  : isoWeekKey(),
              used: Boolean(parsed.streakFreeze.used),
              savedDates: Array.isArray(parsed.streakFreeze.savedDates)
                ? parsed.streakFreeze.savedDates
                : [],
            }
          : prev.streakFreeze;

      return {
        ...prev,
        profile: {
          name: typeof rawP.name === 'string' ? rawP.name : prev.profile.name,
          scheduleStatus: validSchedule,
          targetMonths,
          targetDate:
            typeof rawP.targetDate === 'string' && rawP.targetDate
              ? rawP.targetDate
              : addDaysKey(SPRINT_PLANS[targetMonths].days),
          targetGoal:
            typeof rawP.targetGoal === 'string' && rawP.targetGoal.trim()
              ? rawP.targetGoal
              : prev.profile.targetGoal,
          accent: rawP.accent ? parseAccent(rawP.accent) : prev.profile.accent,
          avatar: rawP.avatar ? parseAvatar(rawP.avatar) : prev.profile.avatar,
          motto: typeof rawP.motto === 'string' ? rawP.motto : prev.profile.motto,
          onboarded: true,
        },
        darkMode: typeof parsed.darkMode === 'boolean' ? parsed.darkMode : prev.darkMode,
        effectsEnabled: typeof parsed.effectsEnabled === 'boolean' ? parsed.effectsEnabled : prev.effectsEnabled,
        endowedClaimed: typeof parsed.endowedClaimed === 'boolean' ? parsed.endowedClaimed : true,
        labChallengeStreak:
          typeof parsed.labChallengeStreak === 'number' && Number.isFinite(parsed.labChallengeStreak)
            ? parsed.labChallengeStreak
            : prev.labChallengeStreak,
        lastStreakRewardAt:
          typeof parsed.lastStreakRewardAt === 'number' && Number.isFinite(parsed.lastStreakRewardAt)
            ? parsed.lastStreakRewardAt
            : prev.lastStreakRewardAt,
        unlockedTips: Array.isArray(parsed.unlockedTips) ? parsed.unlockedTips : prev.unlockedTips,
        dailyCommitment:
          parsed.dailyCommitment && typeof parsed.dailyCommitment.date === 'string' && parsed.dailyCommitment.shift
            ? parsed.dailyCommitment
            : prev.dailyCommitment,
        sessionClosedDate: typeof parsed.sessionClosedDate === 'string' ? parsed.sessionClosedDate : prev.sessionClosedDate,
        shift: parsed.shift || prev.shift,
        streak: typeof parsed.streak === 'number' && Number.isFinite(parsed.streak) ? parsed.streak : prev.streak,
        lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : prev.lastActiveDate,
        streakFreeze: restoredFreeze,
        xp: typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) ? parsed.xp : prev.xp,
        doneWeeks: parsed.doneWeeks && typeof parsed.doneWeeks === 'object' ? parsed.doneWeeks : prev.doneWeeks,
        doneTasks: parsed.doneTasks && typeof parsed.doneTasks === 'object' ? parsed.doneTasks : prev.doneTasks,
        notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : prev.notes,
        vocab: parsed.vocab ? mergeVocabWithDefaults(parsed.vocab) : prev.vocab,
        mastered: parsed.mastered && typeof parsed.mastered === 'object' ? parsed.mastered : prev.mastered,
        reviewQuizzes: Array.isArray(parsed.reviewQuizzes) ? parsed.reviewQuizzes : prev.reviewQuizzes,
        reviewVocab: Array.isArray(parsed.reviewVocab) ? parsed.reviewVocab : prev.reviewVocab,
        dailyCaseDone: parsed.dailyCaseDone && typeof parsed.dailyCaseDone === 'object' ? parsed.dailyCaseDone : prev.dailyCaseDone,
        portfolios: Array.isArray(parsed.portfolios) ? parsed.portfolios : prev.portfolios,
        jobApps: Array.isArray(parsed.jobApps) ? parsed.jobApps : prev.jobApps,
        model: typeof parsed.model === 'string' && parsed.model.trim() ? parsed.model : prev.model,
        remoteDataUrl: typeof parsed.remoteDataUrl === 'string' ? parsed.remoteDataUrl : prev.remoteDataUrl,
        activityLog: parsed.activityLog && typeof parsed.activityLog === 'object' ? parsed.activityLog : prev.activityLog,
        minutesLog: parsed.minutesLog && typeof parsed.minutesLog === 'object' ? parsed.minutesLog : prev.minutesLog,
        xpLog: parsed.xpLog && typeof parsed.xpLog === 'object' ? parsed.xpLog : prev.xpLog,
        correctLog: parsed.correctLog && typeof parsed.correctLog === 'object' ? parsed.correctLog : prev.correctLog,
        dailyQuests:
          parsed.dailyQuests && typeof parsed.dailyQuests === 'object' && parsed.dailyQuests.done
            ? parsed.dailyQuests
            : prev.dailyQuests,
        quizAnswered: parsed.quizAnswered && typeof parsed.quizAnswered === 'object' ? parsed.quizAnswered : prev.quizAnswered,
        sqlSolved: parsed.sqlSolved && typeof parsed.sqlSolved === 'object' ? parsed.sqlSolved : prev.sqlSolved,
        excelSolved: parsed.excelSolved && typeof parsed.excelSolved === 'object' ? parsed.excelSolved : prev.excelSolved,
        apiKey: prev.apiKey,
      };
    });
    notify('100% progres & profil berhasil dipulihkan');
  }, [notify]);

  return {
    state,
    roadmapWeeks: roadmapConfig.weeks,
    roadmapPhases: roadmapConfig.phases,
    sprintPlan: roadmapConfig.plan,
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
  };
}
