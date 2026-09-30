/**
 * AI photo credits, kept per STORE PURCHASE (not per RevenueCat user), so that restoring purchases
 * on a new install (new anonymous RevenueCat id) or using an alias never grants the same credits
 * twice: the new id sees the same transactions, hence the same pools and the same `used` counters.
 *
 * Products (RevenueCat product ids, fixed):
 *   comefeliz_basic     → entitlement basic                     (non-consumable)
 *   comefeliz_plus      → entitlements basic + plus             (non-consumable)
 *   comefeliz_coach     → entitlements basic + plus + coach     (non-consumable)
 *   comefeliz_fotos_100 → PACK_PHOTOS credits per purchase      (consumable, no entitlement)
 *   comefeliz_coach_1m  → COACH_MONTH_DAYS days of Coach + COACH_MONTH_PHOTOS credits per purchase
 *                         (Apple non-renewing subscription / Google consumable, no entitlement;
 *                          usually obtained with an official Apple offer code / Google promo code)
 *
 * Pools (one per purchase; `pool_key` = `<store>:<store_transaction_id>`, or `rc:<id>` when the
 * store transaction id is missing). Refunded purchases (non-null `refunded_at`) give no pool;
 * sandbox purchases count.
 *   - "included": PLUS_INCLUDED_PHOTOS, keyed by the earliest comefeliz_plus / comefeliz_coach
 *     transaction, only while the plus or coach entitlement is active (one pool even if both are owned);
 *   - one PACK_PHOTOS pool per comefeliz_fotos_100 purchase;
 *   - one COACH_MONTH_PHOTOS pool per comefeliz_coach_1m purchase.
 * A pool's `granted` is fixed when it is first stored. Balance = Σ max(0, granted − used) over the
 * user's current pools. Credits are taken from the oldest pool with credit left.
 *
 * Coach months stack: sorted by purchase date, until = max(until, purchase) + COACH_MONTH_DAYS.
 * Effective tier = max(entitlement tier, until > now ? coach : free).
 */
import type { CreditConfig } from "../env";

export const PRODUCT_BASIC = "comefeliz_basic";
export const PRODUCT_PLUS = "comefeliz_plus";
export const PRODUCT_COACH = "comefeliz_coach";
export const PRODUCT_PHOTO_PACK = "comefeliz_fotos_100";
export const PRODUCT_COACH_MONTH = "comefeliz_coach_1m";

const DAY_MS = 24 * 60 * 60 * 1000;

export type Tier = "free" | "basic" | "plus" | "coach";
const RANK: Record<Tier, number> = { free: 0, basic: 1, plus: 2, coach: 3 };

export function maxTier(a: Tier, b: Tier): Tier {
  return RANK[a] >= RANK[b] ? a : b;
}

/** One non-refunded store purchase from `subscriber.non_subscriptions`. */
export interface Purchase {
  /** `<store>:<store_transaction_id>`, falling back to `rc:<id>`. */
  key: string;
  product: string;
  /** Epoch ms, or null if missing/invalid. */
  purchasedAt: number | null;
}

/** Purchases relevant to credits and Coach months. */
export interface CreditPurchases {
  /** comefeliz_plus and comefeliz_coach purchases (for the "included" pool). */
  included: Purchase[];
  /** comefeliz_fotos_100 purchases. */
  packs: Purchase[];
  /** comefeliz_coach_1m purchases. */
  coachMonths: Purchase[];
}

/** A credit pool as computed from RevenueCat (and cached). */
export interface PoolSpec {
  key: string;
  product: string;
  granted: number;
  purchasedAt: number | null;
}

export const NO_PURCHASES: CreditPurchases = { included: [], packs: [], coachMonths: [] };

function str(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : typeof value === "number" ? String(value) : null;
}

/** Pool key for a purchase: `<store>:<store_transaction_id>`, else `rc:<id>`, else product + date. */
export function purchaseKey(entry: Record<string, unknown>, product: string): string {
  const txn = str(entry.store_transaction_id);
  if (txn) return `${str(entry.store) ?? "store"}:${txn}`;
  const id = str(entry.id);
  if (id) return `rc:${id}`;
  return `rc:${product}:${str(entry.purchase_date) ?? "unknown"}`;
}

