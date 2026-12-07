/// <reference types="jest" />
/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins (the app's tsconfig has no Node types); the platform changes per test */
/*
 * src/lib/diagnostics.ts on real SQLite (node:sqlite) behind an expo-sqlite-shaped adapter: the scratch database
 * checks (migrations, rollback, exclusive transactions, deletes, orphan clean-up), the read-only checks of the
 * person's own database (closed on the web), and every way a check can fail without throwing. No detail carries data.
 */
type Raw = {
  exec: (sql: string) => void;
  prepare: (sql: string) => {
    run: (...p: unknown[]) => { lastInsertRowid: number | bigint; changes: number | bigint };
    all: (...p: unknown[]) => Record<string, unknown>[];
    get: (...p: unknown[]) => Record<string, unknown> | undefined;
  };
};
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (file: string) => Raw };

const mockState = {
  scratch: null as Raw | null,
  user: null as Raw | null,
  openFails: false,
  hangPlainWrites: false,
  failPlainWrites: false,
};
const mockGetDb = jest.fn();
const mockCreateBackup = jest.fn();
const mockInspectBackup = jest.fn();

function adapter(raw: Raw, plain: { hang?: () => boolean; fail?: () => boolean } = {}) {
  const tx = {
    execAsync: async (sql: string) => raw.exec(sql),
    runAsync: async (sql: string, ...p: unknown[]) => {
      const r = raw.prepare(sql).run(...p);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    getAllAsync: async (sql: string, ...p: unknown[]) => raw.prepare(sql).all(...p),
    getFirstAsync: async (sql: string, ...p: unknown[]) => raw.prepare(sql).get(...p) ?? null,
  };
  // expo-sqlite's exclusive-transaction connection cannot have foreign keys switched on (src/db/integrity.ts).
  const inTx = (begin: string, foreignKeys: boolean) => async (task: (t: typeof tx) => Promise<void>) => {
    if (!foreignKeys) raw.exec('PRAGMA foreign_keys = OFF');
    raw.exec(begin);
    try {
      await task(tx);
      raw.exec('COMMIT');
    } catch (error) {
      raw.exec('ROLLBACK');
      throw error;
    } finally {
      if (!foreignKeys) raw.exec('PRAGMA foreign_keys = ON');
    }
  };
  return {
    ...tx,
    // A write on the main connection while the exclusive transaction is open: waits, fails or never answers.
    runAsync: async (sql: string, ...p: unknown[]) => {
      if (plain.hang?.()) return new Promise<never>(() => undefined);
      if (plain.fail?.()) throw new Error('database is locked');
      return tx.runAsync(sql, ...p);
    },
    withExclusiveTransactionAsync: inTx('BEGIN IMMEDIATE', false),
    withTransactionAsync: async (task: () => Promise<void>) => inTx('BEGIN', true)(async () => task()),
    closeAsync: async () => undefined,
  };
}

const mockDelete = jest.fn();
type Diag = typeof import('../diagnostics');

function load(os = 'ios'): Diag {
  let mod!: Diag;
  jest.isolateModules(() => {
    jest.doMock('react-native', () => ({ Platform: { OS: os } }));
    jest.doMock('expo-sqlite', () => ({
      deleteDatabaseAsync: (name: string) => mockDelete(name),
      openDatabaseAsync: async () => {
        if (mockState.openFails) throw new Error('cannot open scratch file '.repeat(20));
        mockState.scratch = new DatabaseSync(':memory:');
        return adapter(mockState.scratch, { hang: () => mockState.hangPlainWrites, fail: () => mockState.failPlainWrites });
      },
    }));
    jest.doMock('../../db', () => ({ getDb: mockGetDb }));
    jest.doMock('../backup', () => ({
      createBackup: mockCreateBackup,
      inspectBackup: mockInspectBackup,
    }));
    mod = require('../diagnostics') as Diag;
  });
  return mod;
}

async function migratedUserDb(): Promise<Raw> {
  const { MIGRATIONS } = require('../../db/schema') as typeof import('../../db/schema');
  const raw = new DatabaseSync(':memory:');
  for (const [i, sql] of MIGRATIONS.entries()) {
    raw.exec(sql);
    raw.exec(`PRAGMA user_version = ${i + 1}`);
  }
  return raw;
}

const byId = (checks: { id: string; ok: boolean; detail: string }[]) => Object.fromEntries(checks.map((c) => [c.id, c]));

beforeEach(async () => {
  jest.clearAllMocks();
  mockDelete.mockResolvedValue(undefined);
  mockState.openFails = false;
  mockState.hangPlainWrites = false;
  mockState.failPlainWrites = false;
  mockState.user = await migratedUserDb();
  mockGetDb.mockImplementation(async () => adapter(mockState.user!));
  mockCreateBackup.mockResolvedValue({});
  mockInspectBackup.mockReturnValue({ ok: true, counts: { entries: 3 } });
});

describe('runDatabaseDiagnostics on a healthy phone', () => {
  it('scratch checks pass, and the person\'s own database is read: integrity and a valid backup, without counts', async () => {
    const checks = await load().runDatabaseDiagnostics();
    expect(checks.map((c) => c.id)).toEqual([
      'migrations', 'migration_failure_rolls_back', 'exclusive_transaction', 'foreign_keys_in_exclusive_transaction',
      'delete_recipe_and_food', 'orphan_cleanup', 'write_while_exclusive', 'your_data_integrity', 'your_backup_is_valid',
    ]);
    expect(checks.filter((c) => !c.ok)).toEqual([]);
    expect(mockDelete).toHaveBeenCalledTimes(2);
    expect(mockDelete).toHaveBeenCalledWith('comefeliz-diagnostics.db');
    const r = byId(checks);
    expect(r.migration_failure_rolls_back!.detail).toContain('threw=true');
    expect(r.migration_failure_rolls_back!.detail).toContain('diag_column=false');
    expect(r.exclusive_transaction!.detail).toBe('rows=diag:commit');
    expect(r.write_while_exclusive!.detail).toBe('waited and wrote');
    expect(r.your_data_integrity).toEqual({ id: 'your_data_integrity', ok: true, detail: expect.stringMatching(/^integrity=ok user_version=\d+ orphans=none$/) });
    expect(r.your_backup_is_valid).toEqual({ id: 'your_backup_is_valid', ok: true, detail: 'valid' });
    expect(mockGetDb).toHaveBeenCalled();
    expect(mockCreateBackup).toHaveBeenCalledTimes(1);
  });

  it('an invalid backup of the person\'s data is reported by its reason only', async () => {
    mockInspectBackup.mockReturnValue({ ok: false, reason: 'invalid', detail: 'entries' });
    const r = byId(await load().runDatabaseDiagnostics());
    expect(r.your_backup_is_valid).toEqual({ id: 'your_backup_is_valid', ok: false, detail: 'invalid: invalid' });
  });

  it('on the web the checks use plain transactions instead of exclusive ones', async () => {
    const r = byId(await load('web').runDatabaseDiagnostics());
    expect(Object.keys(r)).toHaveLength(9);
    for (const id of ['migrations', 'migration_failure_rolls_back', 'exclusive_transaction', 'delete_recipe_and_food']) {
      expect(r[id]).toMatchObject({ ok: true });
    }
    expect(r.your_data_integrity).toEqual({ id: 'your_data_integrity', ok: false, skipped: true, detail: 'web_unsupported' });
    expect(r.your_backup_is_valid).toEqual({ id: 'your_backup_is_valid', ok: false, skipped: true, detail: 'web_unsupported' });
    expect(mockGetDb).not.toHaveBeenCalled();
    expect(mockCreateBackup).not.toHaveBeenCalled();
  });

  it('a deleteDatabaseAsync that fails is ignored', async () => {
    mockDelete.mockRejectedValue(new Error('no such file'));
    const checks = await load().runDatabaseDiagnostics();
    expect(checks).toHaveLength(9);
  });
});

describe('runDatabaseDiagnostics when something is wrong', () => {
  it('the scratch database cannot be opened: one failed check with a short message, the own data is still only read', async () => {
    mockState.openFails = true;
    const checks = await load().runDatabaseDiagnostics();
    expect(checks).toHaveLength(3);
    expect(checks[0]).toMatchObject({ id: 'scratch_database', ok: false });
    expect(checks[0]!.detail.startsWith('error: cannot open scratch file')).toBe(true);
    expect(checks[0]!.detail.length).toBeLessThanOrEqual('error: '.length + 160);
    expect(checks.slice(1).map((c) => [c.id, c.ok])).toEqual([['your_data_integrity', true], ['your_backup_is_valid', true]]);
  });

  it('a second write that never gets an answer is reported after one second (informational, still ok)', async () => {
    // The one-second wait is fired at once, so the test does not wait.
    const waits: unknown[] = [];
    const timer = jest.spyOn(globalThis, 'setTimeout').mockImplementation(((fn: () => void, ms?: number) => {
      waits.push(ms);
      fn();
      return 0 as never;
    }) as never);
    try {
      mockState.hangPlainWrites = true;
      const r = byId(await load().runDatabaseDiagnostics());
      expect(r.write_while_exclusive).toMatchObject({ ok: true, detail: 'still waiting after 1 s' });
      expect(waits).toContain(1000);
    } finally {
      timer.mockRestore();
    }
  });

  it('a second write that fails is reported with the error', async () => {
    mockState.failPlainWrites = true;
    const r = byId(await load().runDatabaseDiagnostics());
    expect(r.write_while_exclusive!.detail).toBe('failed: database is locked');
  });

  it('never changes a fictitious user database, and no detail carries its data', async () => {
    mockState.user!.exec("INSERT INTO kv (key, value) VALUES ('fixture:profile', '{\"weightKg\":72.5}')");
    const before = mockState.user!.prepare("SELECT value FROM kv WHERE key = 'fixture:profile'").get();
    const checks = await load().runDatabaseDiagnostics();
    const after = mockState.user!.prepare("SELECT value FROM kv WHERE key = 'fixture:profile'").get();
    expect(after).toEqual(before);
    const text = JSON.stringify(checks);
    expect(text).not.toContain('72.5');
    expect(text).not.toContain('fixture:profile');
    expect(text).not.toContain('entries');
  });

  it('orphans in the person\'s database are named by kind, never by content', async () => {
    mockState.user!.exec('PRAGMA foreign_keys = OFF');
    mockState.user!.exec(`INSERT INTO recipe_items (id, recipe_id, food_key, name, grams, kcal, protein, carbs, fat)
      VALUES (9, 99, 'local:secret-food', 'Comida secreta', 100, 130, 2.7, 28, 0.3)`);
    const r = byId(await load().runDatabaseDiagnostics());
    expect(r.your_data_integrity!.ok).toBe(false);
    expect(r.your_data_integrity!.detail).toMatch(/orphans=[a-z_,]+$/);
    expect(r.your_data_integrity!.detail).not.toContain('secreta');
  });
});

describe('diagnosticsText', () => {
  it('the header then safe results, with blocked checks explicitly not run', () => {
    const { diagnosticsText } = load();
    expect(
      diagnosticsText(
        [
          { title: 'Base de datos', checks: [
            { id: 'migrations', ok: true, detail: 'user_version=9' },
            { id: 'orphan', ok: false, detail: 'rows=1' },
            { id: 'your_data_integrity', ok: false, skipped: true, detail: 'device_owner_unverified' },
          ] },
          { title: 'Vacío', checks: [] },
        ],
        'Come Feliz 1.0',
      ),
    ).toBe('Come Feliz 1.0\n\nBase de datos\nOK  migrations: user_version=9\nFALLA orphan: rows=1\nNO EJECUTADO your_data_integrity: device_owner_unverified\n\nVacío');
  });

  it('no groups: only the header', () => {
    expect(load().diagnosticsText([], 'H')).toBe('H');
  });
});
