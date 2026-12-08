import { longestRun, waterGoalDays } from './consistency';
import { isValidDateKey } from './dates';
import type { HabitsState } from './habits';
import type { Win } from './wins';

/*
 * «Tu mes» (Progreso): a summary of one calendar month of the person's own diary. It counts days and
 * habits; it never weighs, compares with anyone, or judges. The average of calories is only computed when
 * the person has NOT hidden the numbers («Sin números»), so the caller passes `showNumbers`.
 */

export type MonthWindow = { from: string; to: string; /** 'YYYY-MM' */ month: string };

/**
 * The month to summarise: the current one, or, in its first three days, the one before (so the end of
 * last month can still be looked at). Dates are local 'YYYY-MM-DD' keys.
 */
export function monthWindow(today: string): MonthWindow {
  let year = Number(today.slice(0, 4));
  let month = Number(today.slice(5, 7));
  const day = Number(today.slice(8, 10));
  if (day <= 3) {
    month -= 1;
    if (month === 0) {
      month = 12;
      year -= 1;
    }
  }
  const mm = String(month).padStart(2, '0');
  const lastDay = new Date(year, month, 0).getDate();
  return { from: `${year}-${mm}-01`, to: `${year}-${mm}-${String(lastDay).padStart(2, '0')}`, month: `${year}-${mm}` };
}

export type MonthInput = {
  window: MonthWindow;
  /** Days with at least one food logged (any order). */
  loggedDays: readonly string[];
  /** Calories of each logged day. */
  dailyKcal: readonly { date: string; kcal: number }[];
  /** Water drunk per day that has any. */
  water: readonly { date: string; ml: number }[];
  /** The water goal in ml (0 or less counts no day), or the one in force on each day (L3-02). */
  waterGoalMl: number | ((date: string) => number);
  wins: readonly Win[];
  habits: HabitsState;
  /** False when the person chose «Sin números»: the average of calories is then null. */
  showNumbers: boolean;
};

export type MonthSummary = {
  month: string;
  /** Days with food logged in the month. */
  daysLogged: number;
  /** Longest run of consecutive logged days. */
  longestStreak: number;
  /** Days whose water reached the goal. */
  waterGoalDays: number;
  /** «Logros sin báscula» written down in the month. */
  wins: number;
  /** Habit ticks in the month (one per habit per day). */
  habitTicks: number;
  /** Average calories of the logged days; null when numbers are hidden or no day has calories. */
  avgKcal: number | null;
};

const inWindow = (date: string, w: MonthWindow) => isValidDateKey(date) && date >= w.from && date <= w.to;

export function summarizeMonth(input: MonthInput): MonthSummary {
  const w = input.window;
  const logged = [...new Set(input.loggedDays)].filter((d) => inWindow(d, w));
  const kcalDays = input.dailyKcal.filter((d) => inWindow(d.date, w) && Number.isFinite(d.kcal));
  const kcalSum = kcalDays.reduce((sum, d) => sum + d.kcal, 0);
  const water = input.water.filter((d) => inWindow(d.date, w));
  const habitIds = new Set(input.habits.habits.map((h) => h.id));
  let habitTicks = 0;
  for (const [date, ids] of Object.entries(input.habits.done)) {
    if (!inWindow(date, w)) continue;
    habitTicks += ids.filter((id) => habitIds.has(id)).length;
  }
  return {
    month: w.month,
    daysLogged: logged.length,
    longestStreak: longestRun(logged),
    waterGoalDays: waterGoalDays(water, input.waterGoalMl).length,
    wins: input.wins.filter((x) => inWindow(x.date, w)).length,
    habitTicks,
    avgKcal: input.showNumbers && kcalDays.length > 0 ? Math.round(kcalSum / kcalDays.length) : null,
  };
}
