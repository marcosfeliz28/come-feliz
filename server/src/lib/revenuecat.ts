/**
 * RevenueCat entitlement check (REST API v1).
 *
 * GET https://api.revenuecat.com/v1/subscribers/{app_user_id}
 * Authorization: Bearer <secret key>
 *
 * The response contains `subscriber.entitlements`, an object keyed by entitlement id:
 *   { "plus": { "expires_date": "2027-01-01T00:00:00Z" | null, ... }, ... }
 * An entitlement is active when `expires_date` is null (lifetime / one-time purchase) or in the
 * future (or while `grace_period_expires_date` is in the future).
 *
 * Only positive results (plus/coach) are cached in D1 for 12 hours.
 */

export type Tier = "free" | "basic" | "plus" | "coach";

/** Entitlements that unlock AI photo analysis. */
export const PHOTO_TIERS: readonly Tier[] = ["plus", "coach"];

export const ENTITLEMENT_CACHE_MS = 12 * 60 * 60 * 1000;
const RC_API = "https://api.revenuecat.com/v1/subscribers/";

export class RevenueCatError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

function parseDate(value: unknown): number | null {
  if (typeof value !== "string" || value === "") return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : null;
}

function isEntitlementActive(entitlement: unknown, now: number): boolean {
  if (typeof entitlement !== "object" || entitlement === null) return false;
  const e = entitlement as Record<string, unknown>;
  if (e.expires_date === null) return true; // lifetime / non-consumable
  const expires = parseDate(e.expires_date);
  if (expires !== null && expires > now) return true;
  const grace = parseDate(e.grace_period_expires_date);
  return grace !== null && grace > now;
}

/** Active entitlement ids in a RevenueCat v1 subscriber response. */
export function activeEntitlements(body: unknown, now: number = Date.now()): string[] {
  if (typeof body !== "object" || body === null) return [];
  const subscriber = (body as Record<string, unknown>).subscriber;
  if (typeof subscriber !== "object" || subscriber === null) return [];
  const entitlements = (subscriber as Record<string, unknown>).entitlements;
  if (typeof entitlements !== "object" || entitlements === null) return [];
  return Object.entries(entitlements)
    .filter(([, value]) => isEntitlementActive(value, now))
    .map(([id]) => id);
}

/** Highest tier granted by a RevenueCat v1 subscriber response. */
export function tierFromSubscriber(body: unknown, now: number = Date.now()): Tier {
  const active = new Set(activeEntitlements(body, now));
  if (active.has("coach")) return "coach";
  if (active.has("plus")) return "plus";
  if (active.has("basic")) return "basic";
  return "free";
}

export function allowsPhotos(tier: Tier): boolean {
  return PHOTO_TIERS.includes(tier);
}

/** Basic sanity check on the app user id sent by the app. */
export function isValidAppUserId(id: string): boolean {
  return id.length > 0 && id.length <= 256 && !/[\u0000-\u001f\u007f]/.test(id);
}

/** Calls RevenueCat. Throws RevenueCatError on network errors or non-2xx responses. */
export async function fetchTier(
  appUserId: string,
  secretKey: string,
  fetchImpl: typeof fetch = fetch,
  now: number = Date.now(),
): Promise<Tier> {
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
  if (res.status === 404) return "free";
  if (!res.ok) {
    throw new RevenueCatError(`RevenueCat responded ${res.status}`, res.status);
  }
  let body: unknown;
  try {
    body = await res.json();
  } catch {
    throw new RevenueCatError("RevenueCat returned invalid JSON", res.status);
  }
  return tierFromSubscriber(body, now);
}

/**
 * Resolves the tier for an app user id, using the D1 cache for recent positive results.
 */
export async function resolveRevenueCatTier(
  db: D1Database,
  appUserId: string,
  secretKey: string,
  now: number = Date.now(),
  fetchImpl: typeof fetch = fetch,
): Promise<Tier> {
  const cached = await db
    .prepare("SELECT tier, checked_at FROM entitlement_cache WHERE app_user_id = ?")
    .bind(appUserId)
    .first<{ tier: string; checked_at: number }>();
  if (cached && now - cached.checked_at < ENTITLEMENT_CACHE_MS && allowsPhotos(cached.tier as Tier)) {
    return cached.tier as Tier;
  }

  const tier = await fetchTier(appUserId, secretKey, fetchImpl, now);
  if (allowsPhotos(tier)) {
    await db
      .prepare(
        `INSERT INTO entitlement_cache (app_user_id, tier, checked_at) VALUES (?, ?, ?)
         ON CONFLICT(app_user_id) DO UPDATE SET tier = excluded.tier, checked_at = excluded.checked_at`,
      )
      .bind(appUserId, tier, now)
      .run();
  } else if (cached) {
    await db.prepare("DELETE FROM entitlement_cache WHERE app_user_id = ?").bind(appUserId).run();
  }
  return tier;
}
