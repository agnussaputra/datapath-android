import { useState, useEffect, useCallback } from 'react';
import {
  DEFAULT_VOCAB,
  DAILY_QUESTS,
  LEVELS,
  ROADMAP,
  ShiftKey,
  VocabItem,
  WeekItem,
} from '../data/curriculum';
import { hapticSuccess, playChime } from '../utils/native';

export interface AppState {
  shift: ShiftKey;
  streak: number;
  xp: number;
  doneWeeks: Record<number, boolean>;
  doneTasks: Record<string, boolean>;
  notes: Record<number, string>;
  vocab: VocabItem[];
  mastered: Record<string, boolean>;
  apiKey: string;
  model: string;
  activityLog: Record<string, number>;
  dailyQuests: { date: string; done: Record<string, boolean> };
  quizAnswered: Record<number, boolean>;
}

export function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function loadInitialState(): AppState {
  try {
    const raw = JSON.parse(localStorage.getItem('datapath_v2') || '{}');
    const dq = raw.dailyQuests && raw.dailyQuests.date === todayKey()
      ? raw.dailyQuests
      : { date: todayKey(), done: {} };
    const vocab: VocabItem[] = Array.isArray(raw.vocab) && raw.vocab.length >= 12
      ? raw.vocab.map((v: VocabItem) => ({ ...v, cat: v.cat || 'Data' }))
      : DEFAULT_VOCAB;

    return {
      shift: raw.shift || 'pagi',
      streak: raw.streak || 0,
      xp: raw.xp || 0,
      doneWeeks: raw.doneWeeks || {},
      doneTasks: raw.doneTasks || {},
      notes: raw.notes || {},
      vocab,
      mastered: raw.mastered || {},
      apiKey: raw.apiKey || '',
      model: raw.model || 'gemini-3.5-flash-lite',
      activityLog: raw.activityLog || {},
      dailyQuests: dq,
      quizAnswered: raw.quizAnswered || {},
    };
  } catch {
    return {
      shift: 'pagi',
      streak: 0,
      xp: 0,
      doneWeeks: {},
      doneTasks: {},
      notes: {},
      vocab: DEFAULT_VOCAB,
      mastered: {},
      apiKey: '',
      model: 'gemini-3.5-flash-lite',
      activityLog: {},
      dailyQuests: { date: todayKey(), done: {} },
      quizAnswered: {},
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

export function useAppState(notify: (msg: string) => void) {
  const [state, setState] = useState<AppState>(loadInitialState);

  useEffect(() => {
    localStorage.setItem('datapath_v2', JSON.stringify(state));
  }, [state]);

  const isWeekDone = useCallback(
    (w: WeekItem) => Boolean(state.doneWeeks[w.id]) || w.tasks.every((_, i) => Boolean(state.doneTasks[`w${w.id}_${i}`])),
    [state.doneWeeks, state.doneTasks]
  );

  const weekDoneCount = useCallback(
    (w: WeekItem) => (state.doneWeeks[w.id] ? w.tasks.length : w.tasks.filter((_, i) => Boolean(state.doneTasks[`w${w.id}_${i}`])).length),
    [state.doneWeeks, state.doneTasks]
  );

  const activeWeek = ROADMAP.find((w) => !isWeekDone(w)) || ROADMAP[ROADMAP.length - 1];

  const addXp = useCallback(
    (amount: number, reason?: string) => {
      setState((prev) => {
        const prevLv = getLevel(prev.xp).cur.lv;
        const nextXp = prev.xp + amount;
        const nextLv = getLevel(nextXp).cur;
        const tk = todayKey();
        if (nextLv.lv > prevLv) {
          playChime();
          hapticSuccess();
          notify(`Naik Level ${nextLv.lv}: ${nextLv.title}!`);
        } else if (reason) {
          notify(`+${amount} XP · ${reason}`);
        }
        return {
          ...prev,
          xp: nextXp,
          activityLog: { ...prev.activityLog, [tk]: (prev.activityLog[tk] || 0) + 1 },
        };
      });
    },
    [notify]
  );

  const markQuest = useCallback(
    (questId: string) => {
      setState((prev) => {
        const tk = todayKey();
        const dq = prev.dailyQuests.date === tk ? prev.dailyQuests : { date: tk, done: {} };
        if (dq.done[questId]) return prev;
        const q = DAILY_QUESTS.find((x) => x.id === questId);
        const bonus = q ? q.xp : 0;
        notify(`+${bonus} XP · Target harian selesai`);
        return {
          ...prev,
          xp: prev.xp + bonus,
          dailyQuests: { date: tk, done: { ...dq.done, [questId]: true } },
          activityLog: { ...prev.activityLog, [tk]: (prev.activityLog[tk] || 0) + 1 },
        };
      });
    },
    [notify]
  );

  const toggleTask = useCallback(
    (weekId: number, idx: number) => {
      const key = `w${weekId}_${idx}`;
      const w = ROADMAP.find((x) => x.id === weekId);
      if (!w) return;
      let justCompletedTask = false;
      let justCompletedWeek = false;

      setState((prev) => {
        const nextDoneTasks = { ...prev.doneTasks };
        const nextDoneWeeks = { ...prev.doneWeeks };
        if (nextDoneWeeks[weekId]) {
          w.tasks.forEach((_, i) => { nextDoneTasks[`w${weekId}_${i}`] = true; });
          delete nextDoneWeeks[weekId];
        }
        const was = Boolean(nextDoneTasks[key]);
        nextDoneTasks[key] = !was;
        if (!was) {
          justCompletedTask = true;
          if (w.tasks.every((_, i) => Boolean(nextDoneTasks[`w${weekId}_${i}`]))) {
            justCompletedWeek = true;
          }
        }
        return { ...prev, doneTasks: nextDoneTasks, doneWeeks: nextDoneWeeks };
      });

      if (justCompletedTask) {
        hapticSuccess();
        addXp(20, 'Langkah selesai');
        markQuest('q_step');
      }
      if (justCompletedWeek) {
        playChime();
        addXp(50, `Minggu ${weekId} tuntas!`);
      }
    },
    [addXp, markQuest]
  );

  const setShift = useCallback((shift: ShiftKey) => {
    setState((prev) => ({ ...prev, shift }));
  }, []);

  const saveNote = useCallback((weekId: number, text: string) => {
    setState((prev) => ({ ...prev, notes: { ...prev.notes, [weekId]: text } }));
    notify('Catatan tersimpan');
  }, [notify]);

  const finishFocusSession = useCallback(() => {
    hapticSuccess();
    playChime();
    setState((prev) => {
      const tk = todayKey();
      const nextStreak = prev.streak + 1;
      notify(`+30 XP · Streak ${nextStreak} hari!`);
      return {
        ...prev,
        streak: nextStreak,
        xp: prev.xp + 30,
        activityLog: { ...prev.activityLog, [tk]: (prev.activityLog[tk] || 0) + 2 },
      };
    });
  }, [notify]);

  const markQuizCorrect = useCallback((idx: number) => {
    let firstTime = false;
    setState((prev) => {
      if (prev.quizAnswered[idx]) return prev;
      firstTime = true;
      return { ...prev, quizAnswered: { ...prev.quizAnswered, [idx]: true } };
    });
    if (firstTime) addXp(25, 'Jawaban kuis benar');
    markQuest('q_quiz');
  }, [addXp, markQuest]);

  const toggleMastered = useCallback((word: string) => {
    let becameMastered = false;
    setState((prev) => {
      const was = Boolean(prev.mastered[word]);
      if (!was) becameMastered = true;
      return { ...prev, mastered: { ...prev.mastered, [word]: !was } };
    });
    if (becameMastered) {
      hapticSuccess();
      addXp(10, `Hafal "${word}"`);
      markQuest('q_vocab');
    } else {
      notify('Status hafal dibatalkan');
    }
  }, [addXp, markQuest, notify]);

  const addVocab = useCallback((item: VocabItem) => {
    setState((prev) => ({ ...prev, vocab: [...prev.vocab, item] }));
    addXp(10, `Kosakata "${item.w}" disimpan`);
  }, [addXp]);

  const saveApiSettings = useCallback((apiKey: string, model: string) => {
    setState((prev) => ({ ...prev, apiKey: apiKey.trim(), model: model.trim() || 'gemini-3.5-flash-lite' }));
    notify(apiKey.trim() ? 'API Key tersimpan' : 'API Key dihapus');
  }, [notify]);

  const importState = useCallback((parsed: Partial<AppState>) => {
    setState((prev) => ({ ...prev, ...parsed, apiKey: prev.apiKey }));
    notify('Progres berhasil dipulihkan');
  }, [notify]);

  return {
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
  };
}
