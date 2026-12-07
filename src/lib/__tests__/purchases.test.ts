/// <reference types="jest" />
/*
 * src/lib/purchases.ts with RevenueCat mocked (as account.test.ts does): the state read from the store's
 * customer info, a purchase that succeeds / is cancelled / fails, restore with and without purchases, and
 * the switch of app user id. Nothing here touches the real store.
 */
const mockAccount = { id: 'cf_active' as string | null, listener: null as null | (() => void) };
jest.mock('../accountState', () => ({
  getActiveAppUserId: async () => mockAccount.id,
  subscribeLinkedAccount: (cb: () => void) => {
    mockAccount.listener = cb;
    return () => undefined;
  },
}));
jest.mock('../../config', () => ({
  REVENUECAT: {
    apiKey: 'test_key',
    tools: { macrosAvanzada: 'comefeliz_macros_avanzada', rutinaAvanzada: 'comefeliz_rutina_avanzada', completa: 'comefeliz_completa' },
    photoPack: 'comefeliz_fotos_100',
    entitlements: { macrosAvanzada: 'macros_avanzada', rutinaAvanzada: 'rutina_avanzada' },
    legacy: { entitlements: { basic: 'basic', plus: 'plus', coach: 'coach' }, coachMonth: 'comefeliz_coach_1m' },
  },
}));

type Info = { entitlements: { active: Record<string, unknown> }; nonSubscriptionTransactions: { productIdentifier: string; purchaseDate: string }[] };
const info = (active: string[] = [], tx: Info['nonSubscriptionTransactions'] = []): Info => ({
  entitlements: { active: Object.fromEntries(active.map((k) => [k, {}])) },
  nonSubscriptionTransactions: tx,
});

const CODES = { PURCHASE_CANCELLED_ERROR: 'CANCELLED', NETWORK_ERROR: 'NET', PAYMENT_PENDING_ERROR: 'PENDING' };
const mockRc = {
  configure: jest.fn(),
  addCustomerInfoUpdateListener: jest.fn(),
  getCustomerInfo: jest.fn(),
  invalidateCustomerInfoCache: jest.fn(async () => undefined),
  getAppUserID: jest.fn(),
  logIn: jest.fn(),
  purchaseStoreProduct: jest.fn(),
  restorePurchases: jest.fn(),
};
jest.mock('react-native-purchases', () => ({ __esModule: true, default: mockRc, PRODUCT_CATEGORY: {}, PURCHASES_ERROR_CODE: CODES }));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import type { PurchasesStoreProduct } from 'react-native-purchases';

import type * as PurchasesModule from '../purchases';
/* eslint-enable import/first */

const product = { identifier: 'comefeliz_plus' } as PurchasesStoreProduct;
let p: typeof PurchasesModule;
const updates: PurchasesModule.PurchaseState[] = [];

async function start(): Promise<void> {
  jest.resetModules();
  jest.doMock('react-native', () => ({ Platform: { OS: 'ios' }, Linking: { openURL: jest.fn() } }));
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- fresh module state per test
  p = require('../purchases');
  await p.initPurchases((s) => updates.push(s));
  updates.length = 0;
}

beforeEach(() => {
  jest.clearAllMocks();
  updates.length = 0;
  mockAccount.id = 'cf_active';
  mockRc.getCustomerInfo.mockResolvedValue(info());
  mockRc.getAppUserID.mockResolvedValue('cf_active');
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
});

describe('purchaseStateFrom', () => {
  beforeEach(start);

  it('free without entitlements or Coach months', () => {
    expect(p.purchaseStateFrom(info() as never)).toEqual({ tier: 'free', coachUntil: null, entitlements: [] });
  });

  it('the highest active entitlement wins', () => {
    expect(p.purchaseStateFrom(info(['basic', 'plus']) as never).tier).toBe('plus');
    expect(p.purchaseStateFrom(info(['basic', 'coach', 'plus']) as never).tier).toBe('coach');
    expect(p.purchaseStateFrom(info(['unknown']) as never).tier).toBe('free');
  });

  it('reads the two new entitlements apart from the retired tiers, and ignores unknown ones', () => {
    const state = p.purchaseStateFrom(info(['rutina_avanzada', 'macros_avanzada', 'unknown', 'plus']) as never);
    expect(state.entitlements).toEqual(['macros_avanzada', 'rutina_avanzada']);
    expect(state.tier).toBe('plus');
    expect(p.ownsSomething(state)).toBe(true);
    expect(p.ownsSomething(p.purchaseStateFrom(info(['macros_avanzada']) as never))).toBe(true);
    expect(p.ownsSomething(p.purchaseStateFrom(info() as never))).toBe(false);
    expect(p.ownsSomething(null)).toBe(false);
  });

  it('Coach months come only from comefeliz_coach_1m transactions and stack', () => {
    const state = p.purchaseStateFrom(
      info([], [
        { productIdentifier: 'comefeliz_coach_1m', purchaseDate: '2026-01-01T00:00:00.000Z' },
        { productIdentifier: 'comefeliz_coach_1m', purchaseDate: '2026-01-02T00:00:00.000Z' },
        { productIdentifier: 'comefeliz_fotos_100', purchaseDate: '2026-06-01T00:00:00.000Z' },
      ]) as never,
    );
    expect(state.coachUntil).toBe('2026-03-02T00:00:00.000Z');
  });
});

