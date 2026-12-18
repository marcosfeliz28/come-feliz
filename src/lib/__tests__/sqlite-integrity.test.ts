/// <reference types="jest" />
/*
 * Integrity of the phone's database on real SQLite (node:sqlite), with the app's own schema, migration
 * runner (src/db/migrate.ts), orphan checks (src/db/integrity.ts) and repo functions. Writes run on a
 * connection WITHOUT foreign-key enforcement, like expo-sqlite's exclusive-transaction connection on
 * native, so ON DELETE CASCADE is not what keeps the data whole.
 *
 * What this does NOT prove: that expo-sqlite on a real Android/iPhone behaves the same (exclusive
 * transactions on a separate connection, WAL, file locking). That is checked with the diagnostics
 * screen in a native build (docs/AUDITORIA.md, «Integridad de SQLite»).
 */
/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const fs = require('node:fs') as { mkdtempSync(prefix: string): string; rmSync(p: string, o: object): void };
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

/** The expo-sqlite methods the app uses, on a node:sqlite connection. */
function mockAsTx(db: Db) {
  return {
    runAsync: async (sql: string, ...params: unknown[]) => {
      const r = db.prepare(sql).run(...params);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    getAllAsync: async <T,>(sql: string, ...params: unknown[]) => db.prepare(sql).all(...params) as T[],
    getFirstAsync: async <T,>(sql: string, ...params: unknown[]) => (db.prepare(sql).get(...params) ?? null) as T | null,
    execAsync: async (sql: string) => db.exec(sql),
  };
}

/** One transaction like expo-sqlite's: commit when `task` resolves, roll back when it throws. */
async function mockInTransaction(db: Db, task: (tx: ReturnType<typeof mockAsTx>) => Promise<void>) {
  db.exec('BEGIN IMMEDIATE');
  try {
    await task(mockAsTx(db));
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

jest.mock('../../db', () => ({
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  SCHEMA_VERSION: require('../../db/schema').SCHEMA_VERSION,
  getDb: async () => mockAsTx(mockState.db!),
  withWriteLock: <T,>(task: () => Promise<T>) => task(),
  runInTransaction: (task: (tx: ReturnType<typeof mockAsTx>) => Promise<void>) => mockInTransaction(mockState.db!, task),
}));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { ORPHAN_CHECKS, ORPHAN_CLEANUP_SQL } from '../../db/integrity';
import { runMigrations, userVersion } from '../../db/migrate';
import { addEntries, deleteCustomFood, deleteRecipe, moveWeight, saveCustomFood, saveCustomPortion, saveRecipe, setFavorite, setWeight } from '../../db/repo';
import { MIGRATIONS, SCHEMA_VERSION } from '../../db/schema';
import { createBackup, inspectBackup, restoreBackup, restoreBackupKeepingCopy } from '../backup';
import type { FoodItem } from '../types';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (file: string, opts?: object) => Db };

let dir: string;
const openFile = (file = 'phone.db') => new DatabaseSync(path.join(dir, file), { enableForeignKeyConstraints: false });
const migrate = (db: Db, migrations: readonly string[] = MIGRATIONS) =>
  runMigrations(mockAsTx(db), migrations, (task) => mockInTransaction(db, task));
const columns = (db: Db, table: string) => db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name);
const orphanCounts = (db: Db) => Object.fromEntries(ORPHAN_CHECKS.map((c) => [c.what, Number(db.prepare(c.count).get()?.n)]));

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-integrity-'));
});
afterEach(() => {
  mockState.db?.close();
  mockState.db = null;
  fs.rmSync(dir, { recursive: true, force: true });
});

