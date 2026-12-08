import { dateForDay, dayTarget, GUIDE_DAYS, guideDay, mealTarget, setTarget } from './guideExample';
import type { GuideGoal } from './plans';

/*
 * The challenge's (28 days) rest timer and end-of-challenge summary (phase A2 leftovers, 5 October 2026).
 * Pure functions: the guide screen (src/app/guide.tsx) shows them.
 */

/** Rest between sets, in seconds: where the timer starts, how much «+15 s» adds and its ceiling. */
export const REST_SECONDS = 60;
export const REST_STEP = 15;
export const REST_MAX = 300;

/** Whole seconds left of a rest that ends at `endsAt` (ms), never below 0. From the clock, so a phone that sleeps loses nothing. */
export function restLeft(endsAt: number, now: number): number {
  return Math.max(0, Math.ceil((endsAt - now) / 1000));
}

/** «+15 s», without going past REST_MAX from now. */
export function restExtended(endsAt: number, now: number): number {
  return Math.min(Math.max(endsAt, now) + REST_STEP * 1000, now + REST_MAX * 1000);
}

/** 75 → «1:15». */
export function formatRest(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

type Marks = Readonly<Record<string, { done: boolean } | undefined>>;

export type GuideSummary = {
  daysDone: number;
  mealsDone: number;
  mealsTotal: number;
  setsDone: number;
  setsTotal: number;
  /** The longest run of days marked as done, one after the other. */
  bestStreak: number;
};

/** What the person did in the challenge's days, from their marks. */
export function guideSummary(goal: GuideGoal, marks: Marks): GuideSummary {
  const summary: GuideSummary = { daysDone: 0, mealsDone: 0, mealsTotal: 0, setsDone: 0, setsTotal: 0, bestStreak: 0 };
  let streak = 0;
  for (let day = 1; day <= GUIDE_DAYS; day++) {
    const plan = guideDay(goal, day);
    for (const meal of plan.meals) {
      summary.mealsTotal++;
      if (marks[mealTarget(day, meal.meal)]?.done) summary.mealsDone++;
    }
    plan.routine.forEach((item, index) => {
      for (let set = 1; set <= item.sets; set++) {
        summary.setsTotal++;
        if (marks[setTarget(day, index, set)]?.done) summary.setsDone++;
      }
    });
    if (marks[dayTarget(day)]?.done) {
      summary.daysDone++;
      streak++;
      summary.bestStreak = Math.max(summary.bestStreak, streak);
    } else {
      streak = 0;
    }
  }
  return summary;
}

/**
 * L3-23: the weight at the start and at the end of the challenge, when the person logged it: the first and the last weight
 * logged between day 1 and day 28, if they are on different days. Null otherwise (nothing is made up or estimated).
 */
export function retoWeights(rows: readonly { date: string; kg: number }[], startDate: string): { first: { date: string; kg: number }; last: { date: string; kg: number } } | null {
  const end = dateForDay(startDate, GUIDE_DAYS);
  const inside = rows.filter((r) => r.date >= startDate && r.date <= end && Number.isFinite(r.kg) && r.kg > 0).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const first = inside[0];
  const last = inside[inside.length - 1];
  return first && last && first.date !== last.date ? { first, last } : null;
}

/** The summary shows once the challenge's days are over, or as soon as its last day is marked as done. */
export function showSummary(currentDay: number, marks: Marks): boolean {
  return currentDay > GUIDE_DAYS || !!marks[dayTarget(GUIDE_DAYS)]?.done;
}
