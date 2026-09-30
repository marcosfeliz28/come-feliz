/**
 * Idempotent analyze-photo requests (table `ai_requests`, one row per usage key + idempotency key).
 *
 *   new row            → the caller does the work, then calls markDone / markFailed
 *   'done'             → replay the stored response (no quota, no AI call)
 *   'pending' < 3 min  → another request with the same key is running → 409 in_progress
 *   'failed' / stale   → taken over atomically (compare-and-swap) and processed again
 */

export const IN_PROGRESS_TTL_MS = 3 * 60 * 1000;
export const IDEMPOTENCY_KEY_RE = /^[A-Za-z0-9-]{8,64}$/;

export type Claim =
  | { kind: "new" }
  | { kind: "replay"; response: Record<string, unknown> }
  | { kind: "in_progress" };

export interface TokenUsage {
  inputTokens: number | null;
  outputTokens: number | null;
}

interface Row {
  status: "pending" | "done" | "failed";
  response: string | null;
  updated_at: number;
}

function parseStored(text: string | null): Record<string, unknown> | null {
  if (!text) return null;
  try {
    const value: unknown = JSON.parse(text);
    return typeof value === "object" && value !== null && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

async function readRow(db: D1Database, usageKey: string, idemKey: string): Promise<Row | null> {
  return db
    .prepare("SELECT status, response, updated_at FROM ai_requests WHERE usage_key = ? AND idem_key = ?")
    .bind(usageKey, idemKey)
    .first<Row>();
}

export async function claimRequest(
  db: D1Database,
  usageKey: string,
  idemKey: string,
  now: number = Date.now(),
): Promise<Claim> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const inserted = await db
      .prepare(
        `INSERT INTO ai_requests (usage_key, idem_key, status, created_at, updated_at)
         VALUES (?1, ?2, 'pending', ?3, ?3)
         ON CONFLICT(usage_key, idem_key) DO NOTHING`,
      )
      .bind(usageKey, idemKey, now)
      .run();
    if ((inserted.meta.changes ?? 0) > 0) return { kind: "new" };

    const row = await readRow(db, usageKey, idemKey);
    if (!row) continue; // deleted in between (cron): try inserting again

    if (row.status === "done") {
      const response = parseStored(row.response);
      if (response) return { kind: "replay", response };
    } else if (row.status === "pending" && now - row.updated_at < IN_PROGRESS_TTL_MS) {
      return { kind: "in_progress" };
    }

    // failed, stale pending or unreadable result: take it over if nobody else did first.
    const taken = await db
      .prepare(
        `UPDATE ai_requests SET status = 'pending', response = NULL, outcome = NULL, updated_at = ?3
         WHERE usage_key = ?1 AND idem_key = ?2 AND status = ?4 AND updated_at = ?5`,
      )
      .bind(usageKey, idemKey, now, row.status, row.updated_at)
      .run();
    if ((taken.meta.changes ?? 0) > 0) return { kind: "new" };
  }
  return { kind: "in_progress" };
}

/** What is stored about one request for telemetry (never the photo). */
export interface RequestRecord {
  model: string | null;
  usage: TokenUsage;
  /** "ok", "ai_error:<detail>" or the error code of a request that never reached Claude. */
  outcome: string;
}

export async function markDone(
  db: D1Database,
  usageKey: string,
  idemKey: string,
  response: Record<string, unknown>,
  record: RequestRecord,
  now: number = Date.now(),
  /** Pool the credit came from (null for legacy coach codes). */
  poolKey: string | null = null,
): Promise<void> {
  await db
    .prepare(
      `UPDATE ai_requests SET status = 'done', response = ?3, model = ?4, input_tokens = ?5, output_tokens = ?6,
         outcome = ?7, updated_at = ?8, pool_key = ?9
       WHERE usage_key = ?1 AND idem_key = ?2`,
    )
    .bind(
      usageKey,
      idemKey,
      JSON.stringify(response),
      record.model,
      record.usage.inputTokens,
      record.usage.outputTokens,
      record.outcome,
      now,
      poolKey,
    )
    .run();
}

/** Failed requests keep no credit (it is always given back), so their pool_key is cleared. */
export async function markFailed(
  db: D1Database,
  usageKey: string,
  idemKey: string,
  record: RequestRecord,
  now: number = Date.now(),
): Promise<void> {
  await db
    .prepare(
      `UPDATE ai_requests SET status = 'failed', model = COALESCE(?3, model), input_tokens = ?4, output_tokens = ?5,
         outcome = ?6, updated_at = ?7, pool_key = NULL
       WHERE usage_key = ?1 AND idem_key = ?2`,
    )
    .bind(usageKey, idemKey, record.model, record.usage.inputTokens, record.usage.outputTokens, record.outcome, now)
    .run();
}
