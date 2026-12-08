import { addDays, fromDateKey } from './dates';
import type { ProductKind } from './plans';
import type { ServiceState } from './planService';

/*
 * The refund policy of «Retos y planes», approved by the owner on 5 October 2026 and widened the same
 * day after the legal review (docs/DEVOLUCIONES.md): 14 days to change your mind, with everything back
 * for any reason; after that, back in full while Marcos has not sent anything, in proportion to what is
 * still to be sent once part of the plan has gone out, and never because the results were not the ones
 * hoped for (they depend on following the plan). Pure functions: the server applies them in phase B.
 * Refunds are asked for by email and Marcos reviews each one outside the app (owner, 5 October 2026):
 * there is no button nor any refund step in the app, and no direct payment. The store does the refund
 * itself (`refundChannel`): Google in full or by hand for a part; on iPhone the person asks Apple, and
 * Apple decides.
 */

/**
 * Days after the purchase in which anyone can change their mind and get everything back, for any
 * reason and even if the challenge or the plan has started. The longest period among the laws
 * reviewed (European Union, 14 days); it also covers the Dominican Republic's 7 working days of trial
 * (Ley 358-05, art. 62 g), Argentina's 10 days and the 5 working days of Mexico and Colombia.
 */
export const CHANGE_OF_MIND_DAYS = 14;

/**
 * Marcos sends the plan within this many working days (Monday to Friday) of receiving the form. Owner, 7 December
 * 2026: 2 business days (it was 3). The same number drives the «late» refund, the date the client sees after
 * sending the form and the countdown in the Central (src/lib/planDelivery.ts).
 */
export const DELIVERY_WORKING_DAYS = 2;
/** Instead of a refund, a plan can be paused once, for up to this many days (illness, travel, injury). */
export const PAUSE_MAX_DAYS = 14;
export const PAUSES_PER_PLAN = 1;
/** Instead of a refund, a started challenge can be started again this many times. */
export const GUIDE_RESTARTS = 1;

/**
 * Why a refund is or is not due:
 * - `not_viable`: Marcos saw the plan is not suitable for the person (in full, without asking);
 * - `late`: the plan was not sent in time (in full, without asking);
 * - `change_of_mind`: within `CHANGE_OF_MIND_DAYS` of buying, for any reason (in full);
 * - `nothing_sent`: nothing sent yet and the person asks (in full);
 * - `guide_not_started`: the challenge was not started and the person asks (in full);
 * - `proportional`: part of the plan was sent and the person claims (the weeks still to be sent);
 * - `used`: everything sent, or the challenge started (none; a pause or a restart instead);
 * - `none`: nothing to refund in this state (not bought, cancelled, already refunded…).
 */
export type RefundRule = 'not_viable' | 'late' | 'change_of_mind' | 'nothing_sent' | 'guide_not_started' | 'proportional' | 'used' | 'none';

export type RefundCase = {
  kind: ProductKind;
  state: ServiceState;
  /** What the store charged, in cents of its currency, and the day it did (date key). */
  paidCents: number;
  paidOn: string;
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

/**
 * The last day the coach has to send the plan: `DELIVERY_WORKING_DAYS` working days after the form. Working days are
 * Monday to Friday only. Holidays DO count as working days (owner's decision, 7 Dec 2026): a Dominican holiday that
 * falls on a weekday is not skipped. Do not add a holiday calendar here; planDelivery.test.ts pins this.
 */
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

/** `formSentOn` is the day the form COUNTS from (planDelivery.ts formCountingDay: weekdays at 18:00 or later, the next day; weekends keep their day, so Monday is day 1). */
export function isDeliveryLate(formSentOn: string | null | undefined, today: string): boolean {
  return !!formSentOn && today > deliveryDeadline(formSentOn);
}

/** The last day to change your mind: `CHANGE_OF_MIND_DAYS` after the day of the purchase. */
export function changeOfMindLastDay(paidOn: string): string {
  return addDays(paidOn, CHANGE_OF_MIND_DAYS);
}

/** The states in which the person has paid and the purchase can still go back (not finished, not already refunded). */
const REFUNDABLE: ReadonlySet<ServiceState> = new Set(['paid', 'form_pending', 'in_review', 'not_viable', 'assigned', 'delivered', 'active', 'paused']);

/** What the policy gives back in each case, and why. Never more than was paid, never a negative amount. */
export function refundFor(c: RefundCase): RefundDecision {
  const paid = Math.max(0, Math.round(c.paidCents));
  if (paid === 0) return NONE('none');

  // Marcos's own reasons come first: they need no request.
  if (c.kind === 'plan' && c.state === 'not_viable') return FULL('not_viable', paid, true);
  if (c.kind === 'plan' && (c.state === 'paid' || c.state === 'form_pending' || c.state === 'in_review') && isDeliveryLate(c.formSentOn, c.today)) {
    return FULL('late', paid, true);
  }
  if (REFUNDABLE.has(c.state) && c.today <= changeOfMindLastDay(c.paidOn)) return FULL('change_of_mind', paid, false);

  if (c.kind === 'guide') {
    if (c.state === 'paid' || c.state === 'assigned') return FULL('guide_not_started', paid, false);
    if (c.state === 'active' || c.state === 'paused' || c.state === 'finished') return NONE('used');
    return NONE('none');
  }

  const total = Math.max(0, Math.floor(c.totalWeeks ?? 0));
  const sent = Math.min(total, Math.max(0, Math.floor(c.weeksSent ?? 0)));
  const sentNothing = sent === 0;

  if (c.state === 'paid' || c.state === 'form_pending' || c.state === 'in_review') return FULL('nothing_sent', paid, false);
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
 * - `apple_full`: Apple, in full: only the person can ask Apple (reportaproblem.apple.com), even when
 *   the refund is due without asking; when Apple asks, the server answers «grant» (GRANT_FULL);
 * - `apple_prorated`: Apple, a part: the same request, and the server answers «grant prorated»
 *   (GRANT_PRORATED) with `appleConsumption`, the share already used (Send Consumption Information V2,
 *   WWDC 2025). Apple decides in both cases; there is no direct payment outside the stores (owner,
 *   5 October 2026, docs/DEVOLUCIONES.md);
 * - `none`: nothing to refund.
 */
export type RefundChannel = 'google_api' | 'google_console' | 'apple_full' | 'apple_prorated' | 'none';

export function refundChannel(platform: StorePlatform, decision: RefundDecision): RefundChannel {
  if (decision.cents <= 0) return 'none';
  if (platform === 'android') return decision.full ? 'google_api' : 'google_console';
  return decision.full ? 'apple_full' : 'apple_prorated';
}

/**
 * The share of the purchase already used, as Apple wants it: thousandths of a percent (25000 = 25 %).
 * Rounded down, so Apple never refunds less than the policy gives.
 */
export function appleConsumption(paidCents: number, decision: RefundDecision): number {
  const paid = Math.max(0, Math.round(paidCents));
  if (paid === 0) return 0;
  const used = Math.min(paid, Math.max(0, paid - decision.cents));
  return Math.floor((used * 100000) / paid);
}

/** A plan can be paused once, while it is running, instead of asking for a refund. */
export function canPause(kind: ProductKind, state: ServiceState, pausesUsed: number): boolean {
  return kind === 'plan' && state === 'active' && pausesUsed < PAUSES_PER_PLAN;
}
