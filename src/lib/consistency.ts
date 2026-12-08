import { addDays } from './dates';

/**
 * «Tu constancia» (phase 7 design; improvement 26, badges): habits the user can see in their own
 * data — days logged, days marked complete, days with the water goal — and badges for keeping them
 * up. Like the streak (src/lib/streak.ts), nothing here rewards eating more or less, losing more
 * weight or making up for a day: only writing things down, finishing the day's log and drinking
 * water. A complete log is about the data, not about how good the diet was.
 */

/** Longest run of consecutive days in `days` ('YYYY-MM-DD', any order). */
export function longestRun(days: Iterable<string>): number {
  const set = new Set(days);
  let best = 0;
  for (const day of set) {
    // Only count from the first day of each run.
    if (set.has(addDays(day, -1))) continue;
    let length = 1;
    let next = addDays(day, 1);
    while (set.has(next)) {
      length++;
      next = addDays(next, 1);
    }
    best = Math.max(best, length);
  }
  return best;
}

/** Days whose water reached the goal (a goal of 0 or less counts no day); L3-02: the goal can be the one in force on each day. */
export function waterGoalDays(water: readonly { date: string; ml: number }[], goalMl: number | ((date: string) => number)): string[] {
  const goalOf = typeof goalMl === 'function' ? goalMl : () => goalMl;
  return water.filter((w) => goalOf(w.date) > 0 && w.ml >= goalOf(w.date)).map((w) => w.date);
}

export type BadgeId =
  | 'streak3'
  | 'streak7'
  | 'streak14'
  | 'streak30'
  | 'streak60'
  | 'streak100'
  | 'firstComplete'
  | 'completeWeek'
  | 'water7';

export type Badge = {
  id: BadgeId;
  earned: boolean;
  /** The day it was first earned ('YYYY-MM-DD'), checkable in the diary; null while not earned. */
  earnedOn: string | null;
  /** Days towards it now (for one not earned yet) and how many it needs. */
  progress: number;
  target: number;
};

const STREAK_BADGES: [BadgeId, number][] = [
  ['streak3', 3],
  ['streak7', 7],
  ['streak14', 14],
  ['streak30', 30],
  ['streak60', 60],
  ['streak100', 100],
];

/** The first day on which a run of consecutive days in `days` reached `target` days (null: never). */
export function firstRunReaching(days: Iterable<string>, target: number): string | null {
  const sorted = [...new Set(days)].sort();
  let run = 0;
  let prev: string | null = null;
  for (const day of sorted) {
    run = prev !== null && addDays(prev, 1) === day ? run + 1 : 1;
    if (run >= target) return day;
    prev = day;
  }
  return null;
}

/** The run of consecutive days that reaches today (or yesterday, while today is still open). */
function currentRun(days: Set<string>, today: string): number {
  let day = days.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (days.has(day)) {
    count++;
    day = addDays(day, -1);
  }
  return count;
}

/**
 * Every badge, earned or not. A badge stays earned once its run happened, even if the run later
 * broke; the progress of one not earned yet is the current run.
 */
export function computeBadges(input: { loggedDays: Iterable<string>; completeDays: Iterable<string>; waterDays: Iterable<string>; today: string }): Badge[] {
  const logged = new Set(input.loggedDays);
  const complete = new Set(input.completeDays);
  const water = new Set(input.waterDays);
  const loggedNow = currentRun(logged, input.today);
  const badges: Badge[] = STREAK_BADGES.map(([id, target]) => {
    const earnedOn = firstRunReaching(logged, target);
    return { id, earned: earnedOn !== null, earnedOn, progress: Math.min(loggedNow, target), target };
  });
  const firstComplete = firstRunReaching(complete, 1);
  badges.push({ id: 'firstComplete', earned: firstComplete !== null, earnedOn: firstComplete, progress: Math.min(complete.size, 1), target: 1 });
  const completeWeek = firstRunReaching(complete, 7);
  badges.push({ id: 'completeWeek', earned: completeWeek !== null, earnedOn: completeWeek, progress: Math.min(currentRun(complete, input.today), 7), target: 7 });
  const water7 = firstRunReaching(water, 7);
  badges.push({ id: 'water7', earned: water7 !== null, earnedOn: water7, progress: Math.min(currentRun(water, input.today), 7), target: 7 });
  return badges;
}

/**
 * The badges to show: every earned one, and of each series not finished only the next one (so a
 * new user sees three goals, not nine locked boxes).
 */
export function visibleBadges(badges: readonly Badge[]): Badge[] {
  const nextStreak = badges.find((b) => b.id.startsWith('streak') && !b.earned);
  return badges.filter((b) => b.earned || b === nextStreak || (!b.id.startsWith('streak') && !b.earned));
}
