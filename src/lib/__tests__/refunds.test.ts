/// <reference types="jest" />
/*
 * The refund policy approved by the owner on 5 October 2026 (docs/DEVOLUCIONES.md): back in full while
 * nothing is sent (and without asking when Marcos says no or is late), the weeks still to be sent once
 * part of the plan has gone out, nothing for a started challenge or a finished plan, and the store that
 * does it: Google at once or by hand for a part, Apple deciding and only in full.
 */
import { canPause, deliveryDeadline, isDeliveryLate, refundChannel, refundFor, type RefundCase } from '../refunds';

const plan = (over: Partial<RefundCase>): RefundCase => ({ kind: 'plan', state: 'active', paidCents: 33000, totalWeeks: 12, weeksSent: 0, formSentOn: '2026-10-02', today: '2026-10-05', ...over });
const guide = (over: Partial<RefundCase>): RefundCase => ({ kind: 'guide', state: 'assigned', paidCents: 3000, today: '2026-10-05', ...over });

describe('refunds: the delivery deadline', () => {
  it('counts three working days after the form, skipping the weekend', () => {
    // Friday 2 October → Monday 5, Tuesday 6, Wednesday 7.
    expect(deliveryDeadline('2026-10-02')).toBe('2026-10-07');
    // Wednesday 7 October → Thursday 8, Friday 9, Monday 12.
    expect(deliveryDeadline('2026-10-07')).toBe('2026-10-12');
    // A form sent on Saturday starts counting on Monday.
    expect(deliveryDeadline('2026-10-03')).toBe('2026-10-07');
  });

  it('is late only after the last day, and never without a form', () => {
    expect(isDeliveryLate('2026-10-02', '2026-10-07')).toBe(false);
    expect(isDeliveryLate('2026-10-02', '2026-10-08')).toBe(true);
    expect(isDeliveryLate(null, '2026-12-31')).toBe(false);
  });
});

describe('refunds: plans', () => {
  it('Marcos says the plan is not suitable: all of it, without asking', () => {
    expect(refundFor(plan({ state: 'not_viable' }))).toEqual({ rule: 'not_viable', cents: 33000, full: true, withoutAsking: true });
  });

  it('nothing sent yet: all of it when asked; without asking once Marcos is late', () => {
    expect(refundFor(plan({ state: 'in_review', today: '2026-10-07' }))).toEqual({ rule: 'nothing_sent', cents: 33000, full: true, withoutAsking: false });
    expect(refundFor(plan({ state: 'in_review', today: '2026-10-08' }))).toEqual({ rule: 'late', cents: 33000, full: true, withoutAsking: true });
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

describe('refunds: the 21-day challenge', () => {
  it('not started: all of it when asked; started: nothing (it can be started again once)', () => {
    expect(refundFor(guide({ state: 'assigned' }))).toEqual({ rule: 'guide_not_started', cents: 3000, full: true, withoutAsking: false });
    expect(refundFor(guide({ state: 'paid' })).cents).toBe(3000);
    expect(refundFor(guide({ state: 'active' }))).toEqual({ rule: 'used', cents: 0, full: false, withoutAsking: false });
    expect(refundFor(guide({ state: 'finished' })).cents).toBe(0);
  });
});

describe('refunds: who returns the money', () => {
  it('Google at once in full, by hand for a part; Apple decides, and only in full', () => {
    const full = refundFor(plan({ state: 'not_viable' }));
    const part = refundFor(plan({ weeksSent: 4 }));
    const none = refundFor(plan({ weeksSent: 12 }));
    expect(refundChannel('android', full)).toBe('google_api');
    expect(refundChannel('android', part)).toBe('google_console');
    expect(refundChannel('ios', full)).toBe('apple_request');
    expect(refundChannel('ios', part)).toBe('apple_no_partial');
    expect(refundChannel('ios', none)).toBe('none');
  });

  it('a plan can be paused once while it runs, instead of a refund; a challenge cannot', () => {
    expect(canPause('plan', 'active', 0)).toBe(true);
    expect(canPause('plan', 'active', 1)).toBe(false);
    expect(canPause('plan', 'paused', 0)).toBe(false);
    expect(canPause('guide', 'active', 0)).toBe(false);
  });
});
