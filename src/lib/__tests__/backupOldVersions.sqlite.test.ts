/// <reference types="jest" />
/*
 * Decision of 8 Dec 2026, L1-14: a backup saved by EVERY earlier version of the database (schema 1 to the current one) is
 * restored without losing rows. Each fixture (src/lib/__tests__/fixtures/backups/schema-vN.json) is made from the real
 * schema of that version: a real SQLite file migrated only up to N, filled with synthetic rows (only the columns that
 * version had), and exported the way the app exports (every backup table that existed, SELECT *). The test first checks
 * that each saved fixture is still exactly that (so it cannot drift from the old schema), then restores it into a phone
 * on the current schema and counts every table. The transforms that are on purpose are asserted one by one: device-only
 * and unsaved kv keys never come back, unknown kv keys are ignored, only the favourites' cached foods come back, the old
 * routines go to «Rutinas anteriores», and every exercise set comes back unowned.
 *
 *   WRITE_BACKUP_FIXTURES=1 npx jest src/lib/__tests__/backupOldVersions.sqlite.test.ts   (writes a fixture for a new version)
 */
/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const fs = require('node:fs') as {
  mkdtempSync(prefix: string): string;
  rmSync(p: string, o: object): void;
  readFileSync(p: string, e: string): string;
  writeFileSync(p: string, d: string): void;
  existsSync(p: string): boolean;
  mkdirSync(p: string, o: object): void;
};
const os = require('node:os') as { tmpdir(): string };
const path = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

type Db = {
  exec: (sql: string) => void;
  close: () => void;
  prepare: (sql: string) => {
    run: (...p: unknown[]) => { lastInsertRowid: number | bigint; changes: number | bigint };
    all: (...p: unknown[]) => Record<string, unknown>[];
    get: (...p: unknown[]) => Record<string, unknown> | undefined;
  };
};

const mockState: { db: Db | null } = { db: null };

