import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { ApiError, deviceDeleteData } from './api';

/*
 * «Borrar todos mis datos» on a phone without a linked account deletes the server's copy first; if that fails (no network,
 * the server did not answer) the local wipe still goes ahead, never blocked (GPT-C03, decision of 8 Dec 2026). So the
 * server step is remembered in a minimal flag kept on purpose OUTSIDE the database (the secure storage, which the wipe does
 * not empty and which is never in a backup): no personal data, only when it was asked, how many tries and when to try again.
 * The flag is set before the request and cleared once the server confirms, so a crash in the middle leaves it set.
 *
 * The retry runs on the next launch and each time the app comes back to the foreground, with a growing pause because the
 * server limits deletions per hour. The device identity (secure storage) survives the wipe, so the retry signs as the same
 * phone. A refusal that cannot change (the phone has a linked account: that is deleted with «Eliminar cuenta vinculada»; or
 * another 4xx) ends it; after 30 days it stops too, as what is left on the server expires on its own (privacy policy, §8).
 */

export const PENDING_SERVER_DELETE_KEY = 'cf_pending_server_delete_v1';
const STORE_OPTIONS: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };
/** After this, the flag goes: what the server still holds for the phone expires by itself. */
export const PENDING_MAX_AGE_MS = 30 * 24 * 3_600_000;
const FIRST_PAUSE_MS = 60_000;
const MAX_PAUSE_MS = 6 * 3_600_000;

export type PendingServerDelete = { since: number; attempts: number; nextAt: number };

/** The storage of the flag (secure storage on a phone; nothing on the web, which has no device identity). */
export type FlagStore = {
  get: () => Promise<string | null>;
  set: (value: string) => Promise<void>;
  remove: () => Promise<void>;
};

const secureStore: FlagStore = {
  get: async () => (Platform.OS === 'web' ? null : SecureStore.getItemAsync(PENDING_SERVER_DELETE_KEY, STORE_OPTIONS)),
  set: async (value) => {
    if (Platform.OS !== 'web') await SecureStore.setItemAsync(PENDING_SERVER_DELETE_KEY, value, STORE_OPTIONS);
  },
  remove: async () => {
    if (Platform.OS !== 'web') await SecureStore.deleteItemAsync(PENDING_SERVER_DELETE_KEY, STORE_OPTIONS);
  },
};

function parse(raw: string | null): PendingServerDelete | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<PendingServerDelete>;
    if (typeof v.since === 'number' && typeof v.attempts === 'number' && typeof v.nextAt === 'number') return { since: v.since, attempts: v.attempts, nextAt: v.nextAt };
  } catch {
    // An unreadable flag is treated as a fresh one below.
  }
  return { since: Date.now(), attempts: 0, nextAt: 0 };
}

export async function readPendingServerDelete(store: FlagStore = secureStore): Promise<PendingServerDelete | null> {
  return parse(await store.get());
}

/** Remembers that the server step is owed (before asking the server). Never throws: the wipe must go on. */
export async function markServerDeletePending(now = Date.now(), store: FlagStore = secureStore): Promise<void> {
  try {
    const current = parse(await store.get());
    await store.set(JSON.stringify(current ?? { since: now, attempts: 0, nextAt: now }));
  } catch (error) {
    console.warn('Could not remember the pending server deletion', error);
  }
}

export async function clearServerDeletePending(store: FlagStore = secureStore): Promise<void> {
  try {
    await store.remove();
  } catch (error) {
    console.warn('Could not clear the pending server deletion', error);
  }
}

/** A refusal that a retry cannot change: a linked account (deleted apart) or any other client error but «too many». */
export function isFinalRefusal(error: unknown): boolean {
  if (!(error instanceof ApiError)) return false;
  if (error.code === 'account_linked') return true;
  const status = error.status ?? 0;
  // 401 (no session on this phone right now, or an expired one) and 408/429 can change: tried again later.
  return status >= 400 && status < 500 && status !== 401 && status !== 408 && status !== 429;
}

export type RetryResult = 'none' | 'waiting' | 'deleted' | 'failed' | 'given_up';

/**
 * Tries the owed server deletion once, if one is owed and its pause is over. Never throws.
 * `deleted`: done, flag cleared. `failed`: will try again later. `given_up`: a final refusal or 30 days passed, flag cleared.
 */
export async function retryPendingServerDelete(
  deps: { store?: FlagStore; remove?: () => Promise<unknown>; now?: () => number } = {},
): Promise<RetryResult> {
  const store = deps.store ?? secureStore;
  const now = (deps.now ?? Date.now)();
  let pending: PendingServerDelete | null;
  try {
    pending = await readPendingServerDelete(store);
  } catch {
    return 'none';
  }
  if (!pending) return 'none';
  if (now - pending.since > PENDING_MAX_AGE_MS) {
    await clearServerDeletePending(store);
    return 'given_up';
  }
  if (now < pending.nextAt) return 'waiting';
  try {
    await (deps.remove ?? deviceDeleteData)();
    await clearServerDeletePending(store);
    return 'deleted';
  } catch (error) {
    if (isFinalRefusal(error)) {
      await clearServerDeletePending(store);
      return 'given_up';
    }
    const attempts = pending.attempts + 1;
    const pause = Math.min(FIRST_PAUSE_MS * 2 ** (attempts - 1), MAX_PAUSE_MS);
    try {
      await store.set(JSON.stringify({ since: pending.since, attempts, nextAt: now + pause }));
    } catch {
      // The flag stays as it was: the next launch tries again.
    }
    return 'failed';
  }
}

let running: Promise<RetryResult> | null = null;

/** The same, one at a time (launch and foreground can ask together). */
export function retryPendingServerDeleteOnce(): Promise<RetryResult> {
  if (!running) running = retryPendingServerDelete().finally(() => (running = null));
  return running;
}
