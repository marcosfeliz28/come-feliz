/// <reference types="jest" />
// Each test reloads the modules (jest.resetModules) and does real Ed25519 work; on a busy Windows PC that went past the default 5 s.
jest.setTimeout(30000);

const randomBytes = (n: number) => crypto.getRandomValues(new Uint8Array(n));

const mockStore = new Map<string, string>();
const mockSecureStore = {
  AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 6,
  isAvailableAsync: jest.fn(async () => true),
  getItemAsync: jest.fn(async (key: string) => mockStore.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    mockStore.set(key, value);
  }),
};
const mockGetRandomBytes = jest.fn((n: number) => randomBytes(n));
jest.mock('expo-secure-store', () => mockSecureStore);
jest.mock('expo-crypto', () => ({ getRandomBytes: (n: number) => mockGetRandomBytes(n) }));
// The session client reads the (optional) linked account from kv: none here (see account.test.ts).
jest.mock('../../db/repo', () => ({ kvGet: async () => null, kvSet: async () => undefined, kvDelete: async () => undefined }));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { ed25519 } from '@noble/curves/ed25519';

import type * as IdentityModule from '../identity';
import type * as SessionModule from '../session';

/** Fresh copies of the modules (their in-memory caches start empty). */
function load(platform = 'ios'): { identity: typeof IdentityModule; session: typeof SessionModule } {
  jest.resetModules();
  jest.doMock('react-native', () => ({ Platform: { OS: platform } }));
  /* eslint-disable @typescript-eslint/no-require-imports -- fresh module instances per test */
  return { identity: require('../identity'), session: require('../session') };
  /* eslint-enable @typescript-eslint/no-require-imports */
}

// Independent helpers (Web APIs, not the code under test).
const hex = (text: string) => Uint8Array.from(text.match(/../g) ?? [], (h) => parseInt(h, 16));
const toHex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
const b64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const b64url = (bytes: Uint8Array) => b64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = (text: string) =>
  Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((text.length + 3) % 4)), (c) => c.charCodeAt(0));
const sha256 = async (bytes: Uint8Array) => new Uint8Array(await crypto.subtle.digest('SHA-256', Uint8Array.from(bytes)));
/** Ed25519 verification as the server does it (Web Crypto). */
async function webVerify(publicKey: Uint8Array, message: string, signature: Uint8Array): Promise<boolean> {
  const key = await crypto.subtle.importKey('raw', Uint8Array.from(publicKey), { name: 'Ed25519' }, false, ['verify']);
  return crypto.subtle.verify({ name: 'Ed25519' }, key, Uint8Array.from(signature), new TextEncoder().encode(message));
}

// RFC 8032 §7.1, test 1.
const RFC_SEED = hex('9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60');
const RFC_PUBLIC = hex('d75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a');

beforeEach(() => {
  mockStore.clear();
  jest.clearAllMocks();
});

describe('app user id', () => {
  it('is "cf_" + base64url(SHA-256(public key)), 43 chars without padding', async () => {
    const { identity } = load();
    const id = identity.identityFromSeed(RFC_SEED);
    expect(id.publicKey).toBe(b64url(RFC_PUBLIC));
    const expected = `cf_${b64url(await sha256(RFC_PUBLIC))}`;
    expect(id.appUserId).toBe(expected);
    expect(id.appUserId).toMatch(/^cf_[A-Za-z0-9_-]{43}$/);
    expect(identity.appUserIdFor(RFC_PUBLIC)).toBe(expected);
  });

  it('base64 helpers match btoa for every length', () => {
    const { identity } = load();
    for (let len = 0; len < 70; len++) {
      const bytes = randomBytes(len);
      expect(identity.toBase64(bytes)).toBe(b64(bytes));
      expect(identity.toBase64Url(bytes)).toBe(b64url(bytes));
      expect(Array.from(identity.fromBase64(identity.toBase64(bytes))!)).toEqual(Array.from(bytes));
    }
    expect(identity.fromBase64('not base64!')).toBeNull();
    expect(identity.fromBase64('abc')).toBeNull();
  });
});

