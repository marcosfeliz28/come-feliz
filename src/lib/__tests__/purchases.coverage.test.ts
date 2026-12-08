/// <reference types="jest" />
/* eslint-disable @typescript-eslint/no-require-imports -- every test starts from a fresh module (its state is module-level) */
/*
 * src/lib/purchases.ts, what purchases.test.ts leaves out: purchases that cannot start (no key, no native module,
 * a failing start), the store catalog (loadProducts, loadPlanProduct), refresh, the user id, the listeners, and the
 * redemption of store codes per platform. RevenueCat is faked; nothing touches a real store.
 */
const mockCfg = { apiKey: 'test_key' };
jest.mock('../../config', () => ({
  REVENUECAT: {
    get apiKey() {
      return mockCfg.apiKey;
    },
    tools: { macrosAvanzada: 'comefeliz_macros_avanzada', rutinaAvanzada: 'comefeliz_rutina_avanzada', completa: 'comefeliz_completa' },
    photoPack: 'comefeliz_fotos_100',
    entitlements: { macrosAvanzada: 'macros_avanzada', rutinaAvanzada: 'rutina_avanzada' },
    legacy: { entitlements: { basic: 'basic', plus: 'plus', coach: 'coach' }, coachMonth: 'comefeliz_coach_1m' },
  },
}));

const mockAccount = { id: 'cf_active' as string | null, listener: null as null | (() => void), fail: false };
const mockRc = {
  configure: jest.fn(),
  addCustomerInfoUpdateListener: jest.fn(),
  getCustomerInfo: jest.fn(),
  invalidateCustomerInfoCache: jest.fn(),
  getAppUserID: jest.fn(),
  logIn: jest.fn(),
  getProducts: jest.fn(),
  presentCodeRedemptionSheet: jest.fn(),
};
const openURL = jest.fn();

type P = typeof import('../purchases');
type Info = { entitlements: { active: Record<string, unknown> }; nonSubscriptionTransactions: { productIdentifier: string; purchaseDate: string }[] };
const info = (active: string[] = [], tx: Info['nonSubscriptionTransactions'] = []): Info => ({
  entitlements: { active: Object.fromEntries(active.map((k) => [k, {}])) },
  nonSubscriptionTransactions: tx,
});
const updates: unknown[] = [];

function load(opts: { os?: string; nativeMissing?: boolean } = {}): P {
  jest.resetModules();
  jest.doMock('react-native', () => ({ Platform: { OS: opts.os ?? 'ios' }, Linking: { openURL } }));
  jest.doMock('../accountState', () => ({
    getActiveAppUserId: async () => {
      if (mockAccount.fail) throw new Error('storage');
      return mockAccount.id;
    },
    subscribeLinkedAccount: (cb: () => void) => {
      mockAccount.listener = cb;
      return () => undefined;
    },
  }));
  if (opts.nativeMissing) {
    jest.doMock('react-native-purchases', () => {
      throw new Error('Cannot find native module');
    });
  } else {
    jest.doMock('react-native-purchases', () => ({
      __esModule: true,
      default: mockRc,
      PRODUCT_CATEGORY: { NON_SUBSCRIPTION: 'NON_SUBSCRIPTION' },
      PURCHASES_ERROR_CODE: {},
    }));
  }
  return require('../purchases') as P;
}

async function start(opts: Parameters<typeof load>[0] = {}): Promise<P> {
  const p = load(opts);
  await p.initPurchases((s) => updates.push(s));
  updates.length = 0;
  return p;
}

beforeEach(() => {
  jest.clearAllMocks();
  updates.length = 0;
  mockCfg.apiKey = 'test_key';
  mockAccount.id = 'cf_active';
  mockAccount.fail = false;
  mockAccount.listener = null;
  mockRc.getCustomerInfo.mockResolvedValue(info());
  mockRc.getAppUserID.mockResolvedValue('cf_active');
  mockRc.invalidateCustomerInfoCache.mockResolvedValue(undefined);
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
});

