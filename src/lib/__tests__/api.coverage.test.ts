/// <reference types="jest" />
/* eslint-disable @typescript-eslint/no-require-imports -- API_URL is read when the module loads, so it is loaded fresh */
/*
 * src/lib/api.ts, the Worker client: how a request is made (headers, timeout, errors), the session that is
 * renewed once, and every endpoint's path, body and answer checks (account ids, device lists). fetch and the
 * session store are faked; nothing leaves the test.
 */
const mockSession = {
  getSessionToken: jest.fn(),
  dropSession: jest.fn(),
  sessionBelongsTo: jest.fn(),
};
type Api = typeof import('../api');

function load(apiUrl = 'https://api.test'): Api {
  let mod!: Api;
  jest.isolateModules(() => {
    jest.doMock('../../config', () => ({ API_URL: apiUrl }));
    jest.doMock('expo-constants', () => ({ __esModule: true, default: { expoConfig: { version: '9.8.7' } } }));
    jest.doMock('../session', () => ({
      getSessionToken: (f: unknown) => mockSession.getSessionToken(f),
      dropSession: (t: string) => mockSession.dropSession(t),
      sessionBelongsTo: (t: string, owner: string) => mockSession.sessionBelongsTo(t, owner),
    }));
    mod = require('../api') as Api;
  });
  return mod;
}

const CF = `cf_${'A'.repeat(43)}`;
const fetchMock = jest.fn();
const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });
const fail = (status: number, body: unknown) => ({ ok: false, status, json: async () => body });
const lastCall = () => {
  const [url, init] = fetchMock.mock.calls.at(-1) as [string, { method: string; headers: Record<string, string>; body: string; signal: AbortSignal }];
  return { url, init, body: JSON.parse(init.body) as unknown };
};

beforeEach(() => {
  jest.clearAllMocks();
  mockSession.getSessionToken.mockResolvedValue('tok-1');
  (globalThis as { fetch: unknown }).fetch = fetchMock;
  fetchMock.mockResolvedValue(ok({}));
});

it('does not resend a pending chat message if session renewal switches profiles', async () => {
  mockSession.getSessionToken.mockResolvedValueOnce('profile-A-token').mockResolvedValueOnce('profile-B-token');
  mockSession.sessionBelongsTo.mockImplementation((token, owner) => token === 'profile-A-token' && owner === 'profile-A');
  fetchMock.mockResolvedValueOnce(fail(401, { error: 'session_expired' }));
  const box = {} as Parameters<Api['chatSend']>[2];
  await expect(load().chatSend('same-operation-id', 'text', box, 'profile-A')).rejects.toMatchObject({ code: 'account_changed' });
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(lastCall().init.headers.Authorization).toBe('Bearer profile-A-token');
});

