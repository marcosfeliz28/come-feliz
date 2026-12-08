/**
 * AI photo credits, kept per STORE PURCHASE (not per RevenueCat user), so that restoring purchases
 * on a new install (new anonymous RevenueCat id) or using an alias never grants the same credits
 * twice: the new id sees the same transactions, hence the same pools and the same `used` counters.
 *
 * Products (RevenueCat product ids, fixed; the one catalogue is src/lib/serviceCatalog.ts):
 *   comefeliz_macros_avanzada → entitlement macros_avanzada + MACROS_INCLUDED_PHOTOS (non-consumable)
 *   comefeliz_completa        → entitlements macros_avanzada + rutina_avanzada + MACROS_INCLUDED_PHOTOS (non-consumable)
 *   comefeliz_rutina_avanzada → entitlement rutina_avanzada, no photos (non-consumable; not published yet)
 *   comefeliz_fotos_30        → PHOTO_PACK_SIZE (30) credits per purchase (consumable, no entitlement)
 *   Plans with a coach include NO photos (owner, 7 Dec 2026).
 *   One "macros" pool per ACCOUNT (10 by default), keyed by the earliest non-refunded comefeliz_macros_avanzada /
 *   comefeliz_completa transaction (a production one if there is any), whatever entitlement is active: buying both, or
 *   restoring, never gives it twice, and it never expires while the purchase is not refunded.
 * RETIRED products (owner, 7 Dec 2026: never created in the stores; only QA/test data can have them). They keep working
 * exactly as before so whoever has one keeps no ads and their photo credits:
 *   comefeliz_basic     → entitlement basic                     (non-consumable)
 *   comefeliz_plus      → entitlements basic + plus             (non-consumable)
 *   comefeliz_coach     → entitlements basic + plus + coach     (non-consumable)
 *   comefeliz_fotos_100 → PACK_PHOTOS credits per purchase      (consumable, no entitlement)
 *   comefeliz_coach_1m  → COACH_MONTH_DAYS days of Coach + COACH_MONTH_PHOTOS credits per purchase
 *                         (Apple non-renewing subscription / Google consumable, no entitlement;
 *                          usually obtained with an official Apple offer code / Google promo code)
 *
 * Pools (one per purchase; `pool_key` = `<store>:<store_transaction_id>`, or `rc:<id>` when the
 * store transaction id is missing; an entry with neither is skipped — no pool, no Coach days — and
 * counted in `skipped`). Refunded purchases (non-null `refunded_at`) give no pool. Sandbox purchases
 * (`is_sandbox`: TestFlight, App Review, Google test accounts) give pools marked `sandbox`, spent only
 * against the sandbox budget (`spendablePools`, D-2).
 *   - "included": PLUS_INCLUDED_PHOTOS, keyed by the earliest comefeliz_plus / comefeliz_coach
 *     transaction (a production one if there is any), only while the plus or coach entitlement is
 *     active (one pool even if both are owned);
 *   - one PACK_PHOTOS pool per comefeliz_fotos_100 purchase;
 *   - one COACH_MONTH_PHOTOS pool per comefeliz_coach_1m purchase.
 * A pool's `granted` is fixed when it is first stored. Balance = Σ max(0, granted − used) over the
 * user's current pools. Credits are taken from the oldest pool with credit left.
 *
 * Coach months stack: sorted by purchase date, until = max(until, purchase) + COACH_MONTH_DAYS.
 * Effective tier = max(entitlement tier, until > now ? coach : free).
 *
 * V12: the 30 days of a Coach month end; its photo credits and those of packs do not (the store texts
 * promise «no vencen» for packs and no end date for the month's photos). They stay usable without
 * Plus/Coach (lib/identity.ts). The included Plus credits exist while the entitlement does.
 */
import { MACROS_INCLUDED_PHOTOS, PHOTO_PACK_SIZE } from "../../../src/lib/serviceCatalog";
import type { CreditConfig } from "../env";

export const PRODUCT_BASIC = "comefeliz_basic";
export const PRODUCT_PLUS = "comefeliz_plus";
export const PRODUCT_COACH = "comefeliz_coach";
/** RETIRED 100-photo pack (QA/test purchases keep their 100 credits, PACK_PHOTOS). */
export const PRODUCT_PHOTO_PACK = "comefeliz_fotos_100";
/** The photo pack on sale: PHOTO_PACK_SIZE (30) credits per purchase, for anyone (owner, 7 Dec 2026). */
export const PRODUCT_PHOTO_PACK_30 = "comefeliz_fotos_30";
export const PRODUCT_COACH_MONTH = "comefeliz_coach_1m";
export const PRODUCT_MACROS_AVANZADA = "comefeliz_macros_avanzada";
export const PRODUCT_COMPLETA = "comefeliz_completa";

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
  /** A store sandbox purchase (RevenueCat `is_sandbox`). */
  sandbox: boolean;
}

