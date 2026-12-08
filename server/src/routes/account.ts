/**
 * Optional account linking with Sign in with Apple / Google (docs/API.md, «Cuenta vinculada»).
 *
 *   POST /v1/account/nonce   → { nonce, expiresAt }           single-use, 10 min, bound to the session
 *   POST /v1/account/link    { provider, idToken, nonce }     → { appUserId, switched }
 *   POST /v1/account/unlink  {}                               → { appUserId, unlinked }
 *   POST /v1/account/delete  { provider, idToken, nonce, authorizationCode? } → { deleted, appUserId, appleTokenRevoked }
 *   POST /v1/account/devices {}                               → { devices: [{ deviceId, thisDevice, createdAt, lastSeen }] }
 *   POST /v1/account/revoke  { deviceId, provider, idToken, nonce } → { revoked, thisDevice, appUserId }
 *
 * All require `Authorization: Bearer <session>`. A device key is registered for an account only with a
 * server-verified identity token of that account, so knowing an app user id gives nothing.
 * Nothing identifying (tokens, subjects, app user ids) is logged; email and name are never stored.
 */
import type { Env } from "../env";
import { perIpHourlyLimit } from "../env";
import {
  AccountConflict,
  accountByIdentity,
  accountOfAppUserId,
  consumeNonce,
  createNonce,
  deleteAccount,
  deviceDataStatements,
  linkIdentity,
  listDevices,
  markTokenUsed,
  NONCE_RE,
  revokeDevice,
  dropOrphanPushToken,
  standaloneAppUserId,
  unlinkDevice,
} from "../lib/accounts";
import { appleRevokeConfig, revokeAppleAuthorization } from "../lib/appleRevoke";
import { hourBucket } from "../lib/dates";
import { HttpError, isRecord, json, limiterIp, rateLimited, readJsonBody } from "../lib/http";
import {
  checkNonce,
  ID_TOKEN_SKEW_MS,
  IdTokenError,
  type JwksCache,
  JwksUnavailableError,
  MAX_ID_TOKEN_LENGTH,
  type Provider,
  providerConfig,
  PROVIDERS,
  verifyIdToken,
} from "../lib/oidc";
import { requireSessionIdentity, type SessionIdentity } from "../lib/session";
import { reserveAttempt } from "../lib/usage";

/**
 * Requests to /v1/account/* allowed per IP per hour (all four endpoints together), by default
 * (ACCOUNT_REQUESTS_PER_IP_PER_HOUR overrides it). Linking is rare, but carriers share IPs (CGNAT).
 */
export const ACCOUNT_REQUESTS_PER_IP_PER_HOUR = 60;
/** Nonces allowed per app user id per hour. */
export const NONCES_PER_USER_PER_HOUR = 10;

const MAX_BODY_BYTES = 16 * 1024;
const MAX_AUTH_CODE_LENGTH = 2048;

export interface AccountDeps {
  now?: () => number;
  /** Transport for the providers' JWKS and Apple's token endpoints (tests). */
  fetchImpl?: typeof fetch;
  jwksCache?: JwksCache;
}


/** Session (401/503) then the per-IP limit (429). */
async function start(request: Request, env: Env, now: number): Promise<SessionIdentity> {
  const session = await requireSessionIdentity(request, env, now);
  const ipLimit = perIpHourlyLimit(env.ACCOUNT_REQUESTS_PER_IP_PER_HOUR, ACCOUNT_REQUESTS_PER_IP_PER_HOUR);
  if ((await reserveAttempt(env.DB, `account:${limiterIp(request)}`, hourBucket(now), ipLimit)) === null) {
    throw rateLimited("account_ip");
  }
  return session;
}

function deviceOf(session: SessionIdentity): string {
  if (!session.keyHash) throw new HttpError(401, "session_invalid", "La sesión de la app no es válida. Inténtalo de nuevo.");
  return session.keyHash;
}

const isProvider = (v: unknown): v is Provider => typeof v === "string" && (PROVIDERS as readonly string[]).includes(v);

