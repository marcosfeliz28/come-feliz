/** Admin API (/admin/api/*), protected with `Authorization: Bearer <ADMIN_PASSWORD>`. */
import type { Env } from "../env";
import { secret } from "../env";
import { getCodeWithDevices, listCodesWithDevices, toAdminCode } from "../lib/codeStore";
import { generateCode } from "../lib/codes";
import { timingSafeEqualStrings } from "../lib/crypto";
import { addMonthsEndOfDayDR, extendExpiry, hourBucket } from "../lib/dates";
import { clientIp, errorResponse, HttpError, isRecord, json, readJsonBody } from "../lib/http";
import { releaseAttempt, reserveAttempt } from "../lib/usage";

export const MAX_FAILED_LOGINS_PER_HOUR = 20;
/**
 * Failed logins from all addresses together in one hour (security review, 3 October 2026): someone with
 * many addresses can't keep guessing; above it the panel waits until the next hour, also for its owner.
 */
export const MAX_FAILED_LOGINS_ALL_PER_HOUR = 100;
/** Shortest ADMIN_PASSWORD the panel accepts: a shorter one leaves it closed (503 weak_password). */
export const MIN_ADMIN_PASSWORD_LENGTH = 16;
const MAX_BODY_BYTES = 16 * 1024;

/**
 * Who a login attempt is counted against: an IPv4 address, or the /64 network of an IPv6 address (one
 * connection usually gets a whole /64, so counting single IPv6 addresses would let one person rotate
 * through millions of them). Anything that doesn't parse is counted as it came.
 */
export function limiterAddress(ip: string): string {
  if (!ip.includes(":")) return ip;
  const addr = ip.toLowerCase().split("%")[0]!;
  const halves = addr.split("::");
  if (halves.length > 2) return ip;
  const head = halves[0] ? halves[0].split(":") : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  // An embedded IPv4 address at the end takes two groups.
  const tailGroups = tail.length > 0 && tail[tail.length - 1]!.includes(".") ? tail.length + 1 : tail.length;
  const zeros = halves.length === 2 ? 8 - head.length - tailGroups : 0;
  if (zeros < 0) return ip;
  const groups = [...head, ...Array<string>(zeros).fill("0"), ...tail].slice(0, 4);
  if (groups.length < 4 || groups.some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return ip;
  return `${groups.map((g) => parseInt(g, 16).toString(16)).join(":")}::/64`;
}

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

  const limiterKey = `admin:${limiterAddress(clientIp(request))}`;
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

function intInRange(value: unknown, min: number, max: number, fallback: number): number | null {
  if (value === undefined || value === null || value === "") return fallback;
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isInteger(n) || n < min || n > max) return null;
  return n;
}

function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return Array.from(value.replace(/[\u0000-\u001f\u007f]/g, " ").trim()).slice(0, max).join("");
}

export async function handleListCodes(_request: Request, env: Env): Promise<Response> {
  const now = Date.now();
  const rows = await listCodesWithDevices(env.DB);
  return json({ codes: rows.map((row) => toAdminCode(row, now)) });
}

export async function handleCreateCode(request: Request, env: Env): Promise<Response> {
  const body = await readJsonBody(request, MAX_BODY_BYTES);
  if (!isRecord(body)) return errorResponse(400, "bad_request", "Datos no válidos.");

  const clientName = cleanText(body.clientName, 80);
  if (!clientName) return errorResponse(400, "bad_request", "Escribe el nombre del cliente.");
  const months = intInRange(body.months, 1, 12, 1);
  if (months === null) return errorResponse(400, "bad_request", "Los meses deben ser un número entre 1 y 12.");
  const maxDevices = intInRange(body.maxDevices, 1, 5, 2);
  if (maxDevices === null) return errorResponse(400, "bad_request", "Los dispositivos deben ser entre 1 y 5.");
  const note = cleanText(body.note, 300) || null;

  const now = Date.now();
  const id = crypto.randomUUID();
  const expiresAt = addMonthsEndOfDayDR(now, months);

  // Retry on the (very unlikely) chance of a duplicate code.
  for (let attempt = 0; attempt < 5; attempt++) {
    const { code, displayCode } = generateCode();
    const res = await env.DB.prepare(
      `INSERT INTO codes (id, code, display_code, client_name, note, created_at, expires_at, revoked, max_devices)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)
       ON CONFLICT(code) DO NOTHING`,
    )
      .bind(id, code, displayCode, clientName, note, now, expiresAt, maxDevices)
      .run();
    if ((res.meta.changes ?? 0) > 0) {
      const row = await getCodeWithDevices(env.DB, id);
      if (!row) break;
      return json({ code: toAdminCode(row, now) }, 201);
    }
  }
  return errorResponse(500, "internal_error", "No se pudo crear el código. Inténtalo de nuevo.");
}

async function loadOr404(env: Env, id: string) {
  const row = await getCodeWithDevices(env.DB, id);
  if (!row) throw new HttpError(404, "not_found", "Código no encontrado.");
  return row;
}

export async function handleExtendCode(request: Request, env: Env, id: string): Promise<Response> {
  const body = await readJsonBody(request, MAX_BODY_BYTES, "payload_too_large", true);
  const months = intInRange(isRecord(body) ? body.months : undefined, 1, 12, 1);
  if (months === null) return errorResponse(400, "bad_request", "Los meses deben ser un número entre 1 y 12.");

  const row = await loadOr404(env, id);
  const now = Date.now();
  const expiresAt = extendExpiry(row.expires_at, months, now);
  await env.DB.prepare("UPDATE codes SET expires_at = ? WHERE id = ?").bind(expiresAt, id).run();
  return json({ code: toAdminCode({ ...row, expires_at: expiresAt }, now) });
}

export async function handleRevokeCode(_request: Request, env: Env, id: string): Promise<Response> {
  const row = await loadOr404(env, id);
  await env.DB.prepare("UPDATE codes SET revoked = 1 WHERE id = ?").bind(id).run();
  return json({ code: toAdminCode({ ...row, revoked: 1 }) });
}

export async function handleResetDevices(_request: Request, env: Env, id: string): Promise<Response> {
  const row = await loadOr404(env, id);
  await env.DB.prepare("DELETE FROM code_devices WHERE code_id = ?").bind(id).run();
  return json({ code: toAdminCode({ ...row, devices: 0 }) });
}

/** Permanently deletes a code and everything linked to it (e.g. when a client asks for deletion). */
export async function handleDeleteCode(_request: Request, env: Env, id: string): Promise<Response> {
  await loadOr404(env, id);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM code_devices WHERE code_id = ?").bind(id),
    env.DB.prepare("DELETE FROM usage WHERE usage_key IN (?, ?)").bind(`code:${id}`, `attempts:code:${id}`),
    env.DB.prepare("DELETE FROM ai_requests WHERE usage_key = ?").bind(`code:${id}`),
    env.DB.prepare("DELETE FROM codes WHERE id = ?").bind(id),
  ]);
  return json({ deleted: true, id });
}
