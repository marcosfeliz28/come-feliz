/**
 * POST /v1/analyze-photo
 *
 * Order of work (cheap checks first, nothing billable before every limit is reserved):
 *   1. ANTHROPIC_API_KEY configured                      → 503 not_configured
 *   2. identity from headers only (body not read yet)     → 401 / 429 / 502 / 503
 *   3. body read with a streaming byte limit              → 413 image_too_large
 *   4. body + Idempotency-Key validation                  → 400 bad_request
 *   5. idempotency claim                                  → stored 200 replay / 409 in_progress
 *   6. atomic reservations: attempts, user quota, global  → 429 daily_limit / 503 service_busy
 *   7. Claude; reservations are released only if the API produced no billable output.
 */
import { type AiCallInfo, AiError, analyzePhoto, type ClientOverrides } from "../ai/analyze";
import type { Env } from "../env";
import { dailyPhotoLimit, globalDailyPhotoLimit, secret } from "../env";
import { drDayString } from "../lib/dates";
import { errorResponse, HttpError, json, readJsonBody } from "../lib/http";
import { claimRequest, IDEMPOTENCY_KEY_RE, markDone, markFailed } from "../lib/idempotency";
import { type IdentityDeps, resolveIdentity } from "../lib/identity";
import { getUsage, releaseUsage, reserveUsage } from "../lib/usage";
import { MAX_IMAGE_CHARS, validateAnalyzeBody } from "../lib/validation";

/** Room for the JSON envelope around the base64 image. */
export const MAX_BODY_BYTES = MAX_IMAGE_CHARS + 64 * 1024;
/** Attempts per user per day (successes + failures), as a multiple of the daily photo limit. */
export const ATTEMPTS_MULTIPLIER = 3;
export const GLOBAL_USAGE_KEY = "global";

export interface AnalyzeDeps extends IdentityDeps {
  /** Test hook: SDK transport overrides for the Claude call. */
  ai?: ClientOverrides;
  now?: () => number;
}

const DAILY_LIMIT_MESSAGE = (limit: number) =>
  `Llegaste al límite de ${limit} fotos por hoy. Mañana podrás analizar más.`;

export async function handleAnalyzePhoto(request: Request, env: Env, deps: AnalyzeDeps = {}): Promise<Response> {
  const clock = deps.now ?? Date.now;
  const started = clock();
  // One structured log line per request (never the image, key or ids).
  const log: Record<string, unknown> = { event: "analyze_photo" };
  let response: Response | undefined;
  try {
    response = await run(request, env, deps, clock, log);
    return response;
  } catch (err) {
    if (err instanceof HttpError) {
      log.outcome ??= err.code;
      response = errorResponse(err.status, err.code, err.message, err.extra);
      return response;
    }
    log.outcome ??= "internal_error";
    throw err;
  } finally {
    log.status = response?.status ?? 500;
    log.total_ms = clock() - started;
    if ((response?.status ?? 500) >= 500) console.error(log);
    else console.log(log);
  }
}

function logAi(log: Record<string, unknown>, info: AiCallInfo): void {
  log.model = info.model;
  log.input_tokens = info.usage.inputTokens;
  log.output_tokens = info.usage.outputTokens;
  log.cache_creation_input_tokens = info.usage.cacheCreationInputTokens;
  log.cache_read_input_tokens = info.usage.cacheReadInputTokens;
  log.ai_ms = info.durationMs;
  log.stop_reason = info.stopReason;
  log.anthropic_id = info.requestId;
}

