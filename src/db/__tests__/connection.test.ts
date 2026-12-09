/// <reference types="jest" />
/*
 * src/db/index.ts, QA 52 item 4: «Algo salió mal» at startup from ERR_USING_RELEASED_SHARED_OBJECT on a pending
 * prepareAsync. expo-sqlite is faked: each opened connection records its calls and can be «released».
 */
type FakeDb = {
  id: number;
  released: boolean;
  execAsync: jest.Mock;
  runAsync: jest.Mock;
  getFirstAsync: jest.Mock;
  getAllAsync: jest.Mock;
  prepareAsync: jest.Mock;
  withTransactionAsync: jest.Mock;
  withExclusiveTransactionAsync: jest.Mock;
  closeAsync: jest.Mock;
  databasePath: string;
};

const mockReleased = () => Object.assign(new Error("Call to function 'NativeDatabase.prepareAsync' has been rejected.\n→ Caused by: Cannot use shared object that was already released"), { code: 'ERR_USING_RELEASED_SHARED_OBJECT' });

const mockState: { dbs: FakeDb[]; openFailures: Error[]; opts: unknown[]; readsReleased: boolean } = { dbs: [], openFailures: [], opts: [], readsReleased: false };

function mockMakeDb(id: number): FakeDb {
  const db: FakeDb = {
    id,
    released: false,
    databasePath: 'comefeliz.db',
    execAsync: jest.fn(),
    runAsync: jest.fn(),
    getFirstAsync: jest.fn(),
    getAllAsync: jest.fn(),
    prepareAsync: jest.fn(),
    withTransactionAsync: jest.fn(),
    withExclusiveTransactionAsync: jest.fn(),
    closeAsync: jest.fn(),
  };
  const ifAlive = (value: (...a: unknown[]) => unknown) => async (...a: unknown[]) => {
    if (db.released) throw mockReleased();
    return value(...a);
  };
  db.execAsync.mockImplementation(ifAlive(() => undefined));
  db.runAsync.mockImplementation(ifAlive(() => ({ changes: 1 })));
  db.getFirstAsync.mockImplementation(ifAlive(() => ({ value: `"db${id}"` })));
  db.getAllAsync.mockImplementation(ifAlive(() => [{ id }]));
  db.prepareAsync.mockImplementation(ifAlive(() => ({ id })));
  db.withTransactionAsync.mockImplementation(ifAlive((task) => (task as () => unknown)()));
  db.withExclusiveTransactionAsync.mockImplementation(ifAlive((task) => (task as (t: unknown) => unknown)(db)));
  return db;
}

jest.mock('expo-sqlite', () => ({
  openDatabaseAsync: jest.fn(async (_name: string, opts: unknown) => {
    mockState.opts.push(opts);
    const failure = mockState.openFailures.shift();
    if (failure) throw failure;
    const db = mockMakeDb(mockState.dbs.length + 1);
    if (mockState.readsReleased) db.getFirstAsync.mockRejectedValue(mockReleased());
    mockState.dbs.push(db);
    return db;
  }),
}));
jest.mock('react-native', () => ({ Platform: { OS: 'android' } }));
jest.mock('../migrate', () => ({ runMigrations: jest.fn(async () => undefined) }));
jest.mock('../../lib/backupExclusionNative', () => ({ excludePrivateDataFromICloud: jest.fn() }));

type Db = typeof import('../index');
function load(): Db {
  let mod!: Db;
  jest.isolateModules(() => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require('../index') as Db;
  });
  return mod;
}

beforeEach(() => {
  mockState.dbs = [];
  mockState.openFailures = [];
  mockState.opts = [];
  mockState.readsReleased = false;
});