describe('purchase', () => {
  it('is an error and never calls the store while purchases are not configured', async () => {
    jest.resetModules();
    jest.doMock('react-native', () => ({ Platform: { OS: 'ios' }, Linking: { openURL: jest.fn() } }));
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fresh = require('../purchases') as typeof PurchasesModule;
    expect(await fresh.purchase(product)).toEqual({ status: 'error', reason: 'other' });
    expect(mockRc.purchaseStoreProduct).not.toHaveBeenCalled();
  });

  it('success returns and reports the new state', async () => {
    await start();
    mockRc.purchaseStoreProduct.mockResolvedValue({ customerInfo: info(['plus']) });
    expect(await p.purchase(product)).toEqual({ status: 'success', state: { tier: 'plus', coachUntil: null, entitlements: [] } });
    expect(updates).toEqual([{ tier: 'plus', coachUntil: null, entitlements: [] }]);
  });

  it.each([
    ['userCancelled flag', { userCancelled: true }],
    ['cancel code', { code: CODES.PURCHASE_CANCELLED_ERROR }],
  ])('cancelled (%s) is not an error and changes nothing', async (_n, err) => {
    await start();
    mockRc.purchaseStoreProduct.mockRejectedValue(err);
    expect(await p.purchase(product)).toEqual({ status: 'cancelled' });
    expect(updates).toEqual([]);
  });

  it.each([
    [CODES.NETWORK_ERROR, 'network'],
    [CODES.PAYMENT_PENDING_ERROR, 'pending'],
    ['SOMETHING_ELSE', 'other'],
  ])('error code %s is reported as %s', async (code, reason) => {
    await start();
    mockRc.purchaseStoreProduct.mockRejectedValue({ code, message: 'boom' });
    expect(await p.purchase(product)).toEqual({ status: 'error', reason });
    expect(updates).toEqual([]);
  });

  it('an error without a code (or null) is «other», never an exception', async () => {
    await start();
    mockRc.purchaseStoreProduct.mockRejectedValue(new Error('x'));
    expect(await p.purchase(product)).toEqual({ status: 'error', reason: 'other' });
    mockRc.purchaseStoreProduct.mockRejectedValue(null);
    expect(await p.purchase(product)).toEqual({ status: 'error', reason: 'other' });
  });
});

describe('restore', () => {
  it('null while purchases are not configured', async () => {
    jest.resetModules();
    jest.doMock('react-native', () => ({ Platform: { OS: 'ios' }, Linking: { openURL: jest.fn() } }));
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fresh = require('../purchases') as typeof PurchasesModule;
    expect(await fresh.restore()).toBeNull();
    expect(mockRc.restorePurchases).not.toHaveBeenCalled();
  });

  it('with purchases: returns and reports them', async () => {
    await start();
    mockRc.restorePurchases.mockResolvedValue(info(['basic']));
    expect(await p.restore()).toEqual({ tier: 'basic', coachUntil: null, entitlements: [] });
    expect(updates).toEqual([{ tier: 'basic', coachUntil: null, entitlements: [] }]);
  });

  it('with no purchases: free state, so the screen says «nothing to restore»', async () => {
    await start();
    mockRc.restorePurchases.mockResolvedValue(info());
    expect(await p.restore()).toEqual({ tier: 'free', coachUntil: null, entitlements: [] });
  });

  it('a store failure rejects (premium.tsx catches it and shows the error)', async () => {
    await start();
    mockRc.restorePurchases.mockRejectedValue(new Error('offline'));
    await expect(p.restore()).rejects.toThrow('offline');
    expect(updates).toEqual([]);
  });
});

let rcCurrent = 'cf_active';
/** getAppUserID follows what logIn set, like the real SDK. */
function followLogIn() {
  rcCurrent = 'cf_active';
  mockRc.getAppUserID.mockImplementation(async () => rcCurrent);
}

