import { daysBetween } from './dates';
import { lineProducts, planConflict, productKind, productLine, type ProductId } from './plans';
import type { ServiceLine } from './serviceCatalog';

/*
 * «Renovar 1 mes» on the plan card (decision of 8 Dec 2026, L2-21). Renewing is buying the same line again: the server
 * links the new purchase to the plan it renews (`renewal_of`, migration 0023, server/src/lib/planStore.ts) and reuses its
 * form. This only decides whether the card offers the button and which product it opens: the 1-month product of the same
 * line, from the one catalogue (Solo rutina and Solo dieta have only that one). No new SKU, no countdown, no automatic
 * renewal; retos never get the button. Pure: the screen is src/app/my-plan.tsx.
 */

/** The button shows from this many days before the plan's last day… */
export const RENEW_BEFORE_DAYS = 7;
/** …until this many days after it. */
export const RENEW_AFTER_DAYS = 30;

export type RenewableService = { id: string; product: ProductId; state: string; endDate: string | null };

/** The 1-month product (4 weeks) of a plan line, published and not retired; null for a reto or a line without one. */
export function oneMonthProduct(line: ServiceLine): ProductId | null {
  if (line === 'reto') return null;
  const options = lineProducts(line);
  return (options.find((o) => o.weeks === 4) ?? null)?.id ?? null;
}

/** Whether `today` is inside the renewal window of a plan that ends (or ended) on `endDate`. */
export function inRenewalWindow(endDate: string, today: string): boolean {
  const left = daysBetween(today, endDate);
  return left <= RENEW_BEFORE_DAYS && -left <= RENEW_AFTER_DAYS;
}

/**
 * Which plan cards offer «Renovar 1 mes», and the product each one opens (service id → product). A plan qualifies when it is
 * running or finished with a known last day inside the window, its line has a 1-month product this build can sell
 * (`canSell`: src/lib/plansSelling.ts) and buying it now would not give two plans at once (planConflict: another line still
 * open, or a renewal of this line already bought and not started). Per line, only the plan that ends last gets it.
 */
export function renewalOffers(services: readonly RenewableService[], today: string, canSell: (product: ProductId) => boolean): Map<string, ProductId> {
  const newest = new Map<ServiceLine, RenewableService>();
  for (const s of services) {
    if (productKind(s.product) !== 'plan' || (s.state !== 'active' && s.state !== 'finished') || !s.endDate) continue;
    const line = productLine(s.product);
    const prev = newest.get(line);
    if (!prev || (prev.endDate ?? '') < s.endDate) newest.set(line, s);
  }
  const offers = new Map<string, ProductId>();
  for (const [line, s] of newest) {
    const product = oneMonthProduct(line);
    if (!product || !s.endDate || !inRenewalWindow(s.endDate, today) || !canSell(product)) continue;
    if (planConflict(product, services) !== null) continue;
    offers.set(s.id, product);
  }
  return offers;
}