async function run(
  request: Request,
  env: Env,
  deps: AnalyzeDeps,
  clock: () => number,
  log: Record<string, unknown>,
): Promise<Response> {
  // 1. Configuration.
  const apiKey = secret(env.ANTHROPIC_API_KEY);
  if (!apiKey) throw new HttpError(503, "not_configured", "El servidor no está configurado.");

  // 2. Identity from headers, before touching the body.
  const now = clock();
  const identity = await resolveIdentity(request, env, now, deps);
  log.identity = identity.kind;

  // 3–4. Body (streamed with a byte limit) and validation.
  const body = await readJsonBody(request, MAX_BODY_BYTES, "image_too_large");
  const validation = validateAnalyzeBody(body);
  if (!validation.ok) throw new HttpError(validation.status, validation.error, validation.message);
  const headerKey = request.headers.get("Idempotency-Key")?.trim();
  if (headerKey !== undefined && headerKey !== "" && !IDEMPOTENCY_KEY_RE.test(headerKey)) {
    throw new HttpError(400, "bad_request", "La cabecera Idempotency-Key no es válida.");
  }
  // Without a client key every request still gets its own row (token telemetry).
  const idemKey = headerKey || `srv_${crypto.randomUUID()}`;
  log.idempotency = headerKey ? "client" : "none";

  const db = env.DB;
  const usageKey = identity.usageKey;
  const limit = dailyPhotoLimit(env);
  const day = drDayString(now);

  // 5. Idempotency.
  const claim = await claimRequest(db, usageKey, idemKey, now);
  if (claim.kind === "replay") {
    log.outcome = "replay";
    const used = await getUsage(db, usageKey, day);
    return json({ ...claim.response, remainingToday: Math.max(0, limit - used) });
  }
  if (claim.kind === "in_progress") {
    throw new HttpError(409, "in_progress", "Esta foto ya se está analizando. Espera unos segundos.");
  }

  const fail = async (model: string | null = null, info?: AiCallInfo) => {
    try {
      await markFailed(
        db,
        usageKey,
        idemKey,
        model,
        { inputTokens: info?.usage.inputTokens ?? null, outputTokens: info?.usage.outputTokens ?? null },
        clock(),
      );
    } catch (err) {
      console.error("ai_requests markFailed failed", err instanceof Error ? err.message : String(err));
    }
  };

  // 6. Atomic reservations: attempts (bounds failure loops), user quota, global quota.
  if ((await reserveUsage(db, `attempts:${usageKey}`, day, ATTEMPTS_MULTIPLIER * limit)) === null) {
    await fail();
    throw new HttpError(429, "daily_limit", DAILY_LIMIT_MESSAGE(limit), { limit });
  }
  const used = await reserveUsage(db, usageKey, day, limit);
  if (used === null) {
    await fail();
    throw new HttpError(429, "daily_limit", DAILY_LIMIT_MESSAGE(limit), { limit });
  }
  const globalLimit = globalDailyPhotoLimit(env);
  let globalReserved = false;
  if (globalLimit > 0) {
    if ((await reserveUsage(db, GLOBAL_USAGE_KEY, day, globalLimit)) === null) {
      await releaseUsage(db, usageKey, day);
      await fail();
      throw new HttpError(
        503,
        "service_busy",
        "El servicio de fotos con IA llegó a su límite de hoy. Inténtalo de nuevo mañana.",
      );
    }
    globalReserved = true;
  }

  // 7. Claude.
  let outcome;
  try {
    outcome = await analyzePhoto(env, apiKey, validation.value, deps.ai);
  } catch (err) {
    if (err instanceof AiError) {
      logAi(log, err.info);
      log.outcome = `ai_error:${err.detail}`;
      log.refunded = err.refundable;
      if (err.status !== null) log.anthropic_status = err.status;
      if (err.refundable) {
        await releaseUsage(db, usageKey, day);
        if (globalReserved) await releaseUsage(db, GLOBAL_USAGE_KEY, day);
      }
      await fail(err.info.model, err.info);
      throw new HttpError(502, "ai_error", err.message);
    }
    await fail();
    throw err;
  }

  logAi(log, outcome);
  log.outcome = "ok";
  log.items = outcome.result.items.length;
  const stored = { items: outcome.result.items, notes: outcome.result.notes };
  try {
    await markDone(
      db,
      usageKey,
      idemKey,
      stored,
      outcome.model,
      { inputTokens: outcome.usage.inputTokens, outputTokens: outcome.usage.outputTokens },
      clock(),
    );
  } catch (err) {
    console.error("ai_requests markDone failed", err instanceof Error ? err.message : String(err));
  }
  return json({ ...stored, remainingToday: Math.max(0, limit - used) });
}

