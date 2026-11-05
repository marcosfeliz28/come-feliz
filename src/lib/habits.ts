import { addDays, isValidDateKey } from './dates';

/*
 * «Hábitos diarios» (improvement 10 of the 20 for calories and macros): a few yes/no questions each day
 * («comí vegetales», «nada de refresco»). Only a tick per day: no points, no penalty for a missed day.
 * Kept on the phone (kv `habits`, included in the backup) and never sent anywhere.
 */

export const HABITS_KV = 'habits';
export const HABIT_LIMITS = { habits: 8, nameChars: 40, days: 400 } as const;
/** Suggested habits (i18n keys under habits.preset); the person can also write their own. */
export const HABIT_PRESETS = ['veg', 'water', 'noSoda', 'steps', 'protein', 'sleep'] as const;

export type Habit = { id: string; name?: string; preset?: (typeof HABIT_PRESETS)[number] };
export type HabitsState = { habits: Habit[]; done: Record<string, string[]> };

export const emptyHabits = (): HabitsState => ({ habits: [], done: {} });

export function sanitizeHabits(raw: unknown): HabitsState {
  const out = emptyHabits();
  if (!raw || typeof raw !== 'object') return out;
  const { habits, done } = raw as Record<string, unknown>;
  const ids = new Set<string>();
  if (Array.isArray(habits)) {
    for (const h of habits) {
      if (!h || typeof h !== 'object' || out.habits.length >= HABIT_LIMITS.habits) continue;
      const { id, name, preset } = h as Record<string, unknown>;
      if (typeof id !== 'string' || !id || id.length > 64 || ids.has(id)) continue;
      const p = (HABIT_PRESETS as readonly unknown[]).includes(preset) ? (preset as Habit['preset']) : undefined;
      const n = typeof name === 'string' ? name.trim().slice(0, HABIT_LIMITS.nameChars) : '';
      if (!p && !n) continue;
      ids.add(id);
      out.habits.push(p ? { id, preset: p } : { id, name: n });
    }
  }
  if (done && typeof done === 'object') {
    const days = Object.keys(done).filter(isValidDateKey).sort().reverse().slice(0, HABIT_LIMITS.days);
    for (const d of days) {
      const list = (done as Record<string, unknown>)[d];
      if (!Array.isArray(list)) continue;
      const keep = [...new Set(list.filter((x): x is string => typeof x === 'string' && ids.has(x)))];
      if (keep.length) out.done[d] = keep;
    }
  }
  return out;
}

export function addHabit(s: HabitsState, habit: Habit): HabitsState {
  return sanitizeHabits({ ...s, habits: [...s.habits.filter((h) => h.id !== habit.id), habit] });
}

export function removeHabit(s: HabitsState, id: string): HabitsState {
  return sanitizeHabits({ habits: s.habits.filter((h) => h.id !== id), done: s.done });
}

export function toggleHabit(s: HabitsState, id: string, date: string): HabitsState {
  if (!s.habits.some((h) => h.id === id) || !isValidDateKey(date)) return s;
  const day = s.done[date] ?? [];
  const next = day.includes(id) ? day.filter((x) => x !== id) : [...day, id];
  const done = { ...s.done };
  if (next.length) done[date] = next;
  else delete done[date];
  return sanitizeHabits({ habits: s.habits, done });
}

export const isDone = (s: HabitsState, id: string, date: string) => (s.done[date] ?? []).includes(id);

/** Days in the last 7 (today included) on which the habit was ticked. */
export function weekCount(s: HabitsState, id: string, today: string): number {
  let n = 0;
  for (let i = 0; i < 7; i++) if (isDone(s, id, addDays(today, -i))) n++;
  return n;
}
