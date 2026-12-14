/**
 * Scheduled work (cron triggers in wrangler.jsonc):
 *   - every run: reconcile analyze-photo attempts — end stale open attempts and complete compensations
 *     that are still owed (lib/idempotency.ts);
 *   - the daily trigger (any cron other than RECONCILE_CRON): also delete old rows (lib/usage.ts), then back up
 *     the database to R2 (lib/backup.ts). The backup runs last and can never make the rest fail.
 */
import type { Env } from "../env";
import { type AlertProblem, describeError, notifyProblems } from "./alerts";
import { backupDatabase } from "./backup";
import { reconcileAttempts, staleAfterMs } from "./idempotency";
import { cleanup } from "./usage";

/** The frequent trigger: reconciliation only. */
export const RECONCILE_CRON = "*/10 * * * *";

export async function runScheduled(env: Env, cron: string, now: number = Date.now()): Promise<void> {
  let failure: unknown = null;
  const problems: AlertProblem[] = [];
  try {
    const result = await reconcileAttempts(env.DB, now, { staleMs: staleAfterMs(env) });
    // Counts only (never ids).
    if (result.abandoned + result.settled + result.errors > 0) console.log({ event: "reconcile_attempts", ...result });
    if (result.errors > 0) problems.push({ key: "reconcile", text: `La reconciliación de fotos con IA tuvo ${result.errors} error(es) en esta vuelta.` });
  } catch (err) {
    failure = err;
    problems.push({ key: "reconcile", text: `La reconciliación de fotos con IA falló (${describeError(err)}). Puede ser la base de datos.` });
  }
  if (cron !== RECONCILE_CRON) {
    try {
      await cleanup(env.DB, now);
    } catch (err) {
      failure ??= err;
      problems.push({ key: "cleanup", text: `La limpieza diaria de datos viejos falló (${describeError(err)}).` });
    }
  }
  if (cron !== RECONCILE_CRON) {
    // A backup failure is only logged: it must never break the cleanup or the reconciliation (and never throws).
    try {
      const result = await backupDatabase(env, now);
      if (result.status === "ok") console.log({ event: "db_backup", ...result });
    } catch (err) {
      console.error({ event: "db_backup_failed", error: err instanceof Error ? err.message : String(err) });
      problems.push({ key: "backup", text: `La copia diaria de la base de datos a R2 falló (${describeError(err)}).` });
    }
  }
  // The daily run (and only it) reports the backup and the cleanup; the 10-minute run reports the reconciliation.
  await notifyProblems(env, problems, now, cron === RECONCILE_CRON ? ["reconcile"] : ["cleanup", "backup"]);
  if (failure) throw failure;
}
