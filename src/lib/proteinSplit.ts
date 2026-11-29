import { MEAL_TYPES, type LogEntry, type MealType } from './types';

/**
 * Improvement 19 (Avanzado), protein per meal: how much of the day's protein the person wants in each
 * meal. They decide it freely; the app only offers a few ways to split their daily goal. Nothing
 * changes the daily goal itself.
 */

/** Grams of protein wanted in each meal. */
export type ProteinSplit = Record<MealType, number>;

export const PROTEIN_MEAL_MAX = 300;
/** The buttons that change a meal's protein move it by this much. */
export const PROTEIN_STEP = 5;

/** Ideas to start from (share of the daily goal per meal). */
export const SPLIT_SUGGESTIONS = {
  balanced: { breakfast: 0.25, lunch: 0.35, dinner: 0.3, snack: 0.1 },
  even: { breakfast: 1 / 3, lunch: 1 / 3, dinner: 1 / 3, snack: 0 },
  biggerLunch: { breakfast: 0.2, lunch: 0.45, dinner: 0.25, snack: 0.1 },
} as const satisfies Record<string, Record<MealType, number>>;

export type SplitSuggestion = keyof typeof SPLIT_SUGGESTIONS;

/**
 * A suggestion in grams for a daily protein goal, in steps of 5 g. The meals add up to the goal (itself
 * rounded to 5 g): each takes its share rounded down and the leftover steps go to the largest remainders,
 * so the suggestion never overshoots the goal (audit L08: 100 g could become 105 g).
 */
export function suggestSplit(kind: SplitSuggestion, dailyProtein: number): ProteinSplit {
  const shares = SPLIT_SUGGESTIONS[kind];
  const units = Math.round(Math.max(0, dailyProtein) / PROTEIN_STEP);
  const exact = MEAL_TYPES.map((m) => shares[m] * units);
  const given = exact.map((v) => Math.floor(v + 1e-9));
  let left = units - given.reduce((a, b) => a + b, 0);
  const order = exact.map((v, i) => ({ i, rest: v - given[i]! })).sort((x, y) => y.rest - x.rest || x.i - y.i);
  for (const { i } of order) {
    if (left <= 0) break;
    given[i]! += 1;
    left -= 1;
  }
  return Object.fromEntries(MEAL_TYPES.map((m, i) => [m, Math.min(PROTEIN_MEAL_MAX, given[i]! * PROTEIN_STEP)])) as ProteinSplit;
}

export const splitTotal = (split: ProteinSplit): number => MEAL_TYPES.reduce((s, m) => s + split[m], 0);

/** The stored split, or null when it is missing or invalid (the feature is then off). */
export function sanitizeProteinSplit(v: unknown): ProteinSplit | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const out = {} as ProteinSplit;
  for (const m of MEAL_TYPES) {
    const g = o[m];
    if (typeof g !== 'number' || !Number.isFinite(g) || g < 0 || g > PROTEIN_MEAL_MAX) return null;
    out[m] = Math.round(g);
  }
  return splitTotal(out) > 0 ? out : null;
}

/** Protein logged in each meal. */
export function proteinByMeal(entries: readonly Pick<LogEntry, 'meal' | 'protein'>[]): Record<MealType, number> {
  const out = { breakfast: 0, lunch: 0, dinner: 0, snack: 0 } as Record<MealType, number>;
  for (const e of entries) out[e.meal] += e.protein;
  return out;
}

/** The split with one meal moved by `delta` grams (kept between 0 and the maximum). */
export function stepMeal(split: ProteinSplit, meal: MealType, delta: number): ProteinSplit {
  return { ...split, [meal]: Math.min(PROTEIN_MEAL_MAX, Math.max(0, split[meal] + delta)) };
}
