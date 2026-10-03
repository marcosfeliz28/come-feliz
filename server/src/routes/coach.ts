/** POST /v1/redeem-code and POST /v1/code-status */
import type { Env } from "../env";
import { secret } from "../env";
import { bindDevice, getCodeById, getCodeByNormalized, isDeviceBound } from "../lib/codeStore";
import { isWellFormedCode, normalizeCode } from "../lib/codes";
import { hourBucket } from "../lib/dates";
import { errorResponse, isRecord, json, limiterIp, readJsonBody } from "../lib/http";
import { signToken, verifyToken } from "../lib/token";
import { reserveAttempt } from "../lib/usage";

export const MAX_REDEEM_ATTEMPTS_PER_HOUR = 20;
const MAX_BODY_BYTES = 8 * 1024;
const DEVICE_ID_RE = /^[A-Za-z0-9._:-]{8,128}$/;

function notConfigured(): Response {
  return errorResponse(503, "not_configured", "El servidor no está configurado.");
}

export async function handleRedeemCode(request: Request, env: Env): Promise<Response> {
  const tokenSecret = secret(env.TOKEN_SECRET);
  if (!tokenSecret) return notConfigured();

  const body = await readJsonBody(request, MAX_BODY_BYTES);
  if (!isRecord(body) || typeof body.code !== "string" || typeof body.deviceId !== "string") {
    return errorResponse(400, "bad_request", "Faltan el código o el identificador del dispositivo.");
  }
  const deviceId = body.deviceId.trim();
  if (!DEVICE_ID_RE.test(deviceId) || body.code.length > 64) {
    return errorResponse(400, "bad_request", "Datos no válidos.");
  }

  const now = Date.now();
  // Reserve the attempt atomically before looking at the code (brute-force protection).
  if ((await reserveAttempt(env.DB, limiterIp(request), hourBucket(now), MAX_REDEEM_ATTEMPTS_PER_HOUR)) === null) {
    return errorResponse(429, "too_many_attempts", "Demasiados intentos. Espera una hora e inténtalo de nuevo.");
  }

  const normalized = normalizeCode(body.code);
  const row = isWellFormedCode(normalized) ? await getCodeByNormalized(env.DB, normalized) : null;
  if (!row) return errorResponse(404, "invalid_code", "El código no existe. Revisa que esté bien escrito.");
  if (row.revoked) return errorResponse(403, "revoked", "Este código fue desactivado por tu coach.");
  if (row.expires_at <= now) return errorResponse(410, "expired", "Este código ya venció. Pide uno nuevo a tu coach.");

  const bound = await bindDevice(env.DB, row.id, deviceId, row.max_devices, now);
  if (!bound) {
    return errorResponse(
      409,
      "device_limit",
      "Este código ya se usa en el máximo de dispositivos permitido. Pide a tu coach que lo libere.",
    );
  }

  const token = await signToken({ cid: row.id, did: deviceId, tier: "coach", exp: row.expires_at }, tokenSecret);
  return json({
    token,
    tier: "coach",
    expiresAt: new Date(row.expires_at).toISOString(),
    clientName: row.client_name,
  });
}

export async function handleCodeStatus(request: Request, env: Env): Promise<Response> {
  const tokenSecret = secret(env.TOKEN_SECRET);
  if (!tokenSecret) return notConfigured();

  const body = await readJsonBody(request, MAX_BODY_BYTES);
  if (!isRecord(body) || typeof body.token !== "string" || body.token.trim() === "") {
    return errorResponse(400, "bad_request", "Falta el token.");
  }

  const now = Date.now();
  // Signature only: an expired token can come back to life if the coach extended the code.
  const check = await verifyToken(body.token, tokenSecret, now, false);
  if (!check.ok) return json({ valid: false, reason: "invalid" });

  const row = await getCodeById(env.DB, check.payload.cid);
  if (!row) return json({ valid: false, reason: "invalid" });
  if (row.revoked) return json({ valid: false, reason: "revoked" });
  if (row.expires_at <= now) return json({ valid: false, reason: "expired" });
  // Devices released by the coach must redeem the code again.
  if (!(await isDeviceBound(env.DB, row.id, check.payload.did))) return json({ valid: false, reason: "invalid" });

  const token = await signToken(
    { cid: row.id, did: check.payload.did, tier: "coach", exp: row.expires_at },
    tokenSecret,
  );
  return json({ valid: true, token, tier: "coach", expiresAt: new Date(row.expires_at).toISOString() });
}
