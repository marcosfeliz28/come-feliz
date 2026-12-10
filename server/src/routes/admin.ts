/**
 * The password check of the coach messages panel (/panel/api/*): `Authorization: Bearer <ADMIN_PASSWORD>`. The code admin
 * (/admin, MF codes) was retired with redeeming (decision of 8 Dec 2026, L3-49).
 */
import type { Env } from "../env";
import { secret } from "../env";
import { timingSafeEqualStrings } from "../lib/crypto";
import { hourBucket } from "../lib/dates";
import { HttpError, limiterIp } from "../lib/http";
import { getAttempts, reserveAttempt } from "../lib/usage";

/** Failed logins of one address (IPv4 or IPv6 /64) per hour; the next one waits for the next hour. */
export const MAX_FAILED_LOGINS_PER_HOUR = 20;
/**
 * Progressive lock per address (server hardening, 10 December 2026): after this many failures in an hour that one
 * address waits the given time. Only the attacker's own address is locked: a crowd of other addresses can never close
 * the panel for its owner (before, 100 failures from anywhere locked /panel for everyone).
 */
export const ADMIN_LOCK_STEPS: readonly { failures: number; lockMs: number }[] = [
  { failures: 5, lockMs: 60_000 },
  { failures: 10, lockMs: 15 * 60_000 },
  { failures: 20, lockMs: 60 * 60_000 },
];
/**
 * Failed logins from all addresses together in one hour above which every attempt is only slowed down (never denied):
 * an emergency brake against a huge botnet that still leaves the owner's address able to get in.
 */
export const GLOBAL_SLOWDOWN_FAILURES_PER_HOUR = 1000;
export const GLOBAL_SLOWDOWN_MS = 2000;
/** Shortest ADMIN_PASSWORD the panel accepts: a shorter one leaves it closed (503 weak_password). */
export const MIN_ADMIN_PASSWORD_LENGTH = 16;

export { limiterAddress } from "../lib/http";

const realSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const secondsOf = (ms: number) => new Date(ms).toISOString().slice(0, 19);

/**
 * Throws an HttpError unless the request carries the admin password. Brute-force limits, all per address:
 * - a lock row (`adminlock:<address>`, whose `hour` column holds the ISO second it ends) set at 5, 10 and 20 failures
 *   in an hour for 1 minute, 15 minutes and 1 hour (ADMIN_LOCK_STEPS); while it lasts nothing is compared;
 * - a hard atomic cap of 20 attempts per address and hour, reserved before comparing so parallel requests cannot overshoot;
 * - a correct password resets that address's counter.
 * Failures from all addresses together only add a delay above GLOBAL_SLOWDOWN_FAILURES_PER_HOUR; they never deny.
 * The password is compared in constant time (SHA-256 digests, timingSafeEqualStrings).
 */
export async function requireAdmin(
  request: Request,
  env: Env,
  now: number = Date.now(),
  sleep: (ms: number) => Promise<void> = realSleep,
): Promise<void> {
  const password = secret(env.ADMIN_PASSWORD);
  if (!password) throw new HttpError(503, "not_configured", "Falta configurar ADMIN_PASSWORD en el servidor.");
  if (password.length < MIN_ADMIN_PASSWORD_LENGTH) {
    throw new HttpError(503, "weak_password", `ADMIN_PASSWORD es demasiado corta: usa al menos ${MIN_ADMIN_PASSWORD_LENGTH} caracteres.`);
  }

  const who = limiterIp(request);
  const failKey = `adminfail:${who}`;
  const lockKey = `adminlock:${who}`;
  const hour = hourBucket(now);

  const lock = await env.DB.prepare("SELECT hour FROM redeem_attempts WHERE ip = ? AND hour > ? ORDER BY hour DESC LIMIT 1")
    .bind(lockKey, secondsOf(now))
    .first<{ hour: string }>();
  if (lock) {
    console.warn({ event: "rate_limited", limiter: "admin_locked" });
    const wait = Math.max(1, Math.ceil((Date.parse(`${lock.hour}Z`) - now) / 1000));
    throw new HttpError(429, "too_many_attempts", `Demasiados intentos fallidos desde esta conexión. Espera ${wait} s.`);
  }
  const reserved = await reserveAttempt(env.DB, failKey, hour, MAX_FAILED_LOGINS_PER_HOUR);
  if (reserved === null) {
    console.warn({ event: "rate_limited", limiter: "admin" });
    throw new HttpError(429, "too_many_attempts", "Demasiados intentos fallidos. Espera una hora.");
  }
  if ((await getAttempts(env.DB, "adminfail:*", hour)) >= GLOBAL_SLOWDOWN_FAILURES_PER_HOUR) {
    console.warn({ event: "rate_limited", limiter: "admin_all_slowdown" });
    await sleep(GLOBAL_SLOWDOWN_MS);
  }

  const header = request.headers.get("Authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(header);
  const given = match?.[1]?.trim() ?? "";
  if (!given || !(await timingSafeEqualStrings(given, password))) {
    await reserveAttempt(env.DB, "adminfail:*", hour, Number.MAX_SAFE_INTEGER);
    const step = ADMIN_LOCK_STEPS.find((st) => st.failures === reserved);
    if (step) {
      await env.DB.prepare("INSERT OR IGNORE INTO redeem_attempts (ip, hour, count) VALUES (?, ?, 1)")
        .bind(lockKey, secondsOf(now + step.lockMs))
        .run();
    }
    throw new HttpError(401, "unauthorized", "Contraseña incorrecta.");
  }
  await env.DB.prepare("UPDATE redeem_attempts SET count = 0 WHERE ip = ? AND hour = ?").bind(failKey, hour).run();
}
