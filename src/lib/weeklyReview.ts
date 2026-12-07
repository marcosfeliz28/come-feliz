import { addDays, daysBetween, fromDateKey } from './dates';
import { bmr, goalsForCalories, isUnderweight, KCAL_PER_KG, MIN_KCAL } from './nutrition';
import { weeklyRate, type TrendPoint } from './trend';
import type { Goals, Profile } from './types';

/**
 * Improvements 2, 3 and 4 (Avanzado): the estimated expenditure, the weekly review and the estimated
 * date. Decisions of the owner (2 October 2026):
 *   - the expenditure is shown only with 2 weeks of data: at least 10 logged days and 4 weigh-ins that
 *     are at least 7 days apart (audit L02: a few weigh-ins in a row are not a trend);
 *   - the weekly review proposes at most 150 kcal of change; the person accepts it, keeps their goal,
 *     pauses the review or undoes it. Nothing changes a goal by itself;
 *   - the date to reach the goal weight is a range of months, only while the weight moves towards it;
 *   - each person picks the review day (Monday by default).
 * Pure functions (no database), tested directly.
 */

/** Days of data looked at (ending yesterday: today isn't finished). */
export const WINDOW_DAYS = 14;
export const MIN_LOGGED_DAYS = 10;
export const MIN_WEIGH_INS = 4;
/**
 * The weigh-ins must also be spread out: from the first to the last at least this many days apart (so they
 * fall in two different weeks). Four weigh-ins in three days say nothing about a weekly trend.
 */
export const MIN_WEIGH_SPAN_DAYS = 7;
/** Largest change of the calorie goal a review proposes. */
export const MAX_CHANGE_KCAL = 150;
/** Smaller differences aren't worth a change. */
export const MIN_CHANGE_KCAL = 50;
/**
 * The review never proposes eating less when the person ate, on average, under the minimum (1200 or
 * 1500 kcal) or under 70 % of their goal: either meals are missing from the diary or they are already
 * eating very little. Nor when the estimated expenditure is under the resting metabolism (Mifflin–St
 * Jeor): nobody burns less than that in a day, so meals are missing and the estimate is too low. It
 * says so instead.
 */
export const LOW_INTAKE_SHARE = 0.7;
/** An estimate outside this range means the data doesn't add up (something isn't being logged). */
export const PLAUSIBLE_KCAL = { min: 1000, max: 6000 } as const;
/** The date is a range: the current pace up to 25 % faster or slower. */
export const PACE_SPREAD = 0.25;
/** No date beyond two years. */
export const MAX_WEEKS = 104;
export const DEFAULT_REVIEW_DAY = 1; // Monday (0 = Sunday, like Date.getDay)
export const TARGET_WEIGHT_KG = { min: 30, max: 300 } as const;

export type DayIntake = { date: string; kcal: number };

export type Expenditure =
  | {
      ok: true;
      /** Estimated daily expenditure, rounded to 10 kcal. */
      kcal: number;
      avgIntake: number;
      /** Days whose intake was used (complete days when there are enough, else logged days). */
      days: number;
      usedComplete: boolean;
      /** Trend change per week in the window (kg; negative = losing). */
      kgPerWeek: number;
    }
  | {
      ok: false;
      reason: 'data' | 'implausible';
      logged: number;
      weighIns: number;
      /** Days from the first to the last weigh-in of the window (0 with fewer than two). */
      spanDays: number;
    };

/** The 14 days the estimate looks at: from 14 days ago to yesterday. */
export function reviewWindow(today: string): { from: string; to: string } {
  return { from: addDays(today, -WINDOW_DAYS), to: addDays(today, -1) };
}

/**
 * Estimated expenditure = average intake − (trend change in kg per day × 7700). Days marked complete
 * are used when there are at least 10 (they are the most reliable); otherwise every logged day.
 */
