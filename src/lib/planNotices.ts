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

/** Where a tap on a plan notice goes, or null for any other notification. */
export function planNoticeRoute(data: unknown): '/my-plan' | null {
  if (!data || typeof data !== 'object') return null;
  return (data as Record<string, unknown>).type === PLAN_END_NOTICE_TYPE ? '/my-plan' : null;
}

/** The phone side, set once at start (startup.ts) so notifications.ts never opens the plans' database itself. */
export type PlanNoticeSource = { planEnd: (now: Date, quiet: QuietHours | undefined) => Promise<PlanEndNotice[]> };

let source: PlanNoticeSource | null = null;

export function setPlanNoticeSource(next: PlanNoticeSource | null): void {
  source = next;
}

export function planNoticeSource(): PlanNoticeSource | null {
  return source;
}
