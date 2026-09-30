/// <reference types="jest" />
/**
 * Optional linked account (account.ts, accountState.ts) with the native modules mocked and a fake
 * server behind `fetch`: which app user id sessions and RevenueCat use, the link / unlink / delete
 * state transitions, cancellations and errors, and when the sign-in buttons are offered.
 */
const mockKv = new Map<string, unknown>();
jest.mock('../../db/repo', () => ({
  kvGet: async (key: string) => (mockKv.has(key) ? JSON.parse(JSON.stringify(mockKv.get(key))) : null),
  kvSet: async (key: string, value: unknown) => {
    mockKv.set(key, JSON.parse(JSON.stringify(value)));
  },
  kvDelete: async (key: string) => {
    mockKv.delete(key);
  },
}));
jest.mock('../../db', () => ({ runInTransaction: jest.fn(), SCHEMA_VERSION: 1 }));

const mockSecret = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 6,
  isAvailableAsync: async () => true,
  getItemAsync: async (key: string) => mockSecret.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => {
    mockSecret.set(key, value);
  },
}));
jest.mock('expo-crypto', () => ({ getRandomBytes: (n: number) => crypto.getRandomValues(new Uint8Array(n)) }));

const mockEnv = { apiUrl: 'https://api.test', executionEnvironment: 'standalone' };
jest.mock('../../config', () => ({
  get API_URL() {
    return mockEnv.apiUrl;
  },
  REVENUECAT: {
    apiKey: 'appl_test',
    products: { basic: 'comefeliz_basic', plus: 'comefeliz_plus', coach: 'comefeliz_coach' },
    photoPack: 'comefeliz_fotos_100',
    coachMonth: 'comefeliz_coach_1m',
    entitlements: { basic: 'basic', plus: 'plus', coach: 'coach' },
  },
}));
jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    get executionEnvironment() {
      return mockEnv.executionEnvironment;
    },
    expoConfig: { version: '1.0.0' },
  },
  ExecutionEnvironment: { Bare: 'bare', Standalone: 'standalone', StoreClient: 'storeClient' },
}));

const mockSetCredits = jest.fn();
jest.mock('../../store/app', () => ({ useApp: { getState: () => ({ setCredits: mockSetCredits }) } }));

const customerInfo = { entitlements: { active: {} }, nonSubscriptionTransactions: [] };
const mockRcState = { appUserId: '' };
const mockRc = {
  configure: jest.fn((opts: { appUserID?: string }) => {
    mockRcState.appUserId = opts.appUserID ?? '$RCAnonymousID:x';
  }),
  addCustomerInfoUpdateListener: jest.fn(),
  getCustomerInfo: jest.fn(async () => customerInfo),
  invalidateCustomerInfoCache: jest.fn(async () => undefined),
  getAppUserID: jest.fn(async () => mockRcState.appUserId),
  logIn: jest.fn(async (id: string) => {
    mockRcState.appUserId = id;
    return { customerInfo, created: false };
  }),
  logOut: jest.fn(),
};
jest.mock('react-native-purchases', () => ({ __esModule: true, default: mockRc, PRODUCT_CATEGORY: {}, PURCHASES_ERROR_CODE: {} }));

const mockApple = {
  isAvailableAsync: jest.fn(async () => true),
  signInAsync: jest.fn(async (opts: { nonce?: string }) => ({
    identityToken: `apple-token-for-${opts.nonce}`,
    authorizationCode: 'apple-code',
    user: 'apple-user',
  })),
};
jest.mock('expo-apple-authentication', () => mockApple);

