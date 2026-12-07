/// <reference types="jest" />
/*
 * The example 28-day guide of phase A: every day has its meals and routine, every food exists in the
 * app's base, «Aumento» eats more than «Secado», and «Lo comí» writes a fixed copy of the nutrients.
 */
import {
  dateForDay,
  dayForDate,
  EXERCISES,
  exercise,
  GUIDE_DAYS,
  guideDay,
  mealEntries,
  mealFoods,
  mealTotals,
  PORTION_FACTORS,
} from '../guideExample';
import type { GuideGoal } from '../plans';

const days = Array.from({ length: GUIDE_DAYS }, (_, i) => i + 1);
const dayKcal = (goal: GuideGoal, day: number) => guideDay(goal, day).meals.reduce((sum, m) => sum + mealTotals(m, 'es').kcal, 0);

describe('example guide', () => {
  it('28 days (owner, 7 Dec 2026; it was 21), each with four meals of known foods and a routine of known exercises', () => {
    for (const goal of ['cut', 'bulk'] as const) {
      for (const day of days) {
        const d = guideDay(goal, day);
        expect(d.meals.map((m) => m.meal)).toEqual(['breakfast', 'lunch', 'snack', 'dinner']);
        for (const m of d.meals) expect(() => mealFoods(m, 'en')).not.toThrow();
        expect(d.routine.length).toBeGreaterThan(0);
        for (const r of d.routine) expect(exercise(r.exercise)).toBeDefined();
      }
    }
    expect(() => guideDay('cut', 0)).toThrow('guide_day:0');
    expect(GUIDE_DAYS).toBe(28);
    expect(() => guideDay('cut', 29)).toThrow('guide_day:29');
  });

  it('every seventh day is active rest', () => {
    expect(days.filter((d) => guideDay('cut', d).rest)).toEqual([7, 14, 21, 28]);
    expect(guideDay('bulk', 14).routine.map((r) => r.exercise)).toEqual(['walk']);
  });

  it('«Aumento» eats more than «Secado» every day, within a sensible range', () => {
    for (const day of days) {
      const cut = dayKcal('cut', day);
      const bulk = dayKcal('bulk', day);
      expect(bulk).toBeGreaterThan(cut * 1.2);
      expect(cut).toBeGreaterThan(1100);
      expect(bulk).toBeLessThan(3200);
    }
  });

  it('every exercise has its name and how-to in both languages', () => {
    for (const e of EXERCISES) {
      for (const text of [e.name.es, e.name.en, e.how.es, e.how.en]) expect(text.length).toBeGreaterThan(3);
    }
  });

  it('day 1 is the start date; days before and after fall outside 1–21', () => {
    expect(dayForDate('2026-10-04', '2026-10-04')).toBe(1);
    expect(dayForDate('2026-10-04', '2026-10-11')).toBe(8);
    expect(dayForDate('2026-10-04', '2026-10-03')).toBe(0);
    expect(dateForDay('2026-10-04', 21)).toBe('2026-10-24');
    expect(dayForDate('2026-10-04', dateForDay('2026-10-04', 15))).toBe(15);
  });

  it('«Lo comí» copies the nutrients of the portion chosen, food by food', () => {
    const meal = guideDay('cut', 1).meals[1];
    const one = mealEntries(meal, '2026-10-04', 'es');
    const half = mealEntries(meal, '2026-10-04', 'es', 0.5);
    expect(one).toHaveLength(meal.items.length);
    expect(one[0]).toMatchObject({ date: '2026-10-04', meal: 'lunch', foodKey: 'local:b-pechuga-plancha', grams: 130, quantity: 1, servingLabel: '130 g' });
    expect(half[0].grams).toBe(65);
    expect(half[0].kcal).toBeCloseTo(one[0].kcal / 2, 5);
    const total = one.reduce((s, e) => s + e.kcal, 0);
    expect(total).toBeCloseTo(mealTotals(meal, 'es').kcal, 5);
    expect(PORTION_FACTORS).toContain(1);
  });
});
