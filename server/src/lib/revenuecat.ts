/**
 * RevenueCat entitlement check (REST API v1).
 *
 * GET https://api.revenuecat.com/v1/subscribers/{app_user_id}
 * Authorization: Bearer <secret key>
 *
 * The response contains `subscriber.entitlements`, an object keyed by entitlement id:
 *   { "plus": { "expires_date": "2027-01-01T00:00:00Z" | null, ... }, ... }
 * An entitlement is active when `expires_date` is null (lifetime / one-time purchase) or in the
 * future (or while `grace_period_expires_date` is in the future). Sandbox purchases count too
 * (Apple's app review uses sandbox), exactly as RevenueCat reports them.
 *
 * `subscriber.original_app_user_id` is the canonical id: aliases and restored purchases share it,
 * so it is used as the quota key.
 *
 * `subscriber.non_subscriptions` (consumables and non-renewing products) gives the photo packs and
 * Coach months used to compute credits (see credits.ts).
 *
 * Cache (D1 `entitlement_cache`, keyed by the id the app sent):
 *   - effective tier plus/coach: up to 1 hour, never past the end of that access;
 *   - anything else: 60 seconds (so random ids cannot hammer RevenueCat);
 *   - dropped earlier by the RevenueCat webhook (any event of the user: purchase, refund, transfer…).
 *
 * Time: every call has an AbortController timeout, and all calls of one request share a budget
 * (`RcBudget`, RC_TIMEOUT_MS, 8 s by default). Timeouts, network errors, non-2xx answers (429, 5xx…),
 * invalid JSON and unexpected shapes throw RevenueCatError (→ 502 entitlement_error). Never retried.
 */
import type { CreditConfig } from "../env";
import { DEFAULT_RC_TIMEOUT_MS } from "../env";
import { type PlanPurchase, parsePlanPurchases, parseToolPurchases, type ToolPurchase } from "./plans";
import {
  type CreditPurchases,
  computeAccess,
  maxTier,
  NO_PURCHASES,
  parseCreditPurchases,
  parsePools,
  type PoolSpec,
  type Tier,
} from "./credits";

export type { Tier } from "./credits";

/** Entitlements that unlock AI photo analysis. */
export const PHOTO_TIERS: readonly Tier[] = ["plus", "coach"];

export const POSITIVE_CACHE_MS = 60 * 60 * 1000;
export const NEGATIVE_CACHE_MS = 60 * 1000;
const RC_API = "https://api.revenuecat.com/v1/subscribers/";

export type RevenueCatErrorKind = "timeout" | "network" | "http" | "invalid_json" | "unexpected_shape";

/** A failed RevenueCat call. `message` never contains the app user id or the key. */
export class RevenueCatError extends Error {
  constructor(
    message: string,
    readonly kind: RevenueCatErrorKind,
    readonly status?: number,
  ) {
    super(message);
  }
}

/**
 * Time budget for the RevenueCat calls of one request: each call gets at most `perCallMs`, and all of
 * them together at most `totalMs` (both RC_TIMEOUT_MS by default), measured from the budget's creation.
 */
export class RcBudget {
  private readonly deadline: number;

  constructor(
    readonly perCallMs: number = DEFAULT_RC_TIMEOUT_MS,
    totalMs: number = perCallMs,
    private readonly clock: () => number = Date.now,
  ) {
    this.deadline = clock() + totalMs;
  }

  /** Timeout for the next call in ms: min(per-call timeout, time left); 0 when the budget is spent. */
  nextTimeoutMs(): number {
    return Math.max(0, Math.min(this.perCallMs, this.deadline - this.clock()));
  }
}

export interface SubscriberInfo {
  /** Tier from entitlements only. */
  tier: Tier;
  /** `subscriber.original_app_user_id`, or null when missing. */
  canonicalId: string | null;
  /** When entitlement photo access ends (epoch ms); null = no expiry (lifetime) or no access. */
  photoAccessUntil: number | null;
  /** Photo packs and Coach months (non_subscriptions). */
  purchases: CreditPurchases;
  /** Challenges and plans (non_subscriptions), refunded ones included: phase B, lib/plans.ts. */
  planPurchases: PlanPurchase[];
  /** Tools and photo packs (non_subscriptions), refunded ones included: shown in the Central, never used to grant. */
  toolPurchases?: ToolPurchase[];
}

/** Result of a lookup (cached or fresh). */
export interface RcLookup {
  /** Tier from entitlements only. */
  entitlementTier: Tier;
  /** Effective tier: entitlements + active Coach months. */
  tier: Tier;
  /** Id to use for quotas and credits: the canonical id, or the id the app sent. */
  canonicalId: string;
  /** The user's current credit pools (one per purchase). */
  pools: PoolSpec[];
  /** End of stacked Coach months (epoch ms, may be past), or null. */
  coachUntil: number | null;
  /** True when this result was just read from RevenueCat (not from the cache). */
  fresh: boolean;
}

