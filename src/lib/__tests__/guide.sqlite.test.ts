/// <reference types="jest" />
/*
 * «Retos y planes», phase A on real SQLite (node:sqlite): migration 8, the example guide service,
 * «Lo comí» (fixed copy, portion, undo, double tap, repeated events) and the queue of events (proposal
 * v2, sections 5 and 7; acceptance tests «Lo comí» and «Cola»).
 *
 * (Harness shared with sqlite-integrity.test.ts.) Writes run on a connection WITHOUT foreign-key
 * enforcement, like expo-sqlite's exclusive-transaction connection on native.
 *
 * What this does NOT prove: sending to a server and marking from two phones (phase B: there is no
 * server yet), nor expo-sqlite on a real phone.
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

const mockState: { db: Db | null; queue: Promise<unknown> } = { db: null, queue: Promise.resolve() };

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
  // Like src/db/index.ts: every transaction waits in one queue, so two taps run one after the other.
  runInTransaction: (task: (tx: ReturnType<typeof mockAsTx>) => Promise<void>) => {
    const run = mockState.queue.then(() => mockInTransaction(mockState.db!, task));
    mockState.queue = run.catch(() => undefined);
    return run;
  },
}));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import {
  activateService,
  confirmEvents,
  createExampleService,
  deleteExampleService,
  getExampleService,
  listMarks,
  logMeal,
  pendingEvents,
  setMark,
  undoMeal,
  type EventMeta,
} from '../../db/planRepo';
import { runMigrations } from '../../db/migrate';
import { getEntriesForDate } from '../../db/repo';
import { MIGRATIONS, SCHEMA_VERSION } from '../../db/schema';
import { createBackup, restoreBackup } from '../backup';
import { dayTarget, EXAMPLE_TEMPLATE, guideDay, mealEntries, mealTarget, setTarget } from '../guideExample';
/* eslint-enable import/first */

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (file: string, opts?: object) => Db };

let dir: string;
const openFile = (file = 'phone.db') => new DatabaseSync(path.join(dir, file), { enableForeignKeyConstraints: false });
const migrate = (db: Db, migrations: readonly string[] = MIGRATIONS) => runMigrations(mockAsTx(db), migrations, (task) => mockInTransaction(db, task));
const count = (db: Db, sql: string) => Number(db.prepare(sql).get()?.n);

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-guide-'));
});
afterEach(() => {
  mockState.db?.close();
  mockState.db = null;
  fs.rmSync(dir, { recursive: true, force: true });
});

async function phone() {
  const db = openFile();
  await migrate(db);
  mockState.db = db;
  return db;
}

let seq = 0;
const ev = (account: string | null = null, epoch = 0): EventMeta => ({ id: `ev-${++seq}`, account, epoch, at: 1_000 + seq });

const START = '2026-10-04';
const lunch = guideDay('cut', 1).meals[1];

/** A phone with the example guide started on START. */
async function activeGuide() {
  const db = await phone();
  const service = await createExampleService('svc-1', 'guide_cut', EXAMPLE_TEMPLATE, 1);
  await activateService(service.id, START, 2);
  return db;
}

describe('migration 8 on a phone at version 7', () => {
  it('adds the plan tables and keeps the diary', async () => {
    const db = openFile();
    await migrate(db, MIGRATIONS.slice(0, 7));
    db.exec("INSERT INTO entries (date, meal, food_key, name, grams, serving_label, quantity, kcal, protein, carbs, fat, created_at) VALUES ('2026-10-01', 'lunch', 'local:x', 'Moro', 200, '1 taza', 1, 300, 8, 50, 7, 1)");
    expect(await migrate(db)).toBe(SCHEMA_VERSION);
    for (const table of ['plan_services', 'plan_marks', 'plan_events']) expect(count(db, `SELECT COUNT(*) AS n FROM ${table}`)).toBe(0);
    expect(db.prepare('SELECT name FROM entries').all()).toEqual([{ name: 'Moro' }]);
    db.close();
  });
});