function notConfigured(provider: Provider): HttpError {
  const name = provider === "apple" ? "Apple" : "Google";
  return new HttpError(503, "not_configured", `El inicio de sesión con ${name} no está configurado en el servidor.`);
}

interface TokenBody {
  provider: Provider;
  idToken: string;
  nonce: string;
  authorizationCode: string | null;
}

function parseTokenBody(body: unknown): TokenBody {
  const b = isRecord(body) ? body : {};
  const code = b.authorizationCode;
  if (
    !isProvider(b.provider) ||
    typeof b.idToken !== "string" ||
    b.idToken.length === 0 ||
    b.idToken.length > MAX_ID_TOKEN_LENGTH ||
    typeof b.nonce !== "string" ||
    !NONCE_RE.test(b.nonce) ||
    (code !== undefined && code !== null && (typeof code !== "string" || code.length === 0 || code.length > MAX_AUTH_CODE_LENGTH))
  ) {
    throw new HttpError(400, "bad_request", "Datos de inicio de sesión no válidos.");
  }
  return { provider: b.provider, idToken: b.idToken, nonce: b.nonce, authorizationCode: typeof code === "string" ? code : null };
}

const identityInvalid = (reason: string) =>
  new HttpError(401, "identity_invalid", "No pudimos verificar tu inicio de sesión. Inténtalo de nuevo.", { reason });

/**
 * provider configured (503) → single-use nonce of this session (401 nonce_invalid) → token signature
 * and claims (401 identity_invalid / 502 identity_unavailable) → nonce claim or freshness → token not
 * used before. Returns the verified subject and audience.
 */
async function verifiedIdentity(
  env: Env,
  body: TokenBody,
  session: SessionIdentity,
  now: number,
  deps: AccountDeps,
): Promise<{ subject: string; aud: string }> {
  const cfg = providerConfig(env, body.provider);
  if (!cfg) throw notConfigured(body.provider);
  if (!(await consumeNonce(env.DB, body.nonce, session.appUserId, now))) {
    throw new HttpError(401, "nonce_invalid", "La solicitud venció. Inténtalo de nuevo.");
  }
  try {
    const claims = await verifyIdToken(body.idToken, cfg, { now, fetchImpl: deps.fetchImpl, cache: deps.jwksCache });
    await checkNonce(body.provider, claims, body.nonce, now);
    if (!(await markTokenUsed(env.DB, body.idToken, claims.exp * 1000 + ID_TOKEN_SKEW_MS))) throw new IdTokenError("reused");
    return { subject: claims.sub, aud: claims.aud };
  } catch (err) {
    if (err instanceof IdTokenError) {
      console.warn("account_identity_rejected", { provider: body.provider, reason: err.reason });
      throw identityInvalid(err.reason);
    }
    if (err instanceof JwksUnavailableError) {
      console.error("account_jwks_unavailable", { provider: body.provider });
      throw new HttpError(502, "identity_unavailable", "No pudimos comprobar tu inicio de sesión ahora. Inténtalo en unos minutos.");
    }
    throw err;
  }
}

/** POST /v1/account/nonce — body optional `{ provider }` (503 if that provider is not configured). */
export async function handleAccountNonce(request: Request, env: Env, deps: AccountDeps = {}): Promise<Response> {
  const now = (deps.now ?? Date.now)();
  const session = await start(request, env, now);
  const body = await readJsonBody(request, MAX_BODY_BYTES, "payload_too_large", true);
  if (isRecord(body) && body.provider !== undefined) {
    if (!isProvider(body.provider)) throw new HttpError(400, "bad_request", "Proveedor no válido.");
    if (!providerConfig(env, body.provider)) throw notConfigured(body.provider);
  }
  if ((await reserveAttempt(env.DB, `account-nonce:${session.appUserId}`, hourBucket(now), NONCES_PER_USER_PER_HOUR)) === null) {
    throw rateLimited("account_nonce_user");
  }
  const { nonce, expiresAt } = await createNonce(env.DB, session.appUserId, now);
  return json({ nonce, expiresAt: new Date(expiresAt).toISOString() });
}

