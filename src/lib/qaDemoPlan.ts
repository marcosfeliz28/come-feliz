import type { PlanService } from '../db/planRepo';
import { REVIEW_DEMO_TEMPLATE } from '../data/reviewDemoPlan';

/*
 * QA-only local demo plan («qa-compras» profile of eas.json, docs/QA-COMPRAS-PERFIL.md). It stands in for the service the
 * server would deliver as `review_demo`, so the QA can see «Mi plan» with a delivered plan WITHOUT a server, a purchase or
 * the chat. It is made in memory on the phone: no network, no store, no write to the plan tables, nothing from the user.
 * Every name and number here is invented. Reached ONLY through FEATURES.qaDemoPlan (src/config.ts, QA_DEMO_PLAN): that flag
 * needs the offline profile (no API, no RevenueCat keys, no chat), so Metro leaves this file out of store bundles and
 * verify:store looks for QA_DEMO_PLAN_MARKER.
 */
export const QA_DEMO_PLAN_MARKER = 'qa-compras-plan-demo';

/** Invented person of the sample: no real data. */
export const QA_DEMO_CLIENT = 'Cliente Ejemplo (DEMO)';

/** A fixed instant (the sample has no real date; a clock call would also be impure during render). */
const QA_DEMO_AT = Date.UTC(2026, 11, 13);

/** The local service: a delivered 8-week plan with the store-review template, 100% in memory. */
export function qaDemoService(): PlanService {
  return {
    id: QA_DEMO_PLAN_MARKER,
    product: 'plan_8',
    state: 'delivered',
    template: REVIEW_DEMO_TEMPLATE,
    startDate: null,
    example: false,
    createdAt: QA_DEMO_AT,
    updatedAt: QA_DEMO_AT,
    endDate: null,
    epoch: 0,
    validUntil: null,
    serverTime: null,
    round: 1,
    pausedAt: null,
    pausesUsed: 0,
    account: null,
  };
}

/** The always-visible notice above the sample. */
export function qaDemoNotice(locale: string): string {
  return locale.startsWith('en')
    ? `DEMO · ${QA_DEMO_CLIENT} · QA sample made on this phone. No server, no purchase, no charge. It is not a real plan.`
    : `DEMO · ${QA_DEMO_CLIENT} · Ficha de prueba hecha en este teléfono. Sin servidor, sin compra, sin cobro. No es un plan real.`;
}
