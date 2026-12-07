/// <reference types="jest" />
/*
 * The refund policy approved by the owner on 5 October 2026 and widened after the legal review
 * (docs/DEVOLUCIONES.md): 14 days to change your mind with everything back; then back in full while
 * nothing is sent (and without asking when Marcos says no or is late), the weeks still to be sent once
 * part of the plan has gone out, nothing for a started challenge or a finished plan, and the store that
 * does it: Google at once or by hand for a part, Apple deciding in full or prorated.
 */
import { appleConsumption, canPause, CHANGE_OF_MIND_DAYS, changeOfMindLastDay, deliveryDeadline, isDeliveryLate, refundChannel, refundFor, type RefundCase } from '../refunds';
import { SERVICE_STATES } from '../planService';

// Bought on 1 September: on 5 October the 14 days to change your mind are long gone.
const plan = (over: Partial<RefundCase>): RefundCase => ({ kind: 'plan', state: 'active', paidCents: 33000, paidOn: '2026-09-01', totalWeeks: 12, weeksSent: 0, formSentOn: '2026-10-02', today: '2026-10-05', ...over });
const guide = (over: Partial<RefundCase>): RefundCase => ({ kind: 'guide', state: 'assigned', paidCents: 3000, paidOn: '2026-09-01', today: '2026-10-05', ...over });

describe('refunds: the delivery deadline', () => {
  it('counts two working days after the form, skipping the weekend (owner, 7 December 2026)', () => {
    // Friday 2 October → Monday 5, Tuesday 6.
    expect(deliveryDeadline('2026-10-02')).toBe('2026-10-06');
    // Wednesday 7 October → Thursday 8, Friday 9.
    expect(deliveryDeadline('2026-10-07')).toBe('2026-10-09');
    // Thursday 8 October → Friday 9, Monday 12.
    expect(deliveryDeadline('2026-10-08')).toBe('2026-10-12');
    // A form sent on Saturday or Sunday starts counting on Monday.
    expect(deliveryDeadline('2026-10-03')).toBe('2026-10-06');
    expect(deliveryDeadline('2026-10-04')).toBe('2026-10-06');
    // The old three days can still be asked for explicitly.
    expect(deliveryDeadline('2026-10-02', 3)).toBe('2026-10-07');
  });

  it('is late only after the last day, and never without a form', () => {
    expect(isDeliveryLate('2026-10-02', '2026-10-06')).toBe(false);
    expect(isDeliveryLate('2026-10-02', '2026-10-07')).toBe(true);
    expect(isDeliveryLate(null, '2026-12-31')).toBe(false);
  });
});

describe('refunds: 14 days to change your mind', () => {
  it('ends 14 days after the day of the purchase', () => {
    expect(CHANGE_OF_MIND_DAYS).toBe(14);
    expect(changeOfMindLastDay('2026-10-01')).toBe('2026-10-15');
    expect(changeOfMindLastDay('2026-12-25')).toBe('2027-01-08');
  });

  it('everything back for any reason, even with the plan sent or the challenge started', () => {
    const bought = { paidOn: '2026-10-01', formSentOn: '2026-10-01' };
    const full = { rule: 'change_of_mind', cents: 33000, full: true, withoutAsking: false };
    expect(refundFor(plan({ ...bought, weeksSent: 3, today: '2026-10-15' }))).toEqual(full);
    expect(refundFor(plan({ ...bought, state: 'paused', weeksSent: 3, today: '2026-10-09' }))).toEqual(full);
    expect(refundFor(plan({ ...bought, state: 'delivered', weeksSent: 12, today: '2026-10-02' }))).toEqual(full);
    expect(refundFor(guide({ paidOn: '2026-10-01', state: 'active', today: '2026-10-10' }))).toEqual({ rule: 'change_of_mind', cents: 3000, full: true, withoutAsking: false });
    // The day after, the usual rules: 9 of 12 weeks still to be sent; a started challenge, nothing.
    expect(refundFor(plan({ ...bought, weeksSent: 3, today: '2026-10-16' }))).toEqual({ rule: 'proportional', cents: 24750, full: false, withoutAsking: false });
    expect(refundFor(guide({ paidOn: '2026-10-01', state: 'active', today: '2026-10-16' })).rule).toBe('used');
  });

  it('Marcos saying no or being late still comes first: no need to ask', () => {
    expect(refundFor(plan({ paidOn: '2026-10-01', state: 'not_viable', today: '2026-10-03' })).withoutAsking).toBe(true);
    expect(refundFor(plan({ paidOn: '2026-10-01', state: 'in_review', formSentOn: '2026-10-02', today: '2026-10-08' }))).toEqual({ rule: 'late', cents: 33000, full: true, withoutAsking: true });
  });

  it('only for a purchase that can still go back', () => {
    const refundable = ['paid', 'form_pending', 'in_review', 'not_viable', 'assigned', 'delivered', 'active', 'paused'];
    for (const state of SERVICE_STATES) {
      const decision = refundFor(plan({ paidOn: '2026-10-01', state, today: '2026-10-05' }));
      expect([state, decision.cents > 0]).toEqual([state, refundable.includes(state)]);
    }
  });
});

