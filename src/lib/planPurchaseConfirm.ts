import type { PlanService } from '../db/planRepo';
import type { PlanSyncOutcome } from './planSyncRunner';
import type { ProductId } from './plans';

/*
 * After a store purchase of a challenge or plan, a generic «sync OK» is not proof the payment was seen
 * (audit P03): the server may have answered without checking RevenueCat (purchasesChecked false), or the
 * answer may not include the new purchase yet. The purchase counts as confirmed only when the sync was
 * ok AND purchasesChecked AND a service of this product that was not there before the purchase is now
 * linked to the account. Anything else is «confirming»: the screen asks to re-check (this function again),
 * never to buy again.
 */

export type ConfirmDeps = {
  sync: () => Promise<PlanSyncOutcome>;
  list: () => Promise<PlanService[]>;
};

export type ConfirmResult = { status: 'confirmed'; service: PlanService } | { status: 'confirming' };

/** The services of `product` that exist before buying (their ids), to tell the new one apart afterwards. */
export async function knownServiceIds(list: ConfirmDeps['list'], product: ProductId): Promise<string[]> {
  return (await list()).filter((s) => s.product === product).map((s) => s.id);
}

export async function confirmPurchasedService(deps: ConfirmDeps, product: ProductId, before: readonly string[]): Promise<ConfirmResult> {
  try {
    const synced = await deps.sync();
    if (synced.status !== 'ok' || synced.purchasesChecked !== true) return { status: 'confirming' };
    const known = new Set(before);
    const fresh = (await deps.list()).filter((s) => s.product === product && !known.has(s.id));
    const service = fresh[fresh.length - 1];
    return service ? { status: 'confirmed', service } : { status: 'confirming' };
  } catch {
    return { status: 'confirming' };
  }
}
