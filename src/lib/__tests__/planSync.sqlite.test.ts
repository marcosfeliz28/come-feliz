/// <reference types="jest" />
/*
 * «Retos y planes», phase B on real SQLite (node:sqlite): migration 9, storing what the server signed,
 * the queue that is sent (this account, the service's epoch, never the example), marks merged with the
 * events still waiting, a deletion from another phone (higher epoch) that wipes the local copy but never
 * the diary, and services of another account removed (docs/FASE_B.md; acceptance tests «Cola», «Borrado»).
 *
 * (Harness shared with guide.sqlite.test.ts.) What this does NOT prove: the network (planSyncRunner.ts) nor
 * expo-sqlite on a real phone.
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
  createExampleService,
  dropEvents,
  getBoughtGuide,
  lastServerTime,
  listMarks,
  logMeal,
  pendingSyncEvents,
  saveServerService,
  saveServerServices,
  setMark,
  type EventMeta,
} from '../../db/planRepo';
import { runMigrations } from '../../db/migrate';
import { getEntriesForDate } from '../../db/repo';
import { MIGRATIONS, SCHEMA_VERSION } from '../../db/schema';
import { EXAMPLE_TEMPLATE, guideDay, mealEntries, mealTarget } from '../guideExample';
import type { ServerService } from '../planSync';
/* eslint-enable import/first */

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (file: string, opts?: object) => Db };

let dir: string;
const openFile = (file = 'phone.db') => new DatabaseSync(path.join(dir, file), { enableForeignKeyConstraints: false });
const migrate = (db: Db, migrations: readonly string[] = MIGRATIONS) => runMigrations(mockAsTx(db), migrations, (task) => mockInTransaction(db, task));

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-plansync-'));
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

const ACCOUNT = 'cf_account_a';
const OTHER = 'cf_account_b';
const NOW = 1_800_000_000_000;
let seq = 0;
const ev = (account: string | null, epoch = 0): EventMeta => ({ id: `ev-${++seq}`, account, epoch, at: 1_000 + seq });

function service(over: Partial<ServerService> = {}): ServerService {
  return {
    id: 'svc_server_0001',
    product: 'guide_cut',
    kind: 'guide',
    state: 'active',
    round: 1,
    template: EXAMPLE_TEMPLATE,
    startDate: '2026-10-01',
    endDate: '2026-10-21',
    pausesUsed: 0,
    pausedAt: null,
    epoch: 0,
    validUntil: NOW + 7 * 86_400_000,
    serverTime: NOW,
    signature: 'sig',
    marks: [],
    ...over,
  };
}

describe('migration 9', () => {
  it('adds the server fields to a phone at version 8 and keeps its example', async () => {
    const db = openFile();
    await migrate(db, MIGRATIONS.slice(0, 8));
    mockState.db = db;
    await createExampleService('svc-example', 'guide_cut', EXAMPLE_TEMPLATE, 1);
    expect(await migrate(db)).toBe(SCHEMA_VERSION);
    expect(db.prepare("SELECT id, example, epoch, account, valid_until FROM plan_services").all()).toEqual([
      { id: 'svc-example', example: 1, epoch: 0, account: null, valid_until: null },
    ]);
  });
});

describe('storing what the server sent', () => {
  it('keeps the services and their marks; the bought challenge is the running one', async () => {
    await phone();
    await saveServerServices(ACCOUNT, [service({ marks: [{ target: 'day:1', done: true }, { target: 'meal:1:lunch', done: false }] }), service({ id: 'svc_server_0002', state: 'assigned', round: 2, startDate: null, endDate: null })], NOW);
    expect(await listMarks('svc_server_0001')).toEqual({ 'day:1': { done: true, entries: [] }, 'meal:1:lunch': { done: false, entries: [] } });
    const bought = await getBoughtGuide(ACCOUNT);
    expect([bought?.id, bought?.state, bought?.validUntil, bought?.account, bought?.example]).toEqual(['svc_server_0001', 'active', NOW + 7 * 86_400_000, ACCOUNT, false]);
    expect(await lastServerTime()).toBe(NOW);
    expect(await getBoughtGuide(OTHER)).toBeNull();
  });

  it('events still waiting are applied again over the server marks', async () => {
    await phone();
    await saveServerServices(ACCOUNT, [service()], NOW);
    await setMark('svc_server_0001', 'day:2', true, ev(ACCOUNT));
    // The server does not have it yet: it says day 2 is not done.
    await saveServerServices(ACCOUNT, [service({ marks: [{ target: 'day:2', done: false }, { target: 'day:1', done: true }] })], NOW + 1);
    expect(await listMarks('svc_server_0001')).toEqual({ 'day:1': { done: true, entries: [] }, 'day:2': { done: true, entries: [] } });
  });

  it('a mark the server refused and no queued event explains goes away', async () => {
    await phone();
    await saveServerServices(ACCOUNT, [service()], NOW);
    const meta = ev(ACCOUNT);
    await setMark('svc_server_0001', 'day:3', true, meta);
    await dropEvents([meta.id]);
    await saveServerServices(ACCOUNT, [service()], NOW + 1);
    expect(await listMarks('svc_server_0001')).toEqual({});
  });

  it('«Lo comí» keeps its diary entries for undo while the server agrees the meal is done', async () => {
    await phone();
    await saveServerServices(ACCOUNT, [service()], NOW);
    const lunch = guideDay('cut', 1).meals[1];
    const target = mealTarget(1, 'lunch');
    const meta = ev(ACCOUNT);
    await logMeal('svc_server_0001', target, mealEntries(lunch, '2026-10-01', 'es'), meta);
    await saveServerServices(ACCOUNT, [service({ marks: [{ target, done: true }] })], NOW + 1);
    expect((await listMarks('svc_server_0001'))[target].entries.length).toBeGreaterThan(0);
  });
});

