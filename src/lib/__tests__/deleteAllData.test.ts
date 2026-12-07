/// <reference types="jest" />
/*
 * «Borrar todos mis datos de este teléfono» (security point 66): every table, the secure storage, the files and the
 * reminders go; a failing step does not stop the others and is reported; the owners of unsent chat text are read before
 * the database is emptied.
 */
const mockVault = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'device',
  getItemAsync: async (key: string) => mockVault.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => void mockVault.set(key, value),
  deleteItemAsync: async (key: string) => void mockVault.delete(key),
}));
jest.mock('expo-crypto', () => ({ getRandomBytes: (n: number) => Uint8Array.from({ length: n }, (_, i) => (i * 5 + 1) % 256) }));
jest.mock('../../db', () => jest.requireActual('../../testSupport/sqliteDb').dbModule());

const mockDeleted: string[] = [];
const mockExisting = new Set<string>();
const mockSwept: number[] = [];
jest.mock('expo-file-system', () => {
  class MockDirectory {
    readonly path: string;
    constructor(...parts: (string | MockDirectory)[]) {
      this.path = parts.map((p) => (typeof p === 'string' ? p : p.path)).join('/');
    }
    get exists() {
      return mockExisting.has(this.path);
    }
    delete() {
      if (this.path.endsWith('/progreso') && mockExisting.has('fail-progreso')) throw new Error('busy');
      mockDeleted.push(this.path);
      mockExisting.delete(this.path);
    }
    list() {
      return [];
    }
  }
  return { Directory: MockDirectory, File: class {}, Paths: { cache: new MockDirectory('cache'), document: new MockDirectory('document') } };
});
jest.mock('../chatAudioSweep', () => ({ sweepChatAudioLeftovers: (now: number) => mockSwept.push(now) }));
const mockNotifications = { cancelAllScheduledNotificationsAsync: jest.fn(async () => undefined), dismissAllNotificationsAsync: jest.fn(async () => undefined) };
jest.mock('expo-notifications', () => mockNotifications);

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { addEntry, kvGet, kvSet } from '../../db/repo';
import { getDb } from '../../db';
import { closeTestDb, openTestDb } from '../../testSupport/sqliteDb';
import { forgetChatKeys } from '../chatKeys';
import { forgetChatOutbox } from '../chatTextOutbox';
import { collectOwners, deleteAllLocalData, wipeDatabase, wipeFiles, WIPE_CACHE_FOLDERS, WIPE_DOCUMENT_FOLDERS, type WipeDeps } from '../deleteAllData';
import { wipeWordTyped } from '../../components/DeleteAllDataModal';

const OWNER = 'cf_' + 'A'.repeat(43);
const OTHER = 'cf_' + 'B'.repeat(43);

beforeEach(async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  mockVault.clear();
  mockDeleted.length = 0;
  mockExisting.clear();
  mockSwept.length = 0;
  mockNotifications.cancelAllScheduledNotificationsAsync.mockClear();
  await openTestDb();
});
afterEach(() => {
  closeTestDb();
  jest.restoreAllMocks();
});

const fakeDeps = (over: Partial<WipeDeps> = {}): WipeDeps & { calls: string[] } => {
  const calls: string[] = [];
  return {
    calls,
    collectOwners: async () => (calls.push('owners'), [OWNER]),
    wipeDatabase: async () => void calls.push('database'),
    forgetChatKeys: async () => void calls.push('keys'),
    forgetChatOutbox: async (owners) => void calls.push(`outbox:${owners.join(',')}`),
    forgetIntakeDraft: async () => void calls.push('intake'),
    wipeFiles: async () => void calls.push('files'),
    cancelNotifications: async () => void calls.push('notifications'),
    resetMemory: () => void calls.push('memory'),
    ...over,
  };
};