function purchasesOf(nonSubscriptions: Record<string, unknown>, product: string): Purchase[] {
  const list = nonSubscriptions[product];
  if (!Array.isArray(list)) return [];
  const out: Purchase[] = [];
  for (const entry of list) {
    if (typeof entry !== "object" || entry === null) continue;
    const e = entry as Record<string, unknown>;
    if ((e.refunded_at ?? null) !== null) continue; // refunded: no pool, no Coach days
    const ms = typeof e.purchase_date === "string" ? Date.parse(e.purchase_date) : Number.NaN;
    out.push({ key: purchaseKey(e, product), product, purchasedAt: Number.isFinite(ms) ? ms : null });
  }
  return out;
}

const byDate = (a: Purchase, b: Purchase) =>
  (a.purchasedAt ?? Number.NEGATIVE_INFINITY) - (b.purchasedAt ?? Number.NEGATIVE_INFINITY) || a.key.localeCompare(b.key);

/** Reads `subscriber.non_subscriptions` from a RevenueCat v1 subscriber response. */
export function parseCreditPurchases(subscriber: Record<string, unknown> | null): CreditPurchases {
  const ns = subscriber?.non_subscriptions;
  if (typeof ns !== "object" || ns === null || Array.isArray(ns)) return { included: [], packs: [], coachMonths: [] };
  const nonSubs = ns as Record<string, unknown>;
  return {
    included: [...purchasesOf(nonSubs, PRODUCT_PLUS), ...purchasesOf(nonSubs, PRODUCT_COACH)].sort(byDate),
    packs: purchasesOf(nonSubs, PRODUCT_PHOTO_PACK).sort(byDate),
    coachMonths: purchasesOf(nonSubs, PRODUCT_COACH_MONTH).sort(byDate),
  };
}

/** End of stacked Coach months (epoch ms), or null when there are none. */
export function coachUntil(coachMonths: readonly number[], days: number): number | null {
  let until: number | null = null;
  for (const purchase of [...coachMonths].sort((a, b) => a - b)) {
    until = Math.max(until ?? Number.NEGATIVE_INFINITY, purchase) + days * DAY_MS;
  }
  return until;
}

export interface Access {
  /** Effective tier (entitlements + Coach months). */
  tier: Tier;
  /** The user's current credit pools. */
  pools: PoolSpec[];
  /** Sum of `granted` over `pools`. */
  granted: number;
  /** End of stacked Coach months (may be in the past), or null. */
  coachUntil: number | null;
}

/**
 * @param fallbackIncludedKey pool key for the included credits when the plus/coach entitlement is
 *   active but no comefeliz_plus/comefeliz_coach purchase is listed (e.g. a promotional entitlement
 *   granted in RevenueCat, which does not move between users).
 */
export function computeAccess(
  entitlementTier: Tier,
  purchases: CreditPurchases,
  config: CreditConfig,
  now: number,
  fallbackIncludedKey: string,
): Access {
  const until = coachUntil(
    purchases.coachMonths.flatMap((p) => (p.purchasedAt === null ? [] : [p.purchasedAt])),
    config.coachMonthDays,
  );
  const tier = maxTier(entitlementTier, until !== null && until > now ? "coach" : "free");

  const pools: PoolSpec[] = [];
  if (entitlementTier === "plus" || entitlementTier === "coach") {
    const first = purchases.included[0];
    pools.push({
      key: first?.key ?? fallbackIncludedKey,
      product: first?.product ?? "entitlement",
      granted: config.plusIncludedPhotos,
      purchasedAt: first?.purchasedAt ?? null,
    });
  }
  for (const p of purchases.packs) pools.push({ key: p.key, product: p.product, granted: config.packPhotos, purchasedAt: p.purchasedAt });
  for (const p of purchases.coachMonths) {
    pools.push({ key: p.key, product: p.product, granted: config.coachMonthPhotos, purchasedAt: p.purchasedAt });
  }
  // The same transaction can only be one pool; pools worth 0 credits are left out.
  const unique = [...new Map(pools.filter((p) => p.granted > 0).map((p) => [p.key, p])).values()];
  return { tier, pools: unique, granted: unique.reduce((sum, p) => sum + p.granted, 0), coachUntil: until };
}

