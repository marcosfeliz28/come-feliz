/* «Mis macros de hoy» (Marcos, 17 Dec 2026): the MyFitnessPal-style equation, macro lines and the kcal-keeps-split helper. */
import {
  calorieBalance,
  EXERCISE_KCAL_DAYS_KEPT,
  EXERCISE_KCAL_MAX,
  macroLines,
  sanitizeExerciseKcal,
  scaleMacrosToKcal,
  withExerciseKcal,
} from '../dailyMacros';

describe('calorieBalance: goal − food + exercise = remaining', () => {
  it('exercise adds to what is left', () => {
    expect(calorieBalance(2000, 1200, 300)).toEqual({ goal: 2000, food: 1200, exercise: 300, remaining: 1100, progress: 1200 / 2300 });
  });
  it('going over gives a negative remaining and a full bar', () => {
    const b = calorieBalance(1800, 2100, 0);
    expect(b.remaining).toBe(-300);
    expect(b.progress).toBe(1);
  });
  it('nothing eaten: all of it is left; bad numbers count as 0', () => {
    expect(calorieBalance(2000, 0, 0)).toMatchObject({ remaining: 2000, progress: 0 });
    expect(calorieBalance(2000, Number.NaN, -50)).toMatchObject({ food: 0, exercise: 0, remaining: 2000 });
  });
});

describe('macroLines', () => {
  it('eaten, goal and what is left per macro, in protein, carbs, fat order', () => {
    const lines = macroLines({ protein: 150, carbs: 200, fat: 60 }, { protein: 90.4, carbs: 230, fat: 0 });
    expect(lines.map((l) => l.key)).toEqual(['protein', 'carbs', 'fat']);
    expect(lines[0]).toMatchObject({ eaten: 90, goal: 150, left: 60 });
    expect(lines[1]).toMatchObject({ eaten: 230, left: -30, progress: 1 });
    expect(lines[2]).toMatchObject({ eaten: 0, left: 60, progress: 0 });
  });
});

describe('scaleMacrosToKcal: new calories, same split', () => {
  it('keeps the percentages and adds up to the calories', () => {
    const g = scaleMacrosToKcal({ protein: 200, carbs: 125, fat: 78 }, 2500);
    // 40 / 25 / 35 % of 2000 kcal scaled to 2500
    expect(g.protein).toBe(250);
    expect(g.fat).toBe(97);
    expect(Math.abs(g.protein * 4 + g.carbs * 4 + g.fat * 9 - 2500)).toBeLessThanOrEqual(2);
  });
  it('no macros or no calories: zeros', () => {
    expect(scaleMacrosToKcal({ protein: 0, carbs: 0, fat: 0 }, 2000)).toEqual({ protein: 0, carbs: 0, fat: 0 });
    expect(scaleMacrosToKcal({ protein: 100, carbs: 100, fat: 50 }, 0)).toEqual({ protein: 0, carbs: 0, fat: 0 });
  });
  it('a split with no carbs keeps 0 carbs', () => {
    expect(scaleMacrosToKcal({ protein: 150, carbs: 0, fat: 100 }, 3000).carbs).toBe(0);
  });
});

describe('exercise calories per day', () => {
  it('only real days with 1…max calories are kept', () => {
    expect(sanitizeExerciseKcal({ '2026-12-17': 320.4, bad: 100, '2026-12-16': 0, '2026-12-15': EXERCISE_KCAL_MAX + 1, '2026-12-14': '50' })).toEqual({ '2026-12-17': 320 });
    expect(sanitizeExerciseKcal(null)).toEqual({});
    expect(sanitizeExerciseKcal([1, 2])).toEqual({});
  });
  it('setting 0 clears the day; only the newest days are kept', () => {
    expect(withExerciseKcal({ '2026-12-17': 300 }, '2026-12-17', 0)).toEqual({});
    const many: Record<string, number> = {};
    const start = new Date(2025, 0, 1);
    for (let i = 0; i < EXERCISE_KCAL_DAYS_KEPT; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      many[`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`] = 100;
    }
    const next = withExerciseKcal(many, '2027-06-01', 250);
    expect(Object.keys(next)).toHaveLength(EXERCISE_KCAL_DAYS_KEPT);
    expect(next['2025-01-01']).toBeUndefined();
    expect(next['2027-06-01']).toBe(250);
  });
});