describe('deleteAllLocalData', () => {
  it('runs every step, reading the owners before the database is emptied', async () => {
    const deps = fakeDeps();
    expect(await deleteAllLocalData(deps)).toEqual({ ok: true, failed: [] });
    expect(deps.calls[0]).toBe('owners');
    expect(deps.calls.indexOf('owners')).toBeLessThan(deps.calls.indexOf('database'));
    expect(deps.calls).toEqual(expect.arrayContaining(['database', 'keys', `outbox:${OWNER}`, 'intake', 'files', 'notifications', 'memory']));
  });

  it('does not stop at a failing step, reports it, and never throws', async () => {
    const deps = fakeDeps({
      wipeDatabase: async () => { throw new Error('locked'); },
      forgetChatKeys: async () => { throw new Error('keychain'); },
    });
    const result = await deleteAllLocalData(deps);
    expect(result).toEqual({ ok: false, failed: ['database', 'secure_storage'] });
    // The other secure-storage steps and the later steps still ran.
    expect(deps.calls).toEqual(expect.arrayContaining(['intake', `outbox:${OWNER}`, 'files', 'notifications', 'memory']));
    const noOwners = await deleteAllLocalData(fakeDeps({ collectOwners: async () => { throw new Error('db'); }, cancelNotifications: async () => { throw new Error('x'); } }));
    expect(noOwners).toEqual({ ok: false, failed: ['notifications'] });
  });
  it('a free phone without a linked account: the server data goes first, before the database (no purchase needed)', async () => {
    const deps = fakeDeps({ deleteServerData: async () => void deps.calls.push('server') });
    expect(await deleteAllLocalData(deps)).toEqual({ ok: true, failed: [] });
    expect(deps.calls.indexOf('server')).toBeLessThan(deps.calls.indexOf('database'));
    // Offline: the local wipe still runs and the server step is reported, so the person can try again.
    const offline = fakeDeps({ deleteServerData: async () => { throw new Error('network'); } });
    expect(await deleteAllLocalData(offline)).toEqual({ ok: false, failed: ['server'] });
    expect(offline.calls).toEqual(expect.arrayContaining(['database', 'files', 'notifications']));
  });

  it('the real server step: nothing without a server; nothing for a linked account; otherwise the device delete', async () => {
    jest.resetModules();
    const calls: string[] = [];
    const run = async (apiUrl: string, linked: boolean) => {
      jest.resetModules();
      jest.doMock('../../config', () => ({ API_URL: apiUrl }));
      jest.doMock('../api', () => ({ deviceDeleteData: async () => void calls.push(`delete:${apiUrl}`) }));
      jest.doMock('../accountState', () => ({
        getLinkedAccount: async () => (linked ? { appUserId: OWNER, provider: 'apple', linkedAt: '' } : null),
        getStandaloneAppUserId: async () => null,
        resetAccountStateCache: () => undefined,
      }));
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- fresh module per case
      await (require('../deleteAllData') as typeof import('../deleteAllData')).deleteServerDeviceData();
    };
    await run('', false);
    await run('https://api.test', true);
    await run('https://api.test', false);
    expect(calls).toEqual(['delete:https://api.test']);
  });
});

