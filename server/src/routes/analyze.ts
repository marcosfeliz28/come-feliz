/**
 * POST /v1/analyze-photo
 *
 * Order of work (cheap checks first, nothing billable before every limit is reserved):
 *   1. ANTHROPIC_API_KEY configured                      → 503 not_configured
 *   2. identity from headers only (body not read yet)     → 401 session_* / not_entitled, 429, 502, 503
 *   3. Idempotency-Key (or X-Idempotency-Key) header      → 400 idempotency_key_required / bad_request
 *   4. body read with a streaming byte limit              → 413 image_too_large
 *   5. body validation                                    → 400 bad_request
 *   6. idempotency claim                                  → stored 200 replay / 409 in_progress
 *   7. atomic reservations, in this order (earlier ones are released if a later one fails):
 *      attempts → per-user daily cap → global daily cap → 1 photo credit
 *                                                        → 429 daily_limit / 503 service_busy / 402 no_credits
 *      With no credit left, RevenueCat is re-read once bypassing the cache (a pack may have just
 *      been bought) before answering 402.
 *   8. Claude. The user pays (credit + daily unit) only for a result: on any failure both are given
 *      back. Attempts never are; the global daily cap only if the API produced no billable output.
 */
import { type AiCallInfo, AiError, analyzePhoto, type ClientOverrides, NO_USAGE } from "../ai/analyze";
import type { Env } from "../env";
import { dailyPhotoLimit, globalDailyPhotoLimit, secret } from "../env";
import { type PoolSpec, poolBalance, releaseCredit, reserveCredit, upsertPools } from "../lib/credits";
import { drDayString } from "../lib/dates";
import { errorResponse, HttpError, json, readJsonBody } from "../lib/http";
import { claimRequest, IDEMPOTENCY_KEY_RE, markDone, markFailed } from "../lib/idempotency";
import { type Identity, type IdentityDeps, lookupRevenueCat, reserveRefresh, resolveIdentity } from "../lib/identity";
import { allowsPhotos } from "../lib/revenuecat";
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

  // 3. Idempotency key (required: a retry of the same photo must never be billed twice).
  const idemKey =
    request.headers.get("Idempotency-Key")?.trim() || request.headers.get("X-Idempotency-Key")?.trim() || "";
  if (idemKey === "") {
    throw new HttpError(400, "idempotency_key_required", "Falta la cabecera Idempotency-Key.");
  }
  if (!IDEMPOTENCY_KEY_RE.test(idemKey)) {
    throw new HttpError(400, "bad_request", "La cabecera Idempotency-Key no es válida.");
  }

  // 4–5. Body (streamed with a byte limit) and validation.
  const body = await readJsonBody(request, MAX_BODY_BYTES, "image_too_large");
  const validation = validateAnalyzeBody(body);
  if (!validation.ok) throw new HttpError(validation.status, validation.error, validation.message);

  const db = env.DB;
  const usageKey = identity.usageKey;
  const limit = dailyPhotoLimit(env);
  const day = drDayString(now);

  // 6. Idempotency.
  const claim = await claimRequest(db, usageKey, idemKey, now);
  if (claim.kind === "replay") {
    log.outcome = "replay";
    const used = await getUsage(db, usageKey, day);
    const balance = identity.kind === "revenuecat" ? await poolBalance(db, identity.rc.pools) : null;
    return json({
      ...claim.response,
      remainingToday: Math.max(0, limit - used),
      creditsRemaining: identity.kind === "revenuecat" ? (balance?.remaining ?? 0) : null,
    });
  }
  if (claim.kind === "in_progress") {
    throw new HttpError(409, "in_progress", "Esta foto ya se está analizando. Espera unos segundos.");
  }

  const fail = async (outcome: string, info?: AiCallInfo) => {
    const usage = info?.usage ?? NO_USAGE;
    try {
      await markFailed(
        db,
        usageKey,
        idemKey,
        { model: info?.model ?? null, usage: { inputTokens: usage.inputTokens, outputTokens: usage.outputTokens }, outcome },
        clock(),
      );
    } catch (err) {
      console.error("ai_requests markFailed failed", err instanceof Error ? err.message : String(err));
    }
  };

  // 7. Atomic reservations: attempts (bounds failure loops), user quota, global quota.
  if ((await reserveUsage(db, `attempts:${usageKey}`, day, ATTEMPTS_MULTIPLIER * limit)) === null) {
    await fail("daily_limit");
    throw new HttpError(429, "daily_limit", DAILY_LIMIT_MESSAGE(limit), { limit });
  }
  const used = await reserveUsage(db, usageKey, day, limit);
  if (used === null) {
    await fail("daily_limit");
    throw new HttpError(429, "daily_limit", DAILY_LIMIT_MESSAGE(limit), { limit });
  }
  const globalLimit = globalDailyPhotoLimit(env);
  let globalReserved = false;
  if (globalLimit > 0) {
    if ((await reserveUsage(db, GLOBAL_USAGE_KEY, day, globalLimit)) === null) {
      await releaseUsage(db, usageKey, day);
      await fail("service_busy");
      throw new HttpError(
        503,
        "service_busy",
        "El servicio de fotos con IA llegó a su límite de hoy. Inténtalo de nuevo mañana.",
      );
    }
    globalReserved = true;
  }
  const releaseQuota = async () => {
    await releaseUsage(db, usageKey, day);
    if (globalReserved) await releaseUsage(db, GLOBAL_USAGE_KEY, day);
  };

  // Photo credit (RevenueCat users; legacy coach codes have no credit pools).
  let creditsRemaining: number | null = null;
  let poolKey: string | null = null;
  if (identity.kind === "revenuecat") {
    let credit;
    try {
      credit = await reserveCreditFor(request, env, identity, now, deps, log);
    } catch (err) {
      await releaseQuota();
      await fail(err instanceof HttpError ? err.code : "internal_error");
      throw err;
    }
    if (credit) {
      poolKey = credit.poolKey;
      creditsRemaining = credit.remaining;
    }
    if (poolKey === null) {
      await releaseQuota();
      await fail("no_credits");
      log.credits_remaining = 0;
      throw new HttpError(402, "no_credits", "No te quedan fotos con IA. Compra un paquete para seguir.", {
        remaining: 0,
      });
    }
    log.credits_remaining = creditsRemaining;
    log.pool = poolKey;
  }

  // 8. Claude.
  let outcome;
  try {
    outcome = await analyzePhoto(env, apiKey, validation.value, deps.ai);
  } catch (err) {
    const ai = err instanceof AiError ? err : null;
    // No result, no charge: the credit goes back to its exact pool and the daily unit is given back.
    // The global cap only when nothing was billed, so it keeps bounding real spend; attempts never.
    await releaseUsage(db, usageKey, day);
    if (poolKey !== null) await releaseCredit(db, poolKey, clock());
    if (globalReserved && ai !== null && !ai.billable) await releaseUsage(db, GLOBAL_USAGE_KEY, day);
    if (ai === null) {
      await fail("internal_error");
      throw err;
    }
    logAi(log, ai.info);
    log.outcome = `ai_error:${ai.detail}`;
    log.billable = ai.billable;
    if (ai.status !== null) log.anthropic_status = ai.status;
    await fail(`ai_error:${ai.detail}`, ai.info);
    throw new HttpError(502, "ai_error", ai.message);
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
      {
        model: outcome.model,
        usage: { inputTokens: outcome.usage.inputTokens, outputTokens: outcome.usage.outputTokens },
        outcome: "ok",
      },
      clock(),
      poolKey,
    );
  } catch (err) {
    console.error("ai_requests markDone failed", err instanceof Error ? err.message : String(err));
  }
  return json({ ...stored, remainingToday: Math.max(0, limit - used), creditsRemaining });
}