function parseDate(value: unknown): number | null {
  if (typeof value !== "string" || value === "") return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : null;
}

/** Effective end of an entitlement: Infinity for lifetime, null if not active now. */
function activeUntil(entitlement: unknown, now: number): number | null {
  if (typeof entitlement !== "object" || entitlement === null) return null;
  const e = entitlement as Record<string, unknown>;
  if (e.expires_date === null) return Number.POSITIVE_INFINITY; // lifetime / non-consumable
  const expires = parseDate(e.expires_date);
  const grace = parseDate(e.grace_period_expires_date);
  const end = Math.max(expires ?? Number.NEGATIVE_INFINITY, grace ?? Number.NEGATIVE_INFINITY);
  return end > now ? end : null;
}

function subscriberOf(body: unknown): Record<string, unknown> | null {
  if (typeof body !== "object" || body === null) return null;
  const subscriber = (body as Record<string, unknown>).subscriber;
  return typeof subscriber === "object" && subscriber !== null ? (subscriber as Record<string, unknown>) : null;
}

function activeMap(body: unknown, now: number): Map<string, number> {
  const out = new Map<string, number>();
  const entitlements = subscriberOf(body)?.entitlements;
  if (typeof entitlements !== "object" || entitlements === null) return out;
  for (const [id, value] of Object.entries(entitlements)) {
    const until = activeUntil(value, now);
    if (until !== null) out.set(id, until);
  }
  return out;
}

/** Active entitlement ids in a RevenueCat v1 subscriber response. */
export function activeEntitlements(body: unknown, now: number = Date.now()): string[] {
  return [...activeMap(body, now).keys()];
}

/** Highest tier granted by a RevenueCat v1 subscriber response. */
export function tierFromSubscriber(body: unknown, now: number = Date.now()): Tier {
  return parseSubscriber(body, now).tier;
}

export function parseSubscriber(body: unknown, now: number = Date.now()): SubscriberInfo {
  const active = activeMap(body, now);
  const tier: Tier = active.has("coach") ? "coach" : active.has("plus") ? "plus" : active.has("basic") ? "basic" : "free";
  let until: number | null = null;
  for (const id of PHOTO_TIERS) {
    const end = active.get(id);
    if (end !== undefined) until = Math.max(until ?? 0, end);
  }
  const subscriber = subscriberOf(body);
  const original = subscriber?.original_app_user_id;
  return {
    tier,
    canonicalId: typeof original === "string" && original.trim() !== "" ? original.trim() : null,
    photoAccessUntil: until === null || until === Number.POSITIVE_INFINITY ? null : until,
    purchases: parseCreditPurchases(subscriber),
    planPurchases: parsePlanPurchases(subscriber),
    toolPurchases: parseToolPurchases(subscriber),
  };
}

/** Effective tier from the entitlement tier and the end of Coach months. */
export function effectiveTier(entitlementTier: Tier, coachUntil: number | null, now: number): Tier {
  return maxTier(entitlementTier, coachUntil !== null && coachUntil > now ? "coach" : "free");
}

export function allowsPhotos(tier: Tier): boolean {
  return PHOTO_TIERS.includes(tier);
}

/** Basic sanity check on the app user id sent by the app. */
export function isValidAppUserId(id: string): boolean {
  return id.length > 0 && id.length <= 256 && !/[\u0000-\u001f\u007f]/.test(id);
}

/**
 * How long a lookup result may be cached (absolute epoch ms): 1 hour at most while the effective
 * tier allows photos (never past the end of that access), 60 seconds otherwise.
 */
