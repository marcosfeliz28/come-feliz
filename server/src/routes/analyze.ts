/**
 * POST /v1/analyze-photo
 *
 * Order of work (cheap checks first, nothing billable before every limit is reserved):
 *   1. ANTHROPIC_API_KEY configured                      → 503 not_configured
 *   2. identity from headers only (body not read yet)     → 401 session_* / not_entitled, 429, 502, 503
 *   3. Idempotency-Key (or X-Idempotency-Key) header      → 400 idempotency_key_required / bad_request
 *   4. body read with a streaming byte limit              → 413 image_too_large
 *   5. body validation                                    → 400 bad_request
 *   6. claim the key (lib/idempotency.ts)                 → stored 200 or stored error replayed,
 *                                                            409 in_progress, 502 ambiguous (stale attempt)
 *   7. one D1 batch takes, and records in the attempt's row, attempts → per-user daily cap →
 *      daily cap of the user's budget → 1 photo credit    → 429 daily_limit / 503 service_busy / 402 no_credits
 *      The attempt unit also needs fewer than PARALLEL_PHOTOS_PER_USER attempts of the user in progress
 *      (→ 429 too_many_in_progress) and fewer than FAILED_PHOTOS_PER_USER_PER_DAY billed calls without a
 *      result today (→ 429 too_many_failures). Budget (D-2): users whose pools are all store sandbox
 *      purchases run on the sandbox counter and limits, never on the production ones.
 *      With no credit left, RevenueCat is re-read once bypassing the cache (a pack may have just been
 *      bought) before answering 402.
 *   8. reserved → calling (owner-checked), then Claude. The user pays (credit + daily unit) only for a
 *      stored result: on any failure both are given back to their exact pool/day. Attempts never are;
 *      the global daily cap only if nothing billable happened. The attempt row, its failure mark and
 *      the call's cost row (ai_calls) stay whatever is given back.
 *   9. calling → done with the result, then 200. If the result cannot be stored: 409 in_progress, and
 *      the same key later gets the stored result or 502 ambiguous — Claude is never called twice.
 * Every error answered after step 6 is stored and replayed for the same key.
 * RevenueCat (steps 2 and 7) shares one time budget per request (RC_TIMEOUT_MS).
 */
import { type AiCallInfo, AiError, type AiSuccess, analyzePhoto, type ClientOverrides } from "../ai/analyze";
import type { Env } from "../env";
import {
  DEFAULT_MODEL,
  dailyPhotoLimit,
  failedPhotosPerUser,
  globalDailyPhotoLimit,
  parallelPhotosPerUser,
  revenueCatTimeoutMs,
  sandboxDailyPhotoLimit,
  sandboxUserDailyPhotoLimit,
  secret,
} from "../env";
import { type Budget, type PoolSpec, poolBalance, spendablePools } from "../lib/credits";
import { drDayString } from "../lib/dates";
import { errorBody, errorResponse, HttpError, json, readJsonBody } from "../lib/http";
import {
  type Attempt,
  type AttemptFailure,
  type CallRecord,
  type Claim,
  claimRequest,
  completeAttempt,
  currentAnswer,
  endAttempt,
  GLOBAL_USAGE_KEY,
  IDEMPOTENCY_KEY_RE,
  isOpen,
  markCalling,
  requestHash,
  reserveUnits,
  staleAfterMs,
} from "../lib/idempotency";
import { type Identity, type IdentityDeps, lookupRevenueCat, reserveRefresh, resolveIdentity } from "../lib/identity";
import { allowsPhotos, RcBudget } from "../lib/revenuecat";
import { getUsage } from "../lib/usage";
import { type AnalyzeInput, MAX_IMAGE_CHARS, validateAnalyzeBody } from "../lib/validation";

export { GLOBAL_USAGE_KEY };

/** Room for the JSON envelope around the base64 image. */
export const MAX_BODY_BYTES = MAX_IMAGE_CHARS + 64 * 1024;
/** Attempts per user per day (successes + failures), as a multiple of the daily photo limit. */
export const ATTEMPTS_MULTIPLIER = 3;
/** Header on answers replayed from a stored result or error. */
export const REPLAYED_HEADER = "Idempotency-Replayed";