describe('signatures (@noble/curves)', () => {
  it('match the RFC 8032 vector', () => {
    const { identity } = load();
    const sig = identity.identityFromSeed(RFC_SEED).sign('');
    expect(toHex(sig)).toBe(
      'e5564300c360ac729086e2cc806e828a84877f1eb8e5d974d873e065224901555fb8821590a33bacc61e39701cf9b46bd25bf5f0595bbe24655141438e7a100b',
    );
  });

  it('verify with @noble and with Web Crypto, as the server does', async () => {
    const { identity, session } = load();
    const id = identity.identityFromSeed(randomBytes(32));
    const message = session.sessionMessage(id.appUserId, 1790000000000);
    expect(message).toBe(`come-feliz/session/v1\n${id.appUserId}\n1790000000000`);
    const sig = id.sign(message);
    expect(sig).toHaveLength(64);
    const pub = fromB64url(id.publicKey);
    expect(pub).toHaveLength(32);
    const msg = new TextEncoder().encode(message);
    expect(ed25519.verify(sig, msg, pub)).toBe(true);
    expect(ed25519.verify(sig, new TextEncoder().encode(`${message}1`), pub)).toBe(false);
    expect(await webVerify(pub, message, sig)).toBe(true);
    expect(await webVerify(pub, `${message}1`, sig)).toBe(false);
    expect(await webVerify(pub, message, identity.identityFromSeed(randomBytes(32)).sign(message))).toBe(false);
  });
});

describe('getIdentity', () => {
  it('creates one key on first use, even with concurrent callers, and stores it for this device only', async () => {
    const { identity } = load();
    const results = await Promise.all([identity.getIdentity(), identity.getIdentity(), identity.getIdentity()]);
    expect(mockGetRandomBytes).toHaveBeenCalledTimes(1);
    expect(mockGetRandomBytes).toHaveBeenCalledWith(32);
    expect(mockSecureStore.setItemAsync).toHaveBeenCalledTimes(1);
    expect(mockSecureStore.setItemAsync).toHaveBeenCalledWith('cf_identity_seed_v1', expect.any(String), {
      keychainAccessible: mockSecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    });
    const stored = Uint8Array.from(atob(mockStore.get('cf_identity_seed_v1')!), (c) => c.charCodeAt(0));
    expect(stored).toHaveLength(32);
    expect(new Set(results.map((r) => r!.appUserId)).size).toBe(1);
    expect(results[0]!.appUserId).toBe(identity.identityFromSeed(stored).appUserId);
  });

  it('reuses the stored key after a restart', async () => {
    const first = await load().identity.getIdentity();
    const second = await load().identity.getIdentity();
    expect(second!.appUserId).toBe(first!.appUserId);
    expect(mockGetRandomBytes).toHaveBeenCalledTimes(1);
  });

  it('never replaces the key when reading it fails, and tries again later', async () => {
    mockStore.set('cf_identity_seed_v1', b64(RFC_SEED));
    const { identity } = load();
    jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    mockSecureStore.getItemAsync.mockRejectedValueOnce(new Error('keychain locked'));
    expect(await identity.getIdentity()).toBeNull();
    expect(mockSecureStore.setItemAsync).not.toHaveBeenCalled();
    expect((await identity.getIdentity())!.publicKey).toBe(b64url(RFC_PUBLIC));
  });

  it('is null on web and when secure storage is unavailable', async () => {
    expect(await load('web').identity.getIdentity()).toBeNull();
    mockSecureStore.isAvailableAsync.mockResolvedValueOnce(false);
    expect(await load().identity.getIdentity()).toBeNull();
    expect(mockSecureStore.setItemAsync).not.toHaveBeenCalled();
  });
});

