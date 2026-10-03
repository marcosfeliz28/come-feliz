/**
 * Proof-of-possession sessions. The app holds an Ed25519 key in the device's secure storage; its app
 * user id is "cf_" + base64url(SHA-256(public key)). POST /v1/session checks a signature made with that
 * key and returns a short-lived session token; protected routes accept only
 * `Authorization: Bearer <session token>` and use its `sub` as the app user id.
 * A device whose key is registered in a linked account (lib/accounts.ts) can also open sessions for
 * that account's app user id; those tokens carry the device (`dev`), and are checked against the
 * account on every request, so unlinking or deleting takes effect at once.
 */
import type { Env } from "../env";
import { usableTokenSecret } from "../env";
import { deviceMayUse } from "./accounts";
import { bytesToBase64Url } from "./base64url";
import { HttpError } from "./http";
import { verifySessionToken } from "./token";

export const SESSION_MESSAGE_PREFIX = "come-feliz/session/v1";
export const APP_USER_ID_RE = /^cf_[A-Za-z0-9_-]{43}$/;
/** Session token lifetime. */
export const SESSION_TTL_MS = 60 * 60 * 1000;
/** Accepted distance between the signed timestamp and the server clock. */
export const MAX_CLOCK_SKEW_MS = 5 * 60 * 1000;
/**
 * POST /v1/session requests per IP per clock hour (UTC) from devices the server hasn't seen in the last
 * day, and with invalid signatures, by default (SESSIONS_PER_IP_PER_HOUR overrides it). Devices seen
 * before don't count here (they have SESSIONS_PER_DEVICE_PER_HOUR), so phones behind a carrier's shared
 * IP (CGNAT) only share this budget for new installs. See docs/AUDITORIA.md, «Límites por IP».
 */
export const SESSIONS_PER_IP_PER_HOUR = 300;
/**
 * Sessions per known device per clock hour (SESSIONS_PER_DEVICE_PER_HOUR overrides it). A token lasts
 * 1 hour and the app asks for a new one on a cold start or after linking: a few an hour in normal use.
 */
export const SESSIONS_PER_DEVICE_PER_HOUR = 30;

const encoder = new TextEncoder();

/** The exact UTF-8 text the app signs. */
export function sessionMessage(appUserId: string, timestamp: number): string {
  return `${SESSION_MESSAGE_PREFIX}\n${appUserId}\n${timestamp}`;
}

/** base64url(SHA-256(public key)): identifies a device key (its own app user id without "cf_"). */
export async function keyHashOf(publicKey: Uint8Array<ArrayBuffer>): Promise<string> {
  return bytesToBase64Url(new Uint8Array(await crypto.subtle.digest("SHA-256", publicKey)));
}

export async function appUserIdFromPublicKey(publicKey: Uint8Array<ArrayBuffer>): Promise<string> {
  return `cf_${await keyHashOf(publicKey)}`;
}

/** Ed25519 (Web Crypto). Any malformed key or signature is just "not valid". */
export async function verifyEd25519(
  publicKey: Uint8Array<ArrayBuffer>,
  message: string,
  signature: Uint8Array<ArrayBuffer>,
): Promise<boolean> {
  try {
    const key = await crypto.subtle.importKey("raw", publicKey, { name: "Ed25519" }, false, ["verify"]);
    return await crypto.subtle.verify({ name: "Ed25519" }, key, signature, encoder.encode(message));
  } catch {
    return false;
  }
}

/**
 * Anti-replay: records `timestamp` as the last accepted one for `appUserId` only if it is strictly
 * greater than the stored one (single atomic statement). Returns false for a replayed or older timestamp.
 * The key is the device's own id ("cf_" + key hash), also when it opens a session for a linked account:
 * one strictly increasing sequence per device key, whatever the id it signs for.
 */
export async function acceptTimestamp(db: D1Database, appUserId: string, timestamp: number, now: number): Promise<boolean> {
  const row = await db
    .prepare(
      `INSERT INTO session_timestamps (app_user_id, last_timestamp, updated_at) VALUES (?1, ?2, ?3)
       ON CONFLICT(app_user_id) DO UPDATE SET last_timestamp = ?2, updated_at = ?3 WHERE last_timestamp < ?2
       RETURNING last_timestamp`,
    )
    .bind(appUserId, timestamp, now)
    .first<{ last_timestamp: number }>();
  return row !== null;
}

/** Last accepted session timestamp for `appUserId` (0 when there is none). */
export async function lastAcceptedTimestamp(db: D1Database, appUserId: string): Promise<number> {
  const row = await db
    .prepare("SELECT last_timestamp FROM session_timestamps WHERE app_user_id = ?")
    .bind(appUserId)
    .first<{ last_timestamp: number }>();
  return row?.last_timestamp ?? 0;
}

/** Session token of an `Authorization: Bearer <token>` header, or null when there is none. */
export function bearerToken(request: Request): string | null {
  const match = /^Bearer[ \t]+(\S+)[ \t]*$/i.exec(request.headers.get("Authorization")?.trim() ?? "");
  return match ? match[1]! : null;
}

export interface SessionIdentity {
  /** App user id of the session (the device's own id, or a linked account's). */
  appUserId: string;
  /** The device key behind the session (base64url(SHA-256(public key))), or null if unknown. */
  keyHash: string | null;
}

/**
 * App user id and device proven by the session token (headers only; the body is not read). A session
 * for a linked account is valid only while its device is still registered in that account.
 * → 401 session_required / session_invalid / session_expired; 503 not_configured without TOKEN_SECRET.
 */
export async function requireSessionIdentity(request: Request, env: Env, now: number): Promise<SessionIdentity> {
  const tokenSecret = usableTokenSecret(env.TOKEN_SECRET);
  if (!tokenSecret) throw new HttpError(503, "not_configured", "El servidor no está configurado.");
  const token = bearerToken(request);
  if (!token) throw new HttpError(401, "session_required", "Falta la sesión de la app. Inténtalo de nuevo.");
  const check = await verifySessionToken(token, tokenSecret, now);
  if (!check.ok) {
    if (check.reason === "expired") {
      throw new HttpError(401, "session_expired", "La sesión de la app venció. Inténtalo de nuevo.");
    }
    throw new HttpError(401, "session_invalid", "La sesión de la app no es válida. Inténtalo de nuevo.");
  }
  const { sub, dev } = check.payload;
  // Tokens carry the device; older ones for the device's own id don't (their id is "cf_" + key hash).
  const keyHash = dev ?? (APP_USER_ID_RE.test(sub) ? sub.slice(3) : null);
  // Only server-made tokens get here and they are always for "cf_" ids: anything else names no device
  // and no account (test fixtures sign such tokens directly).
  if (!keyHash) return { appUserId: sub, keyHash: null };
  // Checked on every request: a device removed from an account loses access at once, even the one
  // whose own id is the account's (it founded it) and even with a session that hasn't expired.
  if (!(await deviceMayUse(env.DB, sub, keyHash))) {
    throw new HttpError(401, "session_invalid", "La sesión de la app no es válida. Inténtalo de nuevo.", { reason: "device_revoked" });
  }
  return { appUserId: sub, keyHash };
}

/** App user id proven by the session token (see `requireSessionIdentity`). */
export async function requireSession(request: Request, env: Env, now: number): Promise<string> {
  return (await requireSessionIdentity(request, env, now)).appUserId;
}
