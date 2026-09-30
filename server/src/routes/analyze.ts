/** POST /v1/analyze-photo */
import { AiError, analyzePhoto } from "../ai/analyze";
import type { Env } from "../env";
import { dailyPhotoLimit, secret } from "../env";
import { drDayString } from "../lib/dates";
import { errorResponse, json, readJsonBody } from "../lib/http";
import { resolveIdentity } from "../lib/identity";
import { getUsage, incrementUsage } from "../lib/usage";
import { MAX_IMAGE_CHARS, validateAnalyzeBody } from "../lib/validation";

/** Allow some room for the JSON envelope around the base64 image. */
const MAX_BODY_BYTES = MAX_IMAGE_CHARS + 64 * 1024;

export async function handleAnalyzePhoto(request: Request, env: Env): Promise<Response> {
  const apiKey = secret(env.ANTHROPIC_API_KEY);
  if (!apiKey) return errorResponse(503, "not_configured", "El servidor no está configurado.");

  const body = await readJsonBody(request, MAX_BODY_BYTES, "image_too_large");
  const validation = validateAnalyzeBody(body);
  if (!validation.ok) return errorResponse(validation.status, validation.error, validation.message);

  const identity = await resolveIdentity(request, env);

  const limit = dailyPhotoLimit(env);
  const day = drDayString();
  const used = await getUsage(env.DB, identity.usageKey, day);
  if (used >= limit) {
    return errorResponse(
      429,
      "daily_limit",
      `Llegaste al límite de ${limit} fotos por hoy. Mañana podrás analizar más.`,
      { limit },
    );
  }

  let result;
  try {
    result = await analyzePhoto(env, apiKey, validation.value);
  } catch (err) {
    if (err instanceof AiError) {
      console.error("analyze-photo failed", { reason: err.detail, identity: identity.kind });
      return errorResponse(502, "ai_error", err.message);
    }
    throw err;
  }

  const count = await incrementUsage(env.DB, identity.usageKey, day);
  return json({ items: result.items, notes: result.notes, remainingToday: Math.max(0, limit - count) });
}