const mockGoogle = {
  GoogleSignin: {
    configure: jest.fn(),
    hasPlayServices: jest.fn(async () => true),
    signOut: jest.fn(async () => null),
    revokeAccess: jest.fn(async () => null),
    signIn: jest.fn(async () => ({ type: 'success', data: { idToken: 'google-token', user: { id: '1', email: 'x@gmail.com' } } })),
  },
  statusCodes: { SIGN_IN_CANCELLED: 'SIGN_IN_CANCELLED', PLAY_SERVICES_NOT_AVAILABLE: 'PLAY_SERVICES_NOT_AVAILABLE', IN_PROGRESS: 'IN_PROGRESS' },
};
jest.mock('@react-native-google-signin/google-signin', () => mockGoogle);

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import type * as AccountModule from '../account';
import type * as AccountStateModule from '../accountState';
import type * as BackupModule from '../backup';
import type * as IdentityModule from '../identity';
import type * as PurchasesModule from '../purchases';
import type * as SessionModule from '../session';

type Modules = {
  account: typeof AccountModule;
  state: typeof AccountStateModule;
  identity: typeof IdentityModule;
  session: typeof SessionModule;
  purchases: typeof PurchasesModule;
};

/** Fresh module instances (empty caches) for `platform`. */
function load(platform: 'ios' | 'android' | 'web' = 'ios'): Modules {
  jest.resetModules();
  jest.doMock('react-native', () => ({ Platform: { OS: platform }, Linking: { openURL: jest.fn() } }));
  /* eslint-disable @typescript-eslint/no-require-imports -- fresh module instances per test */
  return {
    account: require('../account'),
    state: require('../accountState'),
    identity: require('../identity'),
    session: require('../session'),
    purchases: require('../purchases'),
  };
  /* eslint-enable @typescript-eslint/no-require-imports */
}

/* ---------- fake server ---------- */

const X = `cf_${'X'.repeat(43)}`;
const NONCE = 'N'.repeat(43);
type Call = { path: string; body: Record<string, unknown>; auth: string | null };

const server = {
  calls: [] as Call[],
  /** App user ids (other than the device's own) this key may open sessions for. */
  linkedIds: new Set<string>(),
  link: { status: 200, body: { appUserId: X, switched: true } as Record<string, unknown> },
  del: { status: 200, body: {} as Record<string, unknown> },
  offline: false,
  own: '',
};

function reply(status: number, body: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => body } as Response;
}

const mockFetch = jest.fn(async (url: string, init: RequestInit) => {
  if (server.offline) throw new TypeError('Network request failed');
  const path = url.replace('https://api.test', '');
  const body = JSON.parse(String(init.body ?? '{}')) as Record<string, unknown>;
  const headers = init.headers as Record<string, string>;
  server.calls.push({ path, body, auth: headers.Authorization ?? null });
  switch (path) {
    case '/v1/session': {
      const id = body.appUserId as string;
      if (id !== server.own && !server.linkedIds.has(id)) return reply(401, { error: 'session_invalid', reason: 'key_mismatch' });
      return reply(200, { token: `session-for-${id}-${server.calls.length}`, expiresAt: new Date(Date.now() + 3_600_000).toISOString() });
    }
    case '/v1/account/nonce':
      return reply(200, { nonce: NONCE, expiresAt: new Date(Date.now() + 600_000).toISOString() });
    case '/v1/account/link':
      if (server.link.status === 200 && server.link.body.appUserId !== server.own) server.linkedIds.add(server.link.body.appUserId as string);
      return reply(server.link.status, server.link.body);
    case '/v1/account/unlink':
      server.linkedIds.clear();
      return reply(200, { appUserId: server.own, unlinked: true });
    case '/v1/account/delete':
      if (server.del.status === 200) server.linkedIds.clear();
      return reply(server.del.status, server.del.status === 200 ? { deleted: true, appUserId: server.own, appleTokenRevoked: null } : server.del.body);
    case '/v1/credits':
      return reply(200, { tier: 'plus', credits: { granted: 150, used: 1, remaining: 149 }, coachUntil: null, refreshed: true });
    default:
      return reply(404, { error: 'not_found' });
  }
});

const pathsCalled = () => server.calls.map((c) => c.path);
const sessionIds = () => server.calls.filter((c) => c.path === '/v1/session').map((c) => c.body.appUserId);
const lastAuthFor = (path: string) => server.calls.filter((c) => c.path === path).at(-1)?.auth ?? null;