describe('refunds: plans', () => {
  it('Marcos says the plan is not suitable: all of it, without asking', () => {
    expect(refundFor(plan({ state: 'not_viable' }))).toEqual({ rule: 'not_viable', cents: 33000, full: true, withoutAsking: true });
  });

  it('nothing sent yet: all of it when asked; without asking once Marcos is late', () => {
    expect(refundFor(plan({ state: 'in_review', today: '2026-10-06' }))).toEqual({ rule: 'nothing_sent', cents: 33000, full: true, withoutAsking: false });
    expect(refundFor(plan({ state: 'in_review', today: '2026-10-07' }))).toEqual({ rule: 'late', cents: 33000, full: true, withoutAsking: true });
    // Before the form there is nothing for Marcos to be late with.
    expect(refundFor(plan({ state: 'form_pending', formSentOn: null, today: '2026-12-01' })).rule).toBe('nothing_sent');
    expect(refundFor(plan({ state: 'paid', formSentOn: null })).cents).toBe(33000);
  });

  it('part of the plan sent: the weeks still to be sent, on a claim', () => {
    // 12 weeks for 330 USD, 4 sent → 8/12 of it.
    expect(refundFor(plan({ weeksSent: 4 }))).toEqual({ rule: 'proportional', cents: 22000, full: false, withoutAsking: false });
    // 16 weeks, 3 sent: 13/16 of 420.00 = 341.25.
    expect(refundFor(plan({ totalWeeks: 16, paidCents: 42000, weeksSent: 3 })).cents).toBe(34125);
    // Rounded down to the cent: 2/3 of 100.00 = 66.66.
    expect(refundFor(plan({ totalWeeks: 3, paidCents: 10000, weeksSent: 1 })).cents).toBe(6666);
    // Paused counts the same way.
    expect(refundFor(plan({ state: 'paused', weeksSent: 6 })).cents).toBe(16500);
  });

  it('everything sent or the plan finished: nothing (not getting the results is not a reason)', () => {
    expect(refundFor(plan({ weeksSent: 12 }))).toEqual({ rule: 'used', cents: 0, full: false, withoutAsking: false });
    expect(refundFor(plan({ weeksSent: 40 })).cents).toBe(0);
    expect(refundFor(plan({ state: 'finished', weeksSent: 12 })).rule).toBe('used');
  });

  it('never more than was paid, never negative, nothing in states with no purchase', () => {
    expect(refundFor(plan({ weeksSent: -3 })).cents).toBe(33000);
    expect(refundFor(plan({ paidCents: 0 })).cents).toBe(0);
    for (const state of ['requirements', 'eligible', 'payment_pending', 'cancelled', 'refunded', 'deleted'] as const) {
      expect([state, refundFor(plan({ state })).cents]).toEqual([state, 0]);
    }
  });
});

describe('refunds: the 28-day challenge', () => {
  it('not started: all of it when asked; started: nothing (it can be started again once)', () => {
    expect(refundFor(guide({ state: 'assigned' }))).toEqual({ rule: 'guide_not_started', cents: 3000, full: true, withoutAsking: false });
    expect(refundFor(guide({ state: 'paid' })).cents).toBe(3000);
    expect(refundFor(guide({ state: 'active' }))).toEqual({ rule: 'used', cents: 0, full: false, withoutAsking: false });
    expect(refundFor(guide({ state: 'finished' })).cents).toBe(0);
  });
});

describe('refunds: who returns the money', () => {
  it('Google at once in full, by hand for a part; on iPhone, Apple in full or prorated', () => {
    const full = refundFor(plan({ state: 'not_viable' }));
    const part = refundFor(plan({ weeksSent: 4 }));
    const none = refundFor(plan({ weeksSent: 12 }));
    expect(refundChannel('android', full)).toBe('google_api');
    expect(refundChannel('android', part)).toBe('google_console');
    expect(refundChannel('android', none)).toBe('none');
    expect(refundChannel('ios', full)).toBe('apple_full');
    expect(refundChannel('ios', part)).toBe('apple_prorated');
    expect(refundChannel('ios', none)).toBe('none');
  });

  it('tells Apple the share already used, in thousandths of a percent, rounded in favour of the person', () => {
    // 4 of 12 weeks sent: 33.333 % used, so Apple returns at least the 220 USD owed.
    expect(appleConsumption(33000, refundFor(plan({ weeksSent: 4 })))).toBe(33333);
    // 16 weeks for 420 USD, 3 sent: exactly 18.75 %.
    expect(appleConsumption(42000, refundFor(plan({ totalWeeks: 16, paidCents: 42000, weeksSent: 3 })))).toBe(18750);
    expect(appleConsumption(33000, refundFor(plan({ state: 'not_viable' })))).toBe(0);
    expect(appleConsumption(33000, refundFor(plan({ weeksSent: 12 })))).toBe(100000);
    expect(appleConsumption(0, refundFor(plan({ paidCents: 0 })))).toBe(0);
  });

  it('a plan can be paused once while it runs, instead of a refund; a challenge cannot', () => {
    expect(canPause('plan', 'active', 0)).toBe(true);
    expect(canPause('plan', 'active', 1)).toBe(false);
    expect(canPause('plan', 'paused', 0)).toBe(false);
    expect(canPause('guide', 'active', 0)).toBe(false);
  });
});