describe('how a request is made', () => {
  it('without a server address nothing is sent: «not_configured»', async () => {
    await expect(load('').getCredits()).rejects.toMatchObject({ code: 'not_configured', status: 0 });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('POSTs JSON with the app version and the session token', async () => {
    await load().getCredits(true);
    const { url, init, body } = lastCall();
    expect(url).toBe('https://api.test/v1/credits');
    expect(init.method).toBe('POST');
    expect(init.headers).toEqual({ 'Content-Type': 'application/json', 'X-App-Version': '9.8.7', Authorization: 'Bearer tok-1' });
    expect(body).toEqual({ refresh: true });
    await load().getCredits();
    expect(lastCall().body).toEqual({});
  });

  it('no session available: «session_required» (401) and no request', async () => {
    mockSession.getSessionToken.mockResolvedValue(null);
    await expect(load().getCredits()).rejects.toMatchObject({ code: 'session_required', status: 401 });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('a network failure is «network» with status 0', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'));
    await expect(load().getCredits()).rejects.toMatchObject({ code: 'network', status: 0 });
  });

  it('the request is cancelled when its time runs out, and that is a «network» error too', async () => {
    let fire!: () => void;
    const timer = jest.spyOn(globalThis, 'setTimeout').mockImplementation(((fn: () => void, ms?: number) => {
      if (ms === 15_000) fire = fn;
      return 1 as never;
    }) as never);
    try {
      fetchMock.mockImplementation(
        (_url: string, init: { signal: AbortSignal }) =>
          new Promise((_resolve, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted')))),
      );
      const pending = load().getCredits();
      await new Promise<void>((r) => setImmediate(() => r()));
      fire();
      await expect(pending).rejects.toMatchObject({ code: 'network', status: 0 });
      expect(lastCall().init.signal.aborted).toBe(true);
    } finally {
      timer.mockRestore();
    }
  });

  it('a server error keeps its code, message, limit and whole body', async () => {
    fetchMock.mockResolvedValue(fail(429, { error: 'rate_limited', message: 'slow down', limit: 5, extra: 1 }));
    await expect(load().getCredits()).rejects.toMatchObject({ code: 'rate_limited', status: 429, message: 'slow down', limit: 5, data: { extra: 1 } });
  });

  it('an error body that is not JSON, empty or not an object becomes a plain «server» error with the status', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 502, json: async () => Promise.reject(new SyntaxError('html')) });
    await expect(load().getCredits()).rejects.toMatchObject({ code: 'server', status: 502, message: 'server' });
    fetchMock.mockResolvedValueOnce(fail(500, null));
    await expect(load().getCredits()).rejects.toMatchObject({ code: 'server', status: 500 });
    fetchMock.mockResolvedValueOnce(fail(500, 'text'));
    await expect(load().getCredits()).rejects.toMatchObject({ code: 'server', status: 500 });
  });
});

describe('the session is renewed once', () => {
  it.each(['session_expired', 'session_invalid'])('on «%s» the old token is dropped and the call is repeated with a new one', async (code) => {
    mockSession.getSessionToken.mockResolvedValueOnce('old').mockResolvedValueOnce('new');
    fetchMock.mockResolvedValueOnce(fail(401, { error: code })).mockResolvedValueOnce(ok({ tier: 'plus' }));
    await expect(load().getCredits()).resolves.toEqual({ tier: 'plus' });
    expect(mockSession.dropSession).toHaveBeenCalledWith('old');
    expect(fetchMock.mock.calls.map(([, i]) => (i as { headers: Record<string, string> }).headers.Authorization)).toEqual(['Bearer old', 'Bearer new']);
  });

  it('only once: a second rejection reaches the caller, and other errors are not repeated', async () => {
    mockSession.getSessionToken.mockResolvedValueOnce('old').mockResolvedValueOnce('new');
    fetchMock.mockResolvedValue(fail(401, { error: 'session_expired' }));
    await expect(load().getCredits()).rejects.toMatchObject({ code: 'session_expired' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    fetchMock.mockClear();
    fetchMock.mockResolvedValue(fail(403, { error: 'forbidden' }));
    await expect(load().getCredits()).rejects.toMatchObject({ code: 'forbidden' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(mockSession.dropSession).toHaveBeenCalledTimes(1);
  });

  it('if no new session can be had after the rejection, it is «session_required»', async () => {
    mockSession.getSessionToken.mockResolvedValueOnce('old').mockResolvedValueOnce(null);
    fetchMock.mockResolvedValueOnce(fail(401, { error: 'session_invalid' }));
    await expect(load().getCredits()).rejects.toMatchObject({ code: 'session_required' });
  });

  it('a network failure is not mistaken for an expired session', async () => {
    fetchMock.mockRejectedValue(new Error('offline'));
    await expect(load().getCredits()).rejects.toMatchObject({ code: 'network' });
    expect(mockSession.dropSession).not.toHaveBeenCalled();
  });
});

describe('the session request (POST /v1/session)', () => {
  const sessionFetcher = async () => {
    await load().getCredits();
    return mockSession.getSessionToken.mock.calls[0]![0] as (b: unknown) => Promise<{ token: string; expiresAt: string }>;
  };

  it('accepts a token with its expiry, without a session header', async () => {
    const fetcher = await sessionFetcher();
    fetchMock.mockResolvedValueOnce(ok({ token: 't', expiresAt: '2026-12-01T00:00:00Z', other: 1 }));
    expect(await fetcher({ appUserId: CF })).toEqual({ token: 't', expiresAt: '2026-12-01T00:00:00Z' });
    expect(lastCall().url).toBe('https://api.test/v1/session');
    expect(lastCall().init.headers.Authorization).toBeUndefined();
  });

  it('an answer without a proper token or expiry is a «server» error', async () => {
    const fetcher = await sessionFetcher();
    for (const bad of [{}, { token: 5, expiresAt: 'x' }, { token: 't' }, null]) {
      fetchMock.mockResolvedValueOnce(ok(bad));
      await expect(fetcher({})).rejects.toMatchObject({ code: 'server', status: 200 });
    }
  });
});

describe('endpoints (path, body, headers)', () => {
  const cases: [string, (a: Api) => Promise<unknown>, string, unknown, Record<string, string>][] = [
    ['analyzePhoto', (a) => a.analyzePhoto('B64', 'es', 'idem-1', 'ignored'), '/v1/analyze-photo', { image: 'B64', mediaType: 'image/jpeg', locale: 'es' }, { 'Idempotency-Key': 'idem-1' }],
    ['getCoachMessage', (a) => a.getCoachMessage('en'), '/v1/coach/messages', { locale: 'en' }, {}],
    ['registerPushToken', (a) => a.registerPushToken('tk', 'es'), '/v1/push/register', { token: 'tk', locale: 'es' }, {}],
    ['unregisterPushToken', (a) => a.unregisterPushToken(), '/v1/push/unregister', {}, {}],
    ['plansSync', (a) => a.plansSync(), '/v1/plans/sync', {}, {}],
    ['plansActivate', (a) => a.plansActivate('svc', '2026-12-01'), '/v1/plans/activate', { serviceId: 'svc', startDate: '2026-12-01' }, {}],
    ['plansPause', (a) => a.plansPause('svc'), '/v1/plans/pause', { serviceId: 'svc' }, {}],
    ['plansResume', (a) => a.plansResume('svc'), '/v1/plans/resume', { serviceId: 'svc' }, {}],
    ['plansEvents', (a) => a.plansEvents([{ id: 'e', serviceId: 's', target: 'day:1', done: true, epoch: 0, at: 1 }]), '/v1/plans/events', { events: [{ id: 'e', serviceId: 's', target: 'day:1', done: true, epoch: 0, at: 1 }] }, {}],
    ['plansDelete', (a) => a.plansDelete('svc'), '/v1/plans/delete', { serviceId: 'svc' }, {}],
    ['plansIntake', (a) => a.plansIntake('svc', { v: 1 } as never), '/v1/plans/intake', { serviceId: 'svc', box: { v: 1 } }, {}],
    ['reportAiResult', (a) => a.reportAiResult({ reason: 'x' } as never), '/v1/ai/report', { reason: 'x' }, {}],
    ['chatInfo', (a) => a.chatInfo(), '/v1/chat/info', {}, {}],
    ['chatRegisterKey', (a) => a.chatRegisterKey('pk'), '/v1/chat/key', { publicKey: 'pk' }, {}],
    ['chatSend', (a) => a.chatSend('m1', 'text', { v: 1 } as never), '/v1/chat/send', { id: 'm1', kind: 'text', box: { v: 1 } }, {}],
    ['chatList', (a) => a.chatList(7), '/v1/chat/list', { after: 7 }, {}],
    ['chatRead', (a) => a.chatRead(9), '/v1/chat/read', { upTo: 9 }, {}],
    ['chatPlans', (a) => a.chatPlans(), '/v1/chat/plans', {}, {}],
  ];

  it.each(cases)('%s', async (_name, call, path, body, extraHeaders) => {
    fetchMock.mockResolvedValue(ok({ ok: true }));
    expect(await call(load())).toEqual({ ok: true });
    const { url, init, body: sent } = lastCall();
    expect(url).toBe(`https://api.test${path}`);
    expect(sent).toEqual(body);
    expect(init.headers.Authorization).toBe('Bearer tok-1');
    for (const [k, v] of Object.entries(extraHeaders)) expect(init.headers[k]).toBe(v);
  });
});

describe('linked account', () => {
  it('accountNonce returns the nonce; anything else is a «server» error', async () => {
    fetchMock.mockResolvedValueOnce(ok({ nonce: 'n-1' }));
    expect(await load().accountNonce('apple')).toBe('n-1');
    expect(lastCall().body).toEqual({ provider: 'apple' });
    for (const bad of [{}, { nonce: 5 }, null]) {
      fetchMock.mockResolvedValueOnce(ok(bad));
      await expect(load().accountNonce('google')).rejects.toMatchObject({ code: 'server', status: 200 });
    }
  });

  it('link / unlink / delete / revoke only accept a well-formed app user id', async () => {
    const api = load();
    const proof = { provider: 'google' as const, idToken: 'jwt', nonce: 'n' };
    fetchMock.mockResolvedValueOnce(ok({ appUserId: CF, switched: true }));
    expect(await api.linkAccountRequest(proof)).toEqual({ appUserId: CF, switched: true });
    expect(lastCall().body).toEqual(proof);
    fetchMock.mockResolvedValueOnce(ok({ appUserId: CF, switched: 'yes' }));
    expect((await api.linkAccountRequest(proof)).switched).toBe(false);
    fetchMock.mockResolvedValueOnce(ok({ appUserId: CF }));
    expect(await api.unlinkAccountRequest()).toEqual({ appUserId: CF });
    fetchMock.mockResolvedValueOnce(ok({ appUserId: CF }));
    expect(await api.deleteAccountRequest(proof)).toEqual({ appUserId: CF });
    expect(lastCall().url).toBe('https://api.test/v1/account/delete');
    fetchMock.mockResolvedValueOnce(ok({ appUserId: CF, thisDevice: true }));
    expect(await api.revokeDeviceRequest('dev-0123456789abc', proof)).toEqual({ appUserId: CF, thisDevice: true });
    expect(lastCall().body).toEqual({ deviceId: 'dev-0123456789abc', ...proof });

    const badIds = [undefined, null, 5, '', 'cf_short', `cf_${'A'.repeat(44)}`, `xx_${'A'.repeat(43)}`, `cf_${'A'.repeat(42)}!`];
    for (const bad of badIds) {
      for (const call of [() => api.linkAccountRequest(proof), () => api.unlinkAccountRequest(), () => api.deleteAccountRequest(proof), () => api.revokeDeviceRequest('d', proof)]) {
        fetchMock.mockResolvedValueOnce(ok({ appUserId: bad }));
        await expect(call()).rejects.toMatchObject({ code: 'server', status: 200 });
      }
    }
  });

  it('revoke says thisDevice only when it is exactly true', async () => {
    fetchMock.mockResolvedValueOnce(ok({ appUserId: CF, thisDevice: 1 }));
    expect((await load().revokeDeviceRequest('d', { provider: 'apple', idToken: 'x', nonce: 'n' })).thisDevice).toBe(false);
  });

  it('listDevicesRequest keeps well-formed devices, fills missing numbers with 0 and skips the rest', async () => {
    fetchMock.mockResolvedValueOnce(
      ok({
        devices: [
          { deviceId: 'ABCDEFGHIJKLMNOP', thisDevice: true, createdAt: 10, lastSeen: 20 },
          { deviceId: 'abcdefghijklmnop', thisDevice: 'yes', createdAt: '10' },
          { deviceId: 'short' },
          { deviceId: 'has space 12345678' },
          { deviceId: 5 },
          null,
          'junk',
        ],
      }),
    );
    expect(await load().listDevicesRequest()).toEqual([
      { deviceId: 'ABCDEFGHIJKLMNOP', thisDevice: true, createdAt: 10, lastSeen: 20 },
      { deviceId: 'abcdefghijklmnop', thisDevice: false, createdAt: 0, lastSeen: 0 },
    ]);
  });

  it('a device list that is not a list is a «server» error', async () => {
    for (const bad of [{}, { devices: 'x' }, { devices: null }, null]) {
      fetchMock.mockResolvedValueOnce(ok(bad));
      await expect(load().listDevicesRequest()).rejects.toMatchObject({ code: 'server', status: 200 });
    }
  });
});

describe('ApiError', () => {
  it('the message defaults to the code', () => {
    const { ApiError } = load();
    const e = new ApiError('boom', 418);
    expect(e).toBeInstanceOf(Error);
    expect(e.message).toBe('boom');
    expect(new ApiError('boom', 418, 'custom').message).toBe('custom');
  });
});

it('no despacha un mensaje de chequeo si su vigencia cambia mientras espera sesion', async () => {
  let valid = true;
  mockSession.getSessionToken.mockImplementationOnce(async () => { valid = false; return 'fixture-token'; });
  const box = {} as Parameters<Api['chatSend']>[2];
  await expect(load().chatSend('fixture-id', 'text', box, () => valid)).rejects.toMatchObject({ code: 'account_changed' });
  expect(fetchMock).not.toHaveBeenCalled();
});

it('no reintenta el envio de chequeo si ya no corresponde a la misma vista', async () => {
  let valid = true;
  fetchMock.mockImplementationOnce(async () => { valid = false; return fail(401, { error: 'session_expired' }); });
  const box = {} as Parameters<Api['chatSend']>[2];
  await expect(load().chatSend('fixture-id', 'text', box, () => valid)).rejects.toMatchObject({ code: 'account_changed' });
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(mockSession.getSessionToken).toHaveBeenCalledTimes(1);
});

it('checks both the voice owner and the view guard after resolving the token', async () => {
  let current = true;
  mockSession.getSessionToken.mockImplementationOnce(async () => {
    current = false;
    return 'valid-owner-token';
  });
  mockSession.sessionBelongsTo.mockReturnValue(true);
  const box = {} as Parameters<Api['chatSend']>[2];
  await expect(load().chatSend('audio-fixture', 'audio', box, CF, () => current)).rejects.toMatchObject({ code: 'account_changed' });
  expect(fetchMock).not.toHaveBeenCalled();
});

it('does not send a voice envelope with another owner token even when the view guard stays open', async () => {
  mockSession.getSessionToken.mockResolvedValueOnce('other-owner-token');
  mockSession.sessionBelongsTo.mockReturnValue(false);
  const box = {} as Parameters<Api['chatSend']>[2];
  await expect(load().chatSend('audio-fixture', 'audio', box, CF, () => true)).rejects.toMatchObject({ code: 'account_changed' });
  expect(fetchMock).not.toHaveBeenCalled();
});

it('never retries voice after the owning view changes during token renewal', async () => {
  let current = true;
  mockSession.getSessionToken.mockResolvedValueOnce('profile-token').mockImplementationOnce(async () => {
    current = false;
    return 'renewed-token';
  });
  mockSession.sessionBelongsTo.mockReturnValue(true);
  fetchMock.mockResolvedValueOnce(fail(401, { error: 'session_expired' }));
  const box = {} as Parameters<Api['chatSend']>[2];
  await expect(load().chatSend('audio-fixture', 'audio', box, CF, () => current)).rejects.toMatchObject({ code: 'account_changed' });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