describe('starting purchases', () => {
  it('no API key: unavailable, the SDK is never configured', async () => {
    mockCfg.apiKey = '';
    const p = load();
    expect(await p.initPurchases(() => undefined)).toBe(false);
    expect(mockRc.configure).not.toHaveBeenCalled();
    expect(p.purchasesAvailable()).toBe(false);
  });

  it('the native module missing (Expo Go): unavailable, and every call degrades quietly', async () => {
    const p = await start({ nativeMissing: true });
    expect(p.purchasesAvailable()).toBe(false);
    expect(await p.whenPurchasesReady()).toBe(false);
    expect(await p.loadProducts()).toEqual({});
    expect(await p.loadPlanProduct('comefeliz_x')).toBeNull();
    expect(await p.getAppUserId()).toBeNull();
    expect(await p.refreshPurchases()).toBeNull();
    expect(await p.restore()).toBeNull();
    expect(await p.syncPurchasesUser()).toBeNull();
  });

  it('before initPurchases, whenPurchasesReady is false and calls do nothing', async () => {
    const p = load();
    expect(await p.whenPurchasesReady()).toBe(false);
    expect(await p.refreshPurchases()).toBeNull();
    expect(await p.getAppUserId()).toBeNull();
  });

  it('configures with the active user id and reports the first state; without an id RevenueCat keeps its own', async () => {
    mockRc.getCustomerInfo.mockResolvedValue(info(['coach']));
    const p = load();
    const seen: unknown[] = [];
    expect(await p.initPurchases((s) => seen.push(s))).toBe(true);
    expect(mockRc.configure).toHaveBeenCalledWith({ apiKey: 'test_key', appUserID: 'cf_active' });
    expect(seen).toEqual([{ tier: 'coach', coachUntil: null, entitlements: [] }]);
    expect(p.purchasesAvailable()).toBe(true);

    mockAccount.id = null;
    await load().initPurchases(() => undefined);
    expect(mockRc.configure).toHaveBeenLastCalledWith({ apiKey: 'test_key' });
  });

  it('a second initPurchases shares the first start (configure runs once) but takes the new listener', async () => {
    const p = load();
    const a: unknown[] = [];
    const b: unknown[] = [];
    await p.initPurchases((s) => a.push(s));
    await p.initPurchases((s) => b.push(s));
    expect(mockRc.configure).toHaveBeenCalledTimes(1);
    const customerListener = mockRc.addCustomerInfoUpdateListener.mock.calls[0]![0] as (i: Info) => void;
    customerListener(info(['plus']));
    await new Promise<void>((r) => setImmediate(() => r()));
    expect(b).toEqual([{ tier: 'plus', coachUntil: null, entitlements: [] }]);
    expect(a).toHaveLength(1);
  });

  it('a start that fails before configuring is false; one that fails after (first state) stays available', async () => {
    mockAccount.fail = true;
    expect(await load().initPurchases(() => undefined)).toBe(false);
    mockAccount.fail = false;
    mockRc.getCustomerInfo.mockRejectedValueOnce({ code: 'NET', userId: 'secret-id' });
    const p = load();
    expect(await p.initPurchases(() => undefined)).toBe(true);
    expect(p.purchasesAvailable()).toBe(true);
    const logged = JSON.stringify((console.warn as jest.Mock).mock.calls);
    expect(logged).toContain('NET');
    expect(logged).not.toContain('secret-id');
  });

  it('a change of linked account makes RevenueCat follow the new id', async () => {
    const p = await start();
    mockAccount.id = 'cf_other';
    mockRc.logIn.mockResolvedValue({ customerInfo: info(['basic']) });
    mockAccount.listener?.();
    await p.syncPurchasesUser();
    expect(mockRc.logIn).toHaveBeenCalledWith('cf_other');
  });
});

describe('refreshPurchases', () => {
  it('clears the cache, reads the customer info and reports the state', async () => {
    const p = await start();
    mockRc.getCustomerInfo.mockResolvedValue(info(['plus'], [{ productIdentifier: 'comefeliz_coach_1m', purchaseDate: '2026-11-01T00:00:00Z' }]));
    const state = await p.refreshPurchases();
    expect(mockRc.invalidateCustomerInfoCache).toHaveBeenCalled();
    expect(state).toEqual({ tier: 'plus', coachUntil: '2026-12-01T00:00:00.000Z', entitlements: [] });
    expect(updates).toEqual([state]);
  });

  it('a failure gives null, logs only the error code and reports nothing', async () => {
    const p = await start();
    mockRc.invalidateCustomerInfoCache.mockRejectedValue({ code: 'STORE', email: 'a@b.c' });
    expect(await p.refreshPurchases()).toBeNull();
    expect(updates).toEqual([]);
    expect(JSON.stringify((console.warn as jest.Mock).mock.calls)).not.toContain('a@b.c');
  });
});

