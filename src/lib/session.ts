import { APP_USER_ID_RE, getLinkedAccount, getStandaloneAppUserId, setLinkedAccount, setStandaloneAppUserId } from './accountState';
import { getIdentity, toBase64Url } from './identity';

/**
 * Session tokens for the Worker (POST /v1/session, docs/API.md): proof that this device holds the key
 * behind its app user id. A token is kept in memory until 5 minutes before it expires, and concurrent
 * callers share one request. The request itself is made by the caller (`fetchSession`, see api.ts).
 * The session is for the active id (accountState.ts): the linked account's, or the device's own.
 */
export type SessionRequest = { appUserId: string; publicKey: string; timestamp: number; signature: string };
export type SessionResponse = { token: string; expiresAt: string };
export type SessionFetcher = (body: SessionRequest) => Promise<SessionResponse>;

export const SESSION_MESSAGE_PREFIX = 'come-feliz/session/v1';
const REFRESH_MARGIN_MS = 5 * 60 * 1000;

let current: { token: string; expiresAt: number; appUserId: string } | null = null;
let pending: Promise<string | null> | null = null;
/** Bumped by `resetSession`, so a request started for the previous id doesn't become `current`. */
let generation = 0;
/** Server clock minus device clock, learned when the server rejects our timestamp. */
let clockOffset = 0;
let lastTimestamp = 0;

export function sessionMessage(appUserId: string, timestamp: number): string {
  return `${SESSION_MESSAGE_PREFIX}\n${appUserId}\n${timestamp}`;
}

/** Strictly increasing (the server rejects a timestamp that isn't newer than the last accepted one). */
function nextTimestamp(): number {
  lastTimestamp = Math.max(Math.round(Date.now() + clockOffset), lastTimestamp + 1);
  return lastTimestamp;
}

/**
 * Recovers from a clock problem, once: a "timestamp out of range" rejection gives the server time;
 * a "replay" rejection (the device clock went back since the last session) gives the last accepted
 * timestamp. Returns false for any other error.
 */
function correctClock(error: unknown): boolean {
  const e = error as { code?: unknown; data?: { reason?: unknown; serverTime?: unknown; lastTimestamp?: unknown } } | null;
  if (e?.code !== 'session_invalid') return false;
  if (e.data?.reason === 'timestamp' && typeof e.data.serverTime === 'number') {
    clockOffset = e.data.serverTime - Date.now();
    return true;
  }
  if (e.data?.reason === 'replay' && typeof e.data.lastTimestamp === 'number') {
    lastTimestamp = Math.max(lastTimestamp, e.data.lastTimestamp);
    return true;
  }
  return false;
}

/** The server no longer accepts this key for that id (the phone was unlinked or the account deleted). */
function isKeyMismatch(error: unknown): boolean {
  const e = error as { code?: unknown; data?: { reason?: unknown } } | null;
  return e?.code === 'session_invalid' && e.data?.reason === 'key_mismatch';
}

/**
 * This phone was removed from an account whose id was its own id (it founded it): the server says
 * which id it uses from now on. Null for any other error.
 */
function revokedNewId(error: unknown): string | null {
  const e = error as { code?: unknown; data?: { reason?: unknown; appUserId?: unknown } } | null;
  if (e?.code !== 'session_invalid' || e.data?.reason !== 'device_revoked') return null;
  const id = e.data.appUserId;
  return typeof id === 'string' && APP_USER_ID_RE.test(id) ? id : null;
}

/** Leaves the linked account `appUserId` if it is still the saved one (subscribers follow). */
async function leaveLinked(appUserId: string): Promise<void> {
  if ((await getLinkedAccount())?.appUserId === appUserId) await setLinkedAccount(null);
}

async function createSession(fetchSession: SessionFetcher): Promise<string | null> {
  const identity = await getIdentity();
  if (!identity) return null;
  const gen = generation;
  const linked = await getLinkedAccount();
  let appUserId = linked?.appUserId ?? (await getStandaloneAppUserId()) ?? identity.appUserId;
  let clockCorrected = false;
  let switches = 0;
  for (;;) {
    const timestamp = nextTimestamp();
    const signature = toBase64Url(identity.sign(sessionMessage(appUserId, timestamp)));
    try {
      const res = await fetchSession({ appUserId, publicKey: identity.publicKey, timestamp, signature });
      if (gen === generation) current = { token: res.token, expiresAt: Date.parse(res.expiresAt), appUserId };
      return res.token;
    } catch (error) {
      // Removed from the account (unlinked or revoked from another phone, or the account was deleted):
      // go back to this device's standalone id. Subscribers (purchases.ts) switch RevenueCat too.
      // At most two switches (account → standalone → the id the server names), never a loop.
      const newId = revokedNewId(error);
      if (newId && newId !== appUserId && switches < 2) {
        switches++;
        // Saved before leaving, so subscribers already see the new id.
        await setStandaloneAppUserId(newId);
        await leaveLinked(appUserId);
        appUserId = newId;
        continue;
      }
      const standalone = (await getStandaloneAppUserId()) ?? identity.appUserId;
      if (!newId && appUserId !== standalone && isKeyMismatch(error) && switches < 2) {
        switches++;
        await leaveLinked(appUserId);
        appUserId = standalone;
        continue;
      }
      // A device with a wrong clock: adopt the server's time (or last timestamp) and try once more.
      if (clockCorrected || !correctClock(error)) throw error;
      clockCorrected = true;
    }
  }
}

/** A valid session token, or null when this device has no identity (web). Throws what `fetchSession` throws. */
export function getSessionToken(fetchSession: SessionFetcher): Promise<string | null> {
  if (current && Date.now() + clockOffset < current.expiresAt - REFRESH_MARGIN_MS) return Promise.resolve(current.token);
  if (!pending) {
    const request: Promise<string | null> = createSession(fetchSession).finally(() => {
      if (pending === request) pending = null;
    });
    pending = request;
  }
  return pending;
}

export function sessionBelongsTo(token: string, appUserId: string): boolean {
  return current?.token === token && current.appUserId === appUserId;
}

/** Forgets `token` after the server rejected it, so the next call gets a new one. */
export function dropSession(token: string): void {
  if (current?.token === token) current = null;
}

/** Forgets the current session (the active app user id changed: linked, unlinked or deleted). */
export function resetSession(): void {
  generation++;
  current = null;
  pending = null;
}