describe('the example service', () => {
  it('starts assigned, only once, and becomes active when day 1 is picked', async () => {
    await phone();
    const first = await createExampleService('svc-1', 'guide_bulk', EXAMPLE_TEMPLATE, 1);
    const again = await createExampleService('svc-2', 'guide_cut', EXAMPLE_TEMPLATE, 2);
    expect(first).toMatchObject({ id: 'svc-1', product: 'guide_bulk', state: 'assigned', example: true, startDate: null });
    expect(again.id).toBe('svc-1');
    await activateService('svc-1', START, 3);
    expect(await getExampleService()).toMatchObject({ state: 'active', startDate: START });
    await expect(activateService('svc-1', START, 4)).rejects.toThrow('service_transition:active->active');
  });

  it('only a guide can be the example', async () => {
    await phone();
    await expect(createExampleService('svc-1', 'plan_8', EXAMPLE_TEMPLATE, 1)).rejects.toThrow('example_not_guide');
  });

  it('nothing can be marked before day 1 is picked', async () => {
    await phone();
    await createExampleService('svc-1', 'guide_cut', EXAMPLE_TEMPLATE, 1);
    await expect(setMark('svc-1', dayTarget(1), true, ev())).rejects.toThrow('service_not_active');
    await expect(logMeal('svc-1', mealTarget(1, 'lunch'), mealEntries(lunch, START, 'es'), ev())).rejects.toThrow('service_not_active');
  });

  it('removing the example removes its marks and events, never the diary', async () => {
    const db = await activeGuide();
    await logMeal('svc-1', mealTarget(1, 'lunch'), mealEntries(lunch, START, 'es'), ev());
    await setMark('svc-1', dayTarget(1), true, ev());
    await deleteExampleService('svc-1');
    expect(await getExampleService()).toBeNull();
    expect(count(db, 'SELECT COUNT(*) AS n FROM plan_marks') + count(db, 'SELECT COUNT(*) AS n FROM plan_events')).toBe(0);
    expect(await getEntriesForDate(START)).toHaveLength(lunch.items.length);
  });
});

describe('«Lo comí»', () => {
  it('writes a fixed copy of the meal in the diary and marks it, with one event', async () => {
    await activeGuide();
    const entries = mealEntries(lunch, START, 'es', 0.75);
    const res = await logMeal('svc-1', mealTarget(1, 'lunch'), entries, ev());
    expect(res.status).toBe('logged');
    const diary = await getEntriesForDate(START);
    expect(diary.map((e) => [e.foodKey, e.grams, e.kcal])).toEqual(entries.map((e) => [e.foodKey, e.grams, e.kcal]));
    expect((await listMarks('svc-1'))[mealTarget(1, 'lunch')]).toMatchObject({ done: true });
    expect(await pendingEvents(null, 0)).toHaveLength(1);
  });

  it('a double tap never logs the meal twice', async () => {
    await activeGuide();
    const target = mealTarget(1, 'lunch');
    const [a, b] = await Promise.all([
      logMeal('svc-1', target, mealEntries(lunch, START, 'es'), ev()),
      logMeal('svc-1', target, mealEntries(lunch, START, 'es'), ev()),
    ]);
    expect([a.status, b.status].sort()).toEqual(['already', 'logged']);
    expect(await getEntriesForDate(START)).toHaveLength(lunch.items.length);
    expect(await pendingEvents(null, 0)).toHaveLength(1);
  });

  it('undo deletes exactly what it wrote and unmarks; a second undo does nothing', async () => {
    await activeGuide();
    const target = mealTarget(1, 'lunch');
    await logMeal('svc-1', target, mealEntries(lunch, START, 'es'), ev());
    expect(await undoMeal('svc-1', target, ev())).toBe(true);
    expect(await getEntriesForDate(START)).toHaveLength(0);
    expect((await listMarks('svc-1'))[target]).toMatchObject({ done: false, entries: [] });
    expect(await undoMeal('svc-1', target, ev())).toBe(false);
    expect((await pendingEvents(null, 0)).map((e) => e.done)).toEqual([true, false]);
  });

  it('the same event again cannot bring back an undone meal', async () => {
    await activeGuide();
    const target = mealTarget(1, 'lunch');
    const first = ev();
    await logMeal('svc-1', target, mealEntries(lunch, START, 'es'), first);
    await undoMeal('svc-1', target, ev());
    await expect(logMeal('svc-1', target, mealEntries(lunch, START, 'es'), first)).rejects.toThrow('event_repeated');
    expect(await getEntriesForDate(START)).toHaveLength(0);
    expect((await listMarks('svc-1'))[target].done).toBe(false);
  });

  it('undo leaves alone an entry deleted by hand, and one whose id now belongs to another food', async () => {
    const db = await activeGuide();
    const target = mealTarget(1, 'lunch');
    const res = await logMeal('svc-1', target, mealEntries(lunch, START, 'es'), ev());
    if (res.status !== 'logged') throw new Error('not logged');
    const [gone, replaced] = res.ids;
    db.prepare('DELETE FROM entries WHERE id = ?').run(gone);
    // As after restoring a backup from another phone: same id, another food.
    db.prepare("UPDATE entries SET food_key = 'local:otro', name = 'Otro' WHERE id = ?").run(replaced);
    expect(await undoMeal('svc-1', target, ev())).toBe(true);
    expect((await getEntriesForDate(START)).map((e) => e.name)).toEqual(['Otro']);
  });

  it('changing the template later never changes what was logged', async () => {
    await activeGuide();
    const entries = mealEntries(lunch, START, 'es');
    await logMeal('svc-1', mealTarget(1, 'lunch'), entries, ev());
    const changed = { ...lunch, items: lunch.items.map((i) => ({ ...i, grams: i.grams * 2 })) };
    expect(mealEntries(changed, START, 'es')[0].kcal).toBeCloseTo(entries[0].kcal * 2, 5);
    expect((await getEntriesForDate(START)).map((e) => e.kcal)).toEqual(entries.map((e) => e.kcal));
  });
});

