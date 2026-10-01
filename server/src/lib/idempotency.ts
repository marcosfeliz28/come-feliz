/**
 * Durable, owner-checked state machine for POST /v1/analyze-photo (table `ai_requests`: one row per
 * usage key + Idempotency-Key). Nothing about money lives only in the Worker's memory:
 *   - every unit an attempt takes is recorded in its row in the same D1 batch (one transaction) that
 *     takes it;
 *   - every transition is a conditional UPDATE on the row's `attempt_id` (owner/generation token) and
 *     `status`, so an old Worker can never complete, fail or release an attempt it no longer owns.
 *
 *   claim ─▶ pending ─reserveUnits─▶ reserved ─markCalling─▶ calling ─completeAttempt─▶ done   (200, replayed)
 *              │                        │                       │
 *              └──────── failAttempt ───┴────── failAttempt ────┴──▶ failed                   (error, replayed)
 *   Stale open row (a request with the same key, or the reconciliation cron) — abandonAttempt:
 *     pending / reserved ─▶ failed, outcome "interrupted" (Claude was never called)          (502 ambiguous)
 *     calling            ─▶ ambiguous (the call may have been billed; its outcome was lost)  (502 ambiguous)
 *
 * The same key again: done → the stored 200; failed / ambiguous → the stored error; pending / reserved /
 * calling → 409 in_progress while fresh, then the stale rule above. Nothing ever runs twice for a key.
 *
 * Units (columns attempt_unit, daily_unit, global_unit, credit_unit, with `day` and `pool_key`):
 *   0 none · -1 being taken (never visible outside its batch) · 1 held · 2 release owed · 3 released.
 * The held units of a done attempt are spent. Ending an attempt without a result marks, in the same
 * statement, what it owes back — daily unit and credit always, the global unit only when nothing
 * billable happened, attempts never — and sets `release_pending`. `settleAttempt` then gives each owed
 * unit back exactly once (guarded by the row, in one batch) to the day and pool recorded in the row; if
 * it fails, `reconcileAttempts` (cron) retries it.
 *
 * Budgets (D-2): each row records its `budget` ('production' or 'sandbox'); its global unit is taken from
 * and given back to that budget's counter (`global` or `global:sandbox`), and its call's cost row carries it.
 *
 * Per-user gates (D-3), checked atomically with the attempt unit in `reserveUnits`:
 *   - attempts per day (attempt_unit, never released);
 *   - calls that may have been billed without giving a result (`billed_failure`, set when the attempt ends;
 *     never cleared by the release that gives the user's credit back);
 *   - attempts in progress at once (reserved / calling and not stale).
 * Giving back a credit never deletes the attempt, its attempt unit, its failure mark or its call's cost row.
 *
 * Relies on D1 `batch()` running its statements in order as one transaction, serialized with every other
 * query of the database (D1 documentation). No statement depends on `changes()`.
 */
import type { Env } from "../env";
import { claudeTimeoutMs, revenueCatTimeoutMs } from "../env";
import { estimateCostMicroUsd } from "../ai/pricing";
import { type Budget, type PoolSpec, upsertPoolsStatement } from "./credits";
import { errorBody } from "./http";

export const IDEMPOTENCY_KEY_RE = /^[A-Za-z0-9-]{8,64}$/;
/** usage_key of the service-wide daily counter. */
export const GLOBAL_USAGE_KEY = "global";
/** usage_key of the sandbox budget's daily counter (D-2). */
export const SANDBOX_USAGE_KEY = "global:sandbox";

export function globalKeyOf(budget: Budget): string {
  return budget === "sandbox" ? SANDBOX_USAGE_KEY : GLOBAL_USAGE_KEY;
}
/** The global counter of a row's budget, as SQL evaluated on that `ai_requests` row. */
const GLOBAL_KEY_SQL = `(CASE ai_requests.budget WHEN 'sandbox' THEN '${SANDBOX_USAGE_KEY}' ELSE '${GLOBAL_USAGE_KEY}' END)`;
/** Added to the RevenueCat budget and the Claude timeout before an open attempt counts as stale. */
export const STALE_MARGIN_MS = 30_000;

