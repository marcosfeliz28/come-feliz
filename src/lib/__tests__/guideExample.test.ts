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
  exampleTemplate,
  templateCatalog,
  WEEK4_FIRST_DAY,
} from '../guideExample';
import { CHARACTERS, guideVideo, ownExerciseVideo } from '../exerciseVideos';
import { canonicalOwnId } from '../ownExercises';
import { parseGuideTemplate, TEMPLATE_DAYS } from '../guideTemplate';
import type { GuideGoal } from '../plans';
import { VIDEOS_UNDER_REVIEW } from '../../data/videosUnderReview';

const days = Array.from({ length: GUIDE_DAYS }, (_, i) => i + 1);
const dayTotals = (goal: GuideGoal, day: number) =>
  guideDay(goal, day)
    .meals.map((m) => mealTotals(m, 'es'))
    .reduce((a, t) => ({ kcal: a.kcal + t.kcal, protein: a.protein + t.protein, carbs: a.carbs + t.carbs, fat: a.fat + t.fat }), { kcal: 0, protein: 0, carbs: 0, fat: 0 });
const dayKcal = (goal: GuideGoal, day: number) => dayTotals(goal, day).kcal;
const week = (n: number) => days.slice((n - 1) * 7, n * 7);
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const setsOf = (goal: GuideGoal, day: number) => guideDay(goal, day).routine.reduce((n, r) => n + r.sets, 0);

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

  it('day 1 is the start date; days before and after fall outside 1–28', () => {
    expect(dayForDate('2026-10-04', '2026-10-04')).toBe(1);
    expect(dayForDate('2026-10-04', '2026-10-11')).toBe(8);
    expect(dayForDate('2026-10-04', '2026-10-03')).toBe(0);
    expect(dateForDay('2026-10-04', 21)).toBe('2026-10-24');
    expect(dayForDate('2026-10-04', dateForDay('2026-10-04', 15))).toBe(15);
    expect(dateForDay('2026-10-04', 28)).toBe('2026-10-31');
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

describe('example guide, week 4 (days 22 to 28)', () => {
  const w4 = week(4);

  it('the app and the Central see the same 28 days, and they pass the template checks', () => {
    const t = exampleTemplate();
    expect(t.cut).toHaveLength(TEMPLATE_DAYS);
    expect(t.bulk).toHaveLength(TEMPLATE_DAYS);
    expect(() => parseGuideTemplate(JSON.parse(JSON.stringify(t)), templateCatalog())).not.toThrow();
    for (const goal of ['cut', 'bulk'] as const) {
      days.forEach((day, i) => {
        const { meals, routine, rest, tip } = guideDay(goal, day);
        // Secado's days also carry Aumento's tip, for the Central (which derives Aumento from them).
        const tipBulk = goal === 'cut' ? { tipBulk: guideDay('bulk', day).tip } : {};
        expect((goal === 'cut' ? t.cut : t.bulk!)[i]).toEqual({ rest, meals, routine, tip, ...tipBulk });
      });
    }
  });

  it('is its own week, not a copy of week 1: different meals every day and different routines', () => {
    expect(WEEK4_FIRST_DAY).toBe(22);
    for (const goal of ['cut', 'bulk'] as const) {
      for (const day of w4) {
        expect(guideDay(goal, day).meals).not.toEqual(guideDay(goal, day - 21).meals);
        expect(guideDay(goal, day).routine).not.toEqual(guideDay(goal, day - 21).routine);
      }
    }
  });

  // The routines rotate every three days: compare each day with the last day of week 3 or before with the same routine.
  const lastSameRoutine = (day: number) => {
    let d = WEEK4_FIRST_DAY - 1;
    while (d % 7 === 0 || (d - 1) % 3 !== (day - 1) % 3) d--;
    return d;
  };

  it('trains a little more than weeks 1 to 3: never less of any exercise, more sets in total, the same exercises, a longer walk', () => {
    for (const day of w4.filter((d) => d % 7 !== 0)) {
      const prev = lastSameRoutine(day);
      expect(setsOf('cut', day)).toBeGreaterThanOrEqual(setsOf('cut', prev));
      expect(guideDay('cut', day).routine.map((r) => r.exercise)).toEqual(guideDay('cut', prev).routine.map((r) => r.exercise));
      guideDay('cut', day).routine.forEach((r, i) => {
        const before = guideDay('cut', prev).routine[i]!;
        expect((r.reps ?? 0) * r.sets).toBeGreaterThanOrEqual((before.reps ?? 0) * before.sets);
        expect((r.seconds ?? 0) * r.sets).toBeGreaterThanOrEqual((before.seconds ?? 0) * before.sets);
        expect((r.minutes ?? 0) * r.sets).toBeGreaterThanOrEqual((before.minutes ?? 0) * before.sets);
      });
    }
    expect(avg(w4.map((d) => setsOf('cut', d)))).toBeGreaterThan(avg(week(3).map((d) => setsOf('cut', d))));
    expect(guideDay('bulk', 24).routine).toEqual(guideDay('cut', 24).routine);
    expect(guideDay('cut', 28).routine).toEqual([{ exercise: 'walk', sets: 1, minutes: 30 }]);
  });

  it('«Secado» eats about as much as in week 3; «Aumento» a little more (under 10 %)', () => {
    const w3cut = week(3).map((d) => dayKcal('cut', d));
    for (const day of w4) {
      expect(dayKcal('cut', day)).toBeGreaterThanOrEqual(Math.min(...w3cut) - 1);
      expect(dayKcal('cut', day)).toBeLessThanOrEqual(Math.max(...w3cut) + 1);
    }
    const cutRatio = avg(w4.map((d) => dayKcal('cut', d))) / avg(w3cut);
    expect(Math.abs(cutRatio - 1)).toBeLessThan(0.05);
    const bulkRatio = avg(w4.map((d) => dayKcal('bulk', d))) / avg(week(3).map((d) => dayKcal('bulk', d)));
    expect(bulkRatio).toBeGreaterThan(1);
    expect(bulkRatio).toBeLessThan(1.1);
  });

  it('uses only the challenge exercises, each with its own video for both presenters and none held back', () => {
    for (const goal of ['cut', 'bulk'] as const) {
      for (const day of w4) {
        for (const r of guideDay(goal, day).routine) {
          expect(VIDEOS_UNDER_REVIEW.has(canonicalOwnId(r.exercise))).toBe(false);
          for (const c of CHARACTERS) {
            expect(guideVideo(r.exercise, c)).not.toBeNull();
            expect(ownExerciseVideo(canonicalOwnId(r.exercise), c)).not.toBeNull();
          }
        }
      }
    }
  });
});

describe('example guide, catalogue totals on all 28 days', () => {
  it('every day: foods in whole grams, named in both languages, kcal within 5 % of 4P+4C+9F', () => {
    for (const goal of ['cut', 'bulk'] as const) {
      for (const day of days) {
        for (const m of guideDay(goal, day).meals) {
          const es = mealFoods(m, 'es');
          const en = mealFoods(m, 'en');
          expect(en.map((f) => [f.food, f.grams])).toEqual(es.map((f) => [f.food, f.grams]));
          // Each food once per meal (the guide keys its rows by food, and «Lo comí» writes one entry per food).
          expect(new Set(m.items.map((i) => i.food)).size).toBe(m.items.length);
          for (const f of [...es, ...en]) {
            expect(Number.isInteger(f.grams) && f.grams > 0).toBe(true);
            expect(f.name.length).toBeGreaterThan(1);
          }
        }
        const t = dayTotals(goal, day);
        const atwater = 4 * t.protein + 4 * t.carbs + 9 * t.fat;
        expect(Math.abs(atwater - t.kcal) / t.kcal).toBeLessThan(0.05);
      }
    }
  });
});
