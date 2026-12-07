/// <reference types="jest" />
import { addDays } from '../dates';
import { goalsForCalories } from '../nutrition';
import type { TrendPoint } from '../trend';
import type { Goals, Profile } from '../types';
import { sanitizeGoals } from '../validate';
import {
  acceptedState,
  estimateExpenditure,
  estimateGoalDate,
  proposeGoals,
  reviewDue,
  reviewWeekKey,
  sanitizeReviewDay,
  sanitizeReviewState,
  sanitizeTargetWeight,
  showGoalCard,
  undoneState,
} from '../weeklyReview';

const TODAY = '2026-10-01'; // a Thursday
const days = (n: number, kcal: number) => Array.from({ length: n }, (_, i) => ({ date: addDays(TODAY, -1 - i), kcal }));
/** Weigh-ins every 4 days from 14 days ago, the trend moving `perStep` kg each time. */
const trend = (start: number, perStep: number, count = 4): TrendPoint[] =>
  Array.from({ length: count }, (_, i) => ({ date: addDays(TODAY, -14 + i * 4), kg: start + perStep * i, trend: Math.round((start + perStep * i) * 100) / 100 }));

const profile: Profile = { sex: 'female', birthYear: 1988, heightCm: 165, weightKg: 79, activity: 'light', goal: 'lose', weeklyRateKg: 0.5, units: 'metric' };

describe('estimated expenditure (improvement 2)', () => {
  it('needs 2 weeks: 10 logged days and 4 weigh-ins', () => {
    expect(estimateExpenditure({ today: TODAY, intake: days(9, 2000), completeDays: [], trend: trend(80, -0.3) })).toEqual({ ok: false, reason: 'data', logged: 9, weighIns: 4, spanDays: 12 });
    expect(estimateExpenditure({ today: TODAY, intake: days(12, 2000), completeDays: [], trend: trend(80, -0.3, 3) })).toMatchObject({ ok: false, logged: 12, weighIns: 3 });
    // Today doesn't count (it isn't finished), nor days older than 14.
    const withToday = [{ date: TODAY, kcal: 2000 }, { date: addDays(TODAY, -20), kcal: 2000 }, ...days(9, 2000)];
    expect(estimateExpenditure({ today: TODAY, intake: withToday, completeDays: [], trend: trend(80, -0.3) })).toMatchObject({ ok: false, logged: 9 });
  });

  it('audit L02: 4 weigh-ins in 3 days and 10 logged days do NOT give an estimate (not enough spread)', () => {
    const close: TrendPoint[] = [-5, -4, -3, -2].map((o, i) => ({ date: addDays(TODAY, o), kg: 80 - i * 0.2, trend: 80 - i * 0.2 }));
    const e = estimateExpenditure({ today: TODAY, intake: days(10, 2000), completeDays: [], trend: close });
    expect(e).toMatchObject({ ok: false, reason: 'data', logged: 10, weighIns: 4, spanDays: 3 });
    // The same four weigh-ins one week apart do.
    const spread = [-14, -11, -8, -2].map((o, i) => ({ date: addDays(TODAY, o), kg: 80 - i * 0.2, trend: 80 - i * 0.2 }));
    expect(estimateExpenditure({ today: TODAY, intake: days(10, 2000), completeDays: [], trend: spread }).ok).toBe(true);
  });

  it('audit E07: the 7-day span rule applies to the estimate itself, exactly at the boundary', () => {
    const pts = (span: number): TrendPoint[] =>
      [-2 - span, -2 - span + 1, -3, -2].map((o, i) => ({ date: addDays(TODAY, o), kg: 80 - i * 0.2, trend: 80 - i * 0.2 }));
    const six = estimateExpenditure({ today: TODAY, intake: days(10, 2000), completeDays: [], trend: pts(6) });
    expect(six).toMatchObject({ ok: false, reason: 'data', spanDays: 6 });
    const seven = estimateExpenditure({ today: TODAY, intake: days(10, 2000), completeDays: [], trend: pts(7) });
    expect(seven.ok).toBe(true);
  });

  it('intake plus what the weight lost: 2000 kcal a day while losing 0.9 kg in 12 days ≈ 2580 kcal', () => {
    const e = estimateExpenditure({ today: TODAY, intake: days(14, 2000), completeDays: [], trend: trend(80, -0.3) });
    expect(e).toEqual({ ok: true, kcal: 2580, avgIntake: 2000, days: 14, usedComplete: false, kgPerWeek: -0.53 });
  });

  it('uses only the days marked complete when there are at least 10', () => {
    const intake = [...days(10, 2100), ...days(14, 1500).slice(10)];
    const complete = days(10, 0).map((d) => d.date);
    const e = estimateExpenditure({ today: TODAY, intake, completeDays: complete, trend: trend(80, 0, 4) });
    expect(e).toMatchObject({ ok: true, kcal: 2100, days: 10, usedComplete: true });
  });

  it('says so when the numbers don’t add up (something isn’t being logged)', () => {
    expect(estimateExpenditure({ today: TODAY, intake: days(14, 600), completeDays: [], trend: trend(80, 0.1) })).toMatchObject({ ok: false, reason: 'implausible' });
  });
});