/** How long an open attempt (pending / reserved / calling) may go without a transition before it is stale. */
export function staleAfterMs(env: Pick<Env, "CLAUDE_TIMEOUT_MS" | "RC_TIMEOUT_MS">): number {
  return claudeTimeoutMs(env) + revenueCatTimeoutMs(env) + STALE_MARGIN_MS;
}

export type RequestStatus = "pending" | "reserved" | "calling" | "done" | "failed" | "ambiguous";
const OPEN_SQL = "'pending', 'reserved', 'calling'";

export function isOpen(status: string): boolean {
  return status === "pending" || status === "reserved" || status === "calling";
}

/** One attempt: the row's key plus its owner token. */
export interface Attempt {
  usageKey: string;
  idemKey: string;
  attemptId: string;
}

/** Terminal error stored for replay: HTTP status and the JSON body (`{ error, message?, ...extra }`). */
export interface StoredError {
  status: number;
  body: Record<string, unknown>;
}

export const AMBIGUOUS_MESSAGE =
  "No pudimos confirmar el resultado de este análisis y no se descontó ningún crédito. Vuelve a intentarlo: se hará un análisis nuevo.";
/** Answer for an attempt that ended without a stored outcome (stale). The client must use a NEW key. */
export const AMBIGUOUS_ERROR: StoredError = { status: 502, body: errorBody("ambiguous", AMBIGUOUS_MESSAGE) };
/** Rows written before migration 0006 have no stored error. */
const LEGACY_FAILED_ERROR: StoredError = {
  status: 502,
  body: errorBody("ai_error", "No pudimos analizar la foto en este momento. Inténtalo de nuevo en unos minutos."),
};

export function newAttemptId(): string {
  return crypto.randomUUID();
}

// Every statement below binds ?1 usage_key, ?2 idem_key, ?3 attempt_id first.
const OWNER = "usage_key = ?1 AND idem_key = ?2 AND attempt_id = ?3";

function own(stmt: D1PreparedStatement, attempt: Attempt, ...rest: unknown[]): D1PreparedStatement {
  return stmt.bind(attempt.usageKey, attempt.idemKey, attempt.attemptId, ...rest);
}

function returned(result: D1Result | undefined): boolean {
  return (result?.results?.length ?? 0) > 0;
}

function logEvent(event: string, extra: Record<string, unknown> = {}): void {
  // Never ids or keys: only what happened.
  console.error({ event, ...extra });
}

// ---------------------------------------------------------------------------------------------
// Claim and replay

export type Claim =
  | { kind: "new"; attempt: Attempt }
  | { kind: "replay"; response: Record<string, unknown> }
  | { kind: "replay_error"; error: StoredError }
  | { kind: "in_progress" }
  /** The key was already used for a request with other content (another photo or language). */
  | { kind: "key_reused" };

interface Row {
  attempt_id: string;
  status: RequestStatus;
  response: string | null;
  error_status: number | null;
  error_body: string | null;
  updated_at: number;
  request_hash: string | null;
}