export function cacheExpiry(info: SubscriberInfo, coachUntil: number | null, now: number): number {
  const tier = effectiveTier(info.tier, coachUntil, now);
  if (!allowsPhotos(tier)) return now + NEGATIVE_CACHE_MS;
  const max = now + POSITIVE_CACHE_MS;
  const entitlementEnd = allowsPhotos(info.tier)
    ? (info.photoAccessUntil ?? Number.POSITIVE_INFINITY)
    : Number.NEGATIVE_INFINITY;
  const accessEnd = Math.max(entitlementEnd, coachUntil ?? Number.NEGATIVE_INFINITY);
  return Math.min(max, accessEnd);
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** A v1 subscriber body: `subscriber` is an object; entitlements / non_subscriptions, if present, are objects. */
function hasSubscriberShape(body: unknown): boolean {
  if (!isObject(body) || !isObject(body.subscriber)) return false;
  const { entitlements, non_subscriptions: nonSubs } = body.subscriber;
  const optionalObject = (v: unknown) => v === undefined || v === null || isObject(v);
  return optionalObject(entitlements) && optionalObject(nonSubs);
}

/**
 * Calls RevenueCat with a `timeoutMs` deadline (AbortController, cleared in `finally`; the deadline also
 * covers reading the body, and holds even if `fetchImpl` ignores the signal). Throws RevenueCatError on
 * timeout, network errors, non-2xx answers other than 404, invalid JSON or an unexpected shape.
 */
export async function fetchSubscriber(
  appUserId: string,
  secretKey: string,
  fetchImpl: typeof fetch = fetch,
  now: number = Date.now(),
  timeoutMs: number = DEFAULT_RC_TIMEOUT_MS,
): Promise<SubscriberInfo> {
  if (!(timeoutMs > 0)) throw new RevenueCatError("time budget spent", "timeout");
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new RevenueCatError(`no answer within ${timeoutMs} ms`, "timeout"));
    }, timeoutMs);
  });
  deadline.catch(() => undefined); // only observed through the races below
  const discard = (res: Response) => void res.body?.cancel().catch(() => undefined);

  try {
    let res: Response;
    try {
      res = await Promise.race([
        fetchImpl(RC_API + encodeURIComponent(appUserId), {
          headers: { Authorization: `Bearer ${secretKey}`, Accept: "application/json" },
          signal: controller.signal,
        }),
        deadline,
      ]);
    } catch (err) {
      if (err instanceof RevenueCatError) throw err;
      // Not the error text: it can contain the URL (with the app user id).
      throw controller.signal.aborted
        ? new RevenueCatError(`no answer within ${timeoutMs} ms`, "timeout")
        : new RevenueCatError("network error", "network");
    }
    if (res.status === 404) {
      discard(res);
      return { tier: "free", canonicalId: null, photoAccessUntil: null, purchases: NO_PURCHASES, planPurchases: [] };
    }
    if (!res.ok) {
      discard(res);
      throw new RevenueCatError(`RevenueCat responded ${res.status}`, "http", res.status);
    }
    let body: unknown;
    try {
      body = await Promise.race([res.json(), deadline]);
    } catch (err) {
      if (err instanceof RevenueCatError) throw err;
      throw new RevenueCatError("RevenueCat returned invalid JSON", "invalid_json", res.status);
    }
    if (!hasSubscriberShape(body)) {
      throw new RevenueCatError("RevenueCat returned an unexpected shape", "unexpected_shape", res.status);
    }
    return parseSubscriber(body, now);
  } finally {
    clearTimeout(timer);
  }
}

/** Backwards-compatible helper: only the tier. */
export async function fetchTier(
  appUserId: string,
  secretKey: string,
  fetchImpl: typeof fetch = fetch,
  now: number = Date.now(),
): Promise<Tier> {
  return (await fetchSubscriber(appUserId, secretKey, fetchImpl, now)).tier;
}

export interface ResolveOptions {
  now?: number;
  fetchImpl?: typeof fetch;
  /** Called before a RevenueCat request (cache miss or forced refresh). Throw to reject. */
  onCacheMiss?: () => Promise<void>;
  /** Skip the cache and read RevenueCat. */
  forceRefresh?: boolean;
  /** Time budget shared with the other RevenueCat calls of the request (default: a fresh 8 s one). */
  budget?: RcBudget;
  /** The clock read when a RevenueCat request starts (tests); default Date.now. */
  readStart?: () => number;
}

/**
 * Resolves tier, canonical id, credit pools and Coach months for an app user id, using the D1
 * cache when it is still valid (unless `forceRefresh`).
 */
