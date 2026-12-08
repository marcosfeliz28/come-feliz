import { outsideQuiet } from './checkinReminder';
import type { QuietHours } from './reminderPlan';

/*
 * Local notices about a coach plan, planned with the other reminders (src/lib/notifications.ts, which cancels anything it
 * does not plan, so they live there and nowhere else). Pure: the phone side is planNoticeSource.ts.
 *
 *  - L3-21 (decision of 8 Dec 2026, CL-019): one notice 5 days before a plan's last day. It goes off once per plan: once its
 *    moment has passed it is remembered and never planned again, even if a pause moves the last day later. Its own switch in
 *    the reminders (Ajustes → Recordatorios). No automatic renewal and no countdown: it only says when the plan ends and that
 *    «Mi plan» shows how to go on.
 *  - L3-22 (CL-020): «Avísame el lunes» when this week's plan slots are full. One notice at the moment the server's new week
 *    of slots opens: that moment is the server's `resetsAt` (server/src/lib/planCapacity.ts, weekBounds), never a «Monday
 *    9:00» written here; inside the rest time it goes off when the rest time ends, never before `resetsAt`. It promises no
 *    slot (none is held) and it is asked for with a tap, so it has no switch: the same screen can take it back.
 */

/** Days before the plan's last day. */
export const PLAN_END_NOTICE_DAYS = 5;
/** The notice's hour, local time (moved out of the rest time). */
export const PLAN_END_NOTICE_HOUR = 10;
/** `data.type` of the plan-end notice: a tap opens «Mi plan». */
export const PLAN_END_NOTICE_TYPE = 'plan_end';

export type PlanEndCandidate = { id: string; kind: string; state: string; endDate: string | null };
export type PlanEndNotice = { serviceId: string; endDate: string; at: Date };

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** When the notice of a plan whose last day is `endDate` goes off: 5 days before, at 10:00, out of the rest time. */
export function planEndNoticeAt(endDate: string, quiet?: QuietHours): Date | null {
  const m = DATE.exec(endDate);
  if (!m) return null;
  const at = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]) - PLAN_END_NOTICE_DAYS, PLAN_END_NOTICE_HOUR, 0, 0, 0);
  return Number.isNaN(at.getTime()) ? null : outsideQuiet(at, quiet);
}

/**
 * The plan-end notices to plan now, and the plans whose notice moment has already passed (`passed`: remember them, so that
 * notice is never planned again). Only running coach plans with a signed last day; a paused plan waits (its last day will
 * move) and a reto never gets one. `done`: the plans already remembered.
 */
export function planEndNotices(input: { services: readonly PlanEndCandidate[]; now: Date; quiet?: QuietHours; done: readonly string[] }): { notices: PlanEndNotice[]; passed: string[] } {
  const notices: PlanEndNotice[] = [];
  const passed: string[] = [];
  for (const s of input.services) {
    if (s.kind !== 'plan' || s.state !== 'active' || !s.endDate || input.done.includes(s.id)) continue;
    const at = planEndNoticeAt(s.endDate, input.quiet);
    if (!at) continue;
    if (at.getTime() <= input.now.getTime()) passed.push(s.id);
    else notices.push({ serviceId: s.id, endDate: s.endDate, at });
  }
  return { notices, passed };
}

/** `data.type` of the «new week of slots» notice: a tap opens «Planes». */
export const CAPACITY_NOTICE_TYPE = 'plan_capacity';

/** The moment the server's new week of slots opens (`resetsAt`, ms), or the end of the rest time if it falls inside it. */
export function capacityNoticeAt(resetsAt: number, quiet?: QuietHours): Date | null {
  if (!Number.isFinite(resetsAt) || resetsAt <= 0) return null;
  return outsideQuiet(new Date(resetsAt), quiet);
}

/** Where a tap on a plan notice goes, or null for any other notification. */
export function planNoticeRoute(data: unknown): '/my-plan' | '/plans' | null {
  if (!data || typeof data !== 'object') return null;
  const type = (data as Record<string, unknown>).type;
  return type === PLAN_END_NOTICE_TYPE ? '/my-plan' : type === CAPACITY_NOTICE_TYPE ? '/plans' : null;
}

/** The phone side, set once at start (startup.ts) so notifications.ts never opens the plans' database itself. */
export type PlanNoticeSource = {
  planEnd: (now: Date, quiet: QuietHours | undefined) => Promise<PlanEndNotice[]>;
  /** The «new week of slots» notice asked for, if it is still ahead (L3-22). */
  capacity: (now: Date, quiet: QuietHours | undefined) => Promise<Date | null>;
};

let source: PlanNoticeSource | null = null;

export function setPlanNoticeSource(next: PlanNoticeSource | null): void {
  source = next;
}

export function planNoticeSource(): PlanNoticeSource | null {
  return source;
}
