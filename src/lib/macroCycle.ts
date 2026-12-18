import type { DayTotals, WeightRow } from '../db/repo';
import { addDays, fromDateKey } from './dates';
import { MAX_PROTEIN_G, MAX_PROTEIN_G_PER_KG, sumTotals } from './nutrition';
import { remainingToday, suggestFoods } from './suggest';
import { trendDirection, weeklyRate, weightTrend } from './trend';
import type { Goals, LocalFood, Locale, MacroTotals, MealType, Profile } from './types';
import { estimateExpenditure, proposeGoals } from './weeklyReview';

const proteinLimit = (kg: number) => Math.max(0, Math.min(MAX_PROTEIN_G, Math.floor(kg * MAX_PROTEIN_G_PER_KG)));

/** A nonnegative gap never asks the person to compensate for an amount already logged.
 * An out-of-policy custom or delivered target is not replaced by a new target. */
export function dailyGap(goal: MacroTotals, eaten: MacroTotals, kg: number) {
  const left = remainingToday(goal, [eaten]);
  const reviewProtein = !Number.isFinite(kg) || goal.protein > proteinLimit(kg);
  return {
    kcal: Math.max(0, left.kcal),
    protein: reviewProtein ? null : Math.max(0, left.protein),
    carbs: Math.max(0, left.carbs),
    fat: Math.max(0, left.fat),
  };
}

/** Two alternatives, never a prescription to combine them. Recent keys must resolve
 * to a current library serving. Never reuse a private note or stale nutrition data. */
export function mealOptions(
  foods: readonly LocalFood[], locale: Locale, meal: MealType, left: ReturnType<typeof dailyGap>,
  recent: readonly string[], training: boolean,
) {
  const { protein, carbs, fat, kcal } = left;
  if (protein === null || kcal <= 0 || protein + carbs + fat <= 0) return [];
  const { items } = suggestFoods(foods, { kcal, protein, carbs, fat }, locale, { meal, limit: foods.length });
  const fitting = items.filter(s => s.kcal > 0 && s.protein <= protein && s.carbs <= carbs && s.fat <= fat);
  // Rank by the share of remaining energy from macros that the serving supplies.
  // Prefer a combination of protein and carbs on training days, without raising any target.
  const score = (s: MacroTotals) => s.protein * 4 + s.carbs * 4 + s.fat * 9 +
    (training ? 4 * Math.min(s.protein, s.carbs) : 0);
  fitting.sort((a, b) => score(b) - score(a));
  const keys = new Set(recent);
  const usual = fitting.find(s => keys.has(s.key));
  const library = fitting.find(s => !keys.has(s.key));
  return [
    ...(usual ? [{ source: 'recent' as const, food: usual }] : []),
    ...(library ? [{ source: 'library' as const, food: library }] : []),
  ];
}

export type CycleData = {
  totals: DayTotals[];
  weights: WeightRow[];
  completeDays: string[];
  recent: string[];
};

/** Seven finished calendar days. Compare the same logged dates on both sides.
 * Retain the existing 14-day safeguards for a suggestion to change a goal. */
export function weekSnapshot(
  today: string, data: CycleData, goalOn: (date: string) => Goals, profile: Profile,
  locked: boolean, paused: boolean,
) {
  const start = addDays(today, -7);
  const rows = data.totals.filter(r => r.date >= start && r.date < today);
  const average = (items: MacroTotals[]) => {
    const total = sumTotals(items);
    return {
      kcal: total.kcal / items.length, protein: total.protein / items.length,
      carbs: total.carbs / items.length, fat: total.fat / items.length,
    };
  };
  const actual = rows.length ? average(rows) : null;
  const targets = rows.length ? average(rows.map(r => goalOn(r.date))) : null;
  const trend = weightTrend(data.weights.filter(w => w.date < today));
  const rate = weeklyRate(trend, addDays(today, -1));
  const direction = rate === null ? null : trendDirection(rate);
  const base = { actual, targets, days: rows.length, direction };
  if (locked || paused) return { ...base, advice: locked ? 'locked' as const : 'paused' as const };
  const e = estimateExpenditure({ today, intake: data.totals, completeDays: data.completeDays, trend });
  if (!e.ok) return { ...base, advice: e.reason === 'data' ? 'data' as const : 'check' as const };
  const goals = goalOn(today);
  const proposal = proposeGoals({ expenditureKcal: e.kcal, avgIntake: e.avgIntake, profile, goals, now: fromDateKey(today) });
  if (proposal.kind !== 'change') return { ...base, advice: proposal.kind === 'keep' ? 'keep' as const : 'check' as const };
  if (proposal.goals.protein > proteinLimit(profile.weightKg)) return { ...base, advice: 'check' as const };
  return { ...base, advice: 'change' as const, delta: proposal.delta };
}
