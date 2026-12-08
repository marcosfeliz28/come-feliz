import type { ProductKind } from './plans';

/*
 * The states of a purchased service (a round of the guide or a plan), proposal v2, section 5. Pure
 * functions; the phone's copy lives in src/db/planRepo.ts. In phase B the server decides every change
 * except the two the phone makes; in phase A there is no server, so only the EXAMPLE service may take
 * the server's steps on the phone (and it never reaches a paid state for real).
 */

export const SERVICE_STATES = [
  'requirements',
  'not_eligible',
  'eligible',
  'payment_pending',
  'cancelled',
  'paid',
  'form_pending',
  'in_review',
  'not_viable',
  'assigned',
  'delivered',
  'active',
  'paused',
  'finished',
  'refunded',
  'deleted',
] as const;
export type ServiceState = (typeof SERVICE_STATES)[number];

export type Actor = 'phone' | 'server';

type Step = { to: ServiceState; by: Actor; kind?: ProductKind };

/**
 * Allowed changes (proposal v2, section 5). «cancelled» is the end of «payment pending» when the store
 * cancels: the table names it but has no row for it, so it is added here as a final state. A refund can
 * come from any state after paying, as the refund policy says (src/lib/refunds.ts, 5 October 2026): in
 * full for any reason in the first 14 days; after that, in full while nothing is sent or the challenge is
 * not started, in part once something is.
 */
const STEPS: Record<ServiceState, Step[]> = {
  requirements: [
    { to: 'eligible', by: 'phone' },
    { to: 'not_eligible', by: 'phone' },
  ],
  not_eligible: [],
  eligible: [{ to: 'payment_pending', by: 'phone' }],
  payment_pending: [
    { to: 'paid', by: 'server' },
    { to: 'cancelled', by: 'server' },
  ],
  cancelled: [],
  paid: [
    { to: 'form_pending', by: 'server', kind: 'plan' },
    { to: 'assigned', by: 'server', kind: 'guide' },
    { to: 'refunded', by: 'server' },
  ],
  form_pending: [
    { to: 'in_review', by: 'server' },
    { to: 'refunded', by: 'server' },
  ],
  in_review: [
    { to: 'delivered', by: 'server' },
    // A renewal whose reused form was deleted asks for the form again (server: reaskMissingRenewalForms).
    { to: 'form_pending', by: 'server', kind: 'plan' },
    { to: 'not_viable', by: 'server' },
    { to: 'refunded', by: 'server' },
  ],
  not_viable: [{ to: 'refunded', by: 'server' }],
  assigned: [
    { to: 'active', by: 'server' },
    { to: 'refunded', by: 'server' },
  ],
  delivered: [
    { to: 'active', by: 'server' },
    { to: 'refunded', by: 'server' },
  ],
  active: [
    { to: 'paused', by: 'server' },
    { to: 'finished', by: 'server' },
    { to: 'refunded', by: 'server' },
  ],
  paused: [
    { to: 'active', by: 'server' },
    { to: 'finished', by: 'server' },
    { to: 'refunded', by: 'server' },
  ],
  finished: [],
  refunded: [],
  deleted: [],
};

export function isServiceState(value: unknown): value is ServiceState {
  return typeof value === 'string' && (SERVICE_STATES as readonly string[]).includes(value);
}

/** Whether `actor` may move a service of this kind from `from` to `to`. Any state can go to «deleted». */
export function canTransition(from: ServiceState, to: ServiceState, actor: Actor, kind: ProductKind): boolean {
  if (to === 'deleted') return from !== 'deleted';
  return STEPS[from].some((s) => s.to === to && s.by === actor && (!s.kind || s.kind === kind));
}

/** Who may act: the phone, or the server; for the example only, the phone stands in for the server. */
export function mayAct(actor: Actor, example: boolean): Actor[] {
  return actor === 'phone' && example ? ['phone', 'server'] : [actor];
}

/** The next state, or an error naming the forbidden change. */
export function transition(from: ServiceState, to: ServiceState, actor: Actor, kind: ProductKind, example = false): ServiceState {
  if (mayAct(actor, example).some((a) => canTransition(from, to, a, kind))) return to;
  throw new Error(`service_transition:${from}->${to}`);
}