describe('syncPurchasesUser', () => {
  it('null before RevenueCat is configured', async () => {
    jest.resetModules();
    jest.doMock('react-native', () => ({ Platform: { OS: 'ios' }, Linking: { openURL: jest.fn() } }));
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fresh = require('../purchases') as typeof PurchasesModule;
    expect(await fresh.syncPurchasesUser()).toBeNull();
    expect(mockRc.logIn).not.toHaveBeenCalled();
  });

  it('does nothing when RevenueCat already uses the active id, or there is none', async () => {
    await start();
    expect(await p.syncPurchasesUser()).toBeNull();
    mockAccount.id = null;
    expect(await p.syncPurchasesUser()).toBeNull();
    expect(mockRc.logIn).not.toHaveBeenCalled();
  });

  it('logs in with the new active id and reports its purchases', async () => {
    await start();
    mockAccount.id = 'cf_linked';
    followLogIn();
    mockRc.logIn.mockImplementation(async (id: string) => {
      rcCurrent = id;
      return { customerInfo: info(['coach']), created: false };
    });
    expect(await p.syncPurchasesUser()).toEqual({ tier: 'coach', coachUntil: null, entitlements: [] });
    expect(mockRc.logIn).toHaveBeenCalledWith('cf_linked');
    expect(updates).toEqual([{ tier: 'coach', coachUntil: null, entitlements: [] }]);
  });

  it('a failed logIn gives null, and the next call still works', async () => {
    await start();
    mockAccount.id = 'cf_linked';
    followLogIn();
    mockRc.logIn.mockRejectedValueOnce({ code: 'NET' });
    expect(await p.syncPurchasesUser()).toBeNull();
    mockRc.logIn.mockImplementation(async (id: string) => {
      rcCurrent = id;
      return { customerInfo: info(['plus']), created: false };
    });
    expect((await p.syncPurchasesUser())?.tier).toBe('plus');
  });

  describe('identity must match the active account (audit D01)', () => {
    it('a failed logIn clears the old entitlements instead of leaving them for the new account', async () => {
      await start();
      mockAccount.id = 'cf_new';
      followLogIn();
      mockRc.logIn.mockRejectedValue({ code: 'NET' });
      await p.syncPurchasesUser();
      expect(updates).toEqual([{ tier: 'free', coachUntil: null, entitlements: [] }]);
    });

    it('a logIn that leaves RevenueCat on another id is not confirmed', async () => {
      await start();
      mockAccount.id = 'cf_new';
      followLogIn();
      mockRc.logIn.mockResolvedValue({ customerInfo: info(['coach']), created: false });
      expect(await p.syncPurchasesUser()).toBeNull();
      expect(updates).toEqual([{ tier: 'free', coachUntil: null, entitlements: [] }]);
    });

    it('refresh, purchase and restore do nothing while the identity is unconfirmed', async () => {
      await start();
      mockAccount.id = 'cf_new';
      followLogIn();
      mockRc.logIn.mockRejectedValue({ code: 'NET' });
      expect(await p.refreshPurchases()).toBeNull();
      expect(mockRc.getCustomerInfo).toHaveBeenCalledTimes(1); // only the one at startup
      expect(await p.purchase(product)).toEqual({ status: 'error', reason: 'identity' });
      expect(mockRc.purchaseStoreProduct).not.toHaveBeenCalled();
      await expect(p.restore()).rejects.toThrow('identity_unconfirmed');
      expect(mockRc.restorePurchases).not.toHaveBeenCalled();
    });

    it('once the identity is confirmed (retry), purchase works', async () => {
      await start();
      mockAccount.id = 'cf_new';
      followLogIn();
      mockRc.logIn.mockRejectedValueOnce({ code: 'NET' });
      mockRc.logIn.mockImplementation(async (id: string) => {
        rcCurrent = id;
        return { customerInfo: info(), created: false };
      });
      expect(await p.purchase(product)).toMatchObject({ status: 'error', reason: 'identity' });
      mockRc.purchaseStoreProduct.mockResolvedValue({ customerInfo: info(['plus']) });
      expect((await p.purchase(product)).status).toBe('success');
    });
  });

  it('calls run one at a time', async () => {
    await start();
    mockAccount.id = 'cf_linked';
    let release!: () => void;
    mockRc.logIn.mockImplementationOnce(() => new Promise((r) => (release = () => r({ customerInfo: info(), created: false }))));
    const first = p.syncPurchasesUser();
    const second = p.syncPurchasesUser();
    await Promise.resolve();
    await new Promise((r) => setImmediate(() => r(undefined)));
    expect(mockRc.logIn).toHaveBeenCalledTimes(1);
    release();
    await first;
    await second;
    expect(mockRc.logIn).toHaveBeenCalledTimes(2);
  });
});