describe('weekly review (improvement 3)', () => {
  const appGoals = (kcal: number): Goals => ({ ...goalsForCalories(kcal, profile), waterMl: 2600 });

  it('at most 150 kcal of change; app goals keep the profile’s split and the water goal', () => {
    const p = proposeGoals({ expenditureKcal: 2580, avgIntake: 2000, profile, goals: appGoals(1800) });
    expect(p).toMatchObject({ kind: 'change', target: 2030, delta: 150, capped: true });
    if (p.kind !== 'change') throw new Error();
    expect(p.goals).toEqual({ ...goalsForCalories(1950, profile), waterMl: 2600, custom: false });
  });

  it('goals set by hand keep protein and fat: only carbohydrates move', () => {
    const manual: Goals = { kcal: 2200, protein: 150, carbs: 200, fat: 70, waterMl: 2000, custom: true };
    const p = proposeGoals({ expenditureKcal: 2580, avgIntake: 2000, profile, goals: manual });
    expect(p).toMatchObject({ kind: 'change', delta: -150, goals: { kcal: 2050, protein: 150, carbs: 163, fat: 70, custom: true } });
  });

  it('small differences are left alone', () => {
    expect(proposeGoals({ expenditureKcal: 2580, avgIntake: 2000, profile, goals: appGoals(2000) })).toEqual({ kind: 'keep', target: 2030 });
  });

  it('never proposes going under the minimum when losing (1200 kcal for women)', () => {
    const p = proposeGoals({ expenditureKcal: 1500, avgIntake: 1400, profile, goals: appGoals(1300) });
    expect(p).toMatchObject({ kind: 'change', delta: -100, goals: { kcal: 1200 } });
    expect(proposeGoals({ expenditureKcal: 1500, avgIntake: 1400, profile, goals: appGoals(1200) })).toMatchObject({ kind: 'keep' });
  });

  it('never proposes eating less when the person ate under the minimum or well under the goal', () => {
    // 826 kcal a day on average: meals are missing, or they already eat very little.
    // Point 67: with an expenditure under the minimum, the target is the expenditure (never the 1200 minimum above it).
    expect(proposeGoals({ expenditureKcal: 1130, avgIntake: 826, profile, goals: appGoals(1450) })).toEqual({ kind: 'lowIntake', target: 1130 });
    // 1300 kcal against a 2000 goal (under 70 %).
    expect(proposeGoals({ expenditureKcal: 1700, avgIntake: 1300, profile, goals: appGoals(2000) })).toMatchObject({ kind: 'lowIntake' });
    // Raising the goal is still proposed.
    expect(proposeGoals({ expenditureKcal: 2600, avgIntake: 1300, profile: { ...profile, goal: 'maintain' }, goals: appGoals(2000) })).toMatchObject({ kind: 'change', delta: 150 });
  });

  it('point 68: with a BMI under 18.5 it never proposes a deficit, even with «Bajar» saved', () => {
    const thin: Profile = { ...profile, weightKg: 45, heightCm: 170 };
    const p = proposeGoals({ expenditureKcal: 1900, avgIntake: 1900, profile: thin, goals: { ...goalsForCalories(1900, thin), waterMl: 2000 } });
    expect(p).toMatchObject({ kind: 'keep', target: 1900 });
  });

  it('never proposes eating less when the expenditure is under the resting metabolism (meals are missing)', () => {
    const now = new Date(2026, 9, 1);
    // Resting metabolism of the profile: 1470 kcal. An estimate of 1210 means the diary is incomplete.
    expect(proposeGoals({ expenditureKcal: 1210, avgIntake: 1246, profile: { ...profile, weightKg: 78 }, goals: appGoals(1460), now })).toEqual({
      kind: 'belowResting',
      target: 1200,
      restingKcal: 1460,
    });
    expect(proposeGoals({ expenditureKcal: 1450, avgIntake: 1400, profile, goals: appGoals(1700), now })).toMatchObject({ kind: 'belowResting', restingKcal: 1470 });
    // At or over the resting metabolism the proposal stands; raising the goal is never blocked.
    expect(proposeGoals({ expenditureKcal: 1500, avgIntake: 1400, profile, goals: appGoals(1300), now })).toMatchObject({ kind: 'change', delta: -100 });
    expect(proposeGoals({ expenditureKcal: 1400, avgIntake: 1350, profile: { ...profile, goal: 'maintain' }, goals: appGoals(1300), now })).toMatchObject({ kind: 'change', delta: 100 });
  });

  it('maintaining and gaining aim at the expenditure (plus the weekly pace)', () => {
    expect(proposeGoals({ expenditureKcal: 2400, avgIntake: 2300, profile: { ...profile, goal: 'maintain' }, goals: appGoals(2300) })).toMatchObject({ kind: 'change', target: 2400, delta: 100 });
    expect(proposeGoals({ expenditureKcal: 2400, avgIntake: 2300, profile: { ...profile, goal: 'gain', weeklyRateKg: 0.25 }, goals: appGoals(2400) })).toMatchObject({ kind: 'change', target: 2680, delta: 150 });
  });

  it('the review day of each week, chosen by the person (Monday by default)', () => {
    expect(reviewWeekKey(TODAY, 1)).toBe('2026-09-28');
    expect(reviewWeekKey(TODAY, 0)).toBe('2026-09-27');
    expect(reviewWeekKey(TODAY, 4)).toBe(TODAY);
    expect(reviewWeekKey(TODAY, 5)).toBe('2026-09-25');
    expect(sanitizeReviewDay(7)).toBe(1);
    expect(sanitizeReviewDay(3)).toBe(3);
  });

  it('due once a week until done; never while paused', () => {
    const state = sanitizeReviewState({ week: '2026-09-21', previous: null, paused: false }, sanitizeGoals);
    expect(reviewDue(state, TODAY, 1)).toBe(true);
    expect(reviewDue({ ...state, week: '2026-09-28' }, TODAY, 1)).toBe(false);
    expect(reviewDue({ ...state, paused: true }, TODAY, 1)).toBe(false);
    expect(sanitizeReviewState('x', sanitizeGoals)).toEqual({ week: null, previous: null, paused: false });
  });
});

