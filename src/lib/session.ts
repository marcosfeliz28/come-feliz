import { getIdentity, toBase64Url } from './identity';

/**
 * Session tokens for the Worker (POST /v1/session, docs/API.md): proof that this device holds the key
 * behind its app user id. A token is kept in memory until 5 minutes before it expires, and concurrent
 * callers share one request. The request itself is made by the caller (`fetchSession`, see api.ts).
 */
export type SessionRequest = { appUserId: string; publicKey: string; timestamp: number; signature: string };
export type SessionResponse = { token: string; expiresAt: string };
export type SessionFetcher = (body: SessionRequest) => Promise<SessionResponse>;

export const SESSION_MESSAGE_PREFIX = 'come-feliz/session/v1';
const REFRESH_MARGIN_MS = 5 * 60 * 1000;

let current: { token: string; expiresAt: number } | null = null;
let pending: Promise<string | null> | null = null;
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

async function createSession(fetchSession: SessionFetcher): Promise<string | null> {
  const identity = await getIdentity();
  if (!identity) return null;
  for (let attempt = 0; ; attempt++) {
    const timestamp = nextTimestamp();
    const signature = toBase64Url(identity.sign(sessionMessage(identity.appUserId, timestamp)));
    try {
      const res = await fetchSession({ appUserId: identity.appUserId, publicKey: identity.publicKey, timestamp, signature });
      current = { token: res.token, expiresAt: Date.parse(res.expiresAt) };
      return res.token;
    } catch (error) {
      // A device with a wrong clock: adopt the server's time (or last timestamp) and try once more.
      if (attempt > 0 || !correctClock(error)) throw error;
    }
  }
}

/** A valid session token, or null when this device has no identity (web). Throws what `fetchSession` throws. */
export function getSessionToken(fetchSession: SessionFetcher): Promise<string | null> {
  if (current && Date.now() + clockOffset < current.expiresAt - REFRESH_MARGIN_MS) return Promise.resolve(current.token);
  if (!pending) {
    pending = createSession(fetchSession).finally(() => {
      pending = null;
    });
  }
  return pending;
}

/** Forgets `token` after the server rejected it, so the next call gets a new one. */
export function dropSession(token: string): void {
  if (current?.token === token) current = null;
}
