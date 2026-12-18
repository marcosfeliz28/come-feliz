import { addDays } from '../dates';
import { dailyGap, mealOptions, weekSnapshot, type CycleData } from '../macroCycle';
import type { Goals, LocalFood, Profile } from '../types';

const profile: Profile = { sex: 'female', birthYear: 1991, heightCm: 165, weightKg: 65, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric' };
const goal: Goals = { kcal: 2000, protein: 100, carbs: 250, fat: 67, waterMl: 2000, custom: true };
const today = '2026-12-17';
const day = (ago: number) => addDays(today, -ago);
function sample(id: string, protein: number, carbs: number, fat: number): LocalFood {
  return {
    id, name: { es: id, en: id }, category: 'fruit', aliases: [],
    per100g: { protein, carbs, fat, kcal: 4 * (protein + carbs) + 9 * fat },
    servings: [{ label: { es: 'pieza', en: 'piece' }, grams: 100 }],
  };
}
const data: CycleData = {
  totals: Array.from({ length: 14 }, (_, i) => ({ ...goal, kcal: 2240, date: day(i + 1) })),
  weights: [14, 10, 7, 1].map(n => ({ date: day(n), kg: 65 })),
  completeDays: [], recent: [],
};
const left = { kcal: 200, protein: 25, carbs: 32, fat: 10 };

test('only nonnegative amounts remain and a high target does not ask for extra protein', () => {
  const eaten = { kcal: 2300, protein: 90, carbs: 200, fat: 73 };
  expect(dailyGap(goal, eaten, 65)).toEqual({ kcal: 0, protein: 10, carbs: 50, fat: 0 });
  const over = dailyGap({ ...goal, protein: 196 }, eaten, 65);
  expect(over.protein).toBeNull();
  expect(mealOptions([sample('x', 1, 1, 1)], 'en', 'lunch', { ...over, kcal: 200 }, [], false)).toEqual([]);
  expect(dailyGap({ ...goal, protein: 195 }, eaten, 65).protein).toBe(105);
});

test('offers distinct library and recent matches using current serving and all four limits', () => {
  const foods = [sample('r', 5, 10, 1), sample('l', 5, 10, 2), sample('large', 26, 0, 0), sample('extra', 3, 33, 1), sample('oily', 5, 2, 12), sample('tooMuch', 20, 20, 6)];
  const options = mealOptions(foods, 'es', 'lunch', left, ['local:r', 'custom:unknown'], false);
  expect(options.map(o => [o.source, o.food.key])).toEqual([['recent', 'local:r'], ['library', 'local:l']]);
  expect(mealOptions(foods, 'es', 'lunch', { ...left, kcal: 0 }, [], false)).toEqual([]);
});

test('training prefers a mixed option without inflating any goals', () => {
  const foods = [sample('one', 0, 30, 0), sample('mix', 11, 10, 0)];
  expect(mealOptions(foods, 'en', 'lunch', left, [], false)[0].food.key).toBe('local:one');
  expect(mealOptions(foods, 'en', 'lunch', left, [], true)[0].food.key).toBe('local:mix');
});

test('compares only logged dates with their goals, excludes today and never fills gaps with zero', () => {
  const few = { ...data, weights: [], totals: [0, 1, 7, 8].map(n => ({ ...goal, date: day(n), kcal: 1700 })) };
  const week = weekSnapshot(today, few, d => d === day(1) ? goal : { ...goal, kcal: 1800 }, profile, false, false);
  expect(week).toMatchObject({ days: 2, direction: null, advice: 'data', actual: { kcal: 1700 }, targets: { kcal: 1900 } });
  expect(weekSnapshot(today, { ...few, totals: [] }, () => goal, profile, false, false)).toMatchObject({ actual: null, targets: null });
});

test('respects trend thresholds, the weekly change cap, paused review and plan lock', () => {
  const review = (lock: boolean, paused: boolean) => weekSnapshot(today, data, () => goal, profile, lock, paused);
  expect(review(false, false)).toMatchObject({ advice: 'change', delta: 150, direction: 'stable' });
  expect(review(true, false)).toMatchObject({ advice: 'locked' });
  expect(review(true, false)).not.toHaveProperty('delta');
  expect(review(false, true)).toMatchObject({ advice: 'paused' });
  expect(weekSnapshot(today, data, () => ({ ...goal, protein: 196 }), profile, false, false).advice).toBe('check');
  expect(weekSnapshot(today, { ...data, weights: data.weights.slice(2) }, () => goal, profile, false, false).direction).toBeNull();
});
