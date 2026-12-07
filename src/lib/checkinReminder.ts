import { inQuietHours, type QuietHours } from './reminderPlan';

/*
 * The weekly check-in reminder (docs/AUDITORIA-PLANES.md, point 60). A local notification on the client's phone, on
 * the day and time the client chose; by default the weekday of the plan's day 1 (so the first one is 7 days after the
 * plan starts) at 10:00. Nothing goes to the server. It never goes off inside the rest time: it moves to the end of it.
 * It is only planned while a plan runs (active, with its day 1), never before its first week is over or after it ends,
 * and not in a week whose check-in was already sent. Pure: the phone side is checkinReminderSource.ts.
 */

export type CheckinReminder = {
  enabled: boolean;
  /** 0 Sunday … 6 Saturday; null: the weekday of the plan's day 1. */
  weekday: number | null;
  hour: number;
  minute: number;
};

export const DEFAULT_CHECKIN_REMINDER: CheckinReminder = { enabled: true, weekday: null, hour: 10, minute: 0 };

/** How many weeks ahead are scheduled each time the reminders are planned (2 keeps iOS well under its 64). */
export const CHECKIN_WEEKS_AHEAD = 2;

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const intIn = (v: unknown, min: number, max: number): v is number => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

/** The stored setting, or the default for anything that is not valid. */
export function sanitizeCheckinReminder(raw: unknown): CheckinReminder {
  if (!isObj(raw)) return { ...DEFAULT_CHECKIN_REMINDER };
  return {
    enabled: raw.enabled !== false,
    weekday: intIn(raw.weekday, 0, 6) ? raw.weekday : null,
    hour: intIn(raw.hour, 0, 23) ? raw.hour : DEFAULT_CHECKIN_REMINDER.hour,
    minute: intIn(raw.minute, 0, 59) && raw.minute % 15 === 0 ? raw.minute : DEFAULT_CHECKIN_REMINDER.minute,
  };
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const localDate = (key: string, hour = 12, minute = 0) => {
  const [y = NaN, m = NaN, d = NaN] = key.split('-').map(Number);
  return new Date(y, m - 1, d, hour, minute, 0, 0);
};

/** The weekday (0–6) the reminder uses: the one chosen, or that of the plan's day 1. */
export function checkinWeekday(settings: CheckinReminder, startDate: string): number {
  return settings.weekday ?? localDate(startDate).getDay();
}

/**
 * The moment a reminder set for `at` really goes off: if it falls in the rest time, at the end of it (the same day,
 * or the next morning when the rest time crosses midnight).
 */
export function outsideQuiet(at: Date, quiet: QuietHours | undefined): Date {
  const minutes = at.getHours() * 60 + at.getMinutes();
  if (!quiet || !inQuietHours(minutes, quiet)) return at;
  const out = new Date(at.getFullYear(), at.getMonth(), at.getDate(), Math.floor(quiet.end / 60), quiet.end % 60, 0, 0);
  // Inside a rest time that crosses midnight, before midnight: it ends the next morning.
  if (quiet.start > quiet.end && minutes >= quiet.start) out.setDate(out.getDate() + 1);
  return out;
}

/** Monday of the week of a local date, as 'YYYY-MM-DD' (the week a check-in is about, src/lib/checkin.ts). */
function mondayOf(d: Date): string {
  const t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
  t.setDate(t.getDate() - ((t.getDay() + 6) % 7));
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
}

/**
 * The next reminders (at most CHECKIN_WEEKS_AHEAD), soonest first. `startDate`: the plan's day 1; `endDate`: its last
 * day (none after it); `sentWeek`: the Monday of the week whose check-in was already sent (that week is skipped).
 */
export function checkinReminderTimes(input: {
  settings: CheckinReminder;
  startDate: string | null;
  endDate?: string | null;
  now: Date;
  quiet?: QuietHours;
  sentWeek?: string | null;
}): Date[] {
  const { settings, startDate, now } = input;
  if (!settings.enabled || !startDate || !DATE.test(startDate)) return [];
  const weekday = checkinWeekday(settings, startDate);
  // Never before the first week of the plan is over.
  const first = localDate(startDate, settings.hour, settings.minute);
  first.setDate(first.getDate() + 7);
  const lastDay = input.endDate && DATE.test(input.endDate) ? localDate(input.endDate, 23, 59) : null;
  let day = new Date(Math.max(first.getTime(), new Date(now.getFullYear(), now.getMonth(), now.getDate(), settings.hour, settings.minute).getTime()));
  day = new Date(day.getFullYear(), day.getMonth(), day.getDate(), settings.hour, settings.minute, 0, 0);
  while (day.getDay() !== weekday) day.setDate(day.getDate() + 1);
  const out: Date[] = [];
  for (let i = 0; i < 8 && out.length < CHECKIN_WEEKS_AHEAD; i++, day.setDate(day.getDate() + 7)) {
    if (lastDay && day > lastDay) break;
    const at = outsideQuiet(new Date(day), input.quiet);
    if (at <= now) continue;
    if (input.sentWeek && mondayOf(day) === input.sentWeek) continue;
    out.push(at);
  }
  return out;
}
