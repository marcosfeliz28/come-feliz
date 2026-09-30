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
 * Cache (D1 `entitlement_cache`, keyed by the id the app sent):
 *   - plus/coach: up to 1 hour, never past the entitlement's expiry;
 *   - anything else: 60 seconds (so random ids cannot hammer RevenueCat).
 */

export type Tier = "free" | "basic" | "plus" | "coach";

/** Entitlements that unlock AI photo analysis. */
export const PHOTO_TIERS: readonly Tier[] = ["plus", "coach"];

export const POSITIVE_CACHE_MS = 60 * 60 * 1000;
export const NEGATIVE_CACHE_MS = 60 * 1000;
const RC_API = "https://api.revenuecat.com/v1/subscribers/";

export class RevenueCatError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

export interface SubscriberInfo {
  tier: Tier;
  /** `subscriber.original_app_user_id`, or null when missing. */
  canonicalId: string | null;
  /** When photo access ends (epoch ms); null = no expiry (lifetime) or no access. */
  photoAccessUntil: number | null;
}

export interface ResolvedEntitlement {
  tier: Tier;
  /** Id to use for quotas: the canonical id, or the id the app sent. */
  canonicalId: string;
  cached: boolean;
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
  const original = subscriberOf(body)?.original_app_user_id;
  return {
    tier,
    canonicalId: typeof original === "string" && original.trim() !== "" ? original.trim() : null,
    photoAccessUntil: until === null || until === Number.POSITIVE_INFINITY ? null : until,
  };
}

export function allowsPhotos(tier: Tier): boolean {
  return PHOTO_TIERS.includes(tier);
}

/** Basic sanity check on the app user id sent by the app. */
export function isValidAppUserId(id: string): boolean {
  return id.length > 0 && id.length <= 256 && !/[\u0000-\u001f\u007f]/.test(id);
}

/** How long a lookup result may be cached (absolute epoch ms). */
export function cacheExpiry(info: SubscriberInfo, now: number): number {
  if (!allowsPhotos(info.tier)) return now + NEGATIVE_CACHE_MS;
  const max = now + POSITIVE_CACHE_MS;
  return info.photoAccessUntil === null ? max : Math.min(max, info.photoAccessUntil);
}

/** Calls RevenueCat. Throws RevenueCatError on network errors or non-2xx responses. */
export async function fetchSubscriber(
  appUserId: string,
  secretKey: string,
  fetchImpl: typeof fetch = fetch,
  now: number = Date.now(),
): Promise<SubscriberInfo> {
  let res: Response;
  try {
    res = await fetchImpl(RC_API + encodeURIComponent(appUserId), {
      headers: {
        Authorization: `Bearer ${secretKey}`,
        Accept: "application/json",
      },
    });
  } catch (err) {
    throw new RevenueCatError(`network error: ${err instanceof Error ? err.message : String(err)}`);
  }
  if (res.status === 404) return { tier: "free", canonicalId: null, photoAccessUntil: null };
  if (!res.ok) {
    throw new RevenueCatError(`RevenueCat responded ${res.status}`, res.status);
  }
  let body: unknown;
  try {
    body = await res.json();
  } catch {
    throw new RevenueCatError("RevenueCat returned invalid JSON", res.status);
  }
  return parseSubscriber(body, now);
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
  /** Called before a RevenueCat request (cache miss). Throw to reject (e.g. rate limit). */
  onCacheMiss?: () => Promise<void>;
}

/** Resolves tier + canonical id for an app user id, using the D1 cache when it is still valid. */
export async function resolveRevenueCat(
  db: D1Database,
  appUserId: string,
  secretKey: string,
  options: ResolveOptions = {},
): Promise<ResolvedEntitlement> {
  const now = options.now ?? Date.now();
  const cached = await db
    .prepare("SELECT tier, canonical_id, expires_at FROM entitlement_cache WHERE app_user_id = ?")
    .bind(appUserId)
    .first<{ tier: string; canonical_id: string | null; expires_at: number }>();
  if (cached && cached.expires_at > now) {
    return { tier: cached.tier as Tier, canonicalId: cached.canonical_id || appUserId, cached: true };
  }

  await options.onCacheMiss?.();
  const info = await fetchSubscriber(appUserId, secretKey, options.fetchImpl ?? fetch, now);
  await db
    .prepare(
      `INSERT INTO entitlement_cache (app_user_id, tier, canonical_id, checked_at, expires_at)
       VALUES (?1, ?2, ?3, ?4, ?5)
       ON CONFLICT(app_user_id) DO UPDATE SET tier = excluded.tier, canonical_id = excluded.canonical_id,
         checked_at = excluded.checked_at, expires_at = excluded.expires_at`,
    )
    .bind(appUserId, info.tier, info.canonicalId, now, cacheExpiry(info, now))
    .run();
  return { tier: info.tier, canonicalId: info.canonicalId ?? appUserId, cached: false };
}
