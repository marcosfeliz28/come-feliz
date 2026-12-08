import { LOCAL_FOODS } from '../data/foods-latam';
import { localFoodGroup } from '../data/foodGroups';
import { GUIDE_DAYS, guideDay, mealTotals, type GuideItem, type GuideMeal } from './guideExample';
import { MIN_KCAL } from './nutrition';
import type { GuideGoal } from './plans';
import type { Sex } from './types';

/*
 * L3-18 (owner-approved concept, values set by Claude on 8 Dec 2026): the reto's portions follow the person's own daily
 * calorie goal. The template's grams assume its own energy, which is not declared anywhere: the base is therefore derived,
 * the mean of the catalogue totals of the template's 28 days for that goal (the example: about 1268 kcal for Secado and
 * 1833 kcal for Aumento; a published template gets its own). Then:
 *   factor = goal ÷ base, clamped to [0.80, 1.30];
 *   starches, fruit and fats (every group but the three below) × factor;
 *   protein foods (meat, fish, eggs, beans, dairy) × factor but never below the template's grams;
 *   vegetables unchanged;
 *   grams rounded to the nearest 5 g, at least 5 g.
 * The goal is never taken below the app's floor (MIN_KCAL; the lower one when the sex is unknown), and a day is never scaled
 * down below that floor. No goal, or a factor of 1: the template as it is.
 */
export const PORTION_FACTOR_MIN = 0.8;
export const PORTION_FACTOR_MAX = 1.3;
export const PORTION_STEP_G = 5;

export type PortionRole = 'scale' | 'protein' | 'vegetable';

const foodById = new Map(LOCAL_FOODS.map((f) => [f.id, f]));

/** How a food's grams follow the goal, from its food group (src/data/foodGroups.ts: papa is a starch, aguacate a fat). */
export function portionRole(food: string): PortionRole {
  const f = foodById.get(food);
  if (!f) return 'scale';
  const group = localFoodGroup(f.id, f.category).group;
  if (group === 'veg') return 'vegetable';
  if (group === 'protein' || group === 'processed' || group === 'dairy') return 'protein';
  return 'scale';
}

const round5 = (g: number) => Math.max(PORTION_STEP_G, Math.round(g / PORTION_STEP_G) * PORTION_STEP_G);

export const clampFactor = (f: number) => Math.min(PORTION_FACTOR_MAX, Math.max(PORTION_FACTOR_MIN, f));

/** The grams of one item for `factor`. */
export function scaledGrams(item: GuideItem, factor: number): number {
  const role = portionRole(item.food);
  if (role === 'vegetable') return item.grams;
  const g = round5(item.grams * factor);
  return role === 'protein' ? Math.max(item.grams, g) : g;
}

export function scaleMeals(meals: GuideMeal[], factor: number): GuideMeal[] {
  if (factor === 1) return meals;
  return meals.map((m) => ({ meal: m.meal, items: m.items.map((i) => ({ food: i.food, grams: scaledGrams(i, factor) })) }));
}

const dayKcal = (meals: GuideMeal[]) => meals.reduce((n, m) => n + mealTotals(m, 'es').kcal, 0);

/** The template's base energy for `goal`: the mean of its 28 days' catalogue totals. */
export function templateBaseKcal(goal: GuideGoal): number {
  let sum = 0;
  for (let d = 1; d <= GUIDE_DAYS; d++) sum += dayKcal(guideDay(goal, d).meals);
  return sum / GUIDE_DAYS;
}

/** The lowest daily energy the app suggests (nutrition.ts), the lower one when the sex is unknown. */
export const kcalFloor = (sex: Sex | null | undefined): number => (sex ? MIN_KCAL[sex] : Math.min(MIN_KCAL.male, MIN_KCAL.female));

export type ScaledDay = {
  meals: GuideMeal[];
  factor: number;
  /** The goal the portions follow (the person's, never below the floor). */
  goalKcal: number;
  /** Whether any gram differs from the template's. */
  changed: boolean;
};

/**
 * The day's meals for the person's goal, or null when there is no goal (the template is shown as it is). `baseKcal`:
 * templateBaseKcal of the template in use.
 */
export function scaleDayForGoal(meals: GuideMeal[], goalKcal: number | null | undefined, baseKcal: number, sex?: Sex | null): ScaledDay | null {
  if (!goalKcal || !Number.isFinite(goalKcal) || goalKcal <= 0 || !(baseKcal > 0)) return null;
  const floor = kcalFloor(sex);
  const target = Math.max(goalKcal, floor);
  let factor = clampFactor(target / baseKcal);
  const original = dayKcal(meals);
  // Scaling down never takes the day below the floor (a day already below it stays as the template has it).
  if (factor < 1 && original > 0) factor = Math.max(factor, Math.min(1, floor / original));
  let scaled = scaleMeals(meals, factor);
  if (factor < 1 && dayKcal(scaled) < floor) scaled = meals;
  const changed = scaled.some((m, i) => m.items.some((it, k) => it.grams !== meals[i]!.items[k]!.grams));
  return { meals: changed ? scaled : meals, factor, goalKcal: Math.round(target), changed };
}