/** Purchases relevant to credits and Coach months. */
export interface CreditPurchases {
  /** comefeliz_plus and comefeliz_coach purchases (for the "included" pool). */
  included: Purchase[];
  /** comefeliz_fotos_30 and (retired) comefeliz_fotos_100 purchases. */
  packs: Purchase[];
  /** comefeliz_coach_1m purchases. */
  coachMonths: Purchase[];
  /** comefeliz_macros_avanzada and comefeliz_completa purchases (for the "macros" included pool). Absent in old caches. */
  macrosIncluded?: Purchase[];
  /** Non-refunded entries of those products left out because they have no transaction id nor RevenueCat id. */
  skipped: number;
}

/** A credit pool as computed from RevenueCat (and cached). */
export interface PoolSpec {
  key: string;
  product: string;
  granted: number;
  purchasedAt: number | null;
  /** Bought in the store's sandbox: spent only against the sandbox budget. */
  sandbox?: boolean;
}

/** Who pays for a photo: the production budget, or the separate sandbox one (D-2). */
export type Budget = "production" | "sandbox";

/**
 * D-2: the budget a user's photos run on and the pools they may spend. Someone whose pools are all
 * sandbox purchases (testers, App Review) runs on the sandbox budget; anyone else on the production
 * budget, spending only production pools, so sandbox credits never draw on production money.
 */
export function spendablePools(pools: readonly PoolSpec[]): { budget: Budget; pools: PoolSpec[] } {
  if (pools.length > 0 && pools.every((p) => p.sandbox === true)) return { budget: "sandbox", pools: [...pools] };
  return { budget: "production", pools: pools.filter((p) => p.sandbox !== true) };
}

export const NO_PURCHASES: CreditPurchases = { included: [], packs: [], coachMonths: [], macrosIncluded: [], skipped: 0 };

function str(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : typeof value === "number" ? String(value) : null;
}

/**
 * Pool key for a purchase: `<store>:<store_transaction_id>`, else `rc:<id>` (RevenueCat's id of the
 * purchase). Null when the entry has neither: product + purchase date is not proven unique, so such an
 * entry gets no pool rather than a key that two purchases could share.
 */
export function purchaseKey(entry: Record<string, unknown>): string | null {
  const txn = str(entry.store_transaction_id);
  if (txn) return `${str(entry.store) ?? "store"}:${txn}`;
  const id = str(entry.id);
  if (id) return `rc:${id}`;
  return null;
}

function purchasesOf(nonSubscriptions: Record<string, unknown>, product: string): { purchases: Purchase[]; skipped: number } {
  const list = nonSubscriptions[product];
  const purchases: Purchase[] = [];
  let skipped = 0;
  if (!Array.isArray(list)) return { purchases, skipped };
  for (const entry of list) {
    if (typeof entry !== "object" || entry === null) continue;
    const e = entry as Record<string, unknown>;
    if ((e.refunded_at ?? null) !== null) continue; // refunded: no pool, no Coach days
    const key = purchaseKey(e);
    if (key === null) {
      skipped++;
      continue;
    }
    const ms = typeof e.purchase_date === "string" ? Date.parse(e.purchase_date) : Number.NaN;
    purchases.push({ key, product, purchasedAt: Number.isFinite(ms) ? ms : null, sandbox: e.is_sandbox === true });
  }
  return { purchases, skipped };
}

const byDate = (a: Purchase, b: Purchase) =>
  (a.purchasedAt ?? Number.NEGATIVE_INFINITY) - (b.purchasedAt ?? Number.NEGATIVE_INFINITY) || a.key.localeCompare(b.key);

