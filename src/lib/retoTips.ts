import { addDays, toDateKey } from './dates';
import { dayForDate, GUIDE_DAYS, isGuideDay } from './guideExample';
import { inQuietHours, type QuietHours } from './reminderPlan';
import type { Locale } from './types';

/*
 * «Mensajes diarios del reto» (owner request, 8 Dec 2026): while a 28-day challenge is running, one LOCAL notification per
 * day at 8:00, titled «Día N de tu reto», with that day's tip (guideTips.ts, or the published challenge's) as its text. Store
 * builds have no push token, so nothing comes from the server: notifications.ts schedules a rolling window of the next
 * RETO_TIP_DAYS days each time the reminders are planned (every start and every return to the front), and a challenge
 * that ends or is removed leaves nothing in the plan, so its notices are cancelled with the rest. Pure: the phone side,
 * which reads the challenge, is retoTipSource.ts.
 */

/** Hour of the daily notice (local time). */
export const RETO_TIP_HOUR = 8;
/**
 * Days ahead scheduled each time. iOS keeps only the 64 soonest notifications; notifications.ts keeps the plan to the 64
 * soonest, and these are among the soonest, so the far meal reminders (days 8 to 10) are the ones left for the next planning.
 */
export const RETO_TIP_DAYS = 7;
/** What a notice carries in content.data, so a tap opens the challenge on that day. */
export const RETO_TIP_TYPE = 'reto';

export type RetoTipNotice = { day: number; at: Date; body: string };

const atLocal = (date: string, minutes: number) => {
  const [y = NaN, m = NaN, d = NaN] = date.split('-').map(Number);
  return new Date(y, m - 1, d, Math.floor(minutes / 60), minutes % 60, 0, 0);
};

/** 8:00, or the end of the rest time when 8:00 falls inside it (the person asked for silence then). */
export function retoTipMinutes(quiet: QuietHours | undefined): number {
  const minutes = RETO_TIP_HOUR * 60;
  return quiet && inQuietHours(minutes, quiet) ? quiet.end : minutes;
}

/**
 * The notices of the next RETO_TIP_DAYS days of a challenge that started on `startDate` (its day 1), soonest first: only days
 * 1 to GUIDE_DAYS, only moments still ahead of `now`, and only days that have a tip (`tipFor` returns '' for a day without
 * one, as in a challenge published before tips existed: that day sends nothing).
 */
export function retoTipNotices(input: {
  startDate: string;
  now: Date;
  quiet?: QuietHours;
  tipFor: (day: number) => string;
  days?: number;
}): RetoTipNotice[] {
  const { startDate, now, quiet, tipFor } = input;
  const minutes = retoTipMinutes(quiet);
  const today = toDateKey(now);
  const out: RetoTipNotice[] = [];
  for (let i = 0; i < (input.days ?? RETO_TIP_DAYS); i++) {
    const date = addDays(today, i);
    const day = dayForDate(startDate, date);
    if (day < 1 || day > GUIDE_DAYS) continue;
    const at = atLocal(date, minutes);
    if (at <= now) continue;
    const body = tipFor(day).trim();
    if (body) out.push({ day, at, body });
  }
  return out;
}

/** Where a tap on a notice goes: the challenge on that day; null for any other notification. */
export function retoTipRoute(data: unknown): { pathname: '/guide'; params: { day: string } } | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  if (d.type !== RETO_TIP_TYPE || typeof d.day !== 'number' || !isGuideDay(d.day)) return null;
  return { pathname: '/guide', params: { day: String(d.day) } };
}

/** The day a route parameter names (the tap's «?day=N»), or null when it is not a challenge day. */
export function retoDayParam(raw: unknown): number | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== 'string' || !/^\d{1,2}$/.test(value)) return null;
  const day = Number(value);
  return isGuideDay(day) ? day : null;
}

/* ---------- the source notifications.ts reads (set at start by startup.ts with retoTipSource.ts) ---------- */

/** `locale`: the language of the reminders' texts (ReminderTexts.locale), the one the tips are sent in. */
export type RetoTipSource = (now: Date, quiet: QuietHours | undefined, locale: Locale) => Promise<RetoTipNotice[]>;

let source: RetoTipSource | null = null;

export function setRetoTipSource(next: RetoTipSource | null): void {
  source = next;
}

export function retoTipSource(): RetoTipSource | null {
  return source;
}
