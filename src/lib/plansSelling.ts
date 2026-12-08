import { FEATURES, PLAN_STORE_PRODUCTS } from '../config';
import { lineProducts, productKind, type ProductId } from './plans';
import type { ServiceLine } from './serviceCatalog';

/** Every line, checked by the compiler against ServiceLine. */
const LINES = Object.keys({ reto: 1, plan: 1, gluteos: 1, 'solo-rutina': 1, 'solo-dieta': 1 } satisfies Record<ServiceLine, 1>) as ServiceLine[];

/*
 * Real selling of retos and plans (decision of 8 Dec 2026, L1-04 and L1-05), apart from the preview. A product can be bought
 * only when buying is on (FEATURES.plansStore) and the product has its store product in the one catalogue
 * (PLAN_STORE_PRODUCTS). A plan also needs the coach chat (FEATURES.chat): its health form travels through it. The plans
 * preview (FEATURES.plansPreview) never makes anything purchasable, and nothing here shows example content.
 */

/** This product can really be bought in this build. */
export function canSellProduct(product: ProductId): boolean {
  if (!FEATURES.plansStore || !PLAN_STORE_PRODUCTS[product]) return false;
  return productKind(product) !== 'plan' || FEATURES.chat;
}

/** At least one product of this line can really be bought in this build. */
export function canSellLine(line: ServiceLine): boolean {
  return lineProducts(line).some((o) => canSellProduct(o.id));
}

/** Some line can really be bought in this build: Planes has something to sell, so a link to it is not a dead end. */
export function canSellAnyLine(): boolean {
  return LINES.some(canSellLine);
}