function parseObject(text: string | null): Record<string, unknown> | null {
  if (!text) return null;
  try {
    const value: unknown = JSON.parse(text);
    return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

async function readRow(db: D1Database, usageKey: string, idemKey: string): Promise<Row | null> {
  return db
    .prepare(
      "SELECT attempt_id, status, response, error_status, error_body, updated_at, request_hash FROM ai_requests WHERE usage_key = ? AND idem_key = ?",
    )
    .bind(usageKey, idemKey)
    .first<Row>();
}

/** What a finished row answers (null while it is still open). */
function finalClaim(row: Row): Claim | null {
  if (row.status === "done") {
    const response = parseObject(row.response);
    return response ? { kind: "replay", response } : { kind: "replay_error", error: AMBIGUOUS_ERROR };
  }
  if (row.status === "failed" || row.status === "ambiguous") {
    const body = parseObject(row.error_body);
    return { kind: "replay_error", error: body && row.error_status ? { status: row.error_status, body } : LEGACY_FAILED_ERROR };
  }
  return null;
}

/** Hash of what makes a photo request the same request (photo, media type, language). */
export async function requestHash(input: { image: string; mediaType: string; locale: string }): Promise<string> {
  const text = `${input.mediaType}\n${input.locale}\n${input.image}`;
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  return Array.from(digest, (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Claims (usage key, Idempotency-Key). A new key gets a `pending` row owned by a fresh attempt id;
 * an existing one is answered from its row and is never processed again (a stale open row is ended
 * first: see `abandonAttempt`). With `requestHash`, an existing key sent with other content is
 * refused (`key_reused`) instead of answering with the first request's result.
 */
export async function claimRequest(
  db: D1Database,
  usageKey: string,
  idemKey: string,
  now: number,
  opts: { day: string; staleMs: number; requestHash?: string; budget?: Budget },
): Promise<Claim> {
  for (let tries = 0; tries < 3; tries++) {
    const attempt: Attempt = { usageKey, idemKey, attemptId: newAttemptId() };
    const inserted = await own(
      db.prepare(
        `INSERT INTO ai_requests (usage_key, idem_key, attempt_id, status, day, created_at, updated_at, request_hash, budget)
         VALUES (?1, ?2, ?3, 'pending', ?4, ?5, ?5, ?6, ?7)
         ON CONFLICT(usage_key, idem_key) DO NOTHING
         RETURNING attempt_id`,
      ),
      attempt,
      opts.day,
      now,
      opts.requestHash ?? null,
      opts.budget ?? "production",
    ).first<{ attempt_id: string }>();
    if (inserted) return { kind: "new", attempt };

    const row = await readRow(db, usageKey, idemKey);
    if (!row) continue; // deleted in between: try inserting again
    // Rows from before request hashes (NULL) are answered as before.
    if (opts.requestHash && row.request_hash && row.request_hash !== opts.requestHash) return { kind: "key_reused" };
    const final = finalClaim(row);
    if (final) return final;
    if (now - row.updated_at < opts.staleMs) return { kind: "in_progress" };

    const stale: Attempt = { usageKey, idemKey, attemptId: row.attempt_id };
    if (await abandonAttempt(db, stale, row.status, row.updated_at, now)) {
      await settleQuietly(db, stale, now);
      return { kind: "replay_error", error: AMBIGUOUS_ERROR };
    }
    // Someone else moved the row first: read it again.
  }
  return { kind: "in_progress" };
}

/** How the row of `attempt` answers now (after this Worker lost it). */
export async function currentAnswer(db: D1Database, attempt: Attempt): Promise<Claim> {
  const row = await readRow(db, attempt.usageKey, attempt.idemKey);
  return (row && finalClaim(row)) ?? { kind: "in_progress" };
}

// ---------------------------------------------------------------------------------------------
// Reservations

export interface ReservationPlan {
  /** Attempts per user and day (`attempts:<usage key>`); never released. */
  attemptsLimit: number;
  /** Per-user daily cap (`<usage key>`). */
  dailyLimit: number;
  /** Daily cap of the attempt's budget (`global` or `global:sandbox`); null = no cap. */
  globalLimit: number | null;
  /** The user's credit pools, or null when no credit is needed (legacy coach codes). */
  pools: readonly PoolSpec[] | null;
  /** D-3: calls per user and day that may have been billed without a result (then no new attempt). */
  failedCallsLimit?: number;
  /** D-3: attempts of this user reserved or calling at once (not counting stale ones). */
  parallelLimit?: number;
  /** Open attempts older than this don't count as in progress (they are ended as stale). */
  staleMs?: number;
}

export interface Reservation {
  /** Row status after the batch: `reserved` when everything needed is held. */
  status: RequestStatus;
  attempt: boolean;
  /** Why the attempt unit was not taken (null when it was). */
  attemptBlockedBy: "parallel" | "failures" | "attempts" | null;
  daily: boolean;
  global: boolean;
  credit: boolean;
  poolKey: string | null;
  /** The user's daily counter after the reservation. */
  dailyCount: number;
}

/**
 * Takes, in one batch (transaction), every unit of `plan` that the attempt does not hold yet, in this
 * order: attempts → daily → global → credit (each only if the previous one is held), and moves the row
 * to `reserved` when all are held. Each unit is written to the row in the same transaction as the
 * counter it takes. Safe to run again (e.g. with refreshed pools): held units are never taken twice.
 * The attempt unit is also refused while the user has `parallelLimit` attempts in progress or
 * `failedCallsLimit` billed failures today (D-3); both checks run inside the same transaction.
 */
export async function reserveUnits(
  db: D1Database,
  attempt: Attempt,
  plan: ReservationPlan,
  now: number,
): Promise<Reservation> {
  const stmts: D1PreparedStatement[] = [];
  const failedLimit = plan.failedCallsLimit ?? Number.MAX_SAFE_INTEGER;
  const parallelLimit = plan.parallelLimit ?? Number.MAX_SAFE_INTEGER;
  const openSince = now - (plan.staleMs ?? 0);
  // Billed failures today and attempts in progress of this user (other rows: this one is still pending).
  const failuresSql = `(SELECT COUNT(*) FROM ai_requests f WHERE f.usage_key = ?1 AND f.day = ai_requests.day AND f.billed_failure = 1)`;
  const parallelSql = (since: string) =>
    `(SELECT COUNT(*) FROM ai_requests p WHERE p.usage_key = ?1 AND p.status IN ('reserved', 'calling') AND p.updated_at >= ${since})`;
  // col/requires/keySql are fixed SQL fragments (never user input); `extra` binds ?7… used by `requires`.
  // keySql: the counter's key, ?4 (bound) or an expression on the row (the global counter of its budget).
  const counter = (col: string, counterKey: string, limit: number, requires: string, keySql = "?4", extra: unknown[] = []) => [
    own(
      db.prepare(
        `UPDATE ai_requests SET ${col} = -1, updated_at = ?6
         WHERE ${OWNER} AND status = 'pending' AND ${col} = 0 AND ${requires}
           AND COALESCE((SELECT count FROM usage WHERE usage_key = ${keySql} AND day = ai_requests.day), 0) < ?5`,
      ),
      attempt,
      counterKey,
      limit,
      now,
      ...extra,
    ),
    own(
      db.prepare(
        `INSERT INTO usage (usage_key, day, count)
         SELECT ${keySql}, day, 1 FROM ai_requests WHERE ${OWNER} AND ${col} = -1
         ON CONFLICT(usage_key, day) DO UPDATE SET count = count + 1`,
      ),
      attempt,
      ...(keySql === "?4" ? [counterKey] : []),
    ),
    own(db.prepare(`UPDATE ai_requests SET ${col} = 1 WHERE ${OWNER} AND ${col} = -1`), attempt),
  ];

  stmts.push(
    ...counter("attempt_unit", `attempts:${attempt.usageKey}`, plan.attemptsLimit, `${failuresSql} < ?7 AND ${parallelSql("?8")} < ?9`, "?4", [
      failedLimit,
      openSince,
      parallelLimit,
    ]),
  );
  stmts.push(...counter("daily_unit", attempt.usageKey, plan.dailyLimit, "attempt_unit = 1"));
  const useGlobal = plan.globalLimit !== null;
  // The row's own budget decides the global counter, so a release goes back to the same one.
  if (useGlobal) stmts.push(...counter("global_unit", "", plan.globalLimit ?? 0, "daily_unit = 1", GLOBAL_KEY_SQL));
  const countersHeld = `attempt_unit = 1 AND daily_unit = 1${useGlobal ? " AND global_unit = 1" : ""}`;

  if (plan.pools) {
    const upsert = upsertPoolsStatement(db, plan.pools, now);
    if (upsert) stmts.push(upsert);
    // Oldest pool with credit left; the pool is written to the row before its counter moves.
    const available = "FROM credit_pools WHERE pool_key IN (SELECT value FROM json_each(?4)) AND used < granted";
    stmts.push(
      own(
        db.prepare(
          `UPDATE ai_requests SET credit_unit = -1, updated_at = ?5,
             pool_key = (SELECT pool_key ${available} ORDER BY purchased_at, pool_key LIMIT 1)
           WHERE ${OWNER} AND status = 'pending' AND credit_unit = 0 AND ${countersHeld}
             AND EXISTS (SELECT 1 ${available})`,
        ),
        attempt,
        JSON.stringify(plan.pools.map((p) => p.key)),
        now,
      ),
      own(
        db.prepare(
          `UPDATE credit_pools SET used = used + 1, updated_at = ?4
           WHERE used < granted AND pool_key = (SELECT pool_key FROM ai_requests WHERE ${OWNER} AND credit_unit = -1)`,
        ),
        attempt,
        now,
      ),
      own(db.prepare(`UPDATE ai_requests SET credit_unit = 1 WHERE ${OWNER} AND credit_unit = -1`), attempt),
    );
  }

  stmts.push(
    own(
      db.prepare(
        `UPDATE ai_requests SET status = 'reserved', updated_at = ?4
         WHERE ${OWNER} AND status = 'pending' AND ${countersHeld}${plan.pools ? " AND credit_unit = 1" : ""}`,
      ),
      attempt,
      now,
    ),
    own(
      db.prepare(
        `SELECT status, attempt_unit, daily_unit, global_unit, credit_unit, pool_key,
           (SELECT count FROM usage WHERE usage_key = ai_requests.usage_key AND day = ai_requests.day) AS daily_count,
           ${failuresSql} >= ?4 AS failures_full, ${parallelSql("?6")} >= ?5 AS parallel_full
         FROM ai_requests WHERE ${OWNER}`,
      ),
      attempt,
      failedLimit,
      parallelLimit,
      openSince,
    ),
  );

  const results = await db.batch(stmts);
  const row = results[results.length - 1]?.results?.[0] as
    | {
        status: RequestStatus;
        attempt_unit: number;
        daily_unit: number;
        global_unit: number;
        credit_unit: number;
        pool_key: string | null;
        daily_count: number | null;
        failures_full: number;
        parallel_full: number;
      }
    | undefined;
  if (!row) {
    return { status: "failed", attempt: false, attemptBlockedBy: null, daily: false, global: false, credit: false, poolKey: null, dailyCount: 0 };
  }
  const attemptHeld = row.attempt_unit === 1;
  return {
    status: row.status,
    attempt: attemptHeld,
    attemptBlockedBy: attemptHeld ? null : row.parallel_full ? "parallel" : row.failures_full ? "failures" : "attempts",
    daily: row.daily_unit === 1,
    global: row.global_unit === 1,
    credit: row.credit_unit === 1,
    poolKey: row.credit_unit === 1 ? row.pool_key : null,
    dailyCount: row.daily_count ?? 0,
  };
}

// ---------------------------------------------------------------------------------------------
// The external call

/** What one Claude call produced, for `ai_calls` (never the photo, the prompt or any id). */
export interface CallRecord {
  model: string | null;
  /** "ok", "ai_error:<detail>" or "internal_error". */
  outcome: string;
  stopReason: string | null;
  inputTokens: number | null;
  outputTokens: number | null;
}

/** Fills the call's telemetry row once (a row marked "lost" by the cron may still get the real numbers). */
function finishCallStatement(db: D1Database, attemptId: string, call: CallRecord, now: number): D1PreparedStatement {
  return db
    .prepare(
      `UPDATE ai_calls SET model = COALESCE(?2, model), outcome = ?3, stop_reason = ?4, input_tokens = ?5,
         output_tokens = ?6, cost_micro_usd = ?7, finished_at = ?8
       WHERE attempt_id = ?1 AND (finished_at IS NULL OR outcome = 'lost')`,
    )
    .bind(
      attemptId,
      call.model,
      call.outcome,
      call.stopReason,
      call.inputTokens,
      call.outputTokens,
      estimateCostMicroUsd(call.model, call.inputTokens, call.outputTokens),
      now,
    );
}

/**
 * reserved → calling, and opens the call's telemetry row, in one batch. Must succeed before Claude is
 * called: false means this Worker no longer owns a `reserved` attempt and must not call.
 */
export async function markCalling(db: D1Database, attempt: Attempt, model: string, now: number): Promise<boolean> {
  const [moved] = await db.batch([
    own(
      db.prepare(
        `UPDATE ai_requests SET status = 'calling', call_started_at = ?4, updated_at = ?4
         WHERE ${OWNER} AND status = 'reserved' RETURNING status`,
      ),
      attempt,
      now,
    ),
    own(
      db.prepare(
        `INSERT INTO ai_calls (attempt_id, model, started_at, budget)
         SELECT ?3, ?4, ?5, budget FROM ai_requests WHERE ${OWNER} AND status = 'calling'
         ON CONFLICT(attempt_id) DO NOTHING`,
      ),
      attempt,
      model,
      now,
    ),
  ]);
  return returned(moved);
}

/**
 * calling → done with the result (the held credit and daily unit are now spent) and the call's
 * telemetry, in one batch. False when this Worker no longer owns a `calling` attempt (it was ended as
 * stale): the result must then not be delivered.
 */
export async function completeAttempt(
  db: D1Database,
  attempt: Attempt,
  response: Record<string, unknown>,
  call: CallRecord,
  now: number,
): Promise<boolean> {
  const [done] = await db.batch([
    own(
      db.prepare(
        `UPDATE ai_requests SET status = 'done', response = ?4, outcome = 'ok', model = ?5, input_tokens = ?6,
           output_tokens = ?7, updated_at = ?8
         WHERE ${OWNER} AND status = 'calling' RETURNING status`,
      ),
      attempt,
      JSON.stringify(response),
      call.model,
      call.inputTokens,
      call.outputTokens,
      now,
    ),
    finishCallStatement(db, attempt.attemptId, call, now),
  ]);
  if (returned(done)) return true;
  // An earlier write may have committed without its answer arriving.
  const row = await readRow(db, attempt.usageKey, attempt.idemKey);
  return row?.attempt_id === attempt.attemptId && row.status === "done";
}

// ---------------------------------------------------------------------------------------------
// Ending without a result, and compensation

export interface AttemptFailure {
  /** Stored and replayed for the same key. */
  error: StoredError;
  /** For ai_requests.outcome: the error code, or "ai_error:<detail>". */
  outcome: string;
  /** Give the global unit back too (only when nothing billable happened). */
  releaseGlobal: boolean;
  /** The Claude call, when one was made; without it the call never started. */
  call?: CallRecord;
}

/** The call may have been billed and gave no result: counts toward the user's failure gate (D-3). */
const billedFailure = (failure: AttemptFailure) => failure.call !== undefined && !failure.releaseGlobal;

/**
 * Owner-checked: any open status → failed, storing the error and marking what is owed (daily unit and
 * credit always, global only with `releaseGlobal`) in the same statement. Returns false when this
 * Worker does not own an open attempt any more.
 */
export async function failAttempt(db: D1Database, attempt: Attempt, failure: AttemptFailure, now: number): Promise<boolean> {
  const stmts = [
    own(
      db.prepare(
        `UPDATE ai_requests SET status = 'failed',
           daily_unit = CASE daily_unit WHEN 1 THEN 2 ELSE daily_unit END,
           credit_unit = CASE credit_unit WHEN 1 THEN 2 ELSE credit_unit END,
           global_unit = CASE WHEN global_unit = 1 AND ?4 = 1 THEN 2 ELSE global_unit END,
           release_pending = CASE WHEN daily_unit = 1 OR credit_unit = 1 OR (global_unit = 1 AND ?4 = 1) THEN 1
                                  ELSE release_pending END,
           error_status = ?5, error_body = ?6, outcome = ?7, model = COALESCE(?8, model),
           input_tokens = ?9, output_tokens = ?10, updated_at = ?11, billed_failure = ?12
         WHERE ${OWNER} AND status IN (${OPEN_SQL}) RETURNING status`,
      ),
      attempt,
      failure.releaseGlobal ? 1 : 0,
      failure.error.status,
      JSON.stringify(failure.error.body),
      failure.outcome,
      failure.call?.model ?? null,
      failure.call?.inputTokens ?? null,
      failure.call?.outputTokens ?? null,
      now,
      billedFailure(failure) ? 1 : 0,
    ),
    failure.call
      ? finishCallStatement(db, attempt.attemptId, failure.call, now)
      : // Claude was never called: drop the telemetry row markCalling may have opened.
        db.prepare("DELETE FROM ai_calls WHERE attempt_id = ? AND finished_at IS NULL").bind(attempt.attemptId),
  ];
  const [moved] = await db.batch(stmts);
  if (returned(moved)) return true;
  const row = await readRow(db, attempt.usageKey, attempt.idemKey);
  return row?.attempt_id === attempt.attemptId && row.status === "failed";
}

/**
 * Ends a stale open attempt that nobody may finish any more (compare-and-swap on status and
 * updated_at, so a transition by the owner in between wins). `calling` → ambiguous: the call may have
 * been billed, so the global unit is kept; the credit and the daily unit are owed back because the
 * user got nothing. `pending` / `reserved` → failed ("interrupted"): Claude was never called, so the
 * global unit is owed back too. Both answer 502 ambiguous for the key.
 */
export async function abandonAttempt(
  db: D1Database,
  attempt: Attempt,
  expectedStatus: RequestStatus,
  expectedUpdatedAt: number,
  now: number,
): Promise<boolean> {
  const [moved] = await db.batch([
    own(
      db.prepare(
        `UPDATE ai_requests SET
           status = CASE status WHEN 'calling' THEN 'ambiguous' ELSE 'failed' END,
           outcome = CASE status WHEN 'calling' THEN 'ambiguous' ELSE 'interrupted' END,
           daily_unit = CASE daily_unit WHEN 1 THEN 2 ELSE daily_unit END,
           credit_unit = CASE credit_unit WHEN 1 THEN 2 ELSE credit_unit END,
           global_unit = CASE WHEN global_unit = 1 AND status <> 'calling' THEN 2 ELSE global_unit END,
           release_pending = CASE WHEN daily_unit = 1 OR credit_unit = 1 OR (global_unit = 1 AND status <> 'calling')
                                  THEN 1 ELSE release_pending END,
           billed_failure = CASE status WHEN 'calling' THEN 1 ELSE billed_failure END,
           error_status = ?6, error_body = ?7, updated_at = ?8
         WHERE ${OWNER} AND status = ?4 AND updated_at = ?5 AND status IN (${OPEN_SQL})
         RETURNING status`,
      ),
      attempt,
      expectedStatus,
      expectedUpdatedAt,
      AMBIGUOUS_ERROR.status,
      JSON.stringify(AMBIGUOUS_ERROR.body),
      now,
    ),
    own(
      db.prepare(
        `UPDATE ai_calls SET outcome = 'lost', finished_at = ?4
         WHERE attempt_id = ?3 AND finished_at IS NULL
           AND EXISTS (SELECT 1 FROM ai_requests WHERE ${OWNER} AND status = 'ambiguous')`,
      ),
      attempt,
      now,
    ),
  ]);
  return returned(moved);
}

/**
 * Gives back, exactly once, every unit the attempt owes (release_pending = 1): the daily unit to the
 * user's counter of the row's day, the global unit to the global counter of that day, the credit to
 * the row's pool_key. One batch: all or nothing. Returns true when this call did the release.
 */
export async function settleAttempt(db: D1Database, attempt: Attempt, now: number): Promise<boolean> {
  const owed = (col: string, what: string) =>
    `(SELECT ${what} FROM ai_requests WHERE ${OWNER} AND release_pending = 1 AND ${col} = 2)`;
  const results = await db.batch([
    own(
      db.prepare(`UPDATE usage SET count = count - 1 WHERE usage_key = ?1 AND count > 0 AND day = ${owed("daily_unit", "day")}`),
      attempt,
    ),
    // Back to the global counter of the row's budget.
    own(
      db.prepare(
        `UPDATE usage SET count = count - 1
         WHERE count > 0 AND (usage_key, day) = ${owed("global_unit", `${GLOBAL_KEY_SQL}, day`)}`,
      ),
      attempt,
    ),
    own(
      db.prepare(
        `UPDATE credit_pools SET used = used - 1, updated_at = ?4
         WHERE used > 0 AND pool_key = ${owed("credit_unit", "pool_key")}`,
      ),
      attempt,
      now,
    ),
    own(
      db.prepare(
        `UPDATE ai_requests SET
           daily_unit = CASE daily_unit WHEN 2 THEN 3 ELSE daily_unit END,
           global_unit = CASE global_unit WHEN 2 THEN 3 ELSE global_unit END,
           credit_unit = CASE credit_unit WHEN 2 THEN 3 ELSE credit_unit END,
           release_pending = 0
         WHERE ${OWNER} AND release_pending = 1 RETURNING release_pending`,
      ),
      attempt,
    ),
  ]);
  return returned(results[3]);
}

/** settleAttempt, logging instead of throwing: the durable marker stays for the cron. */
export async function settleQuietly(db: D1Database, attempt: Attempt, now: number): Promise<void> {
  try {
    await settleAttempt(db, attempt, now);
  } catch {
    logEvent("attempt_release_deferred");
  }
}

/**
 * failAttempt (retried once) then settleAttempt. Never throws.
 *   "ended"      the error is stored and the compensation done (or left to the cron);
 *   "not_open"   this Worker no longer owns an open attempt (someone else ended it);
 *   "unrecorded" D1 did not take the write: the row stays open and the cron ends it when stale.
 */
export async function endAttempt(
  db: D1Database,
  attempt: Attempt,
  failure: AttemptFailure,
  now: number,
): Promise<"ended" | "not_open" | "unrecorded"> {
  let marked: boolean | null = null;
  for (let tries = 0; tries < 2 && marked === null; tries++) {
    try {
      marked = await failAttempt(db, attempt, failure, now);
    } catch {
      // retry once
    }
  }
  if (marked === null) {
    logEvent("attempt_end_unrecorded");
    return "unrecorded";
  }
  if (!marked) return "not_open";
  await settleQuietly(db, attempt, now);
  return "ended";
}

// ---------------------------------------------------------------------------------------------
// Reconciliation (cron)

export interface ReconcileResult {
  /** Stale open attempts ended (failed "interrupted" or ambiguous). */
  abandoned: number;
  /** Owed compensations completed. */
  settled: number;
  /** Rows that failed again (retried on the next run). */
  errors: number;
}

/**
 * Ends stale open attempts and completes owed compensations. Idempotent: every step is guarded by the
 * row, so running it twice (or concurrently with requests) never releases a unit twice.
 */
export async function reconcileAttempts(
  db: D1Database,
  now: number,
  opts: { staleMs: number; limit?: number },
): Promise<ReconcileResult> {
  const limit = opts.limit ?? 200;
  const result: ReconcileResult = { abandoned: 0, settled: 0, errors: 0 };

  const stale = await db
    .prepare(
      `SELECT usage_key, idem_key, attempt_id, status, updated_at FROM ai_requests
       WHERE status IN (${OPEN_SQL}) AND updated_at < ?1 ORDER BY updated_at LIMIT ?2`,
    )
    .bind(now - opts.staleMs, limit)
    .all<{ usage_key: string; idem_key: string; attempt_id: string; status: RequestStatus; updated_at: number }>();
  for (const row of stale.results) {
    const attempt = { usageKey: row.usage_key, idemKey: row.idem_key, attemptId: row.attempt_id };
    try {
      if (await abandonAttempt(db, attempt, row.status, row.updated_at, now)) result.abandoned++;
    } catch {
      result.errors++;
    }
  }

  const owed = await db
    .prepare("SELECT usage_key, idem_key, attempt_id FROM ai_requests WHERE release_pending = 1 ORDER BY updated_at LIMIT ?1")
    .bind(limit)
    .all<{ usage_key: string; idem_key: string; attempt_id: string }>();
  for (const row of owed.results) {
    try {
      if (await settleAttempt(db, { usageKey: row.usage_key, idemKey: row.idem_key, attemptId: row.attempt_id }, now)) {
        result.settled++;
      }
    } catch {
      result.errors++;
    }
  }
  return result;
}