describe('the queue that is sent', () => {
  it('only this account, only the service\'s epoch, never the example', async () => {
    await phone();
    const example = await createExampleService('svc-example', 'guide_cut', EXAMPLE_TEMPLATE, 1);
    await activateService(example.id, '2026-10-01', 2);
    await setMark(example.id, 'day:1', true, ev(ACCOUNT));
    await saveServerServices(ACCOUNT, [service()], NOW);
    const good = ev(ACCOUNT);
    await setMark('svc_server_0001', 'day:1', true, good);
    await setMark('svc_server_0001', 'day:2', true, ev(OTHER));
    await setMark('svc_server_0001', 'day:3', true, ev(ACCOUNT, 5));
    expect((await pendingSyncEvents(ACCOUNT)).map((e) => e.id)).toEqual([good.id]);
  });
});

describe('the plan epoch is monotonic', () => {
  it('an older server answer is ignored: epoch and marks stay', async () => {
    const db = await phone();
    await saveServerServices(ACCOUNT, [service({ epoch: 5, marks: [{ target: 'day:3', done: true }] })], NOW);
    expect(Object.keys(await listMarks('svc_server_0001'))).toEqual(['day:3']);
    await saveServerServices(ACCOUNT, [service({ epoch: 4, marks: [], state: 'deleted' })], NOW + 1);
    expect(Object.keys(await listMarks('svc_server_0001'))).toEqual(['day:3']);
    expect(db.prepare("SELECT epoch, state FROM plan_services WHERE id = 'svc_server_0001'").get()).toEqual({ epoch: 5, state: 'active' });
    // Same epoch applies (the mark goes); a newer one clears and applies.
    await saveServerServices(ACCOUNT, [service({ epoch: 5, marks: [] })], NOW + 2);
    expect(await listMarks('svc_server_0001')).toEqual({});
    await saveServerServices(ACCOUNT, [service({ epoch: 6, marks: [{ target: 'day:1', done: true }] })], NOW + 3);
    expect(Object.keys(await listMarks('svc_server_0001'))).toEqual(['day:1']);
    expect(db.prepare("SELECT epoch FROM plan_services WHERE id = 'svc_server_0001'").get()).toEqual({ epoch: 6 });
  });
});

describe('deleting from another phone', () => {
  it('a higher epoch wipes the local marks and queue of that service, but never the diary', async () => {
    await phone();
    await saveServerServices(ACCOUNT, [service()], NOW);
    const lunch = guideDay('cut', 1).meals[1];
    await logMeal('svc_server_0001', mealTarget(1, 'lunch'), mealEntries(lunch, '2026-10-01', 'es'), ev(ACCOUNT));
    await setMark('svc_server_0001', 'day:1', true, ev(ACCOUNT));
    const diary = (await getEntriesForDate('2026-10-01')).length;
    expect(diary).toBeGreaterThan(0);
    await saveServerService(ACCOUNT, service({ state: 'deleted', epoch: 1, startDate: null, endDate: null }), NOW + 1);
    expect(await listMarks('svc_server_0001')).toEqual({});
    expect(await pendingSyncEvents(ACCOUNT)).toEqual([]);
    expect((await getEntriesForDate('2026-10-01')).length).toBe(diary);
    expect(await getBoughtGuide(ACCOUNT)).toBeNull();
  });

  it('an incomplete answer never deletes services, marks or queue; other accounts are untouched; the example stays', async () => {
    const db = await phone();
    await createExampleService('svc-example', 'guide_cut', EXAMPLE_TEMPLATE, 1);
    await saveServerServices(OTHER, [service({ id: 'svc_other_0001' })], NOW);
    await setMark('svc_other_0001', 'day:1', true, ev(OTHER));
    await saveServerServices(ACCOUNT, [service(), service({ id: 'svc_server_0002', round: 2 })], NOW + 1);
    await setMark('svc_server_0002', 'day:1', true, ev(ACCOUNT));
    // The server answers valid but without svc_server_0002: nothing local goes.
    await saveServerServices(ACCOUNT, [service()], NOW + 2);
    expect(db.prepare('SELECT id FROM plan_services ORDER BY id').all()).toEqual([{ id: 'svc-example' }, { id: 'svc_other_0001' }, { id: 'svc_server_0001' }, { id: 'svc_server_0002' }]);
    expect(db.prepare("SELECT COUNT(*) AS n FROM plan_events WHERE service_id = 'svc_other_0001'").get()).toEqual({ n: 1 });
    expect(db.prepare("SELECT COUNT(*) AS n FROM plan_events WHERE service_id = 'svc_server_0002'").get()).toEqual({ n: 1 });
    expect(await listMarks('svc_server_0002')).toEqual({ 'day:1': { done: true, entries: [] } });
    // An explicit «deleted» still clears that service's marks and queue.
    await saveServerServices(ACCOUNT, [service({ id: 'svc_server_0002', state: 'deleted', epoch: 1, startDate: null, endDate: null })], NOW + 3);
    expect(await listMarks('svc_server_0002')).toEqual({});
    expect(db.prepare("SELECT COUNT(*) AS n FROM plan_events WHERE service_id = 'svc_server_0002'").get()).toEqual({ n: 0 });
  });
});