describe('marks and the queue', () => {
  it('marking twice adds one event; unmarking adds another; the last one wins', async () => {
    await activeGuide();
    await setMark('svc-1', setTarget(1, 0, 1), true, ev());
    await setMark('svc-1', setTarget(1, 0, 1), true, ev());
    await setMark('svc-1', dayTarget(1), true, ev());
    await setMark('svc-1', dayTarget(1), false, ev());
    const marks = await listMarks('svc-1');
    expect(marks[setTarget(1, 0, 1)].done).toBe(true);
    expect(marks[dayTarget(1)].done).toBe(false);
    expect((await pendingEvents(null, 0)).map((e) => [e.target, e.done])).toEqual([
      [setTarget(1, 0, 1), true],
      [dayTarget(1), true],
      [dayTarget(1), false],
    ]);
  });

  it('an event leaves the queue only when its confirmation is saved; unknown ids change nothing', async () => {
    await activeGuide();
    const a = ev();
    const b = ev();
    await setMark('svc-1', dayTarget(1), true, a);
    await setMark('svc-1', dayTarget(2), true, b);
    await confirmEvents([a.id, 'nope'], 9_999);
    expect((await pendingEvents(null, 0)).map((e) => e.id)).toEqual([b.id]);
    await confirmEvents([a.id], 10_000);
    expect((await pendingEvents(null, 0)).map((e) => e.id)).toEqual([b.id]);
  });

  it('the queue survives closing the app: the events are on disk', async () => {
    const db = await activeGuide();
    await setMark('svc-1', dayTarget(1), true, ev());
    db.close();
    mockState.db = openFile();
    expect(await pendingEvents(null, 0)).toHaveLength(1);
    expect((await listMarks('svc-1'))[dayTarget(1)].done).toBe(true);
  });

  it('another account or an older epoch is never in the queue to send', async () => {
    await activeGuide();
    await setMark('svc-1', dayTarget(1), true, ev('cf_old', 0));
    await setMark('svc-1', dayTarget(2), true, ev('cf_new', 1));
    expect((await pendingEvents('cf_new', 1)).map((e) => e.target)).toEqual([dayTarget(2)]);
    expect(await pendingEvents('cf_new', 0)).toHaveLength(0);
    expect(await pendingEvents(null, 0)).toHaveLength(0);
  });
});

describe('backups', () => {
  it('services, marks and events are not in backups, and restoring one keeps them', async () => {
    await activeGuide();
    await logMeal('svc-1', mealTarget(1, 'lunch'), mealEntries(lunch, START, 'es'), ev());
    const backup = (await createBackup()) as { tables: Record<string, unknown[]> };
    expect(Object.keys(backup.tables).filter((t) => t.startsWith('plan_'))).toEqual([]);
    await restoreBackup(backup);
    expect(await getExampleService()).toMatchObject({ state: 'active' });
    expect((await listMarks('svc-1'))[mealTarget(1, 'lunch')].done).toBe(true);
  });
});