/** Loads the modules, learns this device's own id and starts RevenueCat like the app does. */
async function start(platform: 'ios' | 'android' | 'web' = 'ios', linked: Record<string, unknown> | null = null): Promise<Modules> {
  if (linked) mockKv.set('linkedAccount', linked);
  const m = load(platform);
  server.own = (await m.identity.getIdentity())?.appUserId ?? '';
  if (linked && linked.appUserId !== server.own) server.linkedIds.add(linked.appUserId as string);
  await m.purchases.initPurchases(() => undefined);
  mockRc.logIn.mockClear();
  return m;
}

beforeAll(() => {
  globalThis.fetch = mockFetch as unknown as typeof fetch;
});

beforeEach(() => {
  mockKv.clear();
  mockSecret.clear();
  jest.clearAllMocks();
  mockRcState.appUserId = '';
  Object.assign(server, { calls: [], linkedIds: new Set<string>(), offline: false, own: '' });
  server.link = { status: 200, body: { appUserId: X, switched: true } };
  server.del = { status: 200, body: {} };
  mockEnv.apiUrl = 'https://api.test';
  mockEnv.executionEnvironment = 'standalone';
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID = 'web-client.apps.googleusercontent.com';
  process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID = '';
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => jest.restoreAllMocks());

describe('active app user id (sessions and RevenueCat)', () => {
  it('unlinked: sessions and RevenueCat use the device id', async () => {
    const m = await start();
    expect(await m.state.getActiveAppUserId()).toBe(server.own);
    expect(mockRc.configure).toHaveBeenCalledWith({ apiKey: 'appl_test', appUserID: server.own });
    await m.purchases.refreshPurchases();
    const { getCredits } = require('../api') as typeof import('../api'); // eslint-disable-line @typescript-eslint/no-require-imports
    await getCredits();
    expect(sessionIds()).toEqual([server.own]);
  });

  it('linked: sessions are signed for the account id with this device key, and RevenueCat starts with it', async () => {
    const m = await start('ios', { appUserId: X, provider: 'apple', linkedAt: '2026-09-30T00:00:00.000Z' });
    expect(mockRc.configure).toHaveBeenCalledWith({ apiKey: 'appl_test', appUserID: X });
    const fetchSession = jest.fn(async (body: SessionModule.SessionRequest) => ({
      token: 't',
      expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
      body,
    }));
    await m.session.getSessionToken(fetchSession);
    const body = fetchSession.mock.calls[0]![0];
    expect(body.appUserId).toBe(X);
    const identity = (await m.identity.getIdentity())!;
    expect(body.publicKey).toBe(identity.publicKey);
    const { ed25519 } = require('@noble/curves/ed25519') as typeof import('@noble/curves/ed25519'); // eslint-disable-line @typescript-eslint/no-require-imports
    const b64 = (t: string) => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((t.length + 3) % 4)), (c) => c.charCodeAt(0));
    expect(ed25519.verify(b64(body.signature), new TextEncoder().encode(m.session.sessionMessage(X, body.timestamp)), b64(body.publicKey))).toBe(true);
  });

  it('falls back to the device id when the server no longer accepts this key for the account', async () => {
    const m = await start('ios', { appUserId: X, provider: 'google', linkedAt: '' });
    server.linkedIds.clear(); // unlinked or deleted from another phone
    const changes: unknown[] = [];
    m.state.subscribeLinkedAccount((a) => changes.push(a));
    const { getCredits } = require('../api') as typeof import('../api'); // eslint-disable-line @typescript-eslint/no-require-imports
    await getCredits();
    expect(sessionIds()).toEqual([X, server.own]);
    expect(lastAuthFor('/v1/credits')).toMatch(new RegExp(`^Bearer session-for-${server.own}`));
    expect(mockKv.has('linkedAccount')).toBe(false);
    expect(changes).toEqual([null]);
    // RevenueCat follows (logIn with the device id; never logOut, which would make an anonymous id).
    await m.purchases.syncPurchasesUser();
    expect(mockRc.logIn).toHaveBeenCalledWith(server.own);
    expect(mockRc.logOut).not.toHaveBeenCalled();
  });

  it('key_mismatch for the device id itself is not retried', async () => {
    const m = await start();
    const fetchSession = jest.fn(async () => {
      throw Object.assign(new Error('x'), { code: 'session_invalid', data: { reason: 'key_mismatch' } });
    });
    await expect(m.session.getSessionToken(fetchSession)).rejects.toMatchObject({ code: 'session_invalid' });
    expect(fetchSession).toHaveBeenCalledTimes(1);
  });

  it('resetSession drops the cached token, and a request started for the previous id is not kept', async () => {
    const m = await start();
    let release: (v: SessionModule.SessionResponse) => void = () => undefined;
    const slow = jest.fn(() => new Promise<SessionModule.SessionResponse>((r) => (release = r)));
    const first = m.session.getSessionToken(slow);
    await new Promise((r) => setTimeout(r, 0));
    m.session.resetSession();
    release({ token: 'old', expiresAt: new Date(Date.now() + 3_600_000).toISOString() });
    expect(await first).toBe('old');
    const fresh = jest.fn(async () => ({ token: 'new', expiresAt: new Date(Date.now() + 3_600_000).toISOString() }));
    expect(await m.session.getSessionToken(fresh)).toBe('new');
    expect(await m.session.getSessionToken(fresh)).toBe('new');
    expect(fresh).toHaveBeenCalledTimes(1);
  });

  it('syncPurchasesUser only logs in when the id changes', async () => {
    const m = await start();
    expect(await m.purchases.syncPurchasesUser()).toBeNull();
    expect(mockRc.logIn).not.toHaveBeenCalled();
    await m.state.setLinkedAccount({ appUserId: X, provider: 'apple', linkedAt: '' });
    await m.purchases.syncPurchasesUser();
    expect(mockRc.logIn.mock.calls).toEqual([[X]]);
  });
});