describe('migrations (the runner the app uses)', () => {
  it('a fresh phone gets every migration, each with its user_version', async () => {
    const db = openFile();
    expect(await migrate(db)).toBe(SCHEMA_VERSION);
    expect(await userVersion(mockAsTx(db))).toBe(SCHEMA_VERSION);
    expect(columns(db, 'recipes')).toContain('cooked_grams');
    // 12: the day of one owner and the yearly trim use an index, not a full scan of workout_sets.
    const plan = (sql: string) => db.prepare(`EXPLAIN QUERY PLAN ${sql}`).all().map((row) => String(row.detail)).join(' ');
    expect(plan("SELECT id FROM workout_sets WHERE owner_app_user_id = 'a' AND date = '2026-12-18'")).toContain('idx_workout_sets_owner_date');
    expect(plan("SELECT id FROM workout_sets WHERE date < '2026-01-01'")).toContain('idx_workout_sets_date');
    // Running again does nothing.
    expect(await migrate(db)).toBe(SCHEMA_VERSION);
    db.close();
  });

  it('a migration that fails halfway is rolled back whole: earlier ones stay, the data is intact, the next start retries', async () => {
    const db = openFile();
    await migrate(db);
    db.prepare("INSERT INTO entries (date, meal, food_key, name, grams, serving_label, quantity, kcal, protein, carbs, fat, created_at) VALUES ('2026-10-01', 'lunch', 'local:x', 'Moro', 200, '1 taza', 1, 300, 8, 50, 7, 1)").run();
    // Its first statement works (a new column), its second fails.
    const broken = [...MIGRATIONS, 'ALTER TABLE entries ADD COLUMN note TEXT; INSERT INTO no_such_table VALUES (1);'];
    await expect(migrate(db, broken)).rejects.toThrow(/no_such_table/);
    expect(await userVersion(mockAsTx(db))).toBe(SCHEMA_VERSION);
    expect(columns(db, 'entries')).not.toContain('note');
    expect(db.prepare('SELECT name FROM entries').all()).toEqual([{ name: 'Moro' }]);
    db.close();

    // The file reopened (the app started again): the fixed migration applies once.
    const again = openFile();
    const fixed = [...MIGRATIONS, 'ALTER TABLE entries ADD COLUMN note TEXT;'];
    expect(await migrate(again, fixed)).toBe(SCHEMA_VERSION + 1);
    expect(columns(again, 'entries')).toContain('note');
    expect(again.prepare('SELECT name FROM entries').all()).toEqual([{ name: 'Moro' }]);
    again.close();
  });

  it('upgrading several versions at once stops at the one that fails (the earlier ones are committed)', async () => {
    const db = openFile();
    const broken = [MIGRATIONS[0], 'ALTER TABLE recipes ADD COLUMN cooked_grams REAL; SELECT * FROM no_such_table;'];
    await expect(migrate(db, broken)).rejects.toThrow();
    expect(await userVersion(mockAsTx(db))).toBe(1);
    expect(columns(db, 'recipes')).not.toContain('cooked_grams');
    expect(columns(db, 'entries').length).toBeGreaterThan(0);
    db.close();
  });

  it('the very first migration failing leaves an empty file at version 0', async () => {
    const db = openFile();
    await expect(migrate(db, ['CREATE TABLE a (x); CREATE TABLE a (x);'])).rejects.toThrow();
    expect(await userVersion(mockAsTx(db))).toBe(0);
    expect(db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all()).toEqual([]);
    db.close();
  });
});

describe('references between tables (src/db/integrity.ts)', () => {
  /** A database with one valid row of each kind and one orphan of each kind. */
  async function withOrphans() {
    const db = openFile();
    await migrate(db);
    db.exec(`
      INSERT INTO custom_foods (id, name, serving_label, serving_grams, kcal, protein, carbs, fat, created_at) VALUES (1, 'Batida', '1 vaso', 240, 200, 10, 30, 4, 1);
      INSERT INTO recipes (id, name, servings, created_at) VALUES (1, 'Sancocho', 6, 1);
      INSERT INTO recipe_items (recipe_id, food_key, name, grams, kcal, protein, carbs, fat) VALUES (1, 'local:yuca', 'Yuca', 300, 480, 4, 114, 1);
      INSERT INTO recipe_items (recipe_id, food_key, name, grams, kcal, protein, carbs, fat) VALUES (9, 'local:yuca', 'Yuca', 300, 480, 4, 114, 1);
      INSERT INTO saved_meals (id, name, created_at) VALUES (1, 'Mi desayuno', 1);
      INSERT INTO saved_meal_items (saved_meal_id, food_key, name, grams, serving_label, quantity, kcal, protein, carbs, fat) VALUES (1, 'local:do-mangu', 'Mangú', 250, '1 plato', 1, 300, 4, 60, 6);
      INSERT INTO saved_meal_items (saved_meal_id, food_key, name, grams, serving_label, quantity, kcal, protein, carbs, fat) VALUES (8, 'local:do-mangu', 'Mangú', 250, '1 plato', 1, 300, 4, 60, 6);
      INSERT INTO favorites VALUES ('custom:1', 1), ('custom:2', 1), ('recipe:1', 1), ('recipe:7', 1), ('local:do-mangu', 1), ('off:7460123456789', 1);
      INSERT INTO kv VALUES ('recipeDraft:new', '{}'), ('recipeDraft:1', '{}'), ('recipeDraft:5', '{}'), ('profile', '{}');
      INSERT INTO custom_portions (food_key, label, grams, created_at) VALUES
        ('custom:1', '1 vaso grande', 400, 1), ('custom:2', '1 vaso', 240, 1),
        ('recipe:1', '1 plato hondo', 450, 1), ('recipe:7', '1 plato', 300, 1),
        ('local:do-habichuelas-rojas', '1 cucharón de mi casa', 140, 1);
      INSERT INTO entries (date, meal, food_key, name, grams, serving_label, quantity, kcal, protein, carbs, fat, created_at)
        VALUES ('2026-10-01', 'lunch', 'custom:2', 'Batida vieja', 240, '1 vaso', 1, 200, 10, 30, 4, 1);
    `);
    return db;
  }

  it('counts the orphans of every reference, and the start clean-up removes exactly those', async () => {
    const db = await withOrphans();
    expect(orphanCounts(db)).toEqual({ recipe_items: 1, saved_meal_items: 1, favorites_custom: 1, favorites_recipe: 1, portions_custom: 1, portions_recipe: 1, recipe_drafts: 1 });
    db.exec(ORPHAN_CLEANUP_SQL);
    expect(orphanCounts(db)).toEqual({ recipe_items: 0, saved_meal_items: 0, favorites_custom: 0, favorites_recipe: 0, portions_custom: 0, portions_recipe: 0, recipe_drafts: 0 });
    expect(db.prepare('SELECT food_key FROM favorites ORDER BY food_key').all().map((r) => r.food_key)).toEqual([
      'custom:1',
      'local:do-mangu',
      'off:7460123456789',
      'recipe:1',
    ]);
    expect(db.prepare("SELECT key FROM kv WHERE key LIKE 'recipeDraft:%' ORDER BY key").all().map((r) => r.key)).toEqual([
      'recipeDraft:1',
      'recipeDraft:new',
    ]);
    // Entries keep their own nutrients when their food is gone (on purpose: the diary doesn't change).
    expect(db.prepare("SELECT name FROM entries WHERE food_key = 'custom:2'").all()).toEqual([{ name: 'Batida vieja' }]);
    expect(db.prepare('PRAGMA foreign_key_check').all()).toEqual([]);
    db.close();
  });

  it('the declared cascade is not enforced on a connection without foreign keys (why the app deletes explicitly)', async () => {
    const db = await withOrphans();
    db.exec('DELETE FROM recipes WHERE id = 1');
    expect(db.prepare('SELECT COUNT(*) AS n FROM recipe_items WHERE recipe_id = 1').get()?.n).toBe(1);
    db.close();
  });
});

