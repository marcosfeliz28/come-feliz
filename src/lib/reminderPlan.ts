import { addDays, toDateKey } from './dates';

/**
 * Improvement 27, smart reminders: a meal reminder only goes off if that meal has nothing logged
 * that day, and the water reminders stop once the day's water goal is reached. Phones can't run the
 * app at the moment a reminder fires, so each reminder is scheduled for a specific day and time a
 * few days ahead, and the plan is made again whenever the diary changes or the app is opened: once a
 * meal is logged, that day's reminder is no longer in the plan.
 */

export type ReminderKind = 'breakfast' | 'lunch' | 'dinner' | 'water' | 'supplements';

export type PlanSettings = {
  breakfast: { enabled: boolean; hour: number; minute: number };
  lunch: { enabled: boolean; hour: number; minute: number };
  dinner: { enabled: boolean; hour: number; minute: number };
  /** Water every 2 hours (the default) or every 3, from 10:00 to 20:00. */
  water: { enabled: boolean; everyHours?: WaterEvery };
  /** Rest time (redesign of 2 October 2026, REC01): nothing goes off inside it. */
  quiet?: QuietHours;
  /** Days of the week with reminders (0 Sunday … 6 Saturday); every day when missing. */
  days?: readonly number[];
};

export type WaterEvery = 2 | 3;
export const WATER_EVERY: readonly WaterEvery[] = [2, 3];

/** Minutes after midnight; `start` after `end` means it crosses midnight (22:00 – 07:00). */
export type QuietHours = { enabled: boolean; start: number; end: number };

/** First and last water reminder of the day. */
export const WATER_FROM = 10;
export const WATER_TO = 20;

/** Hours of the water reminders: from 10:00 to 20:00, every 2 or 3 hours. */
export function waterHours(every: WaterEvery = 2): number[] {
  const hours: number[] = [];
  for (let h = WATER_FROM; h <= WATER_TO; h += every) hours.push(h);
  return hours;
}

/** Hours of the water reminders with the default frequency (every 2 hours, 10:00 to 20:00). */
export const WATER_HOURS = waterHours(2);
/** Days ahead planned each time. iOS keeps at most 64 scheduled: 3 × 10 + 6 × 4 = 54. */
export const MEAL_DAYS = 10;
export const WATER_DAYS = 4;
/**
 * Days planned for the daily supplements reminder (point 44). The iOS budget is 64: 3 × 10 meals + 6 × 4 water = 54, plus the
 * end of a fast and the comeback notice = 56, plus 7 = 63.
 */
export const SUPPLEMENT_DAYS = 7;

/** True when a time of day (minutes after midnight) falls inside the rest time. */
export function inQuietHours(minutes: number, quiet: QuietHours | undefined): boolean {
  if (!quiet?.enabled || quiet.start === quiet.end) return false;
  return quiet.start < quiet.end ? minutes >= quiet.start && minutes < quiet.end : minutes >= quiet.start || minutes < quiet.end;
}

export type PlannedReminder = { kind: ReminderKind; at: Date };

export function planReminders(input: {
  settings: PlanSettings;
  now: Date;
  /** Meals with something logged, by day ('YYYY-MM-DD'). */
  loggedMeals: Readonly<Record<string, readonly string[]>>;
  /** Water drunk, by day, in ml. */
  waterMl: Readonly<Record<string, number>>;
  waterGoalMl: number;
  /** Time of the daily supplements reminder, or null/absent when there is none (point 44). Obeys the rest time and the days. */
  supplements?: { hour: number; minute: number } | null;
}): PlannedReminder[] {
  const { settings, now } = input;
  const today = toDateKey(now);
  const out: PlannedReminder[] = [];
  const at = (day: string, hour: number, minute: number) => {
    const [y = NaN, m = NaN, d = NaN] = day.split('-').map(Number);
    return new Date(y, m - 1, d, hour, minute, 0, 0);
  };

  // Days left out and the rest time are skipped.
  const dayOn = (day: string) => !settings.days || settings.days.includes(at(day, 12, 0).getDay());
  const quiet = (hour: number, minute: number) => inQuietHours(hour * 60 + minute, settings.quiet);

  for (const kind of ['breakfast', 'lunch', 'dinner'] as const) {
    const r = settings[kind];
    if (!r.enabled || quiet(r.hour, r.minute)) continue;
    for (let i = 0; i < MEAL_DAYS; i++) {
      const day = addDays(today, i);
      if (!dayOn(day) || input.loggedMeals[day]?.includes(kind)) continue;
      const when = at(day, r.hour, r.minute);
      if (when > now) out.push({ kind, at: when });
    }
  }

  if (settings.water.enabled) {
    const hours = waterHours(settings.water.everyHours ?? 2).filter((h) => !quiet(h, 0));
    for (let i = 0; i < WATER_DAYS; i++) {
      const day = addDays(today, i);
      if (!dayOn(day)) continue;
      if (input.waterGoalMl > 0 && (input.waterMl[day] ?? 0) >= input.waterGoalMl) continue;
      for (const hour of hours) {
        const when = at(day, hour, 0);
        if (when > now) out.push({ kind: 'water', at: when });
      }
    }
  }

  const sup = input.supplements;
  if (sup && !quiet(sup.hour, sup.minute)) {
    for (let i = 0; i < SUPPLEMENT_DAYS; i++) {
      const day = addDays(today, i);
      if (!dayOn(day)) continue;
      const when = at(day, sup.hour, sup.minute);
      if (when > now) out.push({ kind: 'supplements', at: when });
    }
  }

  return out.sort((a, b) => a.at.getTime() - b.at.getTime());
}

/**
 * The return message without guilt (improvement 14 of docs/MEJORAS_COMPETENCIA.md): one kind notice when
 * COMEBACK_DAYS have gone by since the last logged day, at COMEBACK_HOUR. Only one: if that moment is already past
 * (the person has been away longer), nothing is scheduled. Never says «you failed».
 */
export const COMEBACK_DAYS = 3;
export const COMEBACK_HOUR = 19;

export function comebackAt(
  lastLoggedDay: string | null,
  now: Date,
  /** The person's rest time and days with reminders: the notice never goes off inside them. */
  limits?: Pick<PlanSettings, 'quiet' | 'days'>,
): Date | null {
  if (!lastLoggedDay || !/^\d{4}-\d{2}-\d{2}$/.test(lastLoggedDay)) return null;
  if (inQuietHours(COMEBACK_HOUR * 60, limits?.quiet)) return null;
  const [y, m, d] = lastLoggedDay.split('-').map(Number) as [number, number, number];
  // A day without reminders moves the notice to the next day that has them (within the week).
  for (let extra = 0; extra < 7; extra++) {
    const at = new Date(y, m - 1, d + COMEBACK_DAYS + extra, COMEBACK_HOUR, 0, 0, 0);
    if (limits?.days && !limits.days.includes(at.getDay())) continue;
    return at.getTime() > now.getTime() ? at : null;
  }
  return null;
}
