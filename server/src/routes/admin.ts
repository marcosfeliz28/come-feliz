/**
 * The password check of the coach messages panel (/panel/api/*): `Authorization: Bearer <ADMIN_PASSWORD>`. The code admin
 * (/admin, MF codes) was retired with redeeming (decision of 8 Dec 2026, L3-49).
 */
import type { Env } from "../env";
import { secret } from "../env";
import { timingSafeEqualStrings } from "../lib/crypto";
import { hourBucket } from "../lib/dates";
import { HttpError, limiterIp } from "../lib/http";
import { releaseAttempt, reserveAttempt } from "../lib/usage";

export const MAX_FAILED_LOGINS_PER_HOUR = 20;
/**
 * Failed logins from all addresses together in one hour (security review, 3 October 2026): someone with
 * many addresses can't keep guessing; above it the panel waits until the next hour, also for its owner.
 */
export const MAX_FAILED_LOGINS_ALL_PER_HOUR = 100;
/** Shortest ADMIN_PASSWORD the panel accepts: a shorter one leaves it closed (503 weak_password). */
export const MIN_ADMIN_PASSWORD_LENGTH = 16;

export { limiterAddress } from "../lib/http";

/**
 * Throws an HttpError unless the request carries the admin password.
 * Brute-force limits: every request first reserves an attempt atomically, per address (max 20 per IPv4
 * address or IPv6 /64 per hour) and for everyone together (max 100 per hour), before the password is
 * compared; a correct password gives both attempts back, so normal use of the panel never locks anyone out.
 */
export async function requireAdmin(request: Request, env: Env, now: number = Date.now()): Promise<void> {
  const password = secret(env.ADMIN_PASSWORD);
  if (!password) throw new HttpError(503, "not_configured", "Falta configurar ADMIN_PASSWORD en el servidor.");
  if (password.length < MIN_ADMIN_PASSWORD_LENGTH) {
    throw new HttpError(503, "weak_password", `ADMIN_PASSWORD es demasiado corta: usa al menos ${MIN_ADMIN_PASSWORD_LENGTH} caracteres.`);
  }

  const limiterKey = `admin:${limiterIp(request)}`;
  const allKey = "admin:*";
  const hour = hourBucket(now);
  if ((await reserveAttempt(env.DB, limiterKey, hour, MAX_FAILED_LOGINS_PER_HOUR)) === null) {
    throw new HttpError(429, "too_many_attempts", "Demasiados intentos fallidos. Espera una hora.");
  }
  if ((await reserveAttempt(env.DB, allKey, hour, MAX_FAILED_LOGINS_ALL_PER_HOUR)) === null) {
    await releaseAttempt(env.DB, limiterKey, hour);
    console.warn({ event: "rate_limited", limiter: "admin_all" });
    throw new HttpError(429, "too_many_attempts", "Demasiados intentos fallidos. Espera una hora.");
  }

  const header = request.headers.get("Authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(header);
  const given = match?.[1]?.trim() ?? "";
  if (!given || !(await timingSafeEqualStrings(given, password))) {
    throw new HttpError(401, "unauthorized", "Contraseña incorrecta.");
  }
  await releaseAttempt(env.DB, limiterKey, hour);
  await releaseAttempt(env.DB, allKey, hour);
}