describe('deletions in the app (repo) on a connection without foreign keys', () => {
  const food = (key: string, name: string): FoodItem => ({
    key,
    name,
    source: key.startsWith('custom:') ? 'custom' : 'recipe',
    per100g: { kcal: 100, protein: 5, carbs: 10, fat: 3 },
    servings: [{ label: '100 g', grams: 100 }],
  });

  it('deleting a recipe removes its ingredients, its favorite and nothing else; deleting a food removes its favorite and keeps the diary', async () => {
    const db = openFile();
    await migrate(db);
    mockState.db = db;
    const recipeId = await saveRecipe({ name: 'Locrio', servings: 4, cookedGrams: null, items: [
      { foodKey: 'local:do-arroz-blanco', name: 'Arroz', grams: 400, kcal: 580, protein: 10, carbs: 112, fat: 10 },
      { foodKey: 'local:pollo', name: 'Pollo', grams: 300, kcal: 500, protein: 60, carbs: 0, fat: 25 },
    ] });
    const otherId = await saveRecipe({ name: 'Habichuelas', servings: 4, cookedGrams: null, items: [
      { foodKey: 'local:do-habichuelas-rojas', name: 'Habichuelas', grams: 500, kcal: 500, protein: 27, carbs: 72, fat: 11 },
    ] });
    const customId = await saveCustomFood({ name: 'Batida', brand: null, barcode: null, servingLabel: '1 vaso', servingGrams: 240, kcal: 200, protein: 10, carbs: 30, fat: 4 });
    await setFavorite(food(`recipe:${recipeId}`, 'Locrio'), true);
    await setFavorite(food(`custom:${customId}`, 'Batida'), true);
    await saveCustomPortion(`custom:${customId}`, '1 vaso grande', 400);
    await saveCustomPortion(`recipe:${recipeId}`, '1 plato hondo', 450);
    await saveCustomPortion('local:do-mangu', '1 plato de mi casa', 300);
    await addEntries([{ date: '2026-10-01', meal: 'lunch', foodKey: `custom:${customId}`, name: 'Batida', brand: null, grams: 240, servingLabel: '1 vaso', quantity: 1, kcal: 200, protein: 10, carbs: 30, fat: 4 }]);

    await deleteRecipe(recipeId);
    await deleteCustomFood(customId);

    expect(db.prepare('SELECT recipe_id FROM recipe_items').all()).toEqual([{ recipe_id: otherId }]);
    expect(db.prepare('SELECT food_key FROM favorites').all()).toEqual([]);
    // The portions of the deleted food and recipe go too; those of built-in foods stay.
    expect(db.prepare('SELECT food_key FROM custom_portions').all()).toEqual([{ food_key: 'local:do-mangu' }]);
    expect(db.prepare('SELECT name, kcal FROM entries').all()).toEqual([{ name: 'Batida', kcal: 200 }]);
    expect(orphanCounts(db)).toEqual({ recipe_items: 0, saved_meal_items: 0, favorites_custom: 0, favorites_recipe: 0, portions_custom: 0, portions_recipe: 0, recipe_drafts: 0 });
  });
});

