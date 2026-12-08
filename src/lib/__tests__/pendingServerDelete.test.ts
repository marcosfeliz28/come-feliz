/// <reference types="jest" />
/*
 * GPT-C03 (decision of 8 Dec 2026): «Borrar todos mis datos» never waits for the server, but a failed server step is not
 * forgotten. A minimal flag in the secure storage (outside the database the wipe empties) survives the local wipe and the
 * app tries again at the next launch or when it comes back, with a growing pause; a final refusal or 30 days end it.
 */
import { ApiError } from '../api';

const mockVault = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 1,
  getItemAsync: async (key: string) => mockVault.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => void mockVault.set(key, value),
  deleteItemAsync: async (key: string) => void mockVault.delete(key),
}));
const mockDelete = jest.fn<Promise<unknown>, []>();
jest.mock('../api', () => ({ ...jest.requireActual('../api'), deviceDeleteData: () => mockDelete() }));
jest.mock('../../config', () => ({ ...jest.requireActual('../../config'), API_URL: 'https://api.test' }));
jest.mock('../accountState', () => ({ getLinkedAccount: async () => null, getStandaloneAppUserId: async () => null, resetAccountStateCache: () => undefined }));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { deleteAllLocalData, deleteServerDeviceData, type WipeStep } from '../deleteAllData';
import { PENDING_MAX_AGE_MS, PENDING_SERVER_DELETE_KEY, readPendingServerDelete, retryPendingServerDelete } from '../pendingServerDelete';
/* eslint-enable import/first */

const NOW = Date.UTC(2026, 11, 8, 12);
const offline = () => new ApiError('network', 0);

/** The local steps of the wipe as no-ops that also empty «everything else» of the vault but the flag, like the real ones. */
function localDeps(calls: string[]) {
  return {
    collectOwners: async () => [],
    wipeDatabase: async () => void calls.push('database'),
    forgetChatKeys: async () => {
      calls.push('keys');
      for (const k of [...mockVault.keys()]) if (k !== PENDING_SERVER_DELETE_KEY) mockVault.delete(k);
    },
    forgetChatOutbox: async () => undefined,
    forgetIntakeDraft: async () => undefined,
    wipeFiles: async () => void calls.push('files'),
    cancelNotifications: async () => undefined,
    resetMemory: () => undefined,
    deleteServerData: deleteServerDeviceData,
  };
}

beforeEach(() => {
  mockVault.clear();
  mockDelete.mockReset();
});

describe('the wipe remembers a failed server step', () => {
  it('offline: the local wipe still runs, the server step is reported and the flag survives the wipe', async () => {
    mockVault.set('chat-key', 'x');
    mockDelete.mockRejectedValue(offline());
    const calls: string[] = [];
    const result = await deleteAllLocalData(localDeps(calls));
    expect(result).toEqual({ ok: false, failed: ['server' as WipeStep] });
    expect(calls).toEqual(['database', 'keys', 'files']);
    expect(mockVault.has('chat-key')).toBe(false);
    expect(await readPendingServerDelete()).toMatchObject({ attempts: 0 });
  });

  it('online: the server confirms and no flag is left', async () => {
    mockDelete.mockResolvedValue({ deleted: true });
    expect(await deleteAllLocalData(localDeps([]))).toEqual({ ok: true, failed: [] });
    expect(mockVault.has(PENDING_SERVER_DELETE_KEY)).toBe(false);
  });

  it('a final refusal (linked account) leaves no flag: a retry could never succeed', async () => {
    mockDelete.mockRejectedValue(new ApiError('account_linked', 409));
    expect((await deleteAllLocalData(localDeps([]))).failed).toEqual(['server']);
    expect(mockVault.has(PENDING_SERVER_DELETE_KEY)).toBe(false);
  });
});

describe('the retry at launch or when the app comes back', () => {
  const owe = (over: Record<string, number> = {}) => mockVault.set(PENDING_SERVER_DELETE_KEY, JSON.stringify({ since: NOW, attempts: 0, nextAt: NOW, ...over }));

  it('nothing owed: nothing asked', async () => {
    expect(await retryPendingServerDelete({ now: () => NOW })).toBe('none');
    expect(mockDelete).not.toHaveBeenCalled();
  });

  it('back online: the server deletes and the flag goes', async () => {
    owe();
    mockDelete.mockResolvedValue({ deleted: true });
    expect(await retryPendingServerDelete({ now: () => NOW + 1000 })).toBe('deleted');
    expect(mockDelete).toHaveBeenCalledTimes(1);
    expect(mockVault.has(PENDING_SERVER_DELETE_KEY)).toBe(false);
  });

  it('still offline or rate limited: kept, with a growing pause before the next try', async () => {
    owe();
    mockDelete.mockRejectedValue(offline());
    expect(await retryPendingServerDelete({ now: () => NOW })).toBe('failed');
    const first = await readPendingServerDelete();
    expect(first).toMatchObject({ since: NOW, attempts: 1, nextAt: NOW + 60_000 });
    // Inside the pause: not asked again.
    expect(await retryPendingServerDelete({ now: () => NOW + 30_000 })).toBe('waiting');
    expect(mockDelete).toHaveBeenCalledTimes(1);
    mockDelete.mockRejectedValue(new ApiError('rate_limited', 429));
    expect(await retryPendingServerDelete({ now: () => NOW + 60_000 })).toBe('failed');
    expect(await readPendingServerDelete()).toMatchObject({ attempts: 2, nextAt: NOW + 60_000 + 120_000 });
  });

  it('a final refusal or 30 days end it: the flag goes and nothing loops', async () => {
    owe();
    mockDelete.mockRejectedValue(new ApiError('account_linked', 409));
    expect(await retryPendingServerDelete({ now: () => NOW })).toBe('given_up');
    expect(mockVault.has(PENDING_SERVER_DELETE_KEY)).toBe(false);
    owe();
    mockDelete.mockReset();
    expect(await retryPendingServerDelete({ now: () => NOW + PENDING_MAX_AGE_MS + 1 })).toBe('given_up');
    expect(mockDelete).not.toHaveBeenCalled();
    expect(mockVault.has(PENDING_SERVER_DELETE_KEY)).toBe(false);
  });

  it('no session on this phone right now (401 session_required) is not final: kept for later', async () => {
    owe();
    mockDelete.mockRejectedValue(new ApiError('session_required', 401));
    expect(await retryPendingServerDelete({ now: () => NOW })).toBe('failed');
    expect(mockVault.has(PENDING_SERVER_DELETE_KEY)).toBe(true);
  });

  it('a server error (5xx) or an unreadable flag is tried again, never dropped silently', async () => {
    mockVault.set(PENDING_SERVER_DELETE_KEY, 'not json');
    mockDelete.mockRejectedValue(new ApiError('server', 503));
    expect(await retryPendingServerDelete({ now: () => NOW })).toBe('failed');
    expect(await readPendingServerDelete()).toMatchObject({ attempts: 1 });
  });
});
