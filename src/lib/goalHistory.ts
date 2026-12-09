import type { Goals } from './types';

/*
 * L3-02 (GPT-014): the goal in force on each day. When the daily goal changes, the change is written with its date, so a
 * closed week keeps being judged against the goal it had (days on target, protein and water days, the weekly summary) and
 * is never recalculated with today's goal.
 *
 * No migration: the history starts empty and every day reads the current goal, as before. The first change writes the goal
 * it replaces as in force «since the start» and the new one from today; several changes on the same day keep the last one.
 * When the only entry is today's (the onboarding goal, changed the same day), the goal it replaces is kept «since the start»
 * too, so the days before today never read the new goal.
 * Kept in the kv table (`goalHistory`), travels in backups like the goals themselves.
 */

export const GOAL_HISTORY_KV = 'goalHistory';
/** Date of the first entry: «since the start» (any real day is later). */
export const SINCE_START = '0000-01-01';
/** At most this many entries; older ones merge into the first (two years of daily changes is far more than anyone makes). */
export const MAX_GOAL_CHANGES = 730;

export type GoalChange = { from: string; goals: Goals };

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Only valid entries, oldest first, one per day (the last one wins), at most MAX_GOAL_CHANGES. */
export function sanitizeGoalHistory(raw: unknown, sanitizeGoals: (g: unknown) => Goals | null): GoalChange[] {
  if (!Array.isArray(raw)) return [];
  const byDay = new Map<string, Goals>();
  for (const item of raw.slice(0, MAX_GOAL_CHANGES * 2)) {
    if (!item || typeof item !== 'object') continue;
    const { from, goals } = item as Record<string, unknown>;
    if (typeof from !== 'string' || !DATE.test(from)) continue;
    const clean = sanitizeGoals(goals);
    if (clean) byDay.set(from, clean);
  }
  return cap([...byDay].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([from, goals]) => ({ from, goals })));
}

function cap(history: GoalChange[]): GoalChange[] {
  if (history.length <= MAX_GOAL_CHANGES) return history;
  const kept = history.slice(history.length - MAX_GOAL_CHANGES);
  return [{ ...kept[0]!, from: SINCE_START }, ...kept.slice(1)];
}

/** Same numbers (the `custom` flag alone is not a new goal). */
export function sameGoals(a: Goals | null | undefined, b: Goals | null | undefined): boolean {
  if (!a || !b) return a === b;
  return a.kcal === b.kcal && a.protein === b.protein && a.carbs === b.carbs && a.fat === b.fat && a.waterMl === b.waterMl;
}

/**
 * The history after the goal changes from `previous` to `next` on `today`. Unchanged numbers leave it as it is. Entries dated
 * after today (a phone whose clock went back) give way to today's.
 */
export function recordGoalChange(history: readonly GoalChange[], previous: Goals | null, next: Goals, today: string): GoalChange[] {
  if (sameGoals(previous, next)) return history.slice();
  let out = history.filter((c) => c.from < today);
  // Nothing in force before today (an empty history, or only today's entry, e.g. the onboarding goal changed on the day it
  // was set; QA encargo 53): the goal being replaced stays in force «since the start», so earlier days keep reading it.
  if (out.length === 0 && previous) out = [{ from: SINCE_START, goals: previous }];
  // Back to the goal of the day before: today's entry is not needed.
  const before = out[out.length - 1];
  if (before && sameGoals(before.goals, next)) return cap(out);
  return cap([...out, { from: today, goals: next }]);
}

/** The goal in force on `date`: the last change on or before it; the earliest one for a day before all; `current` with no history. */
export function goalsOn(history: readonly GoalChange[], date: string, current: Goals): Goals {
  if (history.length === 0) return current;
  let found = history[0]!.goals;
  for (const change of history) {
    if (change.from > date) break;
    found = change.goals;
  }
  return found;
}

/**
 * What Hoy shows for the day on screen (QA 55): the goal in force that day, not today's (a past day kept today's goal). The
 * four numbers and the water goal; defaults while there are no goals yet.
 */
export function dayGoalsFor(goals: Goals | null, goalsOnDay: ((date: string) => Goals) | null, date: string) {
  const g = goals && goalsOnDay ? goalsOnDay(date) : goals;
  return { kcal: g?.kcal ?? 2000, protein: g?.protein ?? 0, carbs: g?.carbs ?? 0, fat: g?.fat ?? 0, waterMl: g?.waterMl ?? 2000 };
}
