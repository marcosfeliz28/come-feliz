/**
 * Resolves who is calling /v1/analyze-photo, from the headers only (the body is not read yet).
 *   - X-Coach-Token: signed coach token (valid signature, not expired, code active in D1, device bound)
 *   - X-App-User-Id: RevenueCat app user id with an active `plus` or `coach` entitlement
 * The app may send both; a valid coach token wins, otherwise RevenueCat is checked.
 */
import type { Env } from "../env";
import { secret } from "../env";
import { getCodeById, isDeviceBound } from "./codeStore";
import { hourBucket } from "./dates";
import { clientIp, HttpError } from "./http";
import { allowsPhotos, isValidAppUserId, RevenueCatError, resolveRevenueCat } from "./revenuecat";
import { verifyToken } from "./token";
import { reserveAttempt } from "./usage";

export type Identity =
  | { kind: "coach"; usageKey: string; codeId: string }
  | { kind: "revenuecat"; usageKey: string; appUserId: string; canonicalId: string };

/** RevenueCat requests (cache misses) allowed per IP per hour. */
export const RC_LOOKUPS_PER_HOUR = 60;

const NOT_ENTITLED_MESSAGE = "Esta función requiere Come Feliz Plus o un código de coach activo.";

export interface IdentityDeps {
  fetchImpl?: typeof fetch;
}

/** Checks a coach token against its signature and the current state of the code in D1. */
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

export async function resolveIdentity(
  request: Request,
  env: Env,
  now: number = Date.now(),
  deps: IdentityDeps = {},
): Promise<Identity> {
  const token = request.headers.get("X-Coach-Token")?.trim();
  const appUserId = request.headers.get("X-App-User-Id")?.trim();

  if (token) {
    const identity = await checkCoachToken(env, token, now);
    if (identity) return identity;
  }

  if (appUserId) {
    if (!isValidAppUserId(appUserId)) throw new HttpError(401, "not_entitled", NOT_ENTITLED_MESSAGE);
    const rcKey = secret(env.REVENUECAT_SECRET_KEY);
    if (!rcKey) throw new HttpError(503, "not_configured", "El servidor no está configurado.");

    const limiterKey = `rc-lookup:${clientIp(request)}`;
    const onCacheMiss = async () => {
      if ((await reserveAttempt(env.DB, limiterKey, hourBucket(now), RC_LOOKUPS_PER_HOUR)) === null) {
        throw new HttpError(429, "too_many_requests", "Demasiadas solicitudes. Inténtalo de nuevo más tarde.");
      }
    };

    let resolved;
    try {
      resolved = await resolveRevenueCat(env.DB, appUserId, rcKey, { now, fetchImpl: deps.fetchImpl, onCacheMiss });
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
    if (allowsPhotos(resolved.tier)) {
      return {
        kind: "revenuecat",
        usageKey: `rc:${resolved.canonicalId}`,
        appUserId,
        canonicalId: resolved.canonicalId,
      };
    }
  }

  throw new HttpError(401, "not_entitled", NOT_ENTITLED_MESSAGE);
}
