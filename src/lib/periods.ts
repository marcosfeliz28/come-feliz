import { addDays, daysBetween, fromDateKey, lastNDays } from './dates';
import type { Goals } from './types';
import type { TrendPoint } from './trend';

/**
 * Improvements 6 (weekly summary) and 38 (compare weeks and months): numbers of a period of days,
 * from what is in the diary. Pure functions (no database), so they are tested directly.
 */

/** One calendar day: what was eaten and drunk, and whether the user said the day was complete. */
export type DayData = { date: string; kcal: number; protein: number; carbs: number; fat: number; waterMl: number; complete: boolean };

/** A logged day "on target": between 80 % and 105 % of the calorie goal (the Progress screen's rule). */
export function isOnTarget(kcal: number, goalKcal: number): boolean {
  return kcal >= goalKcal * 0.8 && kcal <= goalKcal * 1.05;
}

/** Protein goal "met" on a day: at least 90 % of it. */
export const PROTEIN_MET_SHARE = 0.9;

export type PeriodStats = {
  from: string;
  to: string;
  /** Calendar days in the period. */
  days: number;
  /** Days with something logged. */
  logged: number;
  /** Days the user marked complete. */
  complete: number;
  /** Logged days within the calorie target. */
  onTarget: number;
  /** Logged days that reached the protein goal. */
  proteinDays: number;
  /** Days that reached the water goal. */
  waterDays: number;
  /** Averages over the logged days (null: nothing logged). */
  avg: { kcal: number; protein: number; carbs: number; fat: number } | null;
  /** Average water over days with water (null: none). */
  avgWaterMl: number | null;
  /** Change of the weight trend between the first and last weigh-ins of the period (null: fewer than 2). */
  weightChange: number | null;
};

/** Days `from`..`to` with whatever data exists (missing days are zeros). */
export function buildDays(
  from: string,
  to: string,
  totals: readonly { date: string; kcal: number; protein: number; carbs: number; fat: number }[],
  water: readonly { date: string; ml: number }[],
  completeDays: readonly string[],
): DayData[] {
  const byDate = new Map(totals.map((t) => [t.date, t]));
  const waterBy = new Map(water.map((w) => [w.date, w.ml]));
  const complete = new Set(completeDays);
  const count = daysBetween(from, to) + 1;
  return lastNDays(to, count).map((date) => {
    const t = byDate.get(date);
    return {
      date,
      kcal: t?.kcal ?? 0,
      protein: t?.protein ?? 0,
      carbs: t?.carbs ?? 0,
      fat: t?.fat ?? 0,
      waterMl: waterBy.get(date) ?? 0,
      complete: complete.has(date),
    };
  });
}

/**
 * `goals`: one goal for every day, or (L3-02) the goal in force on each day (src/lib/goalHistory.ts), so a closed period
 * keeps the goal it had.
 */
export function periodStats(days: readonly DayData[], goals: Goals | ((date: string) => Goals), trend: readonly TrendPoint[]): PeriodStats {
  const goalOf = typeof goals === 'function' ? goals : () => goals;
  const from = days[0]?.date ?? '';
  const to = days[days.length - 1]?.date ?? '';
  const logged = days.filter((d) => d.kcal > 0);
  const watered = days.filter((d) => d.waterMl > 0);
  const sum = (key: 'kcal' | 'protein' | 'carbs' | 'fat') => logged.reduce((s, d) => s + d[key], 0);
  const weighIns = trend.filter((p) => p.date >= from && p.date <= to);
  return {
    from,
    to,
    days: days.length,
    logged: logged.length,
    complete: days.filter((d) => d.complete).length,
    onTarget: logged.filter((d) => isOnTarget(d.kcal, goalOf(d.date).kcal)).length,
    proteinDays: logged.filter((d) => goalOf(d.date).protein > 0 && d.protein >= goalOf(d.date).protein * PROTEIN_MET_SHARE).length,
    waterDays: days.filter((d) => d.waterMl > 0 && d.waterMl >= goalOf(d.date).waterMl).length,
    avg: logged.length
      ? { kcal: sum('kcal') / logged.length, protein: sum('protein') / logged.length, carbs: sum('carbs') / logged.length, fat: sum('fat') / logged.length }
      : null,
    avgWaterMl: watered.length ? watered.reduce((s, d) => s + d.waterMl, 0) / watered.length : null,
    weightChange: weighIns.length >= 2 ? Math.round((weighIns[weighIns.length - 1].trend - weighIns[0].trend) * 100) / 100 : null,
  };
}

/** Monday to Sunday of the week before the one containing `today`. */
export function previousWeek(today: string): { from: string; to: string } {
  const day = fromDateKey(today).getDay(); // 0 = Sunday
  const sinceMonday = (day + 6) % 7;
  const thisMonday = addDays(today, -sinceMonday);
  return { from: addDays(thisMonday, -7), to: addDays(thisMonday, -1) };
}

/** The last `days` days up to `today`, and the `days` before them (for comparing). */
export function rollingPeriods(today: string, days: number): { current: { from: string; to: string }; previous: { from: string; to: string } } {
  const currentFrom = addDays(today, -(days - 1));
  return {
    current: { from: currentFrom, to: today },
    previous: { from: addDays(currentFrom, -days), to: addDays(currentFrom, -1) },
  };
}

/** Things worth celebrating in a week's summary (keys of translations). Never rewards eating more. */
export type Achievement = 'allLogged' | 'mostOnTarget' | 'proteinMost' | 'waterMost' | 'allComplete';

export function weeklyAchievements(stats: PeriodStats): Achievement[] {
  const out: Achievement[] = [];
  const most = Math.ceil(stats.days * 0.7); // 5 of 7
  if (stats.days > 0 && stats.logged === stats.days) out.push('allLogged');
  if (stats.days > 0 && stats.complete === stats.days) out.push('allComplete');
  if (stats.onTarget >= most) out.push('mostOnTarget');
  if (stats.proteinDays >= most) out.push('proteinMost');
  if (stats.waterDays >= most) out.push('waterMost');
  return out;
}

/** Difference current − previous of each average, or null when either side has none. */
export function compareStats(current: PeriodStats, previous: PeriodStats) {
  const diff = (a: number | null | undefined, b: number | null | undefined) => (a == null || b == null ? null : a - b);
  return {
    kcal: diff(current.avg?.kcal, previous.avg?.kcal),
    protein: diff(current.avg?.protein, previous.avg?.protein),
    carbs: diff(current.avg?.carbs, previous.avg?.carbs),
    fat: diff(current.avg?.fat, previous.avg?.fat),
    waterMl: diff(current.avgWaterMl, previous.avgWaterMl),
    logged: current.logged - previous.logged,
    weightChange: diff(current.weightChange, previous.weightChange),
  };
}
