import { addDays, fromDateKey } from './dates';
import type { ProductKind } from './plans';
import type { ServiceState } from './planService';

/*
 * The refund policy of «Retos y planes», approved by the owner on 5 October 2026 (docs/DEVOLUCIONES.md):
 * back in full while Marcos has not sent anything, never because the results were not the ones hoped
 * for (they depend on following the plan), and in proportion to what is still to be sent once part of
 * the plan has gone out. Pure functions: the server applies them in phase B. The store does the refund
 * itself (`refundChannel`): Google can do it at once, Apple decides on its own and only in full.
 */

/** Marcos sends the plan within this many working days (Monday to Friday) of receiving the form. */
export const DELIVERY_WORKING_DAYS = 3;
/** Instead of a refund, a plan can be paused once, for up to this many days (illness, travel, injury). */
export const PAUSE_MAX_DAYS = 14;
export const PAUSES_PER_PLAN = 1;
/** Instead of a refund, a started challenge can be started again this many times. */
export const GUIDE_RESTARTS = 1;

/**
 * Why a refund is or is not due:
 * - `not_viable`: Marcos saw the plan is not suitable for the person (in full, without asking);
 * - `late`: the plan was not sent in time (in full, without asking);
 * - `nothing_sent`: nothing sent yet and the person asks (in full);
 * - `guide_not_started`: the challenge was not started and the person asks (in full);
 * - `proportional`: part of the plan was sent and the person claims (the weeks still to be sent);
 * - `used`: everything sent, or the challenge started (none; a pause or a restart instead);
 * - `none`: nothing to refund in this state (not bought, cancelled, already refunded…).
 */
export type RefundRule = 'not_viable' | 'late' | 'nothing_sent' | 'guide_not_started' | 'proportional' | 'used' | 'none';

export type RefundCase = {
  kind: ProductKind;
  state: ServiceState;
  /** What the store charged, in cents of its currency. */
  paidCents: number;
  /** Plans: their length and how many of those weeks Marcos has already sent. */
  totalWeeks?: number;
  weeksSent?: number;
  /** Plans: the day the person sent the form (date key), if they have. */
  formSentOn?: string | null;
  /** Today (date key). */
  today: string;
};

export type RefundDecision = {
  rule: RefundRule;
  cents: number;
  full: boolean;
  /** Due without anyone asking (`not_viable`, `late`); otherwise only when the person asks. */
  withoutAsking: boolean;
};

const NONE = (rule: RefundRule): RefundDecision => ({ rule, cents: 0, full: false, withoutAsking: false });
const FULL = (rule: RefundRule, cents: number, withoutAsking: boolean): RefundDecision => ({ rule, cents, full: cents > 0, withoutAsking });

/** The last day Marcos has to send the plan: `DELIVERY_WORKING_DAYS` working days after the form. */
export function deliveryDeadline(formSentOn: string, workingDays = DELIVERY_WORKING_DAYS): string {
  let day = formSentOn;
  let left = workingDays;
  while (left > 0) {
    day = addDays(day, 1);
    const weekday = fromDateKey(day).getDay();
    if (weekday !== 0 && weekday !== 6) left--;
  }
  return day;
}

export function isDeliveryLate(formSentOn: string | null | undefined, today: string): boolean {
  return !!formSentOn && today > deliveryDeadline(formSentOn);
}

/** What the policy gives back in each case, and why. Never more than was paid, never a negative amount. */
export function refundFor(c: RefundCase): RefundDecision {
  const paid = Math.max(0, Math.round(c.paidCents));
  if (paid === 0) return NONE('none');

  if (c.kind === 'guide') {
    if (c.state === 'paid' || c.state === 'assigned') return FULL('guide_not_started', paid, false);
    if (c.state === 'active' || c.state === 'paused' || c.state === 'finished') return NONE('used');
    return NONE('none');
  }

  if (c.state === 'not_viable') return FULL('not_viable', paid, true);
  const total = Math.max(0, Math.floor(c.totalWeeks ?? 0));
  const sent = Math.min(total, Math.max(0, Math.floor(c.weeksSent ?? 0)));
  const sentNothing = sent === 0;

  if (c.state === 'paid' || c.state === 'form_pending' || c.state === 'in_review') {
    if (isDeliveryLate(c.formSentOn, c.today)) return FULL('late', paid, true);
    return FULL('nothing_sent', paid, false);
  }
  if (c.state === 'delivered' || c.state === 'active' || c.state === 'paused') {
    if (total === 0) return NONE('none');
    if (sentNothing) return FULL('nothing_sent', paid, false);
    if (sent >= total) return NONE('used');
    // The weeks still to be sent, rounded down to the cent.
    return { rule: 'proportional', cents: Math.floor((paid * (total - sent)) / total), full: false, withoutAsking: false };
  }
  if (c.state === 'finished') return NONE('used');
  return NONE('none');
}

export type StorePlatform = 'ios' | 'android';

/**
 * How the store returns the money:
 * - `google_api`: Google, in full: the server does it through Google Play at once;
 * - `google_console`: Google, a part: issued by hand in Play Console with the amount `refundFor` gives;
 * - `apple_request`: Apple, in full: the person asks Apple and the server, when Apple asks, recommends
 *   granting it (Apple decides);
 * - `apple_no_partial`: Apple only refunds in full: a part cannot go back through Apple; the person
 *   keeps the weeks still to be sent (a pause) or Marcos decides;
 * - `none`: nothing to refund.
 */
export type RefundChannel = 'google_api' | 'google_console' | 'apple_request' | 'apple_no_partial' | 'none';

export function refundChannel(platform: StorePlatform, decision: RefundDecision): RefundChannel {
  if (decision.cents <= 0) return 'none';
  if (platform === 'android') return decision.full ? 'google_api' : 'google_console';
  return decision.full ? 'apple_request' : 'apple_no_partial';
}

/** A plan can be paused once, while it is running, instead of asking for a refund. */
export function canPause(kind: ProductKind, state: ServiceState, pausesUsed: number): boolean {
  return kind === 'plan' && state === 'active' && pausesUsed < PAUSES_PER_PLAN;
}
