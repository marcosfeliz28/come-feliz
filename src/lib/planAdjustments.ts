/*
 * The coach's plan adjustment every 28 days (decision of 8 Dec 2026, L3-05). The rhythm is decided: one adjustment every 28
 * days counted from day 1, never on the plan's last day nor after it. So a 4-week plan has none, an 8-week plan one (day 28)
 * and a 12-week plan two (days 28 and 56). How the plan's length is named in months waits for DM-05: nothing here says
 * «mes».
 *
 * Pure and dependency-free (date keys are counted in UTC, the same on the phone and in the Worker): «Mi plan» shows it
 * (src/components/PlanRunCard.tsx) and the server hands it to the Central (/v1/coach-app/services, server/src/routes/intake.ts).
 */

/** Days between two adjustments, from day 1. */
export const ADJUSTMENT_EVERY_DAYS = 28;

/** The plan days on which the coach adjusts a plan of `totalDays` days: every 28th day, strictly before the last day. */
export function adjustmentDays(totalDays: number): number[] {
  const out: number[] = [];
  if (!Number.isInteger(totalDays) || totalDays <= 0) return out;
  for (let day = ADJUSTMENT_EVERY_DAYS; day < totalDays; day += ADJUSTMENT_EVERY_DAYS) out.push(day);
  return out;
}

/** The first adjustment day on or after plan day `day` (the adjustment of today counts), or null when none is left. */
export function nextAdjustmentDay(totalDays: number, day: number): number | null {
  return adjustmentDays(totalDays).find((d) => d >= day) ?? null;
}

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 86_400_000;

function utcMs(key: string): number | null {
  const m = DATE.exec(key);
  if (!m) return null;
  const ms = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isFinite(ms) ? ms : null;
}

function keyOf(ms: number): string {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

export type NextAdjustment = {
  /** The plan day of the adjustment (28 or 56). */
  day: number;
  /** Its date, YYYY-MM-DD; null while the plan is paused (the date moves with the pause). */
  date: string | null;
};

/**
 * The next adjustment of a plan as its signed service says it: running (`active`, from day 1 to its last day) or paused.
 * `endDate` is the signed last day, which already includes the paused days, so today's plan day leaves them out (the same
 * count as src/lib/planRun.ts). Before day 1 the first adjustment is dated from day 1. Null for a plan that is not started,
 * finished, of 4 weeks, or past its last adjustment.
 */
export function nextAdjustment(input: { state: string; startDate: string | null; endDate: string | null; totalDays: number; today: string }): NextAdjustment | null {
  const { state, startDate, endDate, totalDays, today } = input;
  if ((state !== 'active' && state !== 'paused') || !startDate) return null;
  const start = utcMs(startDate);
  const now = utcMs(today);
  if (start === null || now === null || adjustmentDays(totalDays).length === 0) return null;
  const end = endDate ? utcMs(endDate) : null;
  if (end !== null && now > end) return null;
  const paused = end !== null ? Math.max(0, Math.round((end - start) / DAY_MS) + 1 - totalDays) : 0;
  const elapsed = Math.round((now - start) / DAY_MS) + 1;
  // Before day 1 nothing was paused yet: the adjustment falls on its plain day from day 1.
  const dayToday = elapsed < 1 ? 1 : Math.max(1, elapsed - paused);
  const day = nextAdjustmentDay(totalDays, dayToday);
  if (day === null) return null;
  if (state === 'paused') return { day, date: null };
  const date = elapsed < 1 ? keyOf(start + (day - 1) * DAY_MS) : keyOf(now + (day - dayToday) * DAY_MS);
  return { day, date };
}