describe('linkAccount', () => {
  it('Apple, switched: nonce → Apple sign-in with that nonce and no scopes → link → sessions, RevenueCat and credits move to X', async () => {
    const m = await start();
    const result = await m.account.linkAccount('apple');
    expect(result).toEqual({ status: 'linked', switched: true, account: { appUserId: X, provider: 'apple', linkedAt: expect.any(String) } });
    expect(mockApple.signInAsync).toHaveBeenCalledWith({ requestedScopes: [], nonce: NONCE });
    const linkCall = server.calls.find((c) => c.path === '/v1/account/link')!;
    expect(linkCall.body).toEqual({ provider: 'apple', nonce: NONCE, idToken: `apple-token-for-${NONCE}` });
    expect(linkCall.auth).toMatch(new RegExp(`^Bearer session-for-${server.own}`));
    expect(mockKv.get('linkedAccount')).toMatchObject({ appUserId: X, provider: 'apple' });
    expect(mockRc.logIn.mock.calls).toEqual([[X]]);
    expect(mockRc.invalidateCustomerInfoCache).toHaveBeenCalled();
    // Credits are refreshed with a new session for X.
    expect(server.calls.filter((c) => c.path === '/v1/credits').at(-1)).toMatchObject({ body: { refresh: true } });
    expect(lastAuthFor('/v1/credits')).toMatch(/^Bearer session-for-cf_X/);
    expect(await m.state.getActiveAppUserId()).toBe(X);
  });

  it('first phone (not switched): saves the link and keeps the same id, RevenueCat untouched', async () => {
    const m = await start();
    server.link.body = { appUserId: server.own, switched: false };
    const result = await m.account.linkAccount('apple');
    expect(result).toMatchObject({ status: 'linked', switched: false, account: { appUserId: server.own } });
    expect(mockKv.get('linkedAccount')).toMatchObject({ appUserId: server.own, provider: 'apple' });
    expect(mockRc.logIn).not.toHaveBeenCalled();
    expect(pathsCalled()).not.toContain('/v1/credits');
  });

  it('Google on Android: signed out before and after, no scopes, no nonce passed, the token is sent with the server nonce', async () => {
    const m = await start('android');
    const result = await m.account.linkAccount('google');
    expect(result.status).toBe('linked');
    expect(mockGoogle.GoogleSignin.configure).toHaveBeenCalledWith({
      webClientId: 'web-client.apps.googleusercontent.com',
      scopes: [],
      offlineAccess: false,
    });
    expect(mockGoogle.GoogleSignin.hasPlayServices).toHaveBeenCalledWith({ showPlayServicesUpdateDialog: true });
    expect(mockGoogle.GoogleSignin.signIn).toHaveBeenCalledWith();
    expect(mockGoogle.GoogleSignin.signOut).toHaveBeenCalledTimes(2);
    expect(server.calls.find((c) => c.path === '/v1/account/link')!.body).toEqual({ provider: 'google', nonce: NONCE, idToken: 'google-token' });
  });

  it('cancelled sign-in → cancelled, nothing linked', async () => {
    const m = await start();
    mockApple.signInAsync.mockRejectedValueOnce(Object.assign(new Error('canceled'), { code: 'ERR_REQUEST_CANCELED' }));
    expect(await m.account.linkAccount('apple')).toEqual({ status: 'cancelled' });
    const g = await start('android');
    mockGoogle.GoogleSignin.signIn.mockResolvedValueOnce({ type: 'cancelled', data: null } as never);
    expect(await g.account.linkAccount('google')).toEqual({ status: 'cancelled' });
    expect(pathsCalled()).not.toContain('/v1/account/link');
    expect(mockKv.has('linkedAccount')).toBe(false);
  });

  it('errors come back in plain categories and change nothing', async () => {
    const m = await start();
    server.link = { status: 409, body: { error: 'already_linked', reason: 'device' } };
    expect(await m.account.linkAccount('apple')).toEqual({ status: 'error', code: 'already_linked' });
    server.link = { status: 503, body: { error: 'not_configured' } };
    expect(await m.account.linkAccount('apple')).toEqual({ status: 'error', code: 'not_configured' });
    server.link = { status: 401, body: { error: 'identity_invalid', reason: 'nonce' } };
    expect(await m.account.linkAccount('apple')).toEqual({ status: 'error', code: 'failed' });
    server.link = { status: 429, body: { error: 'too_many_requests' } };
    expect(await m.account.linkAccount('apple')).toEqual({ status: 'error', code: 'busy' });
    server.link = { status: 200, body: { appUserId: 'not-an-id', switched: true } };
    expect(await m.account.linkAccount('apple')).toEqual({ status: 'error', code: 'failed' });
    server.offline = true;
    expect(await m.account.linkAccount('apple')).toEqual({ status: 'error', code: 'network' });
    const g = await start('android');
    mockGoogle.GoogleSignin.hasPlayServices.mockRejectedValueOnce(Object.assign(new Error('x'), { code: 'PLAY_SERVICES_NOT_AVAILABLE' }));
    server.offline = false;
    expect(await g.account.linkAccount('google')).toEqual({ status: 'error', code: 'unavailable' });
    expect(mockKv.has('linkedAccount')).toBe(false);
    expect(mockRc.logIn).not.toHaveBeenCalled();
  });
});

