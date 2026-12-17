import type { Goals, MacroTotals } from './types';

/**
 * «Mis macros de hoy» (Marcos, 17 Dec 2026): the day at a glance in the order MyFitnessPal made familiar.
 * Meta − Comida + Ejercicio = Te quedan. Only the pattern is taken, not their words or design.
 *
 * Exercise: the calories the person says they burned on the day, typed by hand (the app does not estimate them).
 * They are added to what is left for the day, as MyFitnessPal does by default; the macro goals stay as they are.
 */

/** kv key: { 'YYYY-MM-DD': kcal } — the exercise calories typed for each day. Travels in backups (validate.ts). */
export const EXERCISE_KCAL_KV = 'exerciseKcal';

/** The most exercise calories one day can hold (a full-day ultramarathon is around this). */
export const EXERCISE_KCAL_MAX = 6000;

/** Days kept: older ones are dropped when the map is written, so the setting never grows without end. */
export const EXERCISE_KCAL_DAYS_KEPT = 400;

const DAY = /^\d{4}-\d{2}-\d{2}$/;

export type ExerciseKcalByDay = Record<string, number>;

/** Only real days with a whole number of calories between 1 and the maximum; anything else is left out. */
export function sanitizeExerciseKcal(raw: unknown): ExerciseKcalByDay {
  const out: ExerciseKcalByDay = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [day, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!DAY.test(day)) continue;
    if (typeof value !== 'number' || !Number.isFinite(value)) continue;
    const kcal = Math.round(value);
    if (kcal <= 0 || kcal > EXERCISE_KCAL_MAX) continue;
    out[day] = kcal;
  }
  return out;
}

/** Sets (or clears, with 0) one day's exercise calories, keeping the newest EXERCISE_KCAL_DAYS_KEPT days. */
export function withExerciseKcal(map: ExerciseKcalByDay, day: string, kcal: number): ExerciseKcalByDay {
  const next: ExerciseKcalByDay = { ...sanitizeExerciseKcal(map) };
  const value = Math.round(kcal);
  if (!DAY.test(day)) return next;
  if (Number.isFinite(value) && value > 0 && value <= EXERCISE_KCAL_MAX) next[day] = value;
  else delete next[day];
  const days = Object.keys(next).sort();
  for (const old of days.slice(0, Math.max(0, days.length - EXERCISE_KCAL_DAYS_KEPT))) delete next[old];
  return next;
}

export type CalorieBalance = {
  goal: number;
  food: number;
  exercise: number;
  /** goal − food + exercise; negative when the day went over. */
  remaining: number;
  /** Share of (goal + exercise) already eaten, 0…1 (capped). */
  progress: number;
};

const whole = (v: number) => (Number.isFinite(v) ? Math.round(v) : 0);

export function calorieBalance(goalKcal: number, foodKcal: number, exerciseKcal: number): CalorieBalance {
  const goal = whole(goalKcal);
  const food = Math.max(0, whole(foodKcal));
  const exercise = Math.max(0, whole(exerciseKcal));
  const budget = goal + exercise;
  return {
    goal,
    food,
    exercise,
    remaining: budget - food,
    progress: budget > 0 ? Math.min(1, food / budget) : 0,
  };
}

export type MacroKey = 'protein' | 'carbs' | 'fat';
export const MACRO_KEYS: readonly MacroKey[] = ['protein', 'carbs', 'fat'];

export type MacroLine = {
  key: MacroKey;
  eaten: number;
  goal: number;
  /** goal − eaten, in whole grams; negative when over. */
  left: number;
  /** 0…1 (capped) for the bar. */
  progress: number;
};

export function macroLines(goals: Pick<Goals, MacroKey>, totals: Pick<MacroTotals, MacroKey>): MacroLine[] {
  return MACRO_KEYS.map((key) => {
    const goal = Math.max(0, whole(goals[key]));
    const eaten = Math.max(0, whole(totals[key]));
    return { key, eaten, goal, left: goal - eaten, progress: goal > 0 ? Math.min(1, eaten / goal) : eaten > 0 ? 1 : 0 };
  });
}

const KCAL_PER_GRAM: Record<MacroKey, number> = { protein: 4, carbs: 4, fat: 9 };

/**
 * New calories, same split (MyFitnessPal's goals: the macros are a share of the calories, so changing the calories moves
 * the grams with them). The split is taken from `split` (grams of each macro); with no macros at all it returns zeros.
 * Grams are whole numbers; carbohydrates take the rounding so the macros add up as close as possible to `kcal`.
 */
export function scaleMacrosToKcal(split: Pick<Goals, MacroKey>, kcal: number): Record<MacroKey, number> {
  const target = whole(kcal);
  const parts = MACRO_KEYS.map((k) => Math.max(0, Number.isFinite(split[k]) ? split[k] : 0) * KCAL_PER_GRAM[k]);
  const total = parts.reduce((a, b) => a + b, 0);
  if (!(total > 0) || !(target > 0)) return { protein: 0, carbs: 0, fat: 0 };
  const protein = Math.round(((parts[0]! / total) * target) / 4);
  const fat = Math.round(((parts[2]! / total) * target) / 9);
  const carbsKcal = parts[1]! > 0 ? target - protein * 4 - fat * 9 : 0;
  const carbs = Math.max(0, Math.round(carbsKcal / 4));
  return { protein, carbs, fat };
}
