/**
 * POST /v1/session — the app proves it holds the private key behind its app user id.
 *
 * Body: `{ appUserId, publicKey, timestamp, signature }` (publicKey: base64url of 32 bytes; timestamp:
 * epoch ms; signature: base64url of 64 bytes, Ed25519 over the UTF-8 message
 * "come-feliz/session/v1\n<appUserId>\n<timestamp>"). Response: `{ token, expiresAt }`.
 *
 * `appUserId` is the device's own id ("cf_" + base64url(SHA-256(publicKey))) or, for a device linked
 * to an account (POST /v1/account/link), that account's app user id; the latter token carries `dev`.
 *
 * Order (cheap checks first; D1 is written only after the signature verifies, except the limiter):
 *   TOKEN_SECRET → body → shape (400) → timestamp within ±5 min → signature → limit: a device seen in
 *   the last day counts against its own hourly limit; a new device or a bad signature against the
 *   IP's (so phones behind a shared carrier IP only share it for new installs) → bad signature (401)
 *   → id is the key's own id, or the key is registered in that id's account (else key_mismatch)
 *   → timestamp strictly greater than the last accepted one for this key (atomic) → token.
 */
import type { Env } from "../env";
import { perIpHourlyLimit, usableTokenSecret } from "../env";
import { base64UrlToBytes, bytesToBase64Url } from "../lib/base64url";
import { hourBucket } from "../lib/dates";
import { HttpError, isRecord, json, limiterIp, limiterNetwork, rateLimited, readJsonBody, reserveAll } from "../lib/http";
import { accountOfAppUserId, deviceMayUse, derivedAppUserIds, standaloneAppUserId, touchDevice } from "../lib/accounts";
import {
  acceptTimestamp,
  APP_USER_ID_RE,
  keyHashOf,
  lastAcceptedTimestamp,
  MAX_CLOCK_SKEW_MS,
  SESSION_TTL_MS,
  sessionMessage,
  SESSIONS_PER_DEVICE_PER_HOUR,
  SESSIONS_PER_IP_PER_HOUR,
  verifyEd25519,
} from "../lib/session";
import { signSessionToken } from "../lib/token";
import { reserveAttempt } from "../lib/usage";

/** New phones per IPv6 /48 per hour, and in total per hour (M-1). High enough for a launch day. */
export const SESSIONS_PER_NETWORK_PER_HOUR = 1000;
export const NEW_SESSIONS_PER_HOUR = 3000;

const MAX_BODY_BYTES = 2 * 1024;

export interface SessionDeps {
  now?: () => number;
}

/** Canonical base64url of exactly `length` bytes, or null. */
function fixedBytes(value: unknown, length: number): Uint8Array<ArrayBuffer> | null {
  if (typeof value !== "string") return null;
  const bytes = base64UrlToBytes(value);
  return bytes && bytes.length === length && bytesToBase64Url(bytes) === value ? bytes : null;
}

const invalid = (reason: string, extra: Record<string, unknown> = {}) =>
  new HttpError(401, "session_invalid", "No se pudo verificar este dispositivo.", { reason, ...extra });

export async function handleSession(request: Request, env: Env, deps: SessionDeps = {}): Promise<Response> {
  const now = (deps.now ?? Date.now)();
  const tokenSecret = usableTokenSecret(env.TOKEN_SECRET);
  if (!tokenSecret) throw new HttpError(503, "not_configured", "El servidor no está configurado.");

  const body = await readJsonBody(request, MAX_BODY_BYTES);
  const appUserId = isRecord(body) && typeof body.appUserId === "string" ? body.appUserId : "";
  const publicKey = isRecord(body) ? fixedBytes(body.publicKey, 32) : null;
  const signature = isRecord(body) ? fixedBytes(body.signature, 64) : null;
  const timestamp = isRecord(body) ? body.timestamp : undefined;
  if (!APP_USER_ID_RE.test(appUserId) || !publicKey || !signature || !Number.isSafeInteger(timestamp) || (timestamp as number) <= 0) {
    throw new HttpError(400, "bad_request", "Datos de sesión no válidos.");
  }
  const ts = timestamp as number;
  const keyHash = await keyHashOf(publicKey);
  const ownId = `cf_${keyHash}`;

  // serverTime lets a device with a wrong clock correct its offset and try again.
  if (Math.abs(now - ts) > MAX_CLOCK_SKEW_MS) throw invalid("timestamp", { serverTime: now });
  const signed = await verifyEd25519(publicKey, sessionMessage(appUserId, ts), signature);
  // Known device (a session accepted in the last day): its own limit. Otherwise the IP's.
  const known = signed && (await lastAcceptedTimestamp(env.DB, ownId)) > 0;
  const hour = hourBucket(now);
  if (known) {
    const limit = perIpHourlyLimit(env.SESSIONS_PER_DEVICE_PER_HOUR, SESSIONS_PER_DEVICE_PER_HOUR);
    if ((await reserveAttempt(env.DB, `session-device:${keyHash}`, hour, limit)) === null) throw rateLimited("session_device");
  } else {
    // A new phone: its IP (or IPv6 /64), its IPv6 /48 and the total of new phones this hour (M-1).
    const network = limiterNetwork(request);
    await reserveAll((key, limit) => reserveAttempt(env.DB, key, hour, limit), [
      { name: "session_ip", key: `session:${limiterIp(request)}`, limit: perIpHourlyLimit(env.SESSIONS_PER_IP_PER_HOUR, SESSIONS_PER_IP_PER_HOUR) },
      { name: "session_network", key: network && `session-net:${network}`, limit: perIpHourlyLimit(env.SESSIONS_PER_NETWORK_PER_HOUR, SESSIONS_PER_NETWORK_PER_HOUR) },
      { name: "session_total", key: "session-total", limit: perIpHourlyLimit(env.NEW_SESSIONS_PER_HOUR, NEW_SESSIONS_PER_HOUR) },
    ]);
  }
  if (!signed) throw invalid("signature");
  // An account's id only for its registered devices (registered with a verified identity token);
  // otherwise one of the device's own ids. A device removed from an account it founded is told which
  // id to use from now on (appUserId), with nothing of the account.
  if (!(await deviceMayUse(env.DB, appUserId, keyHash))) {
    if ((await derivedAppUserIds(keyHash)).includes(appUserId)) {
      throw invalid("device_revoked", { appUserId: await standaloneAppUserId(env.DB, keyHash) });
    }
    throw invalid("key_mismatch");
  }
  const linked = (await accountOfAppUserId(env.DB, appUserId)) !== null;
  // lastTimestamp lets a device whose clock went back (after an earlier session) sign a newer one.
  // Only the key holder gets here: the signature was already verified.
  if (!(await acceptTimestamp(env.DB, ownId, ts, now))) {
    throw invalid("replay", { lastTimestamp: await lastAcceptedTimestamp(env.DB, ownId) });
  }
  if (linked) await touchDevice(env.DB, keyHash, now);

  const exp = now + SESSION_TTL_MS;
  // Every token names its device, so each request can check that the device still may use the id.
  const payload = { typ: "session" as const, sub: appUserId, dev: keyHash, iat: now, exp };
  const token = await signSessionToken(payload, tokenSecret);
  return json({ token, expiresAt: new Date(exp).toISOString() });
}
