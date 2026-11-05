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
  /** With protectors on: the single missed days a protector covered, oldest first. */
  protectedDays?: string[];
  /** With protectors on: protectors kept for a future missed day (0 to PROTECTOR_MAX). */
  protectors?: number;
};

/**
 * Streak protector (improvement 11 of docs/MEJORAS_COMPETENCIA.md): every PROTECTOR_EVERY logged days in a row earn
 * one, up to PROTECTOR_MAX kept. A protector covers one missed day between two logged days, so a wedding or a trip
 * doesn't erase weeks of logging. Two missed days in a row still end the streak. It is given, never sold, and it
 * is computed from the diary like the streak itself (same answer every time, after edits or a restored backup).
 */
export const PROTECTOR_EVERY = 7;
export const PROTECTOR_MAX = 2;
/** How far back a streak with protectors is followed. */
const PROTECTOR_WINDOW_DAYS = 800;

/** The streak with protectors: walks the diary forwards, earning and spending them as the days go. */
export function computeProtectedStreak(loggedDays: Iterable<string>, today: string): Streak {
  const days = new Set([...loggedDays].filter((d) => d <= today));
  const loggedToday = days.has(today);
  let run = 0;
  let earned = 0;
  let bank = 0;
  let start: string | null = null;
  let covered: string[] = [];
  const first = addDays(today, -PROTECTOR_WINDOW_DAYS);
  for (let day = first; day < today; day = addDays(day, 1)) {
    if (days.has(day)) {
      if (run === 0) {
        start = day;
        earned = 0;
        bank = 0;
        covered = [];
      }
      run++;
      earned++;
      if (earned % PROTECTOR_EVERY === 0) bank = Math.min(PROTECTOR_MAX, bank + 1);
      continue;
    }
    // A missed day (today does not count: it isn't over). Covered only between two logged days.
    const next = addDays(day, 1);
    const nextLogged = days.has(next);
    if (run > 0 && bank > 0 && nextLogged) {
      bank--;
      covered.push(day);
      continue;
    }
    run = 0;
    start = null;
    bank = 0;
    covered = [];
  }
  if (loggedToday) {
    if (run === 0) start = today;
    run++;
    earned++;
    if (earned % PROTECTOR_EVERY === 0) bank = Math.min(PROTECTOR_MAX, bank + 1);
  }
  return { days: run, start: run > 0 ? start : null, loggedToday, protectedDays: covered, protectors: run > 0 ? bank : 0 };
}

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
