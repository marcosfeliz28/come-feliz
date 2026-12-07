/// <reference types="jest" />
/*
 * «Agregar a Mis rutinas» from «Mi plan» (audit point 52) on real SQLite (node:sqlite): editable copies in the active
 * owner's store, the plan version recorded in the same transaction (a second tap adds nothing), the 30-routine limit,
 * and nothing written for another owner. Harness copied from legacyRoutines.sqlite.test.ts.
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

let mockTransitioning = false;
const mockState: { db: Db | null } = { db: null };
const OWNER_A = `cf_${'A'.repeat(43)}`;
const OWNER_B = `cf_${'B'.repeat(43)}`;
let mockOwner: string | null = OWNER_A;
let mockIdentity: string | null = OWNER_A;
let mockStandalone: string | null = OWNER_A;
let mockLinked: { appUserId: string; provider: 'apple' | 'google'; linkedAt: string } | null = null;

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

jest.mock('../accountState', () => ({
  APP_USER_ID_RE: /^cf_[A-Za-z0-9_-]{43}$/,
  getActiveAppUserId: async () => mockOwner,
  getAccountTransitionVersion: () => 0,
  isAccountTransitioning: () => mockTransitioning,
  subscribeAccountTransition: () => () => undefined,
  getLinkedAccount: async () => mockLinked,
  getStandaloneAppUserId: async () => mockStandalone,
}));
jest.mock('../identity', () => ({ getIdentity: async () => (mockIdentity ? { appUserId: mockIdentity } : null) }));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { runMigrations } from '../../db/migrate';
import { MIGRATIONS } from '../../db/schema';
import type { PlanContent } from '../planContent';
import { importPlanRoutines, planVersionImported } from '../planRoutineImport';
import { planRoutineImportKey } from '../planRoutines';
import { personalRoutineStorageKey, readPersonalRoutines, type PersonalRoutineOwnerSource } from '../personalRoutineStore';
import type { Routine } from '../routines';
/* eslint-enable import/first */

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (file: string, opts?: object) => Db };

const ownerSource: PersonalRoutineOwnerSource = { current: async () => mockOwner };
let dir: string;
const opened: Db[] = [];
let idCounter = 0;
const newId = () => `plan-${++idCounter}`;

async function phone(): Promise<Db> {
  const db = new DatabaseSync(path.join(dir, 'phone.db'), { enableForeignKeyConstraints: false });
  opened.push(db);
  await runMigrations(mockAsTx(db), MIGRATIONS, (task) => mockInTransaction(db, task));
  mockState.db = db;
  return db;
}

const PLAN: PlanContent = {
  v: 2,
  kind: 'full',
  title: 'Plan de 4 semanas',
  days: [
    { label: 'Día 1', exercises: [{ name: 'Sentadilla', sets: '4', reps: '12', exercise: 'squat' }, { name: 'Trote suave', sets: '1', reps: '20 min' }] },
    { label: 'Día 2', exercises: [{ name: 'Plancha', sets: '3', reps: '30 s', exercise: 'plank' }] },
  ],
} as PlanContent;

const mine = () => readPersonalRoutines(ownerSource);
const setKv = (db: Db, key: string, value: unknown) =>
  db.prepare('INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, JSON.stringify(value));

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-plan-routines-'));
  mockOwner = OWNER_A;
  mockIdentity = OWNER_A;
  mockStandalone = OWNER_A;
  mockLinked = null;
  mockTransitioning = false;
  idCounter = 0;
});
afterEach(() => {
  for (const db of opened.splice(0)) db.close();
  mockState.db = null;
  fs.rmSync(dir, { recursive: true, force: true });
});

describe('importPlanRoutines', () => {
  it('adds editable copies once per plan version; a new version can be added again', async () => {
    await phone();
    const first = await importPlanRoutines(ownerSource, 'svcplan_abc12345', 100, PLAN, { newId, now: 7 });
    expect(first).toEqual({ status: 'added', added: 2, noRoom: 0, skipped: 1 });
    expect((await mine()).map((r) => r.name)).toEqual(['Plan de 4 semanas · Día 1', 'Plan de 4 semanas · Día 2']);
    expect(await planVersionImported(OWNER_A, 'svcplan_abc12345', 100)).toBe(true);

    expect(await importPlanRoutines(ownerSource, 'svcplan_abc12345', 100, PLAN, { newId, now: 8 })).toEqual({ status: 'already' });
    expect(await mine()).toHaveLength(2);

    // Marcos sent a new version: it can be added (the old copies stay; the person may have edited them).
    expect(await importPlanRoutines(ownerSource, 'svcplan_abc12345', 200, PLAN, { newId, now: 9 })).toMatchObject({ status: 'added', added: 2 });
    expect(await mine()).toHaveLength(4);
  });

  it('respects the limit of 30 routines and never replaces one', async () => {
    const db = await phone();
    const full: Routine[] = Array.from({ length: 30 }, (_, i) => ({ id: `m${i}`, name: `Mía ${i}`, items: [{ exercise: 'squat', sets: 3, reps: 10 }], createdAt: 1, updatedAt: 1 }));
    setKv(db, personalRoutineStorageKey(OWNER_A), { version: 1, scope: 'personal', ownerAppUserId: OWNER_A, routines: full });
    expect(await importPlanRoutines(ownerSource, 'svcplan_abc12345', 100, PLAN, { newId, now: 7 })).toEqual({ status: 'full', noRoom: 2, skipped: 1 });
    expect(await mine()).toEqual(full);
    expect(await planVersionImported(OWNER_A, 'svcplan_abc12345', 100)).toBe(false);
  });

  it('writes only the active owner\'s store and refuses when the owner changes meanwhile', async () => {
    const db = await phone();
    await importPlanRoutines(ownerSource, 'svcplan_abc12345', 100, PLAN, { newId, now: 7 });
    expect(db.prepare('SELECT value FROM kv WHERE key = ?').get(personalRoutineStorageKey(OWNER_B))).toBeUndefined();
    expect(db.prepare('SELECT value FROM kv WHERE key = ?').get(planRoutineImportKey(OWNER_B, 'svcplan_abc12345'))).toBeUndefined();

    let calls = 0;
    const switching: PersonalRoutineOwnerSource = { current: async () => (++calls > 2 ? OWNER_B : OWNER_A) };
    await expect(importPlanRoutines(switching, 'svcplan_other123', 1, PLAN, { newId, now: 8 })).rejects.toThrow();
    expect(await planVersionImported(OWNER_A, 'svcplan_other123', 1)).toBe(false);
    expect(await mine()).toHaveLength(2);
  });

  it('a plan with no library exercise adds nothing', async () => {
    await phone();
    const textOnly = { ...PLAN, days: [{ label: 'Día 1', exercises: [{ name: 'Bicicleta', sets: '1', reps: '30 min' }] }] } as PlanContent;
    expect(await importPlanRoutines(ownerSource, 'svcplan_abc12345', 100, textOnly, { newId })).toEqual({ status: 'none', skipped: 1 });
    expect(await mine()).toEqual([]);
  });
});