export function estimateExpenditure(input: {
  today: string;
  intake: readonly DayIntake[];
  completeDays: readonly string[];
  trend: readonly TrendPoint[];
}): Expenditure {
  const { from, to } = reviewWindow(input.today);
  const inWindow = (d: string) => d >= from && d <= to;
  const logged = input.intake.filter((d) => inWindow(d.date) && d.kcal > 0);
  const complete = new Set(input.completeDays.filter(inWindow));
  const weighIns = input.trend.filter((p) => inWindow(p.date));
  const spanDays = weighIns.length >= 2 ? daysBetween(weighIns[0].date, weighIns[weighIns.length - 1].date) : 0;
  if (logged.length < MIN_LOGGED_DAYS || weighIns.length < MIN_WEIGH_INS || spanDays < MIN_WEIGH_SPAN_DAYS) {
    return { ok: false, reason: 'data', logged: logged.length, weighIns: weighIns.length, spanDays };
  }
  const completeLogged = logged.filter((d) => complete.has(d.date));
  const usedComplete = completeLogged.length >= MIN_LOGGED_DAYS;
  const used = usedComplete ? completeLogged : logged;
  const avgIntake = used.reduce((s, d) => s + d.kcal, 0) / used.length;
  const first = weighIns[0];
  const last = weighIns[weighIns.length - 1];
  const span = Math.max(1, spanDays);
  const kgPerDay = (last.trend - first.trend) / span;
  const kcal = Math.round((avgIntake - kgPerDay * KCAL_PER_KG) / 10) * 10;
  if (kcal < PLAUSIBLE_KCAL.min || kcal > PLAUSIBLE_KCAL.max) {
    return { ok: false, reason: 'implausible', logged: logged.length, weighIns: weighIns.length, spanDays };
  }
  return { ok: true, kcal, avgIntake: Math.round(avgIntake), days: used.length, usedComplete, kgPerWeek: Math.round(kgPerDay * 7 * 100) / 100 };
}

export type Proposal =
  | { kind: 'keep'; target: number }
  | { kind: 'lowIntake'; target: number }
  | { kind: 'belowResting'; target: number; restingKcal: number }
  | { kind: 'change'; target: number; goals: Goals; delta: number; capped: boolean };

/**
 * What the review proposes for the calorie goal: the estimated expenditure minus (or plus) what the
 * person's weekly pace needs, never below the minimum when losing, and at most 150 kcal away from
 * the current goal. Goals calculated by the app keep the profile's split; goals set by hand (or by
 * the coach) keep their protein and fat, and only the carbohydrates move (the fat only if there are
 * no carbohydrates left).
 */
export function proposeGoals(input: { expenditureKcal: number; avgIntake: number; profile: Profile; goals: Goals; now?: Date }): Proposal {
  const { expenditureKcal, avgIntake, profile, goals } = input;
  const dailyDelta = (profile.weeklyRateKg * KCAL_PER_KG) / 7;
  let target = expenditureKcal;
  // The minimum only shortens a deficit: losing never proposes more than the expenditure (point 67).
  // With a BMI under 18.5 no deficit is proposed either (point 68).
  if (profile.goal === 'lose' && isUnderweight(profile)) target = expenditureKcal;
  else if (profile.goal === 'lose') target = Math.min(expenditureKcal, Math.max(expenditureKcal - dailyDelta, MIN_KCAL[profile.sex]));
  else if (profile.goal === 'gain') target = expenditureKcal + dailyDelta;
  target = Math.round(target / 10) * 10;

  const wanted = target - goals.kcal;
  if (Math.abs(wanted) < MIN_CHANGE_KCAL) return { kind: 'keep', target };
  if (wanted < 0 && avgIntake < Math.max(MIN_KCAL[profile.sex], goals.kcal * LOW_INTAKE_SHARE)) return { kind: 'lowIntake', target };
  const restingKcal = Math.round(bmr(profile, input.now) / 10) * 10;
  if (wanted < 0 && expenditureKcal < restingKcal) return { kind: 'belowResting', target, restingKcal };
  const delta = Math.max(-MAX_CHANGE_KCAL, Math.min(MAX_CHANGE_KCAL, wanted));
  let kcal = goals.kcal + delta;
  // Never propose going under the minimum when losing (a goal already under it isn't lowered further).
  if (profile.goal === 'lose' && delta < 0) kcal = Math.max(kcal, Math.min(goals.kcal, MIN_KCAL[profile.sex]));
  const realDelta = kcal - goals.kcal;
  if (Math.abs(realDelta) < MIN_CHANGE_KCAL) return { kind: 'keep', target };

  let next: Goals;
  if (goals.custom) {
    let carbs = goals.carbs + realDelta / 4;
    let fat = goals.fat;
    if (carbs < 0) {
      fat = Math.max(0, fat + (carbs * 4) / 9);
      carbs = 0;
    }
    next = { ...goals, kcal, carbs: Math.round(carbs), fat: Math.round(fat) };
  } else {
    next = { ...goalsForCalories(kcal, profile, input.now), waterMl: goals.waterMl, custom: false };
  }
  return { kind: 'change', target, goals: next, delta: realDelta, capped: realDelta !== wanted };
}

