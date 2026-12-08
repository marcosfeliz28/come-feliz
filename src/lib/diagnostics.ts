import { deleteDatabaseAsync, openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { Platform } from 'react-native';

import { getDb } from '../db';
import { ORPHAN_CHECKS, ORPHAN_CLEANUP_SQL } from '../db/integrity';
import { runMigrations, userVersion } from '../db/migrate';
import { MIGRATIONS, SCHEMA_VERSION } from '../db/schema';
import { createBackup, inspectBackup } from './backup';
import { deviceDataToolAvailable, deviceDataToolsPolicy } from './deviceDataPolicy';

/**
 * Technical checks of the phone's database that the automated tests can't make, because they run on
 * Node's SQLite and not on expo-sqlite in a real Android or iPhone build (docs/AUDITORIA.md,
 * «Integridad de SQLite»). Everything that writes runs on a separate scratch file that is deleted at
 * the end. The person's own database is only READ (integrity, orphans, and whether a backup of it would be valid),
 * and only where the device data tools are available (not on the web). Nothing is uploaded or logged: the result is
 * plain text the person can choose to share, with technical states only (no food names, values or row counts).
 */
export type DiagnosticCheck = { id: string; ok: boolean; detail: string; skipped?: true };

const SCRATCH = 'comefeliz-diagnostics.db';

const exclusive = (db: SQLiteDatabase, task: (tx: SQLiteDatabase) => Promise<void>) =>
  Platform.OS === 'web' ? db.withTransactionAsync(() => task(db)) : db.withExclusiveTransactionAsync(task);

const message = (error: unknown) => (error instanceof Error ? error.message : String(error)).slice(0, 160);

async function orphanCounts(db: SQLiteDatabase): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const check of ORPHAN_CHECKS) out[check.what] = (await db.getFirstAsync<{ n: number }>(check.count))?.n ?? -1;
  return out;
}

const noOrphans = (counts: Record<string, number>) => Object.values(counts).every((n) => n === 0);

const skippedReason = (): string => {
  const policy = deviceDataToolsPolicy();
  return policy.available ? 'unavailable' : policy.reason;
};

/** The person's own database, read only. Details are technical states, never data. */
async function deviceChecks(): Promise<DiagnosticCheck[]> {
  const checks: DiagnosticCheck[] = [];
  if (!deviceDataToolAvailable('diagnostics_device_integrity')) {
    checks.push({ id: 'your_data_integrity', ok: false, skipped: true, detail: skippedReason() });
  } else {
    checks.push(await check('your_data_integrity', async () => {
      const real = await getDb();
      const integrity = (await real.getFirstAsync<{ integrity_check: string }>('PRAGMA integrity_check'))?.integrity_check ?? '?';
      const counts = await orphanCounts(real);
      const version = await userVersion(real);
      const orphans = Object.entries(counts).filter(([, n]) => n !== 0).map(([what]) => what);
      return {
        ok: integrity === 'ok' && noOrphans(counts) && version === SCHEMA_VERSION,
        detail: `integrity=${integrity === 'ok' ? 'ok' : 'failed'} user_version=${version} orphans=${orphans.length === 0 ? 'none' : orphans.join(',')}`,
      };
    }));
  }
  if (!deviceDataToolAvailable('diagnostics_backup_check')) {
    checks.push({ id: 'your_backup_is_valid', ok: false, skipped: true, detail: skippedReason() });
  } else {
    checks.push(await check('your_backup_is_valid', async () => {
      const inspection = inspectBackup(await createBackup());
      return inspection.ok ? { ok: true, detail: 'valid' } : { ok: false, detail: `invalid: ${inspection.reason}` };
    }));
  }
  return checks;
}

/** One check: its function returns the detail, or throws (failed). */
async function check(id: string, run: () => Promise<{ ok: boolean; detail: string }>): Promise<DiagnosticCheck> {
  try {
    return { id, ...(await run()) };
  } catch (error) {
    return { id, ok: false, detail: `error: ${message(error)}` };
  }
}

