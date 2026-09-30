/**
 * Resolves who is calling /v1/analyze-photo and whether they may use AI photo analysis.
 *   - X-Coach-Token: signed coach token (valid signature, not expired, code active in D1, device bound)
 *   - X-App-User-Id: RevenueCat app user id with an active `plus` or `coach` entitlement
 */
import type { Env } from "../env";
import { secret } from "../env";
import { getCodeById, isDeviceBound } from "./codeStore";
import { HttpError } from "./http";
import { allowsPhotos, isValidAppUserId, RevenueCatError, resolveRevenueCatTier } from "./revenuecat";
import { verifyToken } from "./token";

export type Identity =
  | { kind: "coach"; usageKey: string; codeId: string }
  | { kind: "revenuecat"; usageKey: string; appUserId: string };

const NOT_ENTITLED_MESSAGE = "Esta función requiere Come Feliz Plus o un código de coach activo.";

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

export async function resolveIdentity(request: Request, env: Env, now: number = Date.now()): Promise<Identity> {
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
    let tier;
    try {
      tier = await resolveRevenueCatTier(env.DB, appUserId, rcKey, now);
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
    if (allowsPhotos(tier)) return { kind: "revenuecat", usageKey: `rc:${appUserId}`, appUserId };
  }

  throw new HttpError(401, "not_entitled", NOT_ENTITLED_MESSAGE);
}