/** The review day of the week `today` is in: the latest review weekday on or before today. */
export function reviewWeekKey(today: string, reviewDay: number): string {
  const day = fromDateKey(today).getDay();
  return addDays(today, -((day - reviewDay + 7) % 7));
}

export const sanitizeReviewDay = (v: unknown): number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 6 ? v : DEFAULT_REVIEW_DAY;

export const sanitizeTargetWeight = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) && v >= TARGET_WEIGHT_KG.min && v <= TARGET_WEIGHT_KG.max ? v : null;

/** What the person did with a week's review (kv 'weeklyReview'). */
export type ReviewState = {
  /** The review day of the last week reviewed. */
  week: string | null;
  /** Goals before the last accepted change (to undo it). */
  previous: Goals | null;
  paused: boolean;
};

export function sanitizeReviewState(v: unknown, sanitizeGoals: (g: unknown) => Goals | null): ReviewState {
  const o = v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  return {
    week: typeof o.week === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.week) ? o.week : null,
    previous: sanitizeGoals(o.previous),
    paused: o.paused === true,
  };
}

/** The review state after accepting a change: remembers the goals it replaced, so it can be undone. */
export const acceptedState = (state: ReviewState, week: string, previous: Goals): ReviewState => ({ ...state, week, previous });
/** The review state after undoing the accepted change. */
export const undoneState = (state: ReviewState): ReviewState => ({ ...state, previous: null });
/**
 * Whether the goal card is shown. Besides when there is a proposal, it stays while this week's accepted
 * change can still be undone: Deshacer must not depend on the data that produced the proposal.
 */
export const showGoalCard = (hasProposal: boolean, state: ReviewState, doneThisWeek: boolean): boolean =>
  hasProposal || (doneThisWeek && state.previous !== null);

/** True when this week's review hasn't been done yet (and the review isn't paused). */
export const reviewDue = (state: ReviewState, today: string, reviewDay: number): boolean =>
  !state.paused && state.week !== reviewWeekKey(today, reviewDay);

export type GoalDate =
  | { ok: true; earliest: string; latest: string; kgLeft: number }
  | { ok: false; reason: 'no_target' | 'no_rate' | 'reached' | 'away' | 'too_far' };

/**
 * When the goal weight would be reached at the pace of the last two weeks, as a range (the pace up to
 * 25 % faster or slower). Only while the trend moves towards the goal weight.
 */
export function estimateGoalDate(input: { today: string; trend: readonly TrendPoint[]; targetKg: number | null }): GoalDate {
  const { today, targetKg } = input;
  // The same cut for the whole series: a weigh-in dated after today (imported, clock change) is not used for
  // the rate nor for the current weight (audit L07).
  const trend = input.trend.filter((p) => p.date <= today);
  if (targetKg === null) return { ok: false, reason: 'no_target' };
  const rate = weeklyRate(trend, today);
  const current = trend[trend.length - 1]?.trend;
  if (rate === null || current === undefined) return { ok: false, reason: 'no_rate' };
  const kgLeft = targetKg - current;
  if (Math.abs(kgLeft) < 0.3) return { ok: false, reason: 'reached' };
  if (Math.abs(rate) < 0.1 || Math.sign(rate) !== Math.sign(kgLeft)) return { ok: false, reason: 'away' };
  const weeks = kgLeft / rate;
  const fast = weeks / (1 + PACE_SPREAD);
  const slow = weeks / (1 - PACE_SPREAD);
  if (slow > MAX_WEEKS) return { ok: false, reason: 'too_far' };
  const at = (w: number) => addDays(today, Math.round(w * 7));
  return { ok: true, earliest: at(fast), latest: at(slow), kgLeft: Math.round(kgLeft * 10) / 10 };
}
