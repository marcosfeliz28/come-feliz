import { addDays, daysBetween } from './dates';

/**
 * Improvement 1: the weight trend. Day-to-day weight jumps with water, salt, food in the gut… The
 * trend is an exponentially smoothed weight that follows the real direction and hides that noise
 * (it can't tell water from fat: it only smooths). Each weigh-in moves the trend 10 % of the way
 * towards it per day elapsed, so a gap of several days counts for more (like the Hacker's Diet
 * moving average, adapted to irregular weigh-ins).
 */
export const TREND_ALPHA = 0.1;
/** The weekly rate looks at the trend over this many days… */
export const RATE_WINDOW_DAYS = 14;
/** …and needs at least this many weigh-ins in that window, spread over at least a week. */
export const RATE_MIN_WEIGH_INS = 3;
export const RATE_MIN_SPAN_DAYS = 7;
/** Below this many kg per week (up or down), the weight counts as stable. */
export const STABLE_KG_PER_WEEK = 0.1;

export type TrendPoint = { date: string; kg: number; trend: number };

/**
 * Weigh-ins needed before the app shows a trend at all (redesign PES02): with fewer, it shows the
 * weigh-ins and says «Aún sin tendencia», never a line or a direction made from one or two points.
 */
export const MIN_TREND_WEIGH_INS = 3;
export const trendShown = (points: readonly unknown[]): boolean => points.length >= MIN_TREND_WEIGH_INS;
export type TrendDirection = 'down' | 'up' | 'stable';

/** The trend at each weigh-in, oldest first (`rows` in any order; one per day). */
export function weightTrend(rows: readonly { date: string; kg: number }[], alpha = TREND_ALPHA): TrendPoint[] {
  const sorted = [...rows].filter((r) => Number.isFinite(r.kg) && r.kg > 0).sort((a, b) => (a.date < b.date ? -1 : 1));
  const out: TrendPoint[] = [];
  let trend = 0;
  let last = '';
  for (const r of sorted) {
    if (out.length === 0) trend = r.kg;
    else {
      const days = Math.max(1, daysBetween(last, r.date));
      const weight = 1 - (1 - alpha) ** days;
      trend += weight * (r.kg - trend);
    }
    last = r.date;
    out.push({ date: r.date, kg: r.kg, trend: Math.round(trend * 100) / 100 });
  }
  return out;
}

/**
 * Kilos per week the trend moved over the last RATE_WINDOW_DAYS up to `today` (negative: losing).
 * Null when there aren't enough weigh-ins in the window to say.
 */
export function weeklyRate(points: readonly TrendPoint[], today: string): number | null {
  const from = addDays(today, -RATE_WINDOW_DAYS);
  const inWindow = points.filter((p) => p.date >= from && p.date <= today);
  if (inWindow.length < RATE_MIN_WEIGH_INS) return null;
  const first = inWindow[0];
  const last = inWindow[inWindow.length - 1];
  const span = daysBetween(first.date, last.date);
  if (span < RATE_MIN_SPAN_DAYS) return null;
  return Math.round(((last.trend - first.trend) / span) * 7 * 100) / 100;
}

export function trendDirection(ratePerWeek: number): TrendDirection {
  if (ratePerWeek <= -STABLE_KG_PER_WEEK) return 'down';
  if (ratePerWeek >= STABLE_KG_PER_WEEK) return 'up';
  return 'stable';
}