export async function runDatabaseDiagnostics(): Promise<DiagnosticCheck[]> {
  const results: DiagnosticCheck[] = [];
  await deleteDatabaseAsync(SCRATCH).catch(() => undefined);
  let db: SQLiteDatabase;
  try {
    db = await openDatabaseAsync(SCRATCH);
  } catch (error) {
    return [{ id: 'scratch_database', ok: false, detail: `error: ${message(error)}` }, ...(await deviceChecks())];
  }
  try {
    await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

    results.push(
      await check('migrations', async () => {
        const version = await runMigrations(db, MIGRATIONS, (task) => exclusive(db, task));
        return { ok: version === SCHEMA_VERSION, detail: `user_version=${version} (expected ${SCHEMA_VERSION})` };
      }),
    );

    results.push(
      await check('migration_failure_rolls_back', async () => {
        const broken = [...MIGRATIONS, 'ALTER TABLE entries ADD COLUMN diag TEXT; INSERT INTO no_such_table VALUES (1);'];
        let threw = false;
        try {
          await runMigrations(db, broken, (task) => exclusive(db, task));
        } catch {
          threw = true;
        }
        const version = await userVersion(db);
        const columns = (await db.getAllAsync<{ name: string }>('PRAGMA table_info(entries)')).map((c) => c.name);
        const ok = threw && version === SCHEMA_VERSION && !columns.includes('diag');
        return { ok, detail: `threw=${threw} user_version=${version} diag_column=${columns.includes('diag')}` };
      }),
    );

    results.push(
      await check('exclusive_transaction', async () => {
        await exclusive(db, async (tx) => {
          await tx.runAsync("INSERT INTO kv (key, value) VALUES ('diag:commit', '1')");
        });
        try {
          await exclusive(db, async (tx) => {
            await tx.runAsync("INSERT INTO kv (key, value) VALUES ('diag:rollback', '1')");
            throw new Error('rollback on purpose');
          });
        } catch {
          // expected
        }
        const keys = (await db.getAllAsync<{ key: string }>("SELECT key FROM kv WHERE key LIKE 'diag:%' ORDER BY key")).map((r) => r.key);
        return { ok: keys.join(',') === 'diag:commit', detail: `rows=${keys.join(',') || 'none'}` };
      }),
    );

    results.push(
      await check('foreign_keys_in_exclusive_transaction', async () => {
        let inside = -1;
        await exclusive(db, async (tx) => {
          inside = (await tx.getFirstAsync<{ foreign_keys: number }>('PRAGMA foreign_keys'))?.foreign_keys ?? -1;
        });
        const outside = (await db.getFirstAsync<{ foreign_keys: number }>('PRAGMA foreign_keys'))?.foreign_keys ?? -1;
        // Informational: the app never relies on foreign keys being on (src/db/integrity.ts).
        return { ok: true, detail: `main=${outside} exclusive=${inside}` };
      }),
    );

    results.push(
      await check('delete_recipe_and_food', async () => {
        await exclusive(db, async (tx) => {
          await tx.execAsync(`
            INSERT INTO recipes (id, name, servings, created_at) VALUES (1, 'diag', 1, 0);
            INSERT INTO recipe_items (recipe_id, food_key, name, grams, kcal, protein, carbs, fat) VALUES (1, 'local:x', 'x', 1, 1, 0, 0, 0);
            INSERT INTO custom_foods (id, name, serving_label, serving_grams, kcal, protein, carbs, fat, created_at) VALUES (1, 'diag', '1', 1, 1, 0, 0, 0, 0);
            INSERT INTO favorites VALUES ('recipe:1', 0), ('custom:1', 0);
          `);
        });
        // The same statements as deleteRecipe and deleteCustomFood (src/db/repo.ts).
        await exclusive(db, async (tx) => {
          await tx.runAsync('DELETE FROM recipe_items WHERE recipe_id = ?', 1);
          await tx.runAsync('DELETE FROM recipes WHERE id = ?', 1);
          await tx.runAsync('DELETE FROM favorites WHERE food_key = ?', 'recipe:1');
        });
        await exclusive(db, async (tx) => {
          await tx.runAsync('DELETE FROM custom_foods WHERE id = ?', 1);
          await tx.runAsync('DELETE FROM favorites WHERE food_key = ?', 'custom:1');
        });
        const counts = await orphanCounts(db);
        const left = (await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM recipe_items'))?.n ?? -1;
        return { ok: noOrphans(counts) && left === 0, detail: `recipe_items=${left} orphans=${JSON.stringify(counts)}` };
      }),
    );

    results.push(
      await check('orphan_cleanup', async () => {
        await exclusive(db, async (tx) => {
          await tx.execAsync(`
            INSERT INTO recipe_items (recipe_id, food_key, name, grams, kcal, protein, carbs, fat) VALUES (99, 'local:x', 'x', 1, 1, 0, 0, 0);
            INSERT INTO saved_meal_items (saved_meal_id, food_key, name, grams, serving_label, quantity, kcal, protein, carbs, fat) VALUES (95, 'local:x', 'x', 1, '1', 1, 1, 0, 0, 0);
            INSERT INTO favorites VALUES ('recipe:98', 0), ('custom:97', 0);
            INSERT INTO kv VALUES ('recipeDraft:96', '{}');
            INSERT INTO custom_portions (food_key, label, grams, created_at) VALUES ('custom:94', 'x', 1, 0), ('recipe:93', 'x', 1, 0);
          `);
        });
        const before = await orphanCounts(db);
        await db.execAsync(ORPHAN_CLEANUP_SQL);
        const after = await orphanCounts(db);
        return {
          ok: Object.values(before).every((n) => n === 1) && noOrphans(after),
          detail: `before=${JSON.stringify(before)} after=${JSON.stringify(after)}`,
        };
      }),
    );

    results.push(
      await check('write_while_exclusive', async () => {
        // Why every write goes through one queue (src/db/index.ts): what a second write does meanwhile.
        let outcome = 'none';
        await exclusive(db, async (tx) => {
          await tx.runAsync("INSERT INTO kv (key, value) VALUES ('diag:held', '1')");
          const other = db.runAsync("INSERT INTO kv (key, value) VALUES ('diag:other', '1')").then(
            () => 'waited and wrote',
            (error: unknown) => `failed: ${message(error)}`,
          );
          outcome = await Promise.race([other, new Promise<string>((r) => setTimeout(() => r('still waiting after 1 s'), 1000))]);
        });
        return { ok: true, detail: outcome };
      }),
    );
  } finally {
    await db.closeAsync().catch(() => undefined);
    await deleteDatabaseAsync(SCRATCH).catch(() => undefined);
  }

  results.push(...(await deviceChecks()));
  return results;
}

/** Text to share: technical states only; a check that did not run says so. */
export function diagnosticsText(lines: { title: string; checks: DiagnosticCheck[] }[], header: string): string {
  return [
    header,
    ...lines.flatMap(({ title, checks }) => [
      ``,
      title,
      ...checks.map((c) => `${c.skipped ? 'NO EJECUTADO' : c.ok ? 'OK ' : 'FALLA'} ${c.id}: ${c.detail}`),
    ]),
  ].join('\n');
}

/**
 * The report the person may email to Marcos (Diagnóstico técnico → «Enviar reporte»): the header (app version, platform,
 * schema), one line per check (its plain name and whether it passed) and the plain ads summary. Never a check's detail and
 * never any data of the person: no foods, weights, health data, names or email address.
 */
export function diagnosticsReportText(header: string, checks: readonly DiagnosticCheck[], line: (check: DiagnosticCheck) => string, extra: readonly string[]): string {
  return [header, '', ...checks.map(line), ...(extra.length ? ['', ...extra] : [])].join('\n');
}