describe('estimated date (improvement 4)', () => {
  // Weigh-ins every 2 days over the last 2 weeks, the trend going down 0.5 kg a week.
  const losing: TrendPoint[] = Array.from({ length: 8 }, (_, i) => {
    const kg = 80 - (0.5 / 7) * 2 * i;
    return { date: addDays(TODAY, -14 + i * 2), kg, trend: Math.round(kg * 100) / 100 };
  });

  it('a range of dates while the weight moves towards the goal', () => {
    const d = estimateGoalDate({ today: TODAY, trend: losing, targetKg: 75 });
    if (!d.ok) throw new Error(d.reason);
    expect(d.kgLeft).toBe(-4);
    // About 8 weeks at this pace: between 6.4 and 10.7 weeks.
    expect(d.earliest > TODAY && d.earliest < d.latest).toBe(true);
    expect(d.earliest).toBe(addDays(TODAY, 45));
    expect(d.latest).toBe(addDays(TODAY, 75));
  });

  it('no date without a goal weight, when moving away from it, when reached or too far', () => {
    expect(estimateGoalDate({ today: TODAY, trend: losing, targetKg: null })).toEqual({ ok: false, reason: 'no_target' });
    expect(estimateGoalDate({ today: TODAY, trend: losing, targetKg: 85 })).toEqual({ ok: false, reason: 'away' });
    expect(estimateGoalDate({ today: TODAY, trend: losing, targetKg: 79.2 })).toEqual({ ok: false, reason: 'reached' });
    expect(estimateGoalDate({ today: TODAY, trend: losing, targetKg: 30 })).toEqual({ ok: false, reason: 'too_far' });
    expect(estimateGoalDate({ today: TODAY, trend: losing.slice(0, 2), targetKg: 75 })).toEqual({ ok: false, reason: 'no_rate' });
    expect(sanitizeTargetWeight(500)).toBeNull();
    expect(sanitizeTargetWeight(70)).toBe(70);
  });
});

