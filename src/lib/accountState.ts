import { kvDelete, kvGet, kvSet } from '../db/repo';
import { getIdentity } from './identity';

/**
 * Optional linked account (Sign in with Apple / Google, docs/API.md «Cuenta vinculada»): which app user
 * id this device uses for sessions and RevenueCat. Kept in local kv under `LINKED_ACCOUNT_KV`, which
 * is device-only (never in backups: another phone must prove the account itself). Without it the
 * device uses its own id (identity.ts). The sign-in flows live in account.ts.
 */
export type AccountProvider = 'apple' | 'google';
export type LinkedAccount = { appUserId: string; provider: AccountProvider; linkedAt: string };

export const LINKED_ACCOUNT_KV = 'linkedAccount';
export const APP_USER_ID_RE = /^cf_[A-Za-z0-9_-]{43}$/;

let loaded: Promise<LinkedAccount | null> | null = null;
const listeners = new Set<(account: LinkedAccount | null) => void>();

export function parseLinkedAccount(value: unknown): LinkedAccount | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Partial<LinkedAccount>;
  if (typeof v.appUserId !== 'string' || !APP_USER_ID_RE.test(v.appUserId)) return null;
  if (v.provider !== 'apple' && v.provider !== 'google') return null;
  return { appUserId: v.appUserId, provider: v.provider, linkedAt: typeof v.linkedAt === 'string' ? v.linkedAt : '' };
}

/** The linked account, or null. A read error is not cached (the next call reads again). */
export function getLinkedAccount(): Promise<LinkedAccount | null> {
  if (!loaded) {
    loaded = kvGet<unknown>(LINKED_ACCOUNT_KV)
      .then(parseLinkedAccount)
      .catch((error: unknown) => {
        console.warn('Linked account unavailable', error);
        loaded = null;
        return null;
      });
  }
  return loaded;
}

/** Saves (or clears) the linked account and tells the subscribers. */
export async function setLinkedAccount(account: LinkedAccount | null): Promise<void> {
  loaded = Promise.resolve(account);
  try {
    if (account) await kvSet(LINKED_ACCOUNT_KV, account);
    else await kvDelete(LINKED_ACCOUNT_KV);
  } finally {
    listeners.forEach((listener) => listener(account));
  }
}

export function subscribeLinkedAccount(listener: (account: LinkedAccount | null) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * The app user id for sessions and purchases: the linked account's, or this device's own.
 * Null when this device has no identity (web, or secure storage unavailable).
 */
export async function getActiveAppUserId(): Promise<string | null> {
  const identity = await getIdentity();
  if (!identity) return null;
  return (await getLinkedAccount())?.appUserId ?? identity.appUserId;
}