describe('unlinkAccount and deleteAccount', () => {
  it('unlink: back to the device id everywhere', async () => {
    const m = await start('ios', { appUserId: X, provider: 'apple', linkedAt: '' });
    expect(await m.account.unlinkAccount()).toEqual({ status: 'unlinked' });
    expect(lastAuthFor('/v1/account/unlink')).toMatch(/^Bearer session-for-cf_X/);
    expect(mockKv.has('linkedAccount')).toBe(false);
    expect(mockRc.logIn.mock.calls).toEqual([[server.own]]);
    expect(lastAuthFor('/v1/credits')).toMatch(new RegExp(`^Bearer session-for-${server.own}`));
    expect(await m.state.getActiveAppUserId()).toBe(server.own);
  });

  it('delete: fresh sign-in with the linked provider (Apple sends its authorization code), then back to the device id', async () => {
    const m = await start('ios', { appUserId: X, provider: 'apple', linkedAt: '' });
    expect(await m.account.deleteAccount()).toEqual({ status: 'deleted' });
    expect(server.calls.find((c) => c.path === '/v1/account/delete')!.body).toEqual({
      provider: 'apple',
      nonce: NONCE,
      idToken: `apple-token-for-${NONCE}`,
      authorizationCode: 'apple-code',
    });
    expect(mockKv.has('linkedAccount')).toBe(false);
    expect(mockRc.logIn.mock.calls).toEqual([[server.own]]);
  });

  it('delete with Google revokes the app’s Google access and signs out', async () => {
    const m = await start('android', { appUserId: X, provider: 'google', linkedAt: '' });
    expect(await m.account.deleteAccount()).toEqual({ status: 'deleted' });
    expect(mockGoogle.GoogleSignin.revokeAccess).toHaveBeenCalledTimes(1);
    expect(mockGoogle.GoogleSignin.signOut.mock.invocationCallOrder.at(-1)).toBeGreaterThan(
      mockGoogle.GoogleSignin.revokeAccess.mock.invocationCallOrder[0]!,
    );
  });

  it('delete with another Apple ID → wrong_account; cancelled → cancelled; the link stays', async () => {
    const m = await start('ios', { appUserId: X, provider: 'apple', linkedAt: '' });
    server.del = { status: 403, body: { error: 'account_mismatch' } };
    expect(await m.account.deleteAccount()).toEqual({ status: 'error', code: 'wrong_account' });
    mockApple.signInAsync.mockRejectedValueOnce(Object.assign(new Error('canceled'), { code: 'ERR_REQUEST_CANCELED' }));
    expect(await m.account.deleteAccount()).toEqual({ status: 'cancelled' });
    expect(mockKv.get('linkedAccount')).toMatchObject({ appUserId: X });
    expect(mockRc.logIn).not.toHaveBeenCalled();
  });
});

