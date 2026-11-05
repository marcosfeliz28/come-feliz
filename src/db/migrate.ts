/**
 * The migration runner, without native imports (src/db/index.ts gives it expo-sqlite; tests give it
 * real SQLite through node:sqlite). Each migration runs in its own transaction together with its
 * `PRAGMA user_version` bump, so a failure halfway leaves every earlier migration applied and that one
 * not at all (SQLite rolls back DDL too), and the error is thrown: the app never opens a half-migrated
 * database, and the next start tries the same migration again.
 */
export type MigrationDb = {
  getFirstAsync<T>(sql: string): Promise<T | null>;
};

export type MigrationTx = {
  execAsync(sql: string): Promise<void>;
};

/** Runs `task` in one transaction (exclusive on native), committing only if it resolves. */
export type InTransaction = (task: (tx: MigrationTx) => Promise<void>) => Promise<void>;

export async function userVersion(db: MigrationDb): Promise<number> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  return Number(row?.user_version ?? 0);
}

/** Applies the pending migrations in order. Returns the version reached (all of them, or it throws). */
export async function runMigrations(db: MigrationDb, migrations: readonly string[], inTransaction: InTransaction): Promise<number> {
  let version = await userVersion(db);
  while (version < migrations.length) {
    const sql = migrations[version]!;
    const next = version + 1;
    await inTransaction(async (tx) => {
      await tx.execAsync(sql);
      await tx.execAsync(`PRAGMA user_version = ${next}`);
    });
    version = next;
  }
  return version;
}
