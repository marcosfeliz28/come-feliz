/**
 * Scheduled work (cron triggers in wrangler.jsonc):
 *   - every run: reconcile analyze-photo attempts — end stale open attempts and complete compensations
 *     that are still owed (lib/idempotency.ts);
 *   - the daily trigger (any cron other than RECONCILE_CRON): also delete old rows (lib/usage.ts).
 */
import type { Env } from "../env";
import { reconcileAttempts, staleAfterMs } from "./idempotency";
import { cleanup } from "./usage";

/** The frequent trigger: reconciliation only. */
export const RECONCILE_CRON = "*/10 * * * *";

export async function runScheduled(env: Env, cron: string, now: number = Date.now()): Promise<void> {
  let failure: unknown = null;
  try {
    const result = await reconcileAttempts(env.DB, now, { staleMs: staleAfterMs(env) });
    // Counts only (never ids).
    if (result.abandoned + result.settled + result.errors > 0) console.log({ event: "reconcile_attempts", ...result });
  } catch (err) {
    failure = err;
  }
  if (cron !== RECONCILE_CRON) {
    try {
      await cleanup(env.DB, now);
    } catch (err) {
      failure ??= err;
    }
  }
  if (failure) throw failure;
}