describe('availableProviders', () => {
  it('iOS: Apple (when available) and Google only with both client ids; Android: Google only', async () => {
    expect(await (await start('ios')).account.availableProviders()).toEqual(['apple']);
    process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID = 'ios-client.apps.googleusercontent.com';
    expect(await (await start('ios')).account.availableProviders()).toEqual(['apple', 'google']);
    mockApple.isAvailableAsync.mockResolvedValueOnce(false);
    expect(await (await start('ios')).account.availableProviders()).toEqual(['google']);
    expect(await (await start('android')).account.availableProviders()).toEqual(['google']);
    process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID = '';
    expect(await (await start('android')).account.availableProviders()).toEqual([]);
  });

  it('nothing on web, in Expo Go or without a server', async () => {
    expect(await (await start('web')).account.availableProviders()).toEqual([]);
    mockEnv.executionEnvironment = 'storeClient';
    expect(await (await start('ios')).account.availableProviders()).toEqual([]);
    mockEnv.executionEnvironment = 'standalone';
    mockEnv.apiUrl = '';
    expect(await (await start('android')).account.availableProviders()).toEqual([]);
  });
});

describe('linked state storage', () => {
  it('is device-only (never in backups) and ignores malformed values', async () => {
    const { DEVICE_ONLY_KV } = require('../backup') as typeof BackupModule; // eslint-disable-line @typescript-eslint/no-require-imports
    expect(DEVICE_ONLY_KV.has('linkedAccount')).toBe(true);
    const m = await start();
    expect(m.state.LINKED_ACCOUNT_KV).toBe('linkedAccount');
    for (const bad of [null, 'x', { appUserId: 'user-1', provider: 'apple' }, { appUserId: X, provider: 'facebook' }]) {
      expect(m.state.parseLinkedAccount(bad)).toBeNull();
    }
    mockKv.set('linkedAccount', { appUserId: 'nope', provider: 'apple' });
    expect(await load().state.getActiveAppUserId()).toBe(server.own);
  });
});
