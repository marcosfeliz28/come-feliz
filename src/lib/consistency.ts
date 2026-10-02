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

/** Days whose water reached the goal (a goal of 0 or less counts no day). */
export function waterGoalDays(water: readonly { date: string; ml: number }[], goalMl: number): string[] {
  if (!(goalMl > 0)) return [];
  return water.filter((w) => w.ml >= goalMl).map((w) => w.date);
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
  const loggedBest = longestRun(logged);
  const loggedNow = currentRun(logged, input.today);
  const badges: Badge[] = STREAK_BADGES.map(([id, target]) => ({
    id,
    earned: loggedBest >= target,
    progress: Math.min(loggedNow, target),
    target,
  }));
  badges.push({ id: 'firstComplete', earned: complete.size > 0, progress: Math.min(complete.size, 1), target: 1 });
  badges.push({ id: 'completeWeek', earned: longestRun(complete) >= 7, progress: Math.min(currentRun(complete, input.today), 7), target: 7 });
  badges.push({ id: 'water7', earned: longestRun(water) >= 7, progress: Math.min(currentRun(water, input.today), 7), target: 7 });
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