describe('restore and references', () => {
  it('a backup whose favorites point at foods it doesn\'t contain is restored without them (reported as left out)', async () => {
    const db = openFile();
    await migrate(db);
    mockState.db = db;
    db.exec(`
      INSERT INTO custom_foods (id, name, serving_label, serving_grams, kcal, protein, carbs, fat, created_at) VALUES (1, 'Batida', '1 vaso', 240, 200, 10, 30, 4, 1);
      INSERT INTO favorites VALUES ('custom:1', 1), ('local:do-mangu', 2);
    `);
    const backup = await createBackup();
    // Edited elsewhere: favorites of a food and a recipe that aren't in the file.
    const tables = (backup as { tables: Record<string, Record<string, unknown>[]> }).tables;
    tables.favorites.push({ food_key: 'custom:99', created_at: 3 }, { food_key: 'recipe:42', created_at: 4 });
    const inspection = inspectBackup(backup);
    expect(inspection.ok).toBe(true);
    if (!inspection.ok) return;
    expect(inspection.ignored.favorites).toBe(2);
    expect(inspection.counts.favorites).toBe(2);
    await restoreBackup(backup);
    expect(db.prepare('SELECT food_key FROM favorites ORDER BY food_key').all().map((r) => r.food_key)).toEqual(['custom:1', 'local:do-mangu']);
    expect(orphanCounts(db)).toEqual({ recipe_items: 0, saved_meal_items: 0, favorites_custom: 0, favorites_recipe: 0, portions_custom: 0, portions_recipe: 0, recipe_drafts: 0 });
  });
});

describe('audit of 3 October 2026: writes that must not lose data', () => {
  it('moving a weigh-in to another date is one transaction, and never overwrites another day', async () => {
    const db = openFile();
    await migrate(db);
    mockState.db = db;
    await setWeight('2026-10-01', 78.2);
    await setWeight('2026-10-02', 78.0);
    await moveWeight('2026-10-01', '2026-09-30', 78.4);
    expect(db.prepare('SELECT date, kg FROM weights ORDER BY date').all()).toEqual([
      { date: '2026-09-30', kg: 78.4 },
      { date: '2026-10-02', kg: 78 },
    ]);
    // Onto a day that already has one: refused, and the weigh-in stays where it was.
    await expect(moveWeight('2026-09-30', '2026-10-02', 77)).rejects.toThrow('weight_date_taken');
    expect(db.prepare('SELECT date, kg FROM weights ORDER BY date').all()).toEqual([
      { date: '2026-09-30', kg: 78.4 },
      { date: '2026-10-02', kg: 78 },
    ]);
  });

  it('whatever the app lets you log can be backed up and restored (5 kg of sugar by voice included)', async () => {
    const db = openFile();
    await migrate(db);
    mockState.db = db;
    await addEntries([
      { date: '2026-10-03', meal: 'snack', foodKey: 'local:b-azucar', name: 'Azúcar', grams: 5000, servingLabel: '100 g', quantity: 50, kcal: 19350, protein: 0, carbs: 5000, fat: 0, fiber: 0, sugar: 4990, sodium: 50 },
    ]);
    const backup = await createBackup();
    expect(inspectBackup(backup).ok).toBe(true);
  });

  it('a restore keeps a copy of the current data that can itself be restored', async () => {
    const db = openFile();
    await migrate(db);
    mockState.db = db;
    await setWeight('2026-10-01', 80);
    const before = await createBackup();
    await setWeight('2026-10-02', 79);
    let copy = '';
    const { undoAvailable } = await restoreBackupKeepingCopy(before, (json) => {
      copy = json;
    });
    expect(undoAvailable).toBe(true);
    expect(db.prepare('SELECT date FROM weights').all()).toEqual([{ date: '2026-10-01' }]);
    // Undoing goes back to the two weigh-ins: nothing logged before the restore is lost.
    await restoreBackupKeepingCopy(JSON.parse(copy), () => {});
    expect(db.prepare('SELECT date FROM weights ORDER BY date').all()).toEqual([{ date: '2026-10-01' }, { date: '2026-10-02' }]);
  });
});
