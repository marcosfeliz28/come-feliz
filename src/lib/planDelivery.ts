import { deliveryDeadline } from './refunds';

/*
 * When a personalized plan is due (owner, 7 December 2026): within 2 business days (Monday to Friday) of the
 * health form, in Dominican time. The working-day count is refunds.ts `deliveryDeadline` (one number for the
 * promise, the «late» refund and the Central's countdown); this file only anchors it to the moment the server
 * received the form (`plan_intakes.created_at`, which a corrected form does not move), to the 18:00 cut-off (a form
 * received on a weekday at 18:00 or later counts from the next day: owner, 7 Dec 2026; on the weekend Monday is day 1: DM-06) and to the end of the coach's working day. Holidays DO count as working days (owner's decision, 7 Dec 2026): a weekday holiday is not
 * skipped, so the 2 days run through it (pinned in planDelivery.test.ts). Pure: used by the phone and by the Central (coach-app).
 */

/** The Dominican Republic is UTC−4 all year (no daylight saving time). */
export const DR_OFFSET_MS = -4 * 3600 * 1000;

/**
 * Coach hours (owner, 7 December 2026): Monday to Friday 9:00–18:00 and Saturday 9:00–12:00, Dominican time;
 * Sunday off. Plan delivery still counts working days Monday to Friday only.
 */
export const COACH_HOURS = { firstDay: 1, lastDay: 5, open: 9, close: 18, saturday: { open: 9, close: 12 } } as const;

const HOUR_MS = 3600 * 1000;

/** The Dominican calendar day (YYYY-MM-DD) of a moment, wherever the device is. */
export function drDateKey(ms: number): string {
  return new Date(ms + DR_OFFSET_MS).toISOString().slice(0, 10);
}

/** Forms received at or after this hour (18:00 Dominican time) count from the next day (owner, 7 Dec 2026). */
export const FORM_CUTOFF_HOUR = COACH_HOURS.close;

/**
 * The Dominican day a form counts from: the day it arrived, or the next calendar day when it arrived at 18:00 or later
 * on a weekday (Monday 18:30 counts from Tuesday). «El lunes es el día 1» (owner, DM-06 option A, 8 Dec 2026): a form
 * that arrives on Friday at 18:00 or later, or at any time on Saturday or Sunday, has Monday as its first working day,
 * so it is due Tuesday; the cut-off never rolls a weekend day forward (Sunday 18:01 stays Sunday, not Monday).
 * Holidays still count as days.
 */
export function formCountingDay(intakeAt: number): string {
  const dr = new Date(intakeAt + DR_OFFSET_MS);
  const day = dr.toISOString().slice(0, 10);
  const weekday = dr.getUTCDay();
  if (dr.getUTCHours() < FORM_CUTOFF_HOUR || weekday === 0 || weekday === 6) return day;
  return new Date(Date.parse(`${day}T00:00:00Z`) + 24 * HOUR_MS).toISOString().slice(0, 10);
}

/** The last day to deliver a plan whose form the server received at `intakeAt` (ms). */
export function planDeliveryDate(intakeAt: number): string {
  return deliveryDeadline(formCountingDay(intakeAt));
}

/** The moment that day's working hours close (18:00 Dominican time). */
export function planDeliveryDeadlineMs(intakeAt: number): number {
  return Date.parse(`${planDeliveryDate(intakeAt)}T00:00:00Z`) + COACH_HOURS.close * HOUR_MS - DR_OFFSET_MS;
}

export type DeliveryLevel = 'ok' | 'soon' | 'late';

/**
 * For the Central's list: the deadline, the whole hours left (negative once late) and a level: «late» past the
 * deadline, «soon» with 24 hours or less left, «ok» otherwise.
 */
export function deliveryCountdown(intakeAt: number, now: number): { date: string; deadlineMs: number; hoursLeft: number; level: DeliveryLevel } {
  const deadlineMs = planDeliveryDeadlineMs(intakeAt);
  const left = deadlineMs - now;
  const hoursLeft = left >= 0 ? Math.floor(left / HOUR_MS) : -Math.ceil(-left / HOUR_MS);
  const level: DeliveryLevel = left < 0 ? 'late' : left <= 24 * HOUR_MS ? 'soon' : 'ok';
  return { date: planDeliveryDate(intakeAt), deadlineMs, hoursLeft, level };
}

/** Whether the coach is in working hours at `now` (Dominican time): the chat says when an answer can be expected. */
export function withinCoachHours(now: number): boolean {
  const dr = new Date(now + DR_OFFSET_MS);
  const day = dr.getUTCDay();
  const hour = dr.getUTCHours();
  if (day === 6) return hour >= COACH_HOURS.saturday.open && hour < COACH_HOURS.saturday.close;
  return day >= COACH_HOURS.firstDay && day <= COACH_HOURS.lastDay && hour >= COACH_HOURS.open && hour < COACH_HOURS.close;
}

/** The next time the coach's hours open, outside them: the moment (ms), its Dominican weekday (0 = Sunday) and whether it is today. */
export type CoachOpening = { at: number; drDay: number; today: boolean };

/**
 * When the coach's hours open next after `now` (decision of 8 Dec 2026, L2-06), or null within hours. Counted in
 * Dominican time whatever the device's time zone: Friday 18:00 opens again on Saturday at 9:00, Saturday 12:00 and Sunday
 * on Monday at 9:00, a weekday before 9:00 the same day. It says when the coach is back, never when an answer arrives.
 */
export function nextCoachOpening(now: number): CoachOpening | null {
  if (withinCoachHours(now)) return null;
  const todayStart = Date.parse(`${drDateKey(now)}T00:00:00Z`);
  for (let i = 0; i < 8; i++) {
    const dayStart = todayStart + i * 24 * HOUR_MS;
    const drDay = new Date(dayStart).getUTCDay();
    const open = drDay === 6 ? COACH_HOURS.saturday.open : drDay >= COACH_HOURS.firstDay && drDay <= COACH_HOURS.lastDay ? COACH_HOURS.open : null;
    if (open === null) continue;
    const at = dayStart + open * HOUR_MS - DR_OFFSET_MS;
    if (at > now) return { at, drDay, today: i === 0 };
  }
  return null;
}

/** kv key of the date a plan arrives at the latest (set when the form is sent), shown in Coach while it is prepared. */
export function planDueKey(serviceId: string): string {
  return `planDueBy:${serviceId}`;
}
