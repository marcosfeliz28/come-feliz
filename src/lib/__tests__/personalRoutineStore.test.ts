/// <reference types="jest" />

const mockKv = new Map<string, unknown>();
const mockReads: string[] = [];
let mockOwner: string | null;
let mockRunGate: Promise<void> | null = null;
let mockRunStarted: (() => void) | null = null;

const OWNER_A = `cf_${'a'.repeat(43)}`;
const OWNER_B = `cf_${'b'.repeat(43)}`;

const mockRunInTransaction = jest.fn(async (task: (tx: { runAsync(sql: string, key: string, value: string): Promise<void> }) => Promise<void>) => {
  const staged = new Map(mockKv);
  await task({
    runAsync: jest.fn(async (_sql: string, key: string, value: string) => {
      staged.set(key, JSON.parse(value));
      mockRunStarted?.();
      await mockRunGate;
    }),
  });
  mockKv.clear();
  staged.forEach((value, key) => mockKv.set(key, value));
});

jest.mock('../../db', () => ({ runInTransaction: (task: never) => mockRunInTransaction(task) }));
jest.mock('../../db/repo', () => ({
  kvGet: jest.fn(async (key: string) => {
    mockReads.push(key);
    return mockKv.get(key) ?? null;
  }),
}));

/* eslint-disable import/first -- synthetic DB doubles must be installed before the store loads */
import { beginAccountTransition, endAccountTransition } from '../accountState';
import {
  capturePersonalRoutinePermit,
  PERSONAL_ROUTINE_OWNER_CHANGED,
  PERSONAL_ROUTINE_OWNER_UNAVAILABLE,
  PERSONAL_ROUTINE_PROVENANCE_UNSUPPORTED,
  personalRoutineStorageKey,
  readPersonalRoutines,
  writePersonalRoutines,
  type PersonalRoutineOwnerSource,
} from '../personalRoutineStore';
import type { Routine } from '../routines';

const ownerSource: PersonalRoutineOwnerSource = { current: async () => mockOwner };
const routine = (id: string): Routine => ({
  id,
  name: `Routine ${id}`,
  items: [{ exercise: 'squat', sets: 3, reps: 8 }],
  createdAt: 1,
  updatedAt: 1,
});

const transitionTo = (owner: string | null) => {
  beginAccountTransition();
  mockOwner = owner;
  endAccountTransition();
};

beforeEach(() => {
  mockKv.clear();
  mockReads.length = 0;
  mockOwner = OWNER_A;
  mockRunGate = null;
  mockRunStarted = null;
  mockRunInTransaction.mockClear();
});

describe('owner-scoped personal routine store', () => {
  it('partitions A and B while preserving A after switching back', async () => {
    const permitA = await capturePersonalRoutinePermit(ownerSource);
    await writePersonalRoutines([routine('a')], ownerSource, permitA);

    transitionTo(OWNER_B);
    expect(await readPersonalRoutines(ownerSource)).toEqual([]);
    const permitB = await capturePersonalRoutinePermit(ownerSource);
    await writePersonalRoutines([routine('b')], ownerSource, permitB);

    transitionTo(OWNER_A);
    expect(await readPersonalRoutines(ownerSource)).toEqual([routine('a')]);
    expect(mockKv.get(personalRoutineStorageKey(OWNER_B))).toMatchObject({ ownerAppUserId: OWNER_B });
  });

  it('rejects an editor permit captured before A to B to A', async () => {
    const stale = await capturePersonalRoutinePermit(ownerSource);
    transitionTo(OWNER_B);
    transitionTo(OWNER_A);

    await expect(writePersonalRoutines([routine('stale')], ownerSource, stale)).rejects.toThrow(PERSONAL_ROUTINE_OWNER_CHANGED);
    expect(mockRunInTransaction).not.toHaveBeenCalled();
  });

  it('rolls back when A to B to A happens while the transaction is awaiting SQLite', async () => {
    const original = routine('original');
    const permit = await capturePersonalRoutinePermit(ownerSource);
    await writePersonalRoutines([original], ownerSource, permit);

    let release!: () => void;
    let started!: () => void;
    const entered = new Promise<void>((resolve) => {
      started = resolve;
    });
    mockRunStarted = started;
    mockRunGate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const pending = writePersonalRoutines([routine('replacement')], ownerSource, permit);
    await entered;
    transitionTo(OWNER_B);
    transitionTo(OWNER_A);
    release();

    await expect(pending).rejects.toThrow(PERSONAL_ROUTINE_OWNER_CHANGED);
    mockRunGate = null;
    const fresh = await capturePersonalRoutinePermit(ownerSource);
    expect(await readPersonalRoutines(ownerSource)).toEqual([original]);
    expect(fresh.ownerAppUserId).toBe(OWNER_A);
  });

  it('invalidates open permits across a simulated restore even when the owner stays A', async () => {
    const stale = await capturePersonalRoutinePermit(ownerSource);
    beginAccountTransition();
    endAccountTransition();

    await expect(writePersonalRoutines([routine('after-restore')], ownerSource, stale)).rejects.toThrow(PERSONAL_ROUTINE_OWNER_CHANGED);
    const fresh = await capturePersonalRoutinePermit(ownerSource);
    await writePersonalRoutines([routine('after-restore')], ownerSource, fresh);
    expect(await readPersonalRoutines(ownerSource)).toEqual([routine('after-restore')]);
  });

  it('fails closed when the owner contract cannot establish an identity', async () => {
    mockOwner = null;
    await expect(capturePersonalRoutinePermit(ownerSource)).rejects.toThrow(PERSONAL_ROUTINE_OWNER_UNAVAILABLE);
    await expect(readPersonalRoutines(ownerSource)).rejects.toThrow(PERSONAL_ROUTINE_OWNER_UNAVAILABLE);
    expect(mockRunInTransaction).not.toHaveBeenCalled();
  });

  it('never reads or adopts the historical routines key', async () => {
    mockKv.set('routines', [routine('legacy-unowned')]);
    expect(await readPersonalRoutines(ownerSource)).toEqual([]);
    expect(mockReads).toEqual([personalRoutineStorageKey(OWNER_A)]);
    expect(mockReads).not.toContain('routines');
    expect(mockKv.get('routines')).toEqual([routine('legacy-unowned')]);
  });

  it.each(['marcos', 'plan'])('keeps %s provenance outside the personal store', async (origin) => {
    const permit = await capturePersonalRoutinePermit(ownerSource);
    const delivered = [{ ...routine('delivered'), origin, grantId: 'synthetic-grant' }] as unknown as Routine[];
    await expect(writePersonalRoutines(delivered, ownerSource, permit)).rejects.toThrow(PERSONAL_ROUTINE_PROVENANCE_UNSUPPORTED);
    expect(mockRunInTransaction).not.toHaveBeenCalled();
  });

  it('does not expose delivered provenance injected into the personal envelope', async () => {
    mockKv.set(personalRoutineStorageKey(OWNER_A), {
      version: 1,
      scope: 'personal',
      ownerAppUserId: OWNER_A,
      routines: [{ ...routine('injected'), origin: 'plan', grantId: 'synthetic-grant' }],
    });
    expect(await readPersonalRoutines(ownerSource)).toEqual([]);
  });
});
