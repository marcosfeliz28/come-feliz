import { kvDelete, kvGet, kvSet } from '../db/repo';
import { getIdentity } from './identity';

/**
 * Optional linked account (Sign in with Apple / Google, docs/API.md «Cuenta vinculada»): which app user
 * id this device uses for sessions and RevenueCat. Kept in local kv under `LINKED_ACCOUNT_KV`, which
 * is device-only (never in backups: another phone must prove the account itself). Without it the
 * device uses its standalone id: its own id (identity.ts), or, after it was removed from an account it
 * founded (whose id was its own id), the id the server gave it then (`STANDALONE_ID_KV`, device-only
 * too). The sign-in flows live in account.ts.
 */
export type AccountProvider = 'apple' | 'google';
export type LinkedAccount = { appUserId: string; provider: AccountProvider; linkedAt: string };

export const LINKED_ACCOUNT_KV = 'linkedAccount';
export const STANDALONE_ID_KV = 'standaloneAppUserId';
export const APP_USER_ID_RE = /^cf_[A-Za-z0-9_-]{43}$/;

let loaded: Promise<LinkedAccount | null> | null = null;
let standalone: Promise<string | null> | null = null;
const listeners = new Set<(account: LinkedAccount | null) => void>();
export type AccountTransitionPhase = 'begin' | 'end';
const transitionListeners = new Set<(phase: AccountTransitionPhase) => void>();
let transitioning = false;
let transitionVersion = 0;
let transitionDepth = 0;

function notifyTransition(phase: AccountTransitionPhase): void {
  transitionListeners.forEach((listener) => {
    try {
      listener(phase);
    } catch (error) {
      console.warn('Account transition listener failed', error);
    }
  });
}

function notifyLinkedAccount(account: LinkedAccount | null): void {
  listeners.forEach((listener) => {
    try {
      listener(account);
    } catch (error) {
      console.warn('Linked account listener failed', error);
    }
  });
}

export function beginAccountTransition(): void {
  transitionDepth += 1;
  if (transitionDepth !== 1) return;
  transitionVersion += 1;
  transitioning = true;
  notifyTransition('begin');
}

export function endAccountTransition(): void {
  if (transitionDepth === 0) return;
  transitionDepth -= 1;
  if (transitionDepth !== 0) return;
  transitioning = false;
  notifyTransition('end');
}

export function isAccountTransitioning(): boolean {
  return transitioning;
}

/** Monotonic in-memory epoch: catches a complete begin/end transition across an awaited operation. */
export function getAccountTransitionVersion(): number {
  return transitionVersion;
}

export function subscribeAccountTransition(listener: (phase: AccountTransitionPhase) => void): () => void {
  transitionListeners.add(listener);
  return () => transitionListeners.delete(listener);
}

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
  beginAccountTransition();
  try {
    loaded = Promise.resolve(account);
    if (account) await kvSet(LINKED_ACCOUNT_KV, account);
    else await kvDelete(LINKED_ACCOUNT_KV);
  } finally {
    notifyLinkedAccount(account);
    endAccountTransition();
  }
}

/** The id the server gave this device when it left an account it founded, or null (use its own id). */
function getStandaloneOverride(): Promise<string | null> {
  if (!standalone) {
    standalone = kvGet<unknown>(STANDALONE_ID_KV)
      .then((v) => (typeof v === 'string' && APP_USER_ID_RE.test(v) ? v : null))
      .catch((error: unknown) => {
        console.warn('Standalone id unavailable', error);
        standalone = null;
        return null;
      });
  }
  return standalone;
}

/** The id this device uses when it is in no account. Null when it has no identity. */
export async function getStandaloneAppUserId(): Promise<string | null> {
  const identity = await getIdentity();
  if (!identity) return null;
  return (await getStandaloneOverride()) ?? identity.appUserId;
}

/**
 * Saves the standalone id the server answered (unlink, delete, revoke, or a session refused with
 * `device_revoked`) and tells the subscribers if it is the active id. Its own id is not stored.
 */
export async function setStandaloneAppUserId(appUserId: string): Promise<void> {
  if (!APP_USER_ID_RE.test(appUserId)) return;
  const identity = await getIdentity();
  if (!identity) return;
  const before = await getStandaloneOverride();
  const value = appUserId === identity.appUserId ? null : appUserId;
  if (value === before) return;
  beginAccountTransition();
  try {
    standalone = Promise.resolve(value);
    if (value) await kvSet(STANDALONE_ID_KV, value);
    else await kvDelete(STANDALONE_ID_KV);
  } finally {
    const linked = await getLinkedAccount();
    if (!linked) notifyLinkedAccount(null);
    endAccountTransition();
  }
}

/** Forgets what was read, so the next calls read the kv again (src/lib/deviceBinding.ts). */
export function resetAccountStateCache(): void {
  loaded = null;
  standalone = null;
}

export function subscribeLinkedAccount(listener: (account: LinkedAccount | null) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * The app user id for sessions and purchases: the linked account's, or this device's standalone id.
 * Null when this device has no identity (web, or secure storage unavailable).
 */
export async function getActiveAppUserId(): Promise<string | null> {
  const own = await getStandaloneAppUserId();
  if (!own) return null;
  return (await getLinkedAccount())?.appUserId ?? own;
}