describe('the real steps', () => {
  it('empties every table of the database (including ones a backup does not carry) and keeps the schema', async () => {
    await addEntry({
      date: '2026-12-01', meal: 'lunch', foodKey: 'local:x', name: 'Mangú', brand: null, grams: 100, servingLabel: 'g', quantity: 1,
      kcal: 100, protein: 1, carbs: 10, fat: 1, fiber: null, sugar: null, sodium: null,
    });
    await kvSet('profile', { x: 1 });
    await kvSet('chatPush', true);
    await kvSet(`suppTaking.v1:${OWNER}`, { ids: ['creatine'], reminder: { enabled: true, hour: 9, minute: 0 } });
    const db = await getDb();
    await db.runAsync("INSERT INTO favorites (food_key, created_at) VALUES ('local:x', 1)");
    await db.runAsync("INSERT INTO food_cache (food_key, data, updated_at) VALUES ('off:1', '{}', 1)");
    await db.runAsync("INSERT INTO weights (date, kg, created_at) VALUES ('2026-12-01', 70, 1)");
    await db.runAsync("INSERT INTO progress_photos (date, file, created_at) VALUES ('2026-12-01', 'a.jpg', 1)");

    await wipeDatabase();

    const tables = await db.getAllAsync<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'");
    expect(tables.length).toBeGreaterThan(15);
    for (const { name } of tables) {
      const row = await db.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM "${name}"`);
      expect({ name, n: row?.n }).toEqual({ name, n: 0 });
    }
    expect(await kvGet('profile')).toBeNull();
    // «Mis suplementos» (point 44) is health data: it goes with the rest.
    expect(await kvGet(`suppTaking.v1:${OWNER}`)).toBeNull();
  });

  it('finds the owners of unsent chat text from the profiles in kv, before the wipe', async () => {
    await kvSet(`personalRoutines:v1:${OWNER}`, {});
    await kvSet(`sw15.exerciseFavorites.v1:${OTHER}`, []);
    await kvSet('sw15.workoutSchedule.v1.not-an-app-user-id', {});
    await kvSet(`suppTaking.v1:${'cf_' + 'C'.repeat(43)}`, { ids: ['creatine'] });
    expect((await collectOwners()).sort()).toEqual([OWNER, OTHER, 'cf_' + 'C'.repeat(43)].sort());
  });

  it('removes the chat keys, the unsent text of every owner and the coach key pin from the secure storage', async () => {
    mockVault.set('come-feliz.chat-box-key.v1', 'secret');
    mockVault.set('come-feliz.coach-box-key-seen.v1', 'pub');
    mockVault.set(`come-feliz.chat-text-outbox.v1.${OWNER}`, JSON.stringify({ id: 'a'.repeat(24), count: 2 }));
    mockVault.set(`come-feliz.chat-text-outbox.v1.${OWNER}.${'a'.repeat(24)}.0`, 'chunk');
    mockVault.set(`come-feliz.chat-text-outbox.v1.${OWNER}.${'a'.repeat(24)}.1`, 'chunk');
    mockVault.set(`come-feliz.chat-text-outbox.v1.${OTHER}`, 'not-json');
    mockVault.set('cf_identity_seed_v1', 'seed');
    await forgetChatKeys();
    await forgetChatOutbox([OWNER, OTHER, 'not-an-owner', OWNER]);
    // An unreadable pointer is deleted too; only the device identity stays (see deleteAllData.ts).
    expect([...mockVault.keys()]).toEqual(['cf_identity_seed_v1']);
  });

  it('deletes the cache and document folders the app writes, sweeps every voice note and keeps going past a folder that fails', async () => {
    for (const name of WIPE_CACHE_FOLDERS) mockExisting.add(`cache/${name}`);
    for (const name of WIPE_DOCUMENT_FOLDERS) mockExisting.add(`document/${name}`);
    mockExisting.add('document/other-folder');
    mockExisting.add('fail-progreso');
    await expect(wipeFiles()).rejects.toThrow('busy');
    expect(mockDeleted.sort()).toEqual(
      [...WIPE_CACHE_FOLDERS.map((n) => `cache/${n}`), 'document/respaldos', 'document/por-anotar'].sort(),
    );
    expect(mockExisting.has('document/other-folder')).toBe(true);
    expect(mockSwept).toEqual([Number.MAX_SAFE_INTEGER]);
  });

  it('lists the undo copy folder, the exports, the chat and library PDFs and both photo folders', () => {
    expect([...WIPE_CACHE_FOLDERS]).toEqual(['exports', 'chat-pdf', 'library-pdf']);
    expect([...WIPE_DOCUMENT_FOLDERS]).toEqual(['respaldos', 'progreso', 'por-anotar']);
  });
});

describe('the typed confirmation', () => {
  it('accepts the word in any case with spaces around it, and nothing else', () => {
    expect(wipeWordTyped('BORRAR', 'BORRAR')).toBe(true);
    expect(wipeWordTyped('  borrar ', 'BORRAR')).toBe(true);
    expect(wipeWordTyped('borra', 'BORRAR')).toBe(false);
    expect(wipeWordTyped('', 'BORRAR')).toBe(false);
    expect(wipeWordTyped('BORRAR todo', 'BORRAR')).toBe(false);
    expect(wipeWordTyped('delete', 'DELETE')).toBe(true);
  });
});
