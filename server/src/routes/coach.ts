/**
 * POST /v1/code-status: a legacy MF code already redeemed renews its token (only with COACH_CODES_ENABLED). Redeeming a code
 * (POST /v1/redeem-code) was retired (decision of 8 Dec 2026, L3-49); the codes and their devices stay in the database.
 */
import type { Env } from "../env";
import { secret } from "../env";
import { getCodeById, isDeviceBound } from "../lib/codeStore";
import { errorResponse, isRecord, json, readJsonBody } from "../lib/http";
import { signToken, verifyToken } from "../lib/token";

const MAX_BODY_BYTES = 8 * 1024;

function notConfigured(): Response {
  return errorResponse(503, "not_configured", "El servidor no está configurado.");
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
