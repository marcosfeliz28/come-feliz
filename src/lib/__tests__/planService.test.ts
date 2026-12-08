/// <reference types="jest" />
/*
 * «Retos y planes», phase A: the states of a service (proposal v2, section 5). Every allowed change and
 * every forbidden one, who may make it, and the example's one exception (the phone stands in for the
 * server, which does not exist yet).
 */
import { canTransition, SERVICE_STATES, transition, type ServiceState } from '../planService';
import type { ProductKind } from '../plans';

/** The table of section 5, as [from, to, actor, kind?]. */
const ALLOWED: [ServiceState, ServiceState, 'phone' | 'server', ProductKind?][] = [
  ['requirements', 'eligible', 'phone'],
  ['requirements', 'not_eligible', 'phone'],
  ['eligible', 'payment_pending', 'phone'],
  ['payment_pending', 'paid', 'server'],
  ['payment_pending', 'cancelled', 'server'],
  ['paid', 'form_pending', 'server', 'plan'],
  ['paid', 'assigned', 'server', 'guide'],
  ['form_pending', 'in_review', 'server'],
  ['in_review', 'delivered', 'server'],
  ['in_review', 'not_viable', 'server'],
  // A renewal whose reused form was deleted is asked for the form again (owner, 7 Dec 2026).
  ['in_review', 'form_pending', 'server', 'plan'],
  ['not_viable', 'refunded', 'server'],
  ['assigned', 'active', 'server'],
  ['delivered', 'active', 'server'],
  ['active', 'paused', 'server'],
  ['active', 'finished', 'server'],
  ['active', 'refunded', 'server'],
  ['paused', 'active', 'server'],
  ['paused', 'finished', 'server'],
  // The refund policy (5 October 2026): from any state after paying.
  ['paid', 'refunded', 'server'],
  ['form_pending', 'refunded', 'server'],
  ['in_review', 'refunded', 'server'],
  ['assigned', 'refunded', 'server'],
  ['delivered', 'refunded', 'server'],
  ['paused', 'refunded', 'server'],
];

const allowed = (from: ServiceState, to: ServiceState, actor: 'phone' | 'server', kind: ProductKind) =>
  to === 'deleted' ? from !== 'deleted' : ALLOWED.some(([f, t, a, k]) => f === from && t === to && a === actor && (!k || k === kind));

describe('service states', () => {
  it('every pair, for each actor and kind: only the table\'s changes pass', () => {
    let checked = 0;
    for (const from of SERVICE_STATES)
      for (const to of SERVICE_STATES)
        for (const actor of ['phone', 'server'] as const)
          for (const kind of ['guide', 'plan'] as const) {
            expect([from, to, actor, kind, canTransition(from, to, actor, kind)]).toEqual([from, to, actor, kind, allowed(from, to, actor, kind)]);
            checked++;
          }
    expect(checked).toBe(SERVICE_STATES.length ** 2 * 4);
  });

  it('a guide is assigned and a plan waits for its form, never the other way round', () => {
    expect(transition('paid', 'assigned', 'server', 'guide')).toBe('assigned');
    expect(() => transition('paid', 'assigned', 'server', 'plan')).toThrow('service_transition:paid->assigned');
    expect(() => transition('paid', 'form_pending', 'server', 'guide')).toThrow();
  });

  it('the phone cannot mark itself paid, active or refunded', () => {
    expect(() => transition('payment_pending', 'paid', 'phone', 'guide')).toThrow();
    expect(() => transition('assigned', 'active', 'phone', 'guide')).toThrow();
    expect(() => transition('active', 'refunded', 'phone', 'guide')).toThrow();
  });

  it('the example may take the server\'s steps on the phone, and only allowed ones', () => {
    expect(transition('assigned', 'active', 'phone', 'guide', true)).toBe('active');
    expect(() => transition('active', 'active', 'phone', 'guide', true)).toThrow();
    expect(() => transition('requirements', 'paid', 'phone', 'guide', true)).toThrow();
  });

  it('final states lead nowhere except «deleted», and «deleted» is the end', () => {
    for (const end of ['not_eligible', 'cancelled', 'finished', 'refunded'] as const) {
      for (const to of SERVICE_STATES) {
        expect(canTransition(end, to, 'server', 'guide')).toBe(to === 'deleted');
      }
    }
    for (const to of SERVICE_STATES) expect(canTransition('deleted', to, 'server', 'plan')).toBe(false);
  });
});
