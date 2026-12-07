/**
 * Resolves who is calling, from the headers only (the body is not read yet).
 *   - Authorization: Bearer <session token> (POST /v1/session): its `sub` is the app user id, which is
 *     also the RevenueCat app user id. AI photos need an effective tier (entitlements + Coach months)
 *     of plus or coach, or (V12) photo credits left from packs or Coach months, which don't expire
 *     with the month; credits are taken later. X-App-User-Id is ignored.
 *   - X-Coach-Token: legacy MF-XXXX coach token. Only honored when COACH_CODES_ENABLED is "true";
 *     otherwise it is ignored. If it is valid it wins and no session is needed.
 */
import type { Env } from "../env";
import { coachCodesEnabled, creditConfig, perIpHourlyLimit, revenueCatTimeoutMs, secret, usableTokenSecret } from "../env";
import { getCodeById, isDeviceBound } from "./codeStore";
import { hourBucket } from "./dates";
import { HttpError, limiterIp, limiterNetwork, reserveAll } from "./http";
import { type Budget, poolBalance, spendablePools } from "./credits";
import { allowsPhotos, isValidAppUserId, RcBudget, type RcLookup, RevenueCatError, resolveRevenueCat } from "./revenuecat";
import { requireSession } from "./session";
import { verifyToken } from "./token";
import { reserveAttempt } from "./usage";

export type Identity =
  | { kind: "coach"; usageKey: string; codeId: string }
  /** `rc.pools` holds only the pools this user may spend, on `budget` (credits.ts `spendablePools`). */
  | { kind: "revenuecat"; usageKey: string; appUserId: string; rc: RcLookup; budget: Budget };

/**
 * RevenueCat requests (cache misses and refreshes) allowed per IP per hour, by default
 * (RC_LOOKUPS_PER_IP_PER_HOUR overrides it). High for carriers' shared IPs (CGNAT); each user's
 * result is cached for up to an hour.
 */
export const RC_LOOKUPS_PER_HOUR = 300;
/** RevenueCat cache misses per IPv6 /48 per hour, and in total per hour (audit of 19 October 2026, M-1). */
export const RC_LOOKUPS_PER_NETWORK_PER_HOUR = 1000;
export const RC_LOOKUPS_PER_HOUR_TOTAL = 5000;
/** Forced RevenueCat refreshes allowed per app user id per hour. */
export const RC_REFRESHES_PER_HOUR = 10;

const NOT_ENTITLED_MESSAGE = "Te quedaste sin fotos con IA. Macros Avanzada incluye 10, y puedes comprar un paquete de fotos.";

export interface IdentityDeps {
  fetchImpl?: typeof fetch;
  /** RevenueCat time budget shared by every RevenueCat call of the request (default: a new one). */
  rcBudget?: RcBudget;
}

/** Checks a legacy coach token against its signature and the current state of the code in D1. */
export async function checkCoachToken(
  env: Env,
  token: string,
  now: number = Date.now(),
): Promise<Identity | null> {
  const tokenSecret = usableTokenSecret(env.TOKEN_SECRET);
  if (!tokenSecret) throw new HttpError(503, "not_configured", "El servidor no está configurado.");
  const check = await verifyToken(token, tokenSecret, now);
  if (!check.ok) return null;
  const row = await getCodeById(env.DB, check.payload.cid);
  if (!row || row.revoked || row.expires_at <= now) return null;
  if (!(await isDeviceBound(env.DB, row.id, check.payload.did))) return null;
  return { kind: "coach", usageKey: `code:${row.id}`, codeId: row.id };
}

/** Reserves one forced refresh for this app user id. Returns false when the hourly budget is spent. */
export async function reserveRefresh(env: Env, appUserId: string, now: number): Promise<boolean> {
  return (await reserveAttempt(env.DB, `rc-refresh:${appUserId}`, hourBucket(now), RC_REFRESHES_PER_HOUR)) !== null;
}