jest.mock('../../db', () => {
  const asTx = (db: Db) => ({
    runAsync: async (sql: string, ...params: unknown[]) => {
      const r = db.prepare(sql).run(...params);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    getAllAsync: async (sql: string, ...params: unknown[]) => db.prepare(sql).all(...params),
    getFirstAsync: async (sql: string, ...params: unknown[]) => db.prepare(sql).get(...params) ?? null,
    execAsync: async (sql: string) => db.exec(sql),
  });
  return {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    SCHEMA_VERSION: require('../../db/schema').SCHEMA_VERSION,
    getDb: async () => asTx(mockState.db!),
    withWriteLock: <T,>(task: () => Promise<T>) => task(),
    runInTransaction: async (task: (tx: ReturnType<typeof asTx>) => Promise<void>) => {
      const db = mockState.db!;
      db.exec('BEGIN IMMEDIATE');
      try {
        await task(asTx(db));
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
});

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { MIGRATIONS, SCHEMA_VERSION } from '../../db/schema';
import { inspectBackup, restoreBackup } from '../backup';
import { calculateGoals } from '../nutrition';
import type { Profile } from '../types';
import { BACKUP_TABLES, BACKUP_TABLES_SINCE } from '../validate';
/* eslint-enable import/first */

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (file: string, opts?: object) => Db };

const FIXTURES = path.join(process.cwd(), 'src/lib/__tests__/fixtures/backups');
const OWNER = `cf_${'A'.repeat(43)}`;
const PROFILE: Profile = { sex: 'female', birthYear: 1990, heightCm: 165, weightKg: 70, activity: 'light', goal: 'lose', weeklyRateKg: 0.5, units: 'metric' };
/**
 * The goals these old backups carry: what the app calculated for PROFILE when they were saved (protein at 50 %, before the
 * owner's 40 % split of 9 Dec 2026). A restore keeps them as saved; they are never recalculated behind the person's back.
 */
const OLD_GOALS = { kcal: 1360, protein: 170, carbs: 78, fat: 41, waterMl: 2450, custom: false };

/** Synthetic rows with the newest columns; a version that lacks a column (or a table) simply does not get it. */
const ROWS: Record<string, Record<string, unknown>[]> = {
  kv: [
    { key: 'profile', value: JSON.stringify(PROFILE) },
    { key: 'goals', value: JSON.stringify(OLD_GOALS) },
    { key: 'routines', value: JSON.stringify([
      { id: 'old1', name: 'Piernas', items: [{ exercise: 'squat', sets: 3, reps: 10 }], createdAt: 1, updatedAt: 1 },
      { id: 'old2', name: 'Brazos', items: [{ exercise: 'push-up', sets: 2, reps: 12 }], createdAt: 2, updatedAt: 2 },
    ]) },
    { key: 'aiConsent', value: '{"version":1,"device":"old"}' }, // device-only: never restored
    { key: 'recipeDraft:new', value: '{"name":"borrador"}' }, // unsaved work: never restored
    { key: 'zzNotAKey', value: '"x"' }, // unknown: ignored and counted
  ],
  entries: [
    { id: 1, date: '2026-01-10', meal: 'breakfast', food_key: 'local:do-mangu', name: 'Mangú', brand: null, grams: 230, serving_label: '1 taza', quantity: 1, kcal: 356.5, protein: 2.3, carbs: 62.1, fat: 12, fiber: 4, sugar: 2, sodium: 300, created_at: 1 },
    { id: 2, date: '2026-01-11', meal: 'dinner', food_key: 'custom:2', name: 'Yogur', brand: 'Marca', grams: 150, serving_label: '1 envase', quantity: 2, kcal: 240, protein: 10, carbs: 40, fat: 4, fiber: null, sugar: null, sodium: null, created_at: 2 },
  ],
  custom_foods: [{ id: 2, name: 'Yogur', brand: 'Marca', barcode: '7461234567890', serving_label: '1 envase', serving_grams: 150, kcal: 120, protein: 5, carbs: 20, fat: 2, created_at: 1 }],
  recipes: [{ id: 3, name: 'Moro', servings: 4, cooked_grams: 900, created_at: 1 }],
  recipe_items: [
    { id: 1, recipe_id: 3, food_key: 'local:b-arroz', name: 'Arroz', grams: 600, kcal: 780, protein: 16, carbs: 170, fat: 2 },
    { id: 2, recipe_id: 3, food_key: 'local:b-habichuela', name: 'Habichuelas', grams: 300, kcal: 330, protein: 21, carbs: 60, fat: 1 },
  ],
  favorites: [
    { food_key: 'recipe:3', created_at: 1 },
    { food_key: 'off:7461234567890', created_at: 2 },
  ],
  food_cache: [
    { food_key: 'off:7461234567890', data: JSON.stringify({ key: 'off:7461234567890', source: 'off', name: 'Yogur natural', per100g: { kcal: 80, protein: 4, carbs: 12, fat: 2 }, servings: [{ label: '1 envase', grams: 150 }] }), updated_at: 1 },
    // Not a favourite: not restored.
    { food_key: 'off:0000000000000', data: JSON.stringify({ key: 'off:0000000000000', source: 'off', name: 'Otro', per100g: { kcal: 50, protein: 1, carbs: 10, fat: 0 }, servings: [{ label: '100 g', grams: 100 }] }), updated_at: 1 },
  ],
  water: [
    { date: '2026-01-10', ml: 1500 },
    { date: '2026-01-11', ml: 2000 },
  ],
  weights: [
    { date: '2026-01-10', kg: 70, created_at: 1 },
    { date: '2026-01-17', kg: 69.4, created_at: 2 },
  ],
  saved_meals: [{ id: 1, name: 'Desayuno', created_at: 1 }],
  saved_meal_items: [
    { id: 1, saved_meal_id: 1, food_key: 'local:do-mangu', name: 'Mangú', brand: null, grams: 230, serving_label: '1 taza', quantity: 1, kcal: 356.5, protein: 2.3, carbs: 62.1, fat: 12, fiber: 4, sugar: 2, sodium: 300 },
    { id: 2, saved_meal_id: 1, food_key: 'local:huevo', name: 'Huevo', brand: null, grams: 50, serving_label: '1 unidad', quantity: 2, kcal: 140, protein: 12, carbs: 1, fat: 10, fiber: null, sugar: null, sodium: null },
  ],
  day_status: [
    { date: '2026-01-10', complete: 1, updated_at: 1 },
    { date: '2026-01-11', complete: 0, updated_at: 2 },
  ],
  measurements: [
    { id: 1, date: '2026-01-10', kind: 'waist', cm: 80, created_at: 1 },
    { id: 2, date: '2026-01-10', kind: 'hip', cm: 100, created_at: 1 },
  ],
  custom_portions: [{ id: 1, food_key: 'local:b-arroz', label: '1 cucharón de mi casa', grams: 140, created_at: 1 }],
  fasts: [
    { id: 1, started_at: 1_000, ended_at: 60_000_000, target_hours: 16, created_at: 1_000 },
    { id: 2, started_at: 70_000_000, ended_at: null, target_hours: 14, created_at: 70_000_000 },
  ],
  workout_sets: [
    { id: 1, owner_app_user_id: OWNER, date: '2026-01-10', exercise: 'squat', set_no: 1, kg: 40, reps: 10, seconds: null, source: 'free', created_at: 1 },
    { id: 2, owner_app_user_id: null, date: '2026-01-10', exercise: 'squat', set_no: 2, kg: 40, reps: 8, seconds: null, source: 'free', created_at: 2 },
    { id: 3, owner_app_user_id: null, date: '2026-01-11', exercise: 'plank', set_no: 1, kg: null, reps: null, seconds: 60, source: 'guide', created_at: 3 },
  ],
};

let dir: string;
const open: Db[] = [];

/** A database file migrated only up to `version` (PRAGMA user_version), like src/db/index.ts. */
function openAt(file: string, version: number): Db {
  const db = new DatabaseSync(path.join(dir, file), { enableForeignKeyConstraints: false });
  open.push(db);
  for (let v = 0; v < version; v++) {
    db.exec('BEGIN');
    db.exec(MIGRATIONS[v]!);
    db.exec(`PRAGMA user_version = ${v + 1}`);
    db.exec('COMMIT');
  }
  return db;
}

const tablesOf = (db: Db) => new Set(db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((r) => String(r.name)));
const columnsOf = (db: Db, table: string) => db.prepare(`PRAGMA table_info(${table})`).all().map((r) => String(r.name));

/** The backup an app on schema `version` would have saved from these rows. */
function buildFixture(version: number): { app: 'come-feliz'; schemaVersion: number; exportedAt: string; tables: Record<string, Record<string, unknown>[]> } {
  const db = openAt(`v${version}.db`, version);
  const existing = tablesOf(db);
  for (const [table, rows] of Object.entries(ROWS)) {
    if (!existing.has(table)) continue;
    const cols = columnsOf(db, table);
    for (const row of rows) {
      const keys = Object.keys(row).filter((k) => cols.includes(k));
      db.prepare(`INSERT INTO ${table} (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`).run(...keys.map((k) => row[k]));
    }
  }
  const tables: Record<string, Record<string, unknown>[]> = {};
  for (const table of [...BACKUP_TABLES, 'food_cache']) {
    if (existing.has(table)) tables[table] = db.prepare(`SELECT * FROM ${table} ORDER BY 1`).all().map((r) => ({ ...r }));
  }
  return { app: 'come-feliz', schemaVersion: version, exportedAt: '2026-12-08T12:00:00.000Z', tables };
}

const VERSIONS = Array.from({ length: SCHEMA_VERSION }, (_, i) => i + 1);
const fixturePath = (v: number) => path.join(FIXTURES, `schema-v${v}.json`);

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'comefeliz-old-'));
});
afterEach(() => {
  for (const db of open.splice(0)) db.close();
  mockState.db = null;
  fs.rmSync(dir, { recursive: true, force: true });
});

