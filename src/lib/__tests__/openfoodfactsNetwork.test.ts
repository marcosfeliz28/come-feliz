/// <reference types="jest" />
/*
 * Food search without a network (QA encargo 32, A2): the request fails as an ordinary rejected promise that the
 * Add screen turns into «Revisa tu conexión» with «Reintentar» (src/__tests__/screens/loadErrorsFoodsPlans.test.tsx),
 * and a request that never answers ends after OFF_TIMEOUT_MS instead of spinning forever.
 */
import { OFF_TIMEOUT_MS, fetchProductByBarcode, offErrorKind, searchProducts } from '../openfoodfacts';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
  jest.useRealTimers();
});

describe('Open Food Facts without a network', () => {
  it('a thrown network error rejects the search (no crash, nothing returned)', async () => {
    globalThis.fetch = jest.fn(async () => { throw new TypeError('Network request failed'); }) as typeof fetch;
    await expect(searchProducts('arroz', 'es', 'Porción')).rejects.toThrow('Network request failed');
    await expect(fetchProductByBarcode('7501234567890', 'es', 'Porción')).rejects.toThrow('Network request failed');
  });

  it('an HTTP error or an unreadable body rejects too', async () => {
    globalThis.fetch = jest.fn(async () => ({ ok: false, status: 503, json: async () => ({}) })) as unknown as typeof fetch;
    await expect(searchProducts('arroz', 'es', 'Porción')).rejects.toThrow('503');
    globalThis.fetch = jest.fn(async () => ({ ok: true, status: 200, json: async () => { throw new SyntaxError('bad json'); } })) as unknown as typeof fetch;
    await expect(searchProducts('arroz', 'es', 'Porción')).rejects.toThrow('bad json');
  });

  it('a request with no answer is aborted after the timeout', async () => {
    jest.useFakeTimers();
    let seen: AbortSignal | undefined;
    globalThis.fetch = jest.fn((_url: string, init?: RequestInit) => new Promise((_resolve, reject) => {
      seen = init?.signal ?? undefined;
      seen?.addEventListener('abort', () => reject(new Error('aborted')));
    })) as unknown as typeof fetch;
    const pending = searchProducts('arroz', 'es', 'Porción');
    jest.advanceTimersByTime(OFF_TIMEOUT_MS);
    await expect(pending).rejects.toThrow('aborted');
    expect(seen?.aborted).toBe(true);
  });

  it('QA encargo 51: each failure says whose it is (the screen does not blame the internet for an HTTP error or a timeout)', async () => {
    const reason = (p: Promise<unknown>) => p.then(() => 'resolved', offErrorKind);
    globalThis.fetch = jest.fn(async () => { throw new TypeError('Network request failed'); }) as typeof fetch;
    expect(await reason(searchProducts('arroz', 'es', 'Porción'))).toBe('network');
    globalThis.fetch = jest.fn(async () => ({ ok: false, status: 503, json: async () => ({}) })) as unknown as typeof fetch;
    expect(await reason(searchProducts('arroz', 'es', 'Porción'))).toBe('service');
    globalThis.fetch = jest.fn(async () => ({ ok: true, status: 200, json: async () => { throw new SyntaxError('bad json'); } })) as unknown as typeof fetch;
    expect(await reason(searchProducts('arroz', 'es', 'Porción'))).toBe('service');

    jest.useFakeTimers();
    globalThis.fetch = jest.fn((_url: string, init?: RequestInit) => new Promise((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
    })) as unknown as typeof fetch;
    const pending = reason(searchProducts('arroz', 'es', 'Porción'));
    jest.advanceTimersByTime(OFF_TIMEOUT_MS);
    expect(await pending).toBe('timeout');
    // An error that was never tagged (another library) reads as a connection problem.
    expect(offErrorKind(new Error('x'))).toBe('network');
    expect(offErrorKind(undefined)).toBe('network');
  });

  it('the caller’s own cancel still aborts the request', async () => {
    globalThis.fetch = jest.fn((_url: string, init?: RequestInit) => new Promise((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
    })) as unknown as typeof fetch;
    const controller = new AbortController();
    const pending = searchProducts('arroz', 'es', 'Porción', controller.signal);
    controller.abort();
    await expect(pending).rejects.toThrow('aborted');
  });
});