/**
 * Uses one credit from the oldest of the user's pools that has credit left. If none is left and
 * the lookup came from the cache, re-reads RevenueCat once (bypassing the cache; limited per user and
 * per IP) in case a pack was just bought. Returns the pool used and the credits left afterwards,
 * or null when there are none.
 */
async function reserveCreditFor(
  request: Request,
  env: Env,
  identity: Extract<Identity, { kind: "revenuecat" }>,
  now: number,
  deps: AnalyzeDeps,
  log: Record<string, unknown>,
): Promise<{ poolKey: string; remaining: number } | null> {
  const db = env.DB;
  const take = async (pools: PoolSpec[]) => {
    await upsertPools(db, pools, now);
    const poolKey = await reserveCredit(db, pools, now);
    return poolKey === null ? null : { poolKey, remaining: (await poolBalance(db, pools)).remaining };
  };

  const first = await take(identity.rc.pools);
  if (first !== null || identity.rc.fresh) return first;

  if (!(await reserveRefresh(env, identity.appUserId, now))) return null;
  log.credit_refresh = true;
  let rc;
  try {
    rc = await lookupRevenueCat(request, env, identity.appUserId, now, { forceRefresh: true, fetchImpl: deps.fetchImpl });
  } catch (err) {
    // Per-IP lookup limit reached: answer with what we know (no credits).
    if (err instanceof HttpError && err.status === 429) return null;
    throw err;
  }
  if (!allowsPhotos(rc.tier)) {
    throw new HttpError(401, "not_entitled", "Esta función requiere Come Feliz Plus o el plan Coach.");
  }
  return take(rc.pools);
}
