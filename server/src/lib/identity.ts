/**
 * Resolves who is calling, from the headers only (the body is not read yet).
 *   - Authorization: Bearer <session token> (POST /v1/session): its `sub` is the app user id, which is
 *     also the RevenueCat app user id. The effective tier (entitlements + Coach months) must be plus or
 *     coach for AI photos; credits are checked separately. X-App-User-Id is ignored.
 *   - X-Coach-Token: legacy MF-XXXX coach token. Only honored when COACH_CODES_ENABLED is "true";
 *     otherwise it is ignored. If it is valid it wins and no session is needed.
 */
import type { Env } from "../env";
import { coachCodesEnabled, creditConfig, secret } from "../env";
import { getCodeById, isDeviceBound } from "./codeStore";
import { hourBucket } from "./dates";
import { clientIp, HttpError } from "./http";
import { allowsPhotos, isValidAppUserId, type RcLookup, RevenueCatError, resolveRevenueCat } from "./revenuecat";
import { requireSession } from "./session";
import { verifyToken } from "./token";
import { reserveAttempt } from "./usage";

export type Identity =
  | { kind: "coach"; usageKey: string; codeId: string }
  | { kind: "revenuecat"; usageKey: string; appUserId: string; rc: RcLookup };

/** RevenueCat requests (cache misses and refreshes) allowed per IP per hour. */
export const RC_LOOKUPS_PER_HOUR = 60;
/** Forced RevenueCat refreshes allowed per app user id per hour. */
export const RC_REFRESHES_PER_HOUR = 10;

const NOT_ENTITLED_MESSAGE = "Esta función requiere Come Feliz Plus o el plan Coach.";

export interface IdentityDeps {
  fetchImpl?: typeof fetch;
}

/** Checks a legacy coach token against its signature and the current state of the code in D1. */
export async function checkCoachToken(
  env: Env,
  token: string,
  now: number = Date.now(),
): Promise<Identity | null> {
  const tokenSecret = secret(env.TOKEN_SECRET);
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
 * RevenueCat failures → 502 entitlement_error. Missing secret → 503 not_configured.
 */
export async function lookupRevenueCat(
  request: Request,
  env: Env,
  appUserId: string,
  now: number,
  opts: { forceRefresh?: boolean; fetchImpl?: typeof fetch } = {},
): Promise<RcLookup> {
  if (!isValidAppUserId(appUserId)) throw new HttpError(401, "not_entitled", NOT_ENTITLED_MESSAGE);
  const rcKey = secret(env.REVENUECAT_SECRET_KEY);
  if (!rcKey) throw new HttpError(503, "not_configured", "El servidor no está configurado.");

  const limiterKey = `rc-lookup:${clientIp(request)}`;
  const onCacheMiss = async () => {
    if ((await reserveAttempt(env.DB, limiterKey, hourBucket(now), RC_LOOKUPS_PER_HOUR)) === null) {
      throw new HttpError(429, "too_many_requests", "Demasiadas solicitudes. Inténtalo de nuevo más tarde.");
    }
  };

  try {
    return await resolveRevenueCat(env.DB, appUserId, rcKey, creditConfig(env), {
      now,
      fetchImpl: opts.fetchImpl,
      onCacheMiss,
      forceRefresh: opts.forceRefresh,
    });
  } catch (err) {
    if (err instanceof RevenueCatError) {
      console.error("RevenueCat check failed", { status: err.status, message: err.message });
      throw new HttpError(
        502,
        "entitlement_error",
        "No pudimos verificar tu compra en este momento. Inténtalo de nuevo en unos minutos.",
      );
    }
    throw err;
  }
}

/** Identity for AI photos: requires an effective tier of plus or coach (credits are checked later). */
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
  const rc = await lookupRevenueCat(request, env, appUserId, now, { fetchImpl: deps.fetchImpl });
  if (allowsPhotos(rc.tier)) {
    return { kind: "revenuecat", usageKey: `rc:${rc.canonicalId}`, appUserId, rc };
  }
  throw new HttpError(401, "not_entitled", NOT_ENTITLED_MESSAGE);
}