export async function resolveRevenueCat(
  db: D1Database,
  appUserId: string,
  secretKey: string,
  credits: CreditConfig,
  options: ResolveOptions = {},
): Promise<RcLookup> {
  const now = options.now ?? Date.now();
  if (!options.forceRefresh) {
    const cached = await db
      .prepare(
        "SELECT tier, canonical_id, pools, coach_until, expires_at FROM entitlement_cache WHERE app_user_id = ?",
      )
      .bind(appUserId)
      .first<{ tier: string; canonical_id: string | null; pools: string; coach_until: number | null; expires_at: number }>();
    if (cached && cached.expires_at > now) {
      const entitlementTier = cached.tier as Tier;
      return {
        entitlementTier,
        tier: effectiveTier(entitlementTier, cached.coach_until, now),
        canonicalId: cached.canonical_id || appUserId,
        pools: parsePools(cached.pools),
        coachUntil: cached.coach_until,
        fresh: false,
      };
    }
  }

  await options.onCacheMiss?.();
  // The moment this read starts: a webhook later than it makes its answer too old to cache.
  const readStart = options.readStart?.() ?? Date.now();
  const timeoutMs = (options.budget ?? new RcBudget()).nextTimeoutMs();
  const info = await fetchSubscriber(appUserId, secretKey, options.fetchImpl ?? fetch, now, timeoutMs);
  if (info.purchases.skipped > 0) {
    // Telemetry without ids: purchases that got no pool (no store transaction id, no RevenueCat id).
    console.warn({ event: "revenuecat_purchases_skipped", reason: "missing_ids", count: info.purchases.skipped });
  }
  const canonicalId = info.canonicalId ?? appUserId;
  const access = computeAccess(info.tier, info.purchases, credits, now, `entitlement:${canonicalId}`);
  // Not cached if a webhook invalidated this id (or its canonical id) after the read started.
  await db
    .prepare(
      `INSERT INTO entitlement_cache (app_user_id, tier, canonical_id, pools, coach_until, checked_at, expires_at)
       SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7
       WHERE NOT EXISTS (SELECT 1 FROM entitlement_invalidations WHERE app_user_id IN (?1, ?9) AND invalidated_at >= ?8)
       ON CONFLICT(app_user_id) DO UPDATE SET tier = excluded.tier, canonical_id = excluded.canonical_id,
         pools = excluded.pools, coach_until = excluded.coach_until,
         checked_at = excluded.checked_at, expires_at = excluded.expires_at`,
    )
    .bind(
      appUserId,
      info.tier,
      info.canonicalId,
      JSON.stringify(access.pools),
      access.coachUntil,
      now,
      cacheExpiry(info, access.coachUntil, now),
      readStart,
      canonicalId,
    )
    .run();
  return {
    entitlementTier: info.tier,
    tier: access.tier,
    canonicalId,
    pools: access.pools,
    coachUntil: access.coachUntil,
    fresh: true,
  };
}

// ---------------------------------------------------------------------------------------------
// Webhook (POST /v1/webhooks/revenuecat)

/** Most ids taken from one webhook event. */
const MAX_EVENT_IDS = 100;

/**
 * Every app user id an event mentions: app_user_id, original_app_user_id, aliases, transferred_from and
 * transferred_to (strings only, deduplicated, at most 100, each a plausible id).
 */
export function eventUserIds(event: Record<string, unknown>): string[] {
  const out = new Set<string>();
  const add = (value: unknown) => {
    if (typeof value === "string" && out.size < MAX_EVENT_IDS && isValidAppUserId(value.trim())) out.add(value.trim());
  };
  add(event.app_user_id);
  add(event.original_app_user_id);
  for (const field of ["aliases", "transferred_from", "transferred_to"]) {
    const list = event[field];
    if (Array.isArray(list)) for (const value of list) add(value);
  }
  return [...out];
}

/**
 * Records a webhook event once and, the first time, drops the cached lookups of its ids (as the id the
 * app sent or as canonical id), in one batch. Returns whether it had been seen before and how many
 * cache rows were dropped. Credits are not touched: the next fresh read recomputes the pools.
 */
export async function recordWebhookEvent(
  db: D1Database,
  eventId: string,
  appUserIds: readonly string[],
  now: number,
): Promise<{ duplicate: boolean; invalidated: number }> {
  const ids = JSON.stringify(appUserIds);
  const [dropped, , inserted] = await db.batch([
    db
      .prepare(
        `DELETE FROM entitlement_cache
         WHERE (app_user_id IN (SELECT value FROM json_each(?1)) OR canonical_id IN (SELECT value FROM json_each(?1)))
           AND NOT EXISTS (SELECT 1 FROM revenuecat_events WHERE event_id = ?2)`,
      )
      .bind(ids, eventId),
    // Remembered so a RevenueCat read already under way can't put the old answer back (see resolveRevenueCat).
    db
      .prepare(
        `INSERT INTO entitlement_invalidations (app_user_id, invalidated_at)
         SELECT value, ?3 FROM json_each(?1) WHERE NOT EXISTS (SELECT 1 FROM revenuecat_events WHERE event_id = ?2)
         ON CONFLICT(app_user_id) DO UPDATE SET invalidated_at = excluded.invalidated_at`,
      )
      .bind(ids, eventId, now),
    db
      .prepare(
        "INSERT INTO revenuecat_events (event_id, received_at) VALUES (?1, ?2) ON CONFLICT(event_id) DO NOTHING RETURNING event_id",
      )
      .bind(eventId, now),
  ]);
  return { duplicate: !returnedRows(inserted), invalidated: Number(dropped?.meta?.changes ?? 0) };
}

function returnedRows(result: D1Result | undefined): boolean {
  return (result?.results?.length ?? 0) > 0;
}