/** Parses a cached pool list (JSON) defensively. */
export function parsePools(json: string | null | undefined): PoolSpec[] {
  if (!json) return [];
  try {
    const value: unknown = JSON.parse(json);
    if (!Array.isArray(value)) return [];
    return value.flatMap((p): PoolSpec[] => {
      if (typeof p !== "object" || p === null) return [];
      const r = p as Record<string, unknown>;
      if (typeof r.key !== "string" || typeof r.granted !== "number") return [];
      return [
        {
          key: r.key,
          product: typeof r.product === "string" ? r.product : "",
          granted: r.granted,
          purchasedAt: typeof r.purchasedAt === "number" ? r.purchasedAt : null,
        },
      ];
    });
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------------------------
// D1 pools (table `credit_pools`)

export interface CreditBalance {
  granted: number;
  used: number;
  remaining: number;
}

const keysJson = (pools: readonly PoolSpec[]) => JSON.stringify(pools.map((p) => p.key));

/** Stores pools that don't exist yet. Existing pools keep their `granted` and `used`. */
export async function upsertPools(db: D1Database, pools: readonly PoolSpec[], now: number = Date.now()): Promise<void> {
  if (pools.length === 0) return;
  await db
    .prepare(
      `INSERT INTO credit_pools (pool_key, product_id, granted, used, purchased_at, updated_at)
       SELECT json_extract(value, '$.key'), json_extract(value, '$.product'), json_extract(value, '$.granted'), 0,
              json_extract(value, '$.purchasedAt'), ?2
       FROM json_each(?1) WHERE true
       ON CONFLICT(pool_key) DO NOTHING`,
    )
    .bind(JSON.stringify(pools), now)
    .run();
}

/**
 * Atomically uses one credit from the oldest of `pools` that has credit left (single statement).
 * Returns the pool key used, or null when none of the pools has credit left.
 */
export async function reserveCredit(db: D1Database, pools: readonly PoolSpec[], now: number = Date.now()): Promise<string | null> {
  if (pools.length === 0) return null;
  const row = await db
    .prepare(
      `UPDATE credit_pools SET used = used + 1, updated_at = ?1
       WHERE pool_key = (
         SELECT pool_key FROM credit_pools
         WHERE pool_key IN (SELECT value FROM json_each(?2)) AND used < granted
         ORDER BY purchased_at, pool_key LIMIT 1
       ) AND used < granted
       RETURNING pool_key`,
    )
    .bind(now, keysJson(pools))
    .first<{ pool_key: string }>();
  return row ? row.pool_key : null;
}

/** Gives one credit back to the exact pool it was taken from (never below 0 used). */
export async function releaseCredit(db: D1Database, poolKey: string, now: number = Date.now()): Promise<void> {
  await db
    .prepare("UPDATE credit_pools SET used = used - 1, updated_at = ?2 WHERE pool_key = ?1 AND used > 0")
    .bind(poolKey, now)
    .run();
}

/** Balance over the given pools (pools not stored yet count as unused). */
export async function poolBalance(db: D1Database, pools: readonly PoolSpec[]): Promise<CreditBalance> {
  if (pools.length === 0) return { granted: 0, used: 0, remaining: 0 };
  const res = await db
    .prepare(
      "SELECT pool_key, granted, used FROM credit_pools WHERE pool_key IN (SELECT value FROM json_each(?1))",
    )
    .bind(keysJson(pools))
    .all<{ pool_key: string; granted: number; used: number }>();
  const stored = new Map(res.results.map((r) => [r.pool_key, r]));
  let granted = 0;
  let used = 0;
  let remaining = 0;
  for (const pool of pools) {
    const row = stored.get(pool.key);
    const g = row?.granted ?? pool.granted;
    const u = Math.min(row?.used ?? 0, g);
    granted += g;
    used += u;
    remaining += Math.max(0, g - u);
  }
  return { granted, used, remaining };
}