describe('the saved fixtures are the real backups of each schema version', () => {
  it('there is one fixture per version, 1 to the current one', () => {
    if (process.env.WRITE_BACKUP_FIXTURES === '1') {
      fs.mkdirSync(FIXTURES, { recursive: true });
      for (const v of VERSIONS) fs.writeFileSync(fixturePath(v), `${JSON.stringify(buildFixture(v), null, 1)}\n`);
    }
    for (const v of VERSIONS) expect(fs.existsSync(fixturePath(v))).toBe(true);
  });

  it.each(VERSIONS)('schema v%i: the fixture matches that version\'s schema exactly (tables and columns)', (v) => {
    const saved = JSON.parse(fs.readFileSync(fixturePath(v), 'utf8')) as unknown;
    expect(saved).toEqual(buildFixture(v));
    // The tables added later are really missing from the older files.
    for (const [table, since] of Object.entries(BACKUP_TABLES_SINCE)) {
      expect(Object.prototype.hasOwnProperty.call((saved as { tables: object }).tables, table)).toBe(v >= (since ?? 0));
    }
  });
});

describe.each(VERSIONS)('restoring a backup saved by schema v%i', (v) => {
  const fixture = () => JSON.parse(fs.readFileSync(fixturePath(v), 'utf8')) as ReturnType<typeof buildFixture>;
  const count = (db: Db, table: string) => Number(db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get()?.n);

  it('loses no row, and only the intended rows are left out', async () => {
    const file = fixture();
    expect(inspectBackup(file).ok).toBe(true);
    const target = openAt('target.db', SCHEMA_VERSION);
    target.prepare('INSERT INTO kv (key, value) VALUES (?, ?)').run('aiConsent', '{"version":1,"device":"this"}');
    mockState.db = target;
    await restoreBackup(file);

    // Every data table: as many rows as the file had (none for a table the version did not have yet).
    for (const table of BACKUP_TABLES.filter((t) => t !== 'kv')) {
      expect({ table, rows: count(target, table) }).toEqual({ table, rows: file.tables[table]?.length ?? 0 });
    }
    // The values themselves, for the main diary tables.
    expect(target.prepare('SELECT name, kcal FROM entries ORDER BY id').all()).toEqual(ROWS.entries.map((e) => ({ name: e.name, kcal: e.kcal })));
    const micros = target.prepare('SELECT fiber FROM entries WHERE id = 1').get();
    expect(micros?.fiber).toBe(v >= 6 ? 4 : null);
    expect(target.prepare('SELECT cooked_grams FROM recipes').get()?.cooked_grams).toBe(v >= 2 ? 900 : null);

    // Exercise sets (schema 10+): all of them, as unowned «Series anteriores» (never attributed to whoever is active).
    if (v >= 10) {
      expect(target.prepare('SELECT COUNT(*) AS n FROM workout_sets WHERE owner_app_user_id IS NULL').get()?.n).toBe(3);
    }

    // kv: the settings travel; this phone's consent stays; unsaved drafts and unknown keys are not written.
    const kv = Object.fromEntries(target.prepare('SELECT key, value FROM kv').all().map((r) => [r.key, r.value]));
    expect(JSON.parse(String(kv.profile))).toMatchObject({ birthYear: 1990, heightCm: 165 });
    // The saved goals come back exactly as saved (the old 50 % split), even though the formula now gives other numbers.
    expect(JSON.parse(String(kv.goals))).toEqual(OLD_GOALS);
    expect(calculateGoals(PROFILE).protein).not.toBe(OLD_GOALS.protein);
    expect(kv.aiConsent).toBe('{"version":1,"device":"this"}');
    expect(kv['recipeDraft:new']).toBeUndefined();
    expect(kv.zzNotAKey).toBeUndefined();
    // The old routines: both kept, in «Rutinas anteriores».
    expect((JSON.parse(String(kv.routines)) as { name: string }[]).map((r) => r.name).sort()).toEqual(['Brazos', 'Piernas']);

    // Cached foods: only the favourite's.
    expect(target.prepare('SELECT food_key FROM food_cache ORDER BY food_key').all().map((r) => r.food_key)).toEqual(['off:7461234567890']);
  });
});