describe('the shared connection (QA 52 item 4)', () => {
  it('opens one connection for every caller, on a connection of its own (never the native cache), and never closes it', async () => {
    const m = load();
    const [a, b] = await Promise.all([m.getDb(), m.getDb()]);
    expect(a).toBe(b);
    expect(mockState.dbs).toHaveLength(1);
    expect(mockState.opts).toEqual([{ useNewConnection: true }]);
    await a.getFirstAsync('SELECT 1');
    expect(mockState.dbs[0]!.closeAsync).not.toHaveBeenCalled();
  });

  it('a released connection is dropped and the statement retried once on a fresh one', async () => {
    const m = load();
    const db = await m.getDb();
    mockState.dbs[0]!.released = true;
    await expect(db.getFirstAsync('SELECT value FROM kv WHERE key = ?', 'profile')).resolves.toEqual({ value: '"db2"' });
    expect(mockState.dbs).toHaveLength(2);
    expect(mockState.dbs[1]!.getFirstAsync).toHaveBeenCalledWith('SELECT value FROM kv WHERE key = ?', 'profile');
    // Later callers get the fresh connection straight away.
    await expect((await m.getDb()).getAllAsync('SELECT 1')).resolves.toEqual([{ id: 2 }]);
  });

  it('pending statements that all meet the released connection share ONE reopen', async () => {
    const m = load();
    const db = await m.getDb();
    mockState.dbs[0]!.released = true;
    const results = await Promise.all([db.prepareAsync('A'), db.getAllAsync('B'), db.runAsync('C'), db.execAsync('D')]);
    expect(results[0]).toEqual({ id: 2 });
    expect(mockState.dbs).toHaveLength(2);
  });

  it('retries only once: if the fresh connection fails the same way, the error reaches the caller (the screen offers «Reintentar»)', async () => {
    const m = load();
    const db = await m.getDb();
    mockState.dbs[0]!.released = true;
    mockState.readsReleased = true;
    await expect(db.getFirstAsync('X')).rejects.toMatchObject({ code: 'ERR_USING_RELEASED_SHARED_OBJECT' });
    expect(mockState.dbs).toHaveLength(2); // one reopen, no loop
  });

  it('other errors pass through untouched and keep the connection', async () => {
    const m = load();
    const db = await m.getDb();
    mockState.dbs[0]!.getFirstAsync.mockRejectedValueOnce(new Error('no such table: kv'));
    await expect(db.getFirstAsync('X')).rejects.toThrow('no such table');
    expect(await m.getDb()).toBe(db);
    expect(mockState.dbs).toHaveLength(1);
  });

  it('a transaction is not retried (part of it may have run), but the next call gets a fresh connection', async () => {
    const m = load();
    const db = await m.getDb();
    mockState.dbs[0]!.released = true;
    const task = jest.fn(async () => undefined);
    await expect(m.runInTransaction(task)).rejects.toMatchObject({ code: 'ERR_USING_RELEASED_SHARED_OBJECT' });
    expect(task).not.toHaveBeenCalled();
    await m.runInTransaction(task);
    expect(task).toHaveBeenCalledTimes(1);
    expect(mockState.dbs).toHaveLength(2);
    expect(await m.getDb()).not.toBe(db);
  });

  it('opening retries once when it meets a released object, and a failed open is not cached', async () => {
    const m = load();
    mockState.openFailures.push(mockReleased());
    await expect(m.getDb()).resolves.toBeDefined();
    expect(mockState.opts).toHaveLength(2);
    const n = load();
    mockState.openFailures.push(new Error('disk I/O error'));
    await expect(n.getDb()).rejects.toThrow('disk I/O error');
    await expect(n.getDb()).resolves.toBeDefined();
  });

  it('recognises the error by code or by the native message only', () => {
    const m = load();
    expect(m.isReleasedSharedObjectError(mockReleased())).toBe(true);
    expect(m.isReleasedSharedObjectError(new Error('Cannot use shared object that was already released'))).toBe(true);
    expect(m.isReleasedSharedObjectError(new Error('database is locked'))).toBe(false);
    expect(m.isReleasedSharedObjectError(null)).toBe(false);
  });
});