describe('session client', () => {
  const NOW = Date.UTC(2026, 9, 1, 15, 0, 0);
  const iso = (ms: number) => new Date(ms).toISOString();

  beforeEach(() => jest.spyOn(Date, 'now').mockReturnValue(NOW));
  afterEach(() => jest.restoreAllMocks());

  it('sends a body the server can verify, and caches the token until 5 min before it expires', async () => {
    const { session } = load();
    const bodies: SessionModule.SessionRequest[] = [];
    const fetchSession = jest.fn(async (body: SessionModule.SessionRequest): Promise<SessionModule.SessionResponse> => {
      bodies.push(body);
      return { token: `t${bodies.length}`, expiresAt: iso(NOW + 3_600_000) };
    });
    const tokens = await Promise.all([session.getSessionToken(fetchSession), session.getSessionToken(fetchSession)]);
    expect(tokens).toEqual(['t1', 't1']);
    expect(fetchSession).toHaveBeenCalledTimes(1);
    const [first] = bodies;
    expect(first!.timestamp).toBe(NOW);
    expect(first!.appUserId).toBe(`cf_${b64url(await sha256(fromB64url(first!.publicKey)))}`);
    expect(await webVerify(fromB64url(first!.publicKey), session.sessionMessage(first!.appUserId, NOW), fromB64url(first!.signature))).toBe(true);

    jest.spyOn(Date, 'now').mockReturnValue(NOW + 54 * 60_000);
    expect(await session.getSessionToken(fetchSession)).toBe('t1');
    jest.spyOn(Date, 'now').mockReturnValue(NOW + 56 * 60_000);
    expect(await session.getSessionToken(fetchSession)).toBe('t2');

    session.dropSession('t2');
    expect(await session.getSessionToken(fetchSession)).toBe('t3');
    // Timestamps only go up.
    const stamps = bodies.map((b) => b.timestamp);
    expect([...stamps].sort((a, b) => a - b)).toEqual(stamps);
    expect(new Set(stamps).size).toBe(stamps.length);
  });

  it('corrects a wrong device clock once, using the server time', async () => {
    const { session } = load();
    const serverTime = NOW + 2 * 3_600_000;
    const fetchSession = jest.fn(async (body: SessionModule.SessionRequest) => {
      if (Math.abs(body.timestamp - serverTime) > 5 * 60_000) {
        throw Object.assign(new Error('session_invalid'), { code: 'session_invalid', data: { reason: 'timestamp', serverTime } });
      }
      return { token: 'ok', expiresAt: iso(serverTime + 3_600_000) };
    });
    expect(await session.getSessionToken(fetchSession)).toBe('ok');
    expect(fetchSession).toHaveBeenCalledTimes(2);
    expect(fetchSession.mock.calls[1]![0].timestamp).toBe(serverTime);
    // The cached token is judged with the corrected clock.
    expect(await session.getSessionToken(fetchSession)).toBe('ok');
    expect(fetchSession).toHaveBeenCalledTimes(2);
  });

  it('signs a newer timestamp once when the device clock went back since the last session', async () => {
    const { session } = load();
    const lastAccepted = NOW + 3 * 60_000;
    const fetchSession = jest.fn(async (body: SessionModule.SessionRequest) => {
      if (body.timestamp <= lastAccepted) {
        throw Object.assign(new Error('session_invalid'), { code: 'session_invalid', data: { reason: 'replay', lastTimestamp: lastAccepted } });
      }
      return { token: 'ok', expiresAt: iso(NOW + 3_600_000) };
    });
    expect(await session.getSessionToken(fetchSession)).toBe('ok');
    expect(fetchSession).toHaveBeenCalledTimes(2);
    expect(fetchSession.mock.calls[1]![0].timestamp).toBe(lastAccepted + 1);
  });

  it('does not retry other errors, and does not cache failures', async () => {
    const { session } = load();
    const failing = jest.fn(async () => {
      throw Object.assign(new Error('network'), { code: 'network' });
    });
    await expect(session.getSessionToken(failing)).rejects.toMatchObject({ code: 'network' });
    expect(failing).toHaveBeenCalledTimes(1);
    const ok = jest.fn(async () => ({ token: 'ok', expiresAt: iso(NOW + 3_600_000) }));
    expect(await session.getSessionToken(ok)).toBe('ok');
  });

  it('has no session without an identity (web)', async () => {
    const { session } = load('web');
    const fetchSession = jest.fn();
    expect(await session.getSessionToken(fetchSession)).toBeNull();
    expect(fetchSession).not.toHaveBeenCalled();
  });
});