describe('getAppUserId', () => {
  it('returns the id RevenueCat uses; a failure is null', async () => {
    const p = await start();
    expect(await p.getAppUserId()).toBe('cf_active');
    mockRc.getAppUserID.mockRejectedValue(new Error('x'));
    expect(await p.getAppUserId()).toBeNull();
  });
});

describe('the store catalog', () => {
  const product = (identifier: string) => ({ identifier });

  it('loadProducts asks only for the published tools and the photo pack (never Rutina Avanzada nor a retired tier)', async () => {
    const p = await start();
    mockRc.getProducts.mockResolvedValue([
      product('comefeliz_macros_avanzada'),
      product('comefeliz_fotos_100'),
      product('other'),
      product('comefeliz_basic'),
      product('comefeliz_rutina_avanzada'),
    ]);
    const map = await p.loadProducts();
    expect(mockRc.getProducts).toHaveBeenCalledWith(['comefeliz_macros_avanzada', 'comefeliz_fotos_100'], 'NON_SUBSCRIPTION');
    expect(Object.keys(map).sort()).toEqual(['macrosAvanzada', 'photoPack']);
    expect(map.macrosAvanzada).toEqual(product('comefeliz_macros_avanzada'));
    expect(map.completa).toBeUndefined();
    expect(map.rutinaAvanzada).toBeUndefined();
  });

  it('loadProducts with nothing in the store is empty; a store error is thrown to the screen', async () => {
    const p = await start();
    mockRc.getProducts.mockResolvedValue([]);
    expect(await p.loadProducts()).toEqual({});
    mockRc.getProducts.mockRejectedValue(new Error('offline'));
    await expect(p.loadProducts()).rejects.toThrow('offline');
  });

  it('loadPlanProduct finds one product, or null when the store lacks it', async () => {
    const p = await start();
    mockRc.getProducts.mockResolvedValue([product('comefeliz_reto_21')]);
    expect(await p.loadPlanProduct('comefeliz_reto_21')).toEqual(product('comefeliz_reto_21'));
    expect(mockRc.getProducts).toHaveBeenCalledWith(['comefeliz_reto_21'], 'NON_SUBSCRIPTION');
    mockRc.getProducts.mockResolvedValue([]);
    expect(await p.loadPlanProduct('comefeliz_reto_21')).toBeNull();
  });
});

describe('redeemStoreCode', () => {
  it('iPhone: opens the redemption sheet inside the app', async () => {
    const p = await start({ os: 'ios' });
    expect(await p.redeemStoreCode()).toBe(true);
    expect(mockRc.presentCodeRedemptionSheet).toHaveBeenCalled();
  });

  it('iPhone without purchases configured: false, no sheet', async () => {
    mockCfg.apiKey = '';
    const p = await start({ os: 'ios' });
    expect(await p.redeemStoreCode()).toBe(false);
    expect(mockRc.presentCodeRedemptionSheet).not.toHaveBeenCalled();
  });

  it('Android: opens the Google Play redeem page', async () => {
    const p = await start({ os: 'android' });
    expect(await p.redeemStoreCode()).toBe(true);
    expect(openURL).toHaveBeenCalledWith('https://play.google.com/redeem');
  });

  it('web: nothing to open', async () => {
    const p = await start({ os: 'web' });
    expect(await p.redeemStoreCode()).toBe(false);
    expect(openURL).not.toHaveBeenCalled();
    expect(mockRc.presentCodeRedemptionSheet).not.toHaveBeenCalled();
  });
});

describe('purchaseStateFrom and offeredTools', () => {
  it('offers the published tools only, and reads Coach days from the retired month product only', async () => {
    const p = load();
    expect(p.offeredTools()).toEqual(['macrosAvanzada']); // Versión completa waits for Rutina Avanzada (owner-approved structure §7.6)
    expect(p.purchaseStateFrom(info([], [{ productIdentifier: 'comefeliz_fotos_100', purchaseDate: '2026-11-01T00:00:00Z' }]) as never)).toEqual({ tier: 'free', coachUntil: null, entitlements: [] });
  });
});