/** POST /v1/account/link */
export async function handleAccountLink(request: Request, env: Env, deps: AccountDeps = {}): Promise<Response> {
  const now = (deps.now ?? Date.now)();
  const session = await start(request, env, now);
  const keyHash = deviceOf(session);
  const body = parseTokenBody(await readJsonBody(request, MAX_BODY_BYTES));
  const { subject } = await verifiedIdentity(env, body, session, now, deps);
  try {
    const { account, outcome } = await linkIdentity(env.DB, { provider: body.provider, subject, keyHash, now });
    console.log("account_link", { provider: body.provider, outcome });
    return json({ appUserId: account.app_user_id, switched: account.app_user_id !== session.appUserId });
  } catch (err) {
    if (err instanceof AccountConflict) {
      throw new HttpError(
        409,
        "already_linked",
        err.reason === "provider"
          ? "Esta cuenta ya está vinculada con otra cuenta de ese proveedor."
          : "Este teléfono ya está vinculado con otra cuenta. Desvincúlalo primero.",
        { reason: err.reason },
      );
    }
    throw err;
  }
}

/**
 * Best-effort push-token cleanup after a change that is already done (unlink, revoke): a failure here is logged
 * (error name only, never data) and never turns the completed change into a 500 (audit G02).
 */
async function tidyPushToken(env: Env, appUserId: string): Promise<void> {
  try {
    await dropOrphanPushToken(env.DB, appUserId);
  } catch (err) {
    console.log("push_token_cleanup_failed", { error: err instanceof Error ? err.name : "unknown" });
  }
}

/** POST /v1/account/unlink — this device leaves its account; the app goes back to its own id. */
export async function handleAccountUnlink(request: Request, env: Env, deps: AccountDeps = {}): Promise<Response> {
  const now = (deps.now ?? Date.now)();
  const session = await start(request, env, now);
  const keyHash = deviceOf(session);
  await readJsonBody(request, MAX_BODY_BYTES, "payload_too_large", true);
  const left = await unlinkDevice(env.DB, keyHash, now);
  const unlinked = left !== null;
  // Its coach-notifications token on the account's id goes too, if this phone registered it.
  if (left) await tidyPushToken(env, left);
  console.log("account_unlink", { unlinked });
  // Its own id, or (if it founded the account, whose id that is) its detached id.
  return json({ appUserId: await standaloneAppUserId(env.DB, keyHash), unlinked });
}

/**
 * POST /v1/account/delete — needs a session for the account's app user id and a fresh identity token
 * (re-authentication) of one of its identities. Deletes the account, its identities and devices;
 * purchases stay in the stores / RevenueCat.
 */
export async function handleAccountDelete(request: Request, env: Env, deps: AccountDeps = {}): Promise<Response> {
  const now = (deps.now ?? Date.now)();
  const session = await start(request, env, now);
  const keyHash = deviceOf(session);
  const body = parseTokenBody(await readJsonBody(request, MAX_BODY_BYTES));
  const { subject, aud } = await verifiedIdentity(env, body, session, now, deps);
  const account = await accountByIdentity(env.DB, body.provider, subject);
  if (!account) throw new HttpError(404, "account_not_found", "Esa cuenta no está vinculada.");
  if (account.app_user_id !== session.appUserId) {
    throw new HttpError(403, "account_mismatch", "Esa cuenta no es la que está vinculada con este teléfono.");
  }
  // The coach-notifications token of the account's id goes in the same batch (audit G02): once this returns,
  // the deletion is complete, and a failure anywhere rolls everything back (a retry finishes it).
  await deleteAccount(env.DB, account.id, { appUserId: account.app_user_id, now });

  let appleTokenRevoked: boolean | null = null;
  const revoke = body.provider === "apple" ? appleRevokeConfig(env) : null;
  if (revoke && body.authorizationCode) {
    appleTokenRevoked = await revokeAppleAuthorization(revoke, aud, body.authorizationCode, { now, fetchImpl: deps.fetchImpl });
  }
  console.log("account_delete", { provider: body.provider, appleTokenRevoked });
  return json({ deleted: true, appUserId: await standaloneAppUserId(env.DB, keyHash), appleTokenRevoked });
}