describe('accepting and undoing a review (audit L03)', () => {
  const g = (kcal: number): Goals => ({ ...goalsForCalories(kcal, profile), waterMl: 2600 });
  const empty = { week: null, previous: null, paused: false };
  it('accepting stores the previous goals with the week; undoing clears them', () => {
    const s = acceptedState(empty, '2026-09-28', g(1800));
    expect(s).toEqual({ week: '2026-09-28', previous: g(1800), paused: false });
    expect(undoneState(s)).toEqual({ week: '2026-09-28', previous: null, paused: false });
  });
  it('the card (and Deshacer) stays while the accepted change can be undone, even with no proposal', () => {
    const s = acceptedState(empty, '2026-09-28', g(1800));
    expect(showGoalCard(false, s, true)).toBe(true);
    expect(showGoalCard(false, s, false)).toBe(false);
    expect(showGoalCard(false, undoneState(s), true)).toBe(false);
    expect(showGoalCard(true, empty, false)).toBe(true);
  });
});

describe('goal date ignores weigh-ins after today (audit L07)', () => {
  it('a future point changes neither the rate nor the current weight', () => {
    const past: TrendPoint[] = [-12, -8, -4, 0].map((o, i) => ({ date: addDays(TODAY, o), kg: 80 - i * 0.4, trend: 80 - i * 0.4 }));
    const future: TrendPoint = { date: addDays(TODAY, 3), kg: 70, trend: 70 };
    const base = estimateGoalDate({ today: TODAY, trend: past, targetKg: 75 });
    expect(estimateGoalDate({ today: TODAY, trend: [...past, future], targetKg: 75 })).toEqual(base);
  });
});

describe('editing a weigh-in (audit L06)', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { editedWeightKg } = require('../units') as typeof import('../units');
  it('moving only the date keeps 80.13 kg exactly; a typed change is rounded to 0.01', () => {
    expect(editedWeightKg(80.13, '80.1', '80.1', 'metric')).toBe(80.13);
    expect(editedWeightKg(80.13, '80.1', '80.1', 'imperial')).toBe(80.13);
    expect(editedWeightKg(80.13, '81', '80.1', 'metric')).toBe(81);
  });
});
