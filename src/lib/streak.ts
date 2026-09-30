import { addDays, isValidDateKey } from './dates';

/*
 * Logging streak: consecutive local days (device calendar, 'YYYY-MM-DD') with at least one food
 * logged. It rewards writing things down, never eating more or less: calories and goals don't
 * count, only that the day was logged. Water or weight alone don't make a day count.
 *
 * It is computed from the diary every time (not kept as a counter), so edits of past days, deleted
 * entries and restored backups are always reflected, and recomputing it is idempotent.
 * While today has nothing logged yet, a streak that reached yesterday is still shown: the day is
 * not over.
 */

export type Streak = {
  /** Days in the streak (0 = none). */
  days: number;
  /** First day of the streak, or null when there is none. */
  start: string | null;
  loggedToday: boolean;
};

export function computeStreak(loggedDays: Iterable<string>, today: string): Streak {
  const days = new Set(loggedDays);
  const loggedToday = days.has(today);
  let day = loggedToday ? today : addDays(today, -1);
  let count = 0;
  let start: string | null = null;
  while (days.has(day)) {
    count++;
    start = day;
    day = addDays(day, -1);
  }
  return { days: count, start, loggedToday };
}

/** Streak lengths that get a celebration. */
export const STREAK_MILESTONES = [3, 7, 14, 30, 60, 100, 180, 365] as const;

/** Last milestone celebrated, kept in kv (`streakCelebrated`) so each one is celebrated once. */
export type CelebratedMilestone = { start: string; days: number };

/**
 * Milestone to celebrate now, if any. Only when today is logged (the celebration answers the
 * user's own action), once per milestone of a streak. A streak that grew backwards (a past day
 * logged later) or merged with an older one is the same streak: its milestones aren't repeated.
 */
export function milestoneToCelebrate(streak: Streak, last: CelebratedMilestone | null): number | null {
  if (!streak.loggedToday || !streak.start) return null;
  const reached = STREAK_MILESTONES.filter((m) => m <= streak.days).at(-1);
  if (reached === undefined) return null;
  // The celebrated streak started inside the current one: it is the same run of days.
  if (last && last.start >= streak.start && last.days >= reached) return null;
  return reached;
}

export function sanitizeCelebrated(v: unknown): CelebratedMilestone | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  if (typeof o.start !== 'string' || !isValidDateKey(o.start)) return null;
  if (typeof o.days !== 'number' || !Number.isInteger(o.days) || o.days < 1) return null;
  return { start: o.start, days: o.days };
}

/** i18n key of the message for a milestone (the first ones have their own words). */
export function milestoneMessageKey(days: number): string {
  return [3, 7, 14, 30].includes(days) ? `streak.milestone${days}` : 'streak.milestoneOther';
}