/**
 * Looks up an app user id in RevenueCat (through the cache unless `forceRefresh`).
 * Cache misses count against the per-IP limit → 429 too_many_requests.
 * RevenueCat failures (timeout / budget spent, network, 429, 5xx, invalid JSON, unexpected shape)
 * → 502 entitlement_error, before anything is reserved. Missing secret → 503 not_configured.
 */
export async function lookupRevenueCat(
  request: Request,
  env: Env,
  appUserId: string,
  now: number,
  opts: { forceRefresh?: boolean; fetchImpl?: typeof fetch; budget?: RcBudget } = {},
): Promise<RcLookup> {
  if (!isValidAppUserId(appUserId)) throw new HttpError(401, "not_entitled", NOT_ENTITLED_MESSAGE);
  const rcKey = secret(env.REVENUECAT_SECRET_KEY);
  if (!rcKey) throw new HttpError(503, "not_configured", "El servidor no está configurado.");

  const network = limiterNetwork(request);
  const onCacheMiss = () =>
    reserveAll((key, limit) => reserveAttempt(env.DB, key, hourBucket(now), limit), [
      { name: "rc_lookup_ip", key: `rc-lookup:${limiterIp(request)}`, limit: perIpHourlyLimit(env.RC_LOOKUPS_PER_IP_PER_HOUR, RC_LOOKUPS_PER_HOUR) },
      { name: "rc_lookup_network", key: network && `rc-lookup-net:${network}`, limit: perIpHourlyLimit(env.RC_LOOKUPS_PER_NETWORK_PER_HOUR, RC_LOOKUPS_PER_NETWORK_PER_HOUR) },
      { name: "rc_lookup_total", key: "rc-lookup-total", limit: perIpHourlyLimit(env.RC_LOOKUPS_PER_HOUR_TOTAL, RC_LOOKUPS_PER_HOUR_TOTAL) },
    ]);

  try {
    return await resolveRevenueCat(env.DB, appUserId, rcKey, creditConfig(env), {
      now,
      fetchImpl: opts.fetchImpl,
      onCacheMiss,
      forceRefresh: opts.forceRefresh,
      budget: opts.budget ?? new RcBudget(revenueCatTimeoutMs(env)),
    });
  } catch (err) {
    if (err instanceof RevenueCatError) {
      // Kind and HTTP status only (never the app user id).
      console.error({ event: "revenuecat_error", kind: err.kind, status: err.status ?? null });
      throw new HttpError(
        502,
        "entitlement_error",
        "No pudimos verificar tu compra en este momento. Inténtalo de nuevo en unos minutos.",
      );
    }
    throw err;
  }
}

/**
 * Identity for AI photos: an effective tier of plus or coach, or photo credits left (V12: packs and
 * Coach months stay usable after the Coach days end). Credits are taken later, atomically.
 */
export async function resolveIdentity(
  request: Request,
  env: Env,
  now: number = Date.now(),
  deps: IdentityDeps = {},
): Promise<Identity> {
  const token = coachCodesEnabled(env) ? request.headers.get("X-Coach-Token")?.trim() : undefined;
  if (token) {
    const identity = await checkCoachToken(env, token, now);
    if (identity) return identity;
  }

  const appUserId = await requireSession(request, env, now);
  const rc = await lookupRevenueCat(request, env, appUserId, now, { fetchImpl: deps.fetchImpl, budget: deps.rcBudget });
  const spend = spendablePools(rc.pools);
  const identity: Identity = { kind: "revenuecat", usageKey: `rc:${rc.canonicalId}`, appUserId, rc: { ...rc, pools: spend.pools }, budget: spend.budget };
  if (allowsPhotos(rc.tier)) return identity;
  if (spend.pools.length > 0 && (await poolBalance(env.DB, spend.pools)).remaining > 0) return identity;
  throw new HttpError(401, "not_entitled", NOT_ENTITLED_MESSAGE);
}
