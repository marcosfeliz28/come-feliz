/// <reference types="jest" />
/* eslint-disable @typescript-eslint/no-require-imports -- the module remembers it already loaded, so every test loads it fresh */
/*
 * src/lib/guideTemplateRuntime.ts: the last good challenge is read from storage once, a newer one is fetched when
 * the challenge screens open, and only a signed, valid one is stored. Offline or invalid keeps what the phone has.
 */
import { ed25519 } from '@noble/curves/ed25519';

import { toBase64Url } from '../base64';
import { exampleTemplate } from '../guideExample';
import { templateSignedText } from '../guideTemplate';

const secret = ed25519.utils.randomPrivateKey();
const KEY = toBase64Url(ed25519.getPublicKey(secret));
const sign = (body: string) => toBase64Url(ed25519.sign(new TextEncoder().encode(templateSignedText(body)), secret));
const body = JSON.stringify({ ...exampleTemplate(), id: 'marcos-7' });
const good = { body, signature: sign(body) };

const mockKv = { get: jest.fn(), set: jest.fn() };
let mockConfig = { API_URL: 'https://api.test', PLANS_PUBLIC_KEY: KEY };

type Runtime = typeof import('../guideTemplateRuntime');
type Example = typeof import('../guideExample');
function load(config = mockConfig): { rt: Runtime; ex: Example } {
  let rt!: Runtime;
  let ex!: Example;
  jest.isolateModules(() => {
    jest.doMock('../../config', () => config);
    jest.doMock('../../db/repo', () => ({ kvGet: mockKv.get, kvSet: mockKv.set }));
    rt = require('../guideTemplateRuntime') as Runtime;
    ex = require('../guideExample') as Example;
  });
  return { rt, ex };
}

const fetchMock = jest.fn();
beforeEach(() => {
  jest.clearAllMocks();
  mockConfig = { API_URL: 'https://api.test', PLANS_PUBLIC_KEY: KEY };
  mockKv.get.mockResolvedValue(null);
  mockKv.set.mockResolvedValue(undefined);
  (globalThis as { fetch: unknown }).fetch = fetchMock;
});

describe('loadStoredTemplate', () => {
  it('uses the stored challenge when its signature still checks out', async () => {
    mockKv.get.mockResolvedValue(good);
    const { rt, ex } = load();
    await rt.loadStoredTemplate();
    expect(ex.activeTemplateId()).toBe('marcos-7');
  });

  it('reads the storage only once', async () => {
    const { rt } = load();
    await rt.loadStoredTemplate();
    await rt.loadStoredTemplate();
    expect(mockKv.get).toHaveBeenCalledTimes(1);
  });

  it('a storage that fails, or holds a tampered copy, keeps the example', async () => {
    mockKv.get.mockRejectedValue(new Error('db'));
    const a = load();
    await a.rt.loadStoredTemplate();
    expect(a.ex.activeTemplateId()).toBe(a.ex.EXAMPLE_TEMPLATE);
    mockKv.get.mockResolvedValue({ ...good, body: body.replace('marcos-7', 'marcos-6') });
    const b = load();
    await b.rt.loadStoredTemplate();
    expect(b.ex.activeTemplateId()).toBe(b.ex.EXAMPLE_TEMPLATE);
  });
});

describe('refreshTemplate', () => {
  it('fetches, applies and stores a signed challenge (only body and signature are kept)', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ ...good, publishedAt: 1 }) });
    const { rt, ex } = load();
    await rt.refreshTemplate();
    expect(fetchMock).toHaveBeenCalledWith('https://api.test/v1/content/guide-template', { headers: { Accept: 'application/json' } });
    expect(ex.activeTemplateId()).toBe('marcos-7');
    expect(mockKv.set).toHaveBeenCalledWith('guideTemplate', good);
  });

  it('without the server address or the public key it does not touch the network', async () => {
    await load({ API_URL: '', PLANS_PUBLIC_KEY: KEY }).rt.refreshTemplate();
    await load({ API_URL: 'https://api.test', PLANS_PUBLIC_KEY: '' }).rt.refreshTemplate();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('a failed response, an unsigned answer or a network error stores nothing and does not throw', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, json: async () => good });
    const a = load();
    await expect(a.rt.refreshTemplate()).resolves.toBeUndefined();
    fetchMock.mockResolvedValueOnce({ ok: true, json: async () => ({ body, signature: sign('other') }) });
    const b = load();
    await b.rt.refreshTemplate();
    expect(b.ex.activeTemplateId()).toBe(b.ex.EXAMPLE_TEMPLATE);
    fetchMock.mockRejectedValueOnce(new Error('offline'));
    await expect(load().rt.refreshTemplate()).resolves.toBeUndefined();
    expect(mockKv.set).not.toHaveBeenCalled();
  });
});