/** POST /v1/account/devices — the phones registered in this session's account. */
export async function handleAccountDevices(request: Request, env: Env, deps: AccountDeps = {}): Promise<Response> {
  const now = (deps.now ?? Date.now)();
  const session = await start(request, env, now);
  const keyHash = deviceOf(session);
  await readJsonBody(request, MAX_BODY_BYTES, "payload_too_large", true);
  const account = await accountOfAppUserId(env.DB, session.appUserId);
  if (!account) throw new HttpError(404, "account_not_found", "Este teléfono no está vinculado con una cuenta.");
  return json({ devices: await listDevices(env.DB, account.id, keyHash) });
}

const DEVICE_ID_RE = /^[A-Za-z0-9_-]{16}$/;

/**
 * POST /v1/account/revoke — removes one phone from the account, including the one that created it.
 * Like delete, it needs a fresh identity token of the account (a stolen phone can't lock out the
 * owner). The account, its identities and purchases stay; the removed phone loses access at once
 * and gets back in only by signing in with an identity of the account.
 */
export async function handleAccountRevoke(request: Request, env: Env, deps: AccountDeps = {}): Promise<Response> {
  const now = (deps.now ?? Date.now)();
  const session = await start(request, env, now);
  const keyHash = deviceOf(session);
  const raw = await readJsonBody(request, MAX_BODY_BYTES);
  const deviceId = isRecord(raw) ? raw.deviceId : undefined;
  if (typeof deviceId !== "string" || !DEVICE_ID_RE.test(deviceId)) throw new HttpError(400, "bad_request", "Teléfono no válido.");
  const body = parseTokenBody(raw);
  const { subject } = await verifiedIdentity(env, body, session, now, deps);
  const account = await accountByIdentity(env.DB, body.provider, subject);
  if (!account) throw new HttpError(404, "account_not_found", "Esa cuenta no está vinculada.");
  if (account.app_user_id !== session.appUserId) {
    throw new HttpError(403, "account_mismatch", "Esa cuenta no es la que está vinculada con este teléfono.");
  }
  const removed = await revokeDevice(env.DB, account.id, deviceId, now);
  if (!removed) throw new HttpError(404, "device_not_found", "Ese teléfono ya no está vinculado con la cuenta.");
  // If the removed phone registered the account's coach-notifications token, it stops getting them.
  await tidyPushToken(env, account.app_user_id);
  const thisDevice = removed === keyHash;
  console.log("account_revoke", { thisDevice });
  return json({
    revoked: true,
    thisDevice,
    // The id this phone uses now: unchanged unless it removed itself.
    appUserId: thisDevice ? await standaloneAppUserId(env.DB, keyHash) : session.appUserId,
  });
}

/**
 * POST /v1/device/delete-data — «Borrar todos mis datos de este teléfono» for a phone WITHOUT a linked account (a free user;
 * no purchase or receipt needed: the session proves the device id). Deletes what the server holds for that id
 * (lib/accounts.ts deviceDataStatements) in one batch. A linked account is refused with `account_linked`: its data goes with
 * POST /v1/account/delete (re-authentication), never through this route. Idempotent: nothing left → { deleted: true }.
 */
/** Device data deletions allowed per app user id per clock hour. */
export const DEVICE_DELETES_PER_HOUR = 5;

export async function handleDeviceDataDelete(request: Request, env: Env, deps: AccountDeps = {}): Promise<Response> {
  const now = (deps.now ?? Date.now)();
  const session = await requireSessionIdentity(request, env, now);
  if ((await reserveAttempt(env.DB, `device-delete:${session.appUserId}`, hourBucket(now), DEVICE_DELETES_PER_HOUR)) === null) {
    throw rateLimited("device_delete");
  }
  if (await env.DB.prepare("SELECT 1 AS one FROM accounts WHERE app_user_id = ?").bind(session.appUserId).first()) {
    throw new HttpError(409, "account_linked", "Este teléfono tiene una cuenta vinculada: bórrala en Ajustes › Cuenta.");
  }
  await env.DB.batch(deviceDataStatements(env.DB, session.appUserId));
  console.log("device_data_delete");
  return json({ deleted: true });
}
