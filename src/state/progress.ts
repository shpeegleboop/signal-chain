import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DawId } from '@/content/types';

export interface StudioLogEntry {
  id: string;
  date: string;
  title: string;
  notes: string;
}

interface ProgressState {
  /** lessonId → completion timestamp */
  completed: Record<string, number>;
  xp: number;
  /** quiz key → correct? */
  quiz: Record<string, boolean>;
  /** checklist key → checked item indexes */
  checklists: Record<string, number[]>;
  daw: DawId;
  /** last day (YYYY-MM-DD) the user did ear training, and streak length */
  earStreak: { last: string; days: number; best: number };
  earStats: Record<string, { right: number; total: number }>;
  log: StudioLogEntry[];
  /** free-form per-widget saved data (high scores etc.) */
  widgetData: Record<string, unknown>;

  completeLesson: (id: string, xp: number) => void;
  answerQuiz: (key: string, correct: boolean, xp?: number) => void;
  toggleCheck: (key: string, index: number) => void;
  setDaw: (d: DawId) => void;
  addXp: (n: number) => void;
  recordEar: (drill: string, correct: boolean) => void;
  addLog: (e: Omit<StudioLogEntry, 'id' | 'date'>) => void;
  removeLog: (id: string) => void;
  setWidgetData: (key: string, v: unknown) => void;
  reset: () => void;
}

const today = () => new Date().toISOString().slice(0, 10);

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      completed: {},
      xp: 0,
      quiz: {},
      checklists: {},
      daw: 'bandlab',
      earStreak: { last: '', days: 0, best: 0 },
      earStats: {},
      log: [],
      widgetData: {},

      completeLesson: (id, xp) => {
        if (get().completed[id]) return;
        set((s) => ({ completed: { ...s.completed, [id]: Date.now() }, xp: s.xp + xp }));
      },
      answerQuiz: (key, correct, xp = 5) => {
        const prev = get().quiz[key];
        set((s) => ({ quiz: { ...s.quiz, [key]: correct }, xp: s.xp + (correct && prev === undefined ? xp : 0) }));
      },
      toggleCheck: (key, index) =>
        set((s) => {
          const cur = s.checklists[key] ?? [];
          const next = cur.includes(index) ? cur.filter((i) => i !== index) : [...cur, index];
          return { checklists: { ...s.checklists, [key]: next } };
        }),
      setDaw: (daw) => set({ daw }),
      addXp: (n) => set((s) => ({ xp: s.xp + n })),
      recordEar: (drill, correct) =>
        set((s) => {
          const t = today();
          let { last, days, best } = s.earStreak;
          if (last !== t) {
            const y = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
            days = last === y ? days + 1 : 1;
            last = t;
            best = Math.max(best, days);
          }
          const st = s.earStats[drill] ?? { right: 0, total: 0 };
          return {
            earStreak: { last, days, best },
            earStats: { ...s.earStats, [drill]: { right: st.right + (correct ? 1 : 0), total: st.total + 1 } },
            xp: s.xp + (correct ? 2 : 0),
          };
        }),
      addLog: (e) => set((s) => ({ log: [{ ...e, id: crypto.randomUUID(), date: new Date().toISOString() }, ...s.log] })),
      removeLog: (id) => set((s) => ({ log: s.log.filter((l) => l.id !== id) })),
      setWidgetData: (key, v) => set((s) => ({ widgetData: { ...s.widgetData, [key]: v } })),
      reset: () => set({ completed: {}, xp: 0, quiz: {}, checklists: {}, earStats: {}, earStreak: { last: '', days: 0, best: 0 }, log: [], widgetData: {} }),
    }),
    { name: 'signal-path-progress' },
  ),
);

export const LEVELS = [
  { xp: 0, title: 'Bedroom Rookie' },
  { xp: 150, title: 'Demo Maker' },
  { xp: 400, title: 'Session Player' },
  { xp: 800, title: 'Engineer' },
  { xp: 1400, title: 'Producer' },
  { xp: 2200, title: 'Mix Engineer' },
  { xp: 3200, title: 'Mastering Wizard' },
  { xp: 4500, title: 'Golden Ears' },
];

export function levelFor(xp: number) {
  let i = 0;
  while (i < LEVELS.length - 1 && xp >= LEVELS[i + 1].xp) i++;
  const cur = LEVELS[i];
  const next = LEVELS[i + 1];
  return { index: i, title: cur.title, next, progress: next ? (xp - cur.xp) / (next.xp - cur.xp) : 1 };
}