export interface AnalyzeDeps extends IdentityDeps {
  /** Test hook: SDK transport overrides for the Claude call. */
  ai?: ClientOverrides;
  now?: () => number;
}

const DAILY_LIMIT_MESSAGE = (limit: number) =>
  `Llegaste al límite de ${limit} fotos por hoy. Mañana podrás analizar más.`;
const IN_PROGRESS_MESSAGE = "Esta foto ya se está analizando. Espera unos segundos.";

export async function handleAnalyzePhoto(request: Request, env: Env, deps: AnalyzeDeps = {}): Promise<Response> {
  const clock = deps.now ?? Date.now;
  const started = clock();
  // One structured log line per request (never the image, keys, pool keys or ids).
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

function callRecord(info: AiCallInfo, outcome: string): CallRecord {
  return {
    model: info.model,
    outcome,
    stopReason: info.stopReason,
    inputTokens: info.usage.inputTokens,
    outputTokens: info.usage.outputTokens,
  };
}

/** Informational read: a failure never affects the answer (null instead). */
async function quietly<T>(read: () => Promise<T>): Promise<T | null> {
  try {
    return await read();
  } catch {
    return null;
  }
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

  // 2. Identity from headers, before touching the body. One RevenueCat budget for the whole request.
  const now = clock();
  const rcBudget = deps.rcBudget ?? new RcBudget(revenueCatTimeoutMs(env));
  const identity = await resolveIdentity(request, env, now, { fetchImpl: deps.fetchImpl, rcBudget });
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

  // 6. Claim the key.
  const budget: Budget = identity.kind === "revenuecat" ? identity.budget : "production";
  log.budget = budget;
  const limit = budget === "sandbox" ? sandboxUserDailyPhotoLimit(env) : dailyPhotoLimit(env);
  const day = drDayString(now);
  const claim = await claimRequest(env.DB, identity.usageKey, idemKey, now, {
    day,
    staleMs: staleAfterMs(env),
    requestHash: await requestHash(validation.value),
    budget,
  });
  if (claim.kind !== "new") return answerClaim(claim, env, identity, limit, day, log);

  return runAttempt(request, env, deps, clock, log, {
    identity,
    attempt: claim.attempt,
    input: validation.value,
    apiKey,
    limit,
    budget,
    rcBudget,
  });
}

/** Answer for a key that is not new: stored result, stored error or 409. Never touches any unit. */
async function answerClaim(
  claim: Exclude<Claim, { kind: "new" }>,
  env: Env,
  identity: Identity,
  limit: number,
  day: string,
  log: Record<string, unknown>,
): Promise<Response> {
  if (claim.kind === "in_progress") {
    log.outcome = "in_progress";
    throw new HttpError(409, "in_progress", IN_PROGRESS_MESSAGE);
  }
  if (claim.kind === "key_reused") {
    log.outcome = "key_reused";
    throw new HttpError(422, "idempotency_key_reused", "Esta clave ya se usó con otra foto. Envía la foto con una clave nueva.");
  }
  if (claim.kind === "replay_error") {
    log.outcome = `replay:${String(claim.error.body.error)}`;
    return json(claim.error.body, claim.error.status, { [REPLAYED_HEADER]: "true" });
  }
  log.outcome = "replay";
  const used = await quietly(() => getUsage(env.DB, identity.usageKey, day));
  const balance =
    identity.kind === "revenuecat" ? await quietly(() => poolBalance(env.DB, identity.rc.pools)) : null;
  return json(
    {
      ...claim.response,
      remainingToday: used === null ? null : Math.max(0, limit - used),
      creditsRemaining: balance?.remaining ?? null,
    },
    200,
    { [REPLAYED_HEADER]: "true" },
  );
}

interface AttemptContext {
  identity: Identity;
  attempt: Attempt;
  input: AnalyzeInput;
  apiKey: string;
  limit: number;
  budget: Budget;
  rcBudget: RcBudget;
}

async function runAttempt(
  request: Request,
  env: Env,
  deps: AnalyzeDeps,
  clock: () => number,
  log: Record<string, unknown>,
  ctx: AttemptContext,
): Promise<Response> {
  const db = env.DB;
  const { identity, attempt, limit } = ctx;
  let pools: readonly PoolSpec[] | null = identity.kind === "revenuecat" ? identity.rc.pools : null;
  /** Set once the attempt's outcome is decided (stored, or left durable for the cron). */
  let ended = false;
  /** Set once the row says `calling`: from then on the call may be billed. */
  let callStarted = false;

  /** Ends the attempt with `err` as its stored terminal error and gives back what it owes. */
  const end = async (err: HttpError, failure: Omit<AttemptFailure, "error">): Promise<HttpError> => {
    ended = true;
    const error = { status: err.status, body: errorBody(err.code, err.message, err.extra) };
    await endAttempt(db, attempt, { ...failure, error }, clock());
    return err;
  };
  /** Rejections before Claude: nothing billable happened, so the global unit goes back too. */
  const reject = (err: HttpError) => end(err, { outcome: err.code, releaseGlobal: true });
  /** This Worker lost the attempt (it was ended as stale): answer what its row says now. */
  const lost = async (): Promise<Response> => {
    ended = true;
    log.outcome = "attempt_lost";
    const answer = await quietly(() => currentAnswer(db, attempt));
    if (answer && answer.kind !== "new") return answerClaim(answer, env, identity, limit, drDayString(clock()), log);
    throw new HttpError(409, "in_progress", IN_PROGRESS_MESSAGE);
  };

  try {
    // 7. Reservations: one batch, recorded in the attempt's row.
    const globalLimit = ctx.budget === "sandbox" ? sandboxDailyPhotoLimit(env) : globalDailyPhotoLimit(env) || null;
    const plan = {
      attemptsLimit: ATTEMPTS_MULTIPLIER * limit,
      dailyLimit: limit,
      globalLimit,
      pools,
      failedCallsLimit: failedPhotosPerUser(env),
      parallelLimit: parallelPhotosPerUser(env),
      staleMs: staleAfterMs(env),
    };
    let reservation = await reserveUnits(db, attempt, plan, clock());
    if (!isOpen(reservation.status)) return await lost();
    if (reservation.attemptBlockedBy === "parallel") {
      throw await reject(new HttpError(429, "too_many_in_progress", "Ya tienes otras fotos analizándose. Espera a que terminen."));
    }
    if (reservation.attemptBlockedBy === "failures") {
      throw await reject(
        new HttpError(429, "too_many_failures", "Hoy varias fotos no se pudieron analizar. Inténtalo de nuevo mañana."),
      );
    }
    if (!reservation.attempt || !reservation.daily) {
      throw await reject(new HttpError(429, "daily_limit", DAILY_LIMIT_MESSAGE(limit), { limit }));
    }
    if (plan.globalLimit !== null && !reservation.global) {
      throw await reject(
        new HttpError(503, "service_busy", "El servicio de fotos con IA llegó a su límite de hoy. Inténtalo de nuevo mañana."),
      );
    }
    if (identity.kind === "revenuecat" && !reservation.credit) {
      const fresh = await refreshedPools(request, env, identity, clock(), deps, ctx.rcBudget, log);
      if (fresh) {
        pools = fresh;
        reservation = await reserveUnits(db, attempt, { ...plan, pools }, clock());
        if (!isOpen(reservation.status)) return await lost();
      }
      if (!reservation.credit) {
        log.credits_remaining = 0;
        throw await reject(
          new HttpError(402, "no_credits", "No te quedan fotos con IA. Compra un paquete para seguir.", { remaining: 0 }),
        );
      }
    }

    // 8. reserved → calling. Only the owner of a reserved attempt may call Claude.
    const model = env.CLAUDE_MODEL?.trim() || DEFAULT_MODEL;
    if (!(await markCalling(db, attempt, model, clock()))) return await lost();
    callStarted = true;

    let outcome: AiSuccess;
    try {
      outcome = await analyzePhoto(env, ctx.apiKey, ctx.input, deps.ai);
    } catch (err) {
      if (!(err instanceof AiError)) {
        await end(new HttpError(500, "internal_error", "Error interno del servidor."), {
          outcome: "internal_error",
          releaseGlobal: false,
          call: { model, outcome: "internal_error", stopReason: null, inputTokens: null, outputTokens: null },
        });
        throw err;
      }
      // No result, no charge: the credit goes back to its exact pool and the daily unit is given back.
      // The global cap only when nothing was billed, so it keeps bounding real spend; attempts never.
      logAi(log, err.info);
      log.outcome = `ai_error:${err.detail}`;
      log.billable = err.billable;
      if (err.status !== null) log.anthropic_status = err.status;
      throw await end(new HttpError(502, "ai_error", err.message), {
        outcome: `ai_error:${err.detail}`,
        releaseGlobal: !err.billable,
        call: callRecord(err.info, `ai_error:${err.detail}`),
      });
    }

    // 9. calling → done. No success without a stored result.
    logAi(log, outcome);
    log.items = outcome.result.items.length;
    const stored = { items: outcome.result.items, notes: outcome.result.notes };
    const saved = await storeResult(db, attempt, stored, callRecord(outcome, "ok"), clock);
    ended = true;
    if (saved === "lost") return await lost();
    if (saved === "unknown") {
      // The row stays `calling`: the same key gets the stored result if the write did land, otherwise
      // 502 ambiguous once stale (credit and daily unit given back). Never a second call.
      log.outcome = "result_not_stored";
      throw new HttpError(409, "in_progress", IN_PROGRESS_MESSAGE);
    }
    log.outcome = "ok";
    const finalPools = pools;
    const balance =
      identity.kind === "revenuecat" && finalPools ? await quietly(() => poolBalance(db, finalPools)) : null;
    const creditsRemaining = balance?.remaining ?? null;
    if (identity.kind === "revenuecat") log.credits_remaining = creditsRemaining;
    return json({ ...stored, remainingToday: Math.max(0, limit - reservation.dailyCount), creditsRemaining });
  } catch (err) {
    if (!ended) {
      // Anything unexpected after the claim still ends the attempt (stored, replayed, compensated),
      // so a retry with the same key never runs it again.
      const httpError = err instanceof HttpError ? err : new HttpError(500, "internal_error", "Error interno del servidor.");
      await end(httpError, {
        outcome: httpError.code,
        releaseGlobal: !callStarted,
        ...(callStarted
          ? { call: { model: null, outcome: "internal_error", stopReason: null, inputTokens: null, outputTokens: null } }
          : {}),
      });
    }
    throw err;
  }
}

/** calling → done, retried once. "lost": the attempt was ended by someone else; "unknown": D1 failed twice. */
async function storeResult(
  db: D1Database,
  attempt: Attempt,
  stored: Record<string, unknown>,
  call: CallRecord,
  clock: () => number,
): Promise<"stored" | "lost" | "unknown"> {
  for (let tries = 0; tries < 2; tries++) {
    try {
      return (await completeAttempt(db, attempt, stored, call, clock())) ? "stored" : "lost";
    } catch {
      // retry once
    }
  }
  console.error({ event: "analyze_photo_result_not_stored" });
  return "unknown";
}

/**
 * With no credit left and a cached lookup, re-reads RevenueCat once (bypassing the cache; limited per
 * user and per IP; within the request's RevenueCat budget) in case a pack was just bought. Returns the
 * fresh pools, or null when there is nothing new to try.
 */
async function refreshedPools(
  request: Request,
  env: Env,
  identity: Extract<Identity, { kind: "revenuecat" }>,
  now: number,
  deps: AnalyzeDeps,
  budget: RcBudget,
  log: Record<string, unknown>,
): Promise<PoolSpec[] | null> {
  if (identity.rc.fresh) return null;
  if (!(await reserveRefresh(env, identity.appUserId, now))) return null;
  log.credit_refresh = true;
  let rc;
  try {
    rc = await lookupRevenueCat(request, env, identity.appUserId, now, {
      forceRefresh: true,
      fetchImpl: deps.fetchImpl,
      budget,
    });
  } catch (err) {
    // Per-IP lookup limit reached: answer with what we know (no credits).
    if (err instanceof HttpError && err.status === 429) return null;
    throw err;
  }
  const spend = spendablePools(rc.pools);
  // Only the pools of the budget this attempt runs on (its global unit is already on that budget).
  if (spend.budget !== identity.budget && spend.pools.length > 0) return null;
  if (!allowsPhotos(rc.tier) && spend.pools.length === 0) {
    throw new HttpError(401, "not_entitled", "Te quedaste sin fotos con IA. Macros Avanzada incluye 10, y puedes comprar un paquete de fotos.");
  }
  return spend.pools;
}
