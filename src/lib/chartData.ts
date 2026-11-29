import { addDays, daysBetween } from './dates';

/**
 * The data behind the calorie chart in Progreso (redesign of 2 October 2026, PRO01 and PRO02), kept
 * apart from drawing so it can be tested: one bar per day for 7 and 30 days, one per week for 90
 * (said under the chart). A day with nothing logged has no value (null): it is "no record", never a
 * zero and never a fast. Averages count only the days that have a value, and say how many.
 */

export type DayKcal = { date: string; kcal: number };

export type CalorieBar = {
  /** First day the bar covers ('YYYY-MM-DD'). */
  from: string;
  /** Last day it covers (the same day for daily bars). */
  to: string;
  /** Calories of the day, or the average of the logged days of the week; null without any. */
  value: number | null;
  /** Days with something logged that the value includes (1 or 0 for daily bars). */
  days: number;
};

/** Days from `from` to `to` (both included) with their calories; days without a record are null. */
export function dailyBars(from: string, to: string, logged: readonly DayKcal[], only?: ReadonlySet<string>): CalorieBar[] {
  const byDate = new Map(logged.filter((d) => d.kcal > 0 && (!only || only.has(d.date))).map((d) => [d.date, d.kcal]));
  const count = daysBetween(from, to) + 1;
  return Array.from({ length: count }, (_, i) => {
    const date = addDays(from, i);
    const kcal = byDate.get(date);
    return { from: date, to: date, value: kcal ?? null, days: kcal === undefined ? 0 : 1 };
  });
}

/**
 * Weeks of 7 days ending on `to` (the first one may be shorter), each with the average of its logged
 * days. Used for 90 days, where a bar a day would be too thin to read or touch.
 */
export function weeklyBars(from: string, to: string, logged: readonly DayKcal[], only?: ReadonlySet<string>): CalorieBar[] {
  const days = dailyBars(from, to, logged, only);
  const out: CalorieBar[] = [];
  for (let end = days.length; end > 0; end -= 7) {
    const week = days.slice(Math.max(0, end - 7), end);
    const withValue = week.filter((d) => d.value !== null);
    const sum = withValue.reduce((s, d) => s + (d.value ?? 0), 0);
    out.unshift({ from: week[0].from, to: week[week.length - 1].to, value: withValue.length ? sum / withValue.length : null, days: withValue.length });
  }
  return out;
}

/** Average of the days with a record, with how many there were (null average: none). */
export function averageOfLogged(bars: readonly CalorieBar[]): { value: number | null; days: number } {
  let sum = 0;
  let days = 0;
  for (const b of bars) {
    if (b.value === null) continue;
    sum += b.value * b.days;
    days += b.days;
  }
  return { value: days ? sum / days : null, days };
}

/**
 * Round axis ticks from zero up past the highest value and the goal: 0, step, 2·step… with a step of
 * 1, 2 or 5 times a power of ten, aiming at three or four lines.
 */
export function axisTicks(max: number): number[] {
  if (!(max > 0)) return [0];
  const raw = max / 3;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? 10 * power;
  const ticks = [0];
  while (ticks[ticks.length - 1] < max) ticks.push(Math.round((ticks[ticks.length - 1] + step) * 1000) / 1000);
  return ticks;
}

/**
 * Ticks for a value that doesn't start at zero (weight, measurements): round numbers around the
 * lowest and highest values, at least one unit apart in total, so a flat line sits in the middle
 * instead of filling the chart with noise.
 */
export function rangeTicks(min: number, max: number): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [];
  const mid = (min + max) / 2;
  const span = Math.max(max - min, 1);
  const lo = mid - span * 0.6;
  const hi = mid + span * 0.6;
  const raw = (hi - lo) / 3;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? 10 * power;
  const first = Math.floor(lo / step) * step;
  const ticks: number[] = [];
  for (let v = first; v < hi + step * 0.999; v += step) ticks.push(Math.round(v * 1000) / 1000);
  return ticks;
}

/**
 * True when the period has nothing at all to draw: no logged day and no weight. It looks at the data
 * BEFORE the «Solo completos» filter, so the filter control never disappears with its own result (audit L04).
 */
export function hasNoProgressData(days: readonly DayKcal[], weightCount: number): boolean {
  return weightCount === 0 && !days.some((d) => d.kcal > 0);
}
