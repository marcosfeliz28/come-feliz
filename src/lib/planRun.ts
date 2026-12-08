import { addDays, daysBetween } from './dates';
import { adjustmentDays, nextAdjustmentDay } from './planAdjustments';
import { drDateKey } from './planDelivery';
import type { ProductId } from './plans';
import type { ServiceState } from './planService';
import { PAUSE_MAX_DAYS, PAUSES_PER_PLAN } from './refunds';
import { entryByAppId, storedKind } from './serviceCatalog';

/*
 * «Mi plan» once the plan is delivered (audit point 47): what the card says and which button it offers. The
 * server decides every change (server/src/lib/planStore.ts: activate only from «delivered», pause once while
 * active, a pause ends by itself after 14 days); this only reads the service the server signed. The phone has
 * no `pause_days`: the signed last day already includes them (end = day 1 + length − 1 + paused days).
 */

export type PlanRunService = {
  product: ProductId;
  state: ServiceState;
  startDate: string | null;
  endDate: string | null;
  pausedAt: number | null;
  pausesUsed: number;
};

/** The coach's next adjustment of the plan (L3-05, src/lib/planAdjustments.ts): its plan day and, unless paused, its date. */
export type PlanAdjustment = { day: number; date: string | null };

export type PlanRunView =
  | { kind: 'start' }
  | { kind: 'upcoming'; startDate: string; weeks: number; endDate: string | null; adjustment: PlanAdjustment | null }
  | { kind: 'running'; week: number; weeks: number; day: number; days: number; endDate: string; daysLeft: number; nearEnd: boolean; canPause: boolean; adjustment: PlanAdjustment | null }
  | { kind: 'paused'; week: number; weeks: number; pausedOn: string; resumesBy: string; adjustment: PlanAdjustment | null }
  | { kind: 'finished'; endDate: string | null };

/** Days before the end at which the card says «tu plan termina el …». */
export const NEAR_END_DAYS = 7;

const DAY_MS = 24 * 3600 * 1000;

/**
 * Length of a plan product in weeks (plan_8 → 8, rutina_4 → 4), from the one catalogue; 0 for anything else (a reto). Solo
 * rutina and Solo dieta have a card too (L2-21: they renew with their one SKU).
 */
export function planWeeks(product: string): number {
  const entry = entryByAppId(product);
  if (entry) return storedKind(entry) === 'plan' && entry.weeks ? entry.weeks : 0;
  const m = /^(?:plan|gluteos)_(\d+)$/.exec(product);
  return m ? Number(m[1]) : 0;
}

/** The plan's day number on `dateKey`, counting out the days it was paused (1 = day 1). */
function dayOn(s: PlanRunService, dateKey: string, days: number): number {
  if (!s.startDate) return 0;
  const paused = s.endDate ? Math.max(0, daysBetween(s.startDate, s.endDate) + 1 - days) : 0;
  return daysBetween(s.startDate, dateKey) + 1 - paused;
}

const weekOf = (day: number, weeks: number) => Math.min(weeks, Math.max(1, Math.ceil(day / 7)));

/** What «Mi plan» shows for a bought plan on `today` (the phone's date key); null for a state with nothing to run. */
export function planRunView(s: PlanRunService, today: string): PlanRunView | null {
  const weeks = planWeeks(s.product);
  if (weeks === 0) return null;
  const days = weeks * 7;
  if (s.state === 'delivered') return { kind: 'start' };
  if (s.state === 'finished') return { kind: 'finished', endDate: s.endDate };
  if (s.state === 'paused' && s.startDate && s.pausedAt !== null) {
    const pausedOn = drDateKey(s.pausedAt);
    const pausedDay = dayOn(s, pausedOn, days);
    // The server ends a pause once it has lasted PAUSE_MAX_DAYS started days (pauseDaysUsed rounds up): that is just past
    // 13 full days after it began (server/src/lib/planStore.ts, applyTime).
    return {
      kind: 'paused',
      week: weekOf(pausedDay, weeks),
      weeks,
      pausedOn,
      resumesBy: drDateKey(s.pausedAt + (PAUSE_MAX_DAYS - 1) * DAY_MS + 1),
      // The date moves with the pause: only the day is known.
      adjustment: dayAdjustment(days, Math.max(1, pausedDay), null),
    };
  }
  if (s.state === 'active' && s.startDate) {
    if (today < s.startDate) {
      const first = adjustmentDays(days)[0];
      return { kind: 'upcoming', startDate: s.startDate, weeks, endDate: s.endDate, adjustment: first ? { day: first, date: addDays(s.startDate, first - 1) } : null };
    }
    const endDate = s.endDate ?? addDays(s.startDate, days - 1);
    // Past the last day but not synced yet: the server will say «finished» on the next sync.
    if (today > endDate) return { kind: 'finished', endDate };
    const day = Math.min(days, Math.max(1, dayOn(s, today, days)));
    const daysLeft = daysBetween(today, endDate);
    return {
      kind: 'running',
      week: weekOf(day, weeks),
      weeks,
      day,
      days,
      endDate,
      daysLeft,
      nearEnd: daysLeft <= NEAR_END_DAYS,
      canPause: s.pausesUsed < PAUSES_PER_PLAN,
      // Counted from today's plan day, so the days already paused are left out.
      adjustment: dayAdjustment(days, day, today),
    };
  }
  return null;
}

/** The next adjustment on or after plan day `day`; dated from `today` (which is that day) unless null. */
function dayAdjustment(days: number, day: number, today: string | null): PlanAdjustment | null {
  const next = nextAdjustmentDay(days, day);
  if (next === null) return null;
  return { day: next, date: today === null ? null : addDays(today, next - day) };
}

/** Day 1 offered to the client: today or tomorrow (the server accepts only those, in Dominican time). */
export function startDateFor(today: string, tomorrow: boolean): string {
  return tomorrow ? addDays(today, 1) : today;
}