/** Reads `subscriber.non_subscriptions` from a RevenueCat v1 subscriber response. */
export function parseCreditPurchases(subscriber: Record<string, unknown> | null): CreditPurchases {
  const ns = subscriber?.non_subscriptions;
  if (typeof ns !== "object" || ns === null || Array.isArray(ns)) return { ...NO_PURCHASES };
  const nonSubs = ns as Record<string, unknown>;
  const plus = purchasesOf(nonSubs, PRODUCT_PLUS);
  const coach = purchasesOf(nonSubs, PRODUCT_COACH);
  const packs100 = purchasesOf(nonSubs, PRODUCT_PHOTO_PACK);
  const packs30 = purchasesOf(nonSubs, PRODUCT_PHOTO_PACK_30);
  const packs = { purchases: [...packs100.purchases, ...packs30.purchases], skipped: packs100.skipped + packs30.skipped };
  const months = purchasesOf(nonSubs, PRODUCT_COACH_MONTH);
  const macros = purchasesOf(nonSubs, PRODUCT_MACROS_AVANZADA);
  const completa = purchasesOf(nonSubs, PRODUCT_COMPLETA);
  return {
    included: [...plus.purchases, ...coach.purchases].sort(byDate),
    packs: packs.purchases.sort(byDate),
    coachMonths: months.purchases.sort(byDate),
    macrosIncluded: [...macros.purchases, ...completa.purchases].sort(byDate),
    skipped: plus.skipped + coach.skipped + packs.skipped + months.skipped + macros.skipped + completa.skipped,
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
  const spec = (p: Purchase, granted: number): PoolSpec => ({
    key: p.key,
    product: p.product,
    granted,
    purchasedAt: p.purchasedAt,
    ...(p.sandbox ? { sandbox: true } : {}),
  });
  if (entitlementTier === "plus" || entitlementTier === "coach") {
    // A production purchase if there is one, so a sandbox test purchase never decides the budget.
    const first = purchases.included.find((p) => !p.sandbox) ?? purchases.included[0];
    pools.push(
      first
        ? spec(first, config.plusIncludedPhotos)
        : { key: fallbackIncludedKey, product: "entitlement", granted: config.plusIncludedPhotos, purchasedAt: null },
    );
  }
  // Macros Avanzada / Versión completa: one pool per account, from the earliest (production first) non-refunded purchase.
  const macros = purchases.macrosIncluded ?? [];
  const firstMacros = macros.find((p) => !p.sandbox) ?? macros[0];
  if (firstMacros) pools.push(spec(firstMacros, config.macrosIncludedPhotos ?? MACROS_INCLUDED_PHOTOS));
  for (const p of purchases.packs) pools.push(spec(p, p.product === PRODUCT_PHOTO_PACK_30 ? (config.pack30Photos ?? PHOTO_PACK_SIZE) : config.packPhotos));
  for (const p of purchases.coachMonths) pools.push(spec(p, config.coachMonthPhotos));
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
          ...(r.sandbox === true ? { sandbox: true } : {}),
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

/**
 * Where a pool's photos come from, for the phone's «10 de Macros Avanzada · 30 del paquete» (L2-10): the included photos of
 * Macros Avanzada / Versión completa, the 30-photo packs on sale, or a retired purchase (Plus/Coach included photos, Coach
 * months, the 100-photo pack; only QA/test data). Nothing else is said about a pool (no dates, no states).
 */
export type CreditSource = "macros" | "pack" | "legacy";

export function creditSource(product: string): CreditSource {
  if (product === PRODUCT_MACROS_AVANZADA || product === PRODUCT_COMPLETA) return "macros";
  if (product === PRODUCT_PHOTO_PACK_30) return "pack";
  return "legacy";
}

/** Remaining credits per origin (the same pools and counters as poolBalance; they add up to its `remaining`). */
export type RemainingBySource = Record<CreditSource, number>;

const keysJson = (pools: readonly PoolSpec[]) => JSON.stringify(pools.map((p) => p.key));

/** The statement that stores pools that don't exist yet (null when there are none), for use in a batch. */
export function upsertPoolsStatement(db: D1Database, pools: readonly PoolSpec[], now: number): D1PreparedStatement | null {
  if (pools.length === 0) return null;
  return db
    .prepare(
      `INSERT INTO credit_pools (pool_key, product_id, granted, used, purchased_at, updated_at)
       SELECT json_extract(value, '$.key'), json_extract(value, '$.product'), json_extract(value, '$.granted'), 0,
              json_extract(value, '$.purchasedAt'), ?2
       FROM json_each(?1) WHERE true
       ON CONFLICT(pool_key) DO NOTHING`,
    )
    .bind(JSON.stringify(pools), now);
}

/** Stores pools that don't exist yet. Existing pools keep their `granted` and `used`. */
export async function upsertPools(db: D1Database, pools: readonly PoolSpec[], now: number = Date.now()): Promise<void> {
  await upsertPoolsStatement(db, pools, now)?.run();
}

// Credits are taken and given back only through the attempt ledger (lib/idempotency.ts: reserveUnits /
// settleAttempt), so every change of `used` is recorded with the attempt that made it.

/** Balance over the given pools (pools not stored yet count as unused). */
export async function poolBalance(db: D1Database, pools: readonly PoolSpec[]): Promise<CreditBalance> {
  const { bySource: _bySource, ...balance } = await poolBalanceBySource(db, pools);
  return balance;
}

/** poolBalance plus what is left of each origin (POST /v1/credits). */
export async function poolBalanceBySource(db: D1Database, pools: readonly PoolSpec[]): Promise<CreditBalance & { bySource: RemainingBySource }> {
  const bySource: RemainingBySource = { macros: 0, pack: 0, legacy: 0 };
  if (pools.length === 0) return { granted: 0, used: 0, remaining: 0, bySource };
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
    bySource[creditSource(pool.product)] += Math.max(0, g - u);
  }
  return { granted, used, remaining, bySource };
}
