import { Linking, Platform } from 'react-native';
import type { CustomerInfo, PurchasesStoreProduct } from 'react-native-purchases';

import { REVENUECAT } from '../config';
import { getIdentity } from './identity';
import { coachUntilFrom, tierFromEntitlements } from './tiers';
import type { Tier } from './types';

/**
 * In-app purchases through RevenueCat:
 * - one-time plans (non-consumables with entitlements basic / plus / coach),
 * - AI photo packs (consumable),
 * - Coach months (redeemed with official Apple offer codes / Google Play promo codes).
 * The native module isn't available in Expo Go, so it's loaded lazily and every call
 * degrades gracefully when purchases can't be used (no API key, Expo Go, web).
 */
type PurchasesModule = typeof import('react-native-purchases');

let mod: PurchasesModule | null = null;
let configured = false;
let initPromise: Promise<boolean> | null = null;

function load(): PurchasesModule | null {
  if (mod) return mod;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy: native module missing in Expo Go
    mod = require('react-native-purchases') as PurchasesModule;
  } catch {
    mod = null;
  }
  return mod;
}

export const purchasesAvailable = () => configured;

export type PaidTier = Exclude<Tier, 'free'>;

export const PAID_TIERS: PaidTier[] = ['basic', 'plus', 'coach'];

/** What the store says the user owns. */
export type PurchaseState = { tier: Tier; coachUntil: string | null };

export function purchaseStateFrom(info: CustomerInfo): PurchaseState {
  return {
    tier: tierFromEntitlements(Object.keys(info.entitlements.active), REVENUECAT.entitlements),
    coachUntil: coachUntilFrom(info.nonSubscriptionTransactions, REVENUECAT.coachMonth),
  };
}

let onUpdate: ((state: PurchaseState) => void) | null = null;

/** Configures RevenueCat once and reports purchase changes. Resolves false if purchases are unavailable. */
export function initPurchases(listener: (state: PurchaseState) => void): Promise<boolean> {
  onUpdate = listener;
  if (!initPromise) initPromise = configure();
  return initPromise;
}

/** Waits for `initPurchases` (started at app launch) to finish. */
export function whenPurchasesReady(): Promise<boolean> {
  return initPromise ?? Promise.resolve(false);
}

async function configure(): Promise<boolean> {
  if (!REVENUECAT.apiKey) return false;
  const m = load();
  if (!m) return false;
  try {
    const Purchases = m.default;
    // RevenueCat uses this device's key id (identity.ts), the same id the server's sessions prove.
    // Without an identity (web) RevenueCat keeps its own anonymous id.
    const identity = await getIdentity();
    Purchases.configure(identity ? { apiKey: REVENUECAT.apiKey, appUserID: identity.appUserId } : { apiKey: REVENUECAT.apiKey });
    configured = true;
    Purchases.addCustomerInfoUpdateListener((info) => onUpdate?.(purchaseStateFrom(info)));
    onUpdate?.(purchaseStateFrom(await Purchases.getCustomerInfo()));
    return true;
  } catch (error) {
    console.warn('RevenueCat init failed', error);
    return configured;
  }
}

/** Re-reads purchases from RevenueCat (after redeeming a code in the store, or on returning to the app). */
export async function refreshPurchases(): Promise<PurchaseState | null> {
  if (!(await whenPurchasesReady()) || !mod) return null;
  try {
    await mod.default.invalidateCustomerInfoCache();
    const state = purchaseStateFrom(await mod.default.getCustomerInfo());
    onUpdate?.(state);
    return state;
  } catch (error) {
    console.warn('RevenueCat refresh failed', error);
    return null;
  }
}

export async function getAppUserId(): Promise<string | null> {
  if (!(await whenPurchasesReady()) || !mod) return null;
  try {
    return await mod.default.getAppUserID();
  } catch {
    return null;
  }
}

export type ProductMap = Partial<Record<PaidTier | 'photoPack', PurchasesStoreProduct>>;

/** Loads store products (waits for RevenueCat to be configured). Throws on network/store errors. */
export async function loadProducts(): Promise<ProductMap> {
  await whenPurchasesReady();
  if (!configured || !mod) return {};
  const ids = REVENUECAT.products;
  const products = await mod.default.getProducts(
    [ids.basic, ids.plus, ids.coach, REVENUECAT.photoPack],
    mod.PRODUCT_CATEGORY.NON_SUBSCRIPTION,
  );
  const map: ProductMap = {};
  for (const tier of PAID_TIERS) {
    const product = products.find((p) => p.identifier === ids[tier]);
    if (product) map[tier] = product;
  }
  const pack = products.find((p) => p.identifier === REVENUECAT.photoPack);
  if (pack) map.photoPack = pack;
  return map;
}

export type PurchaseOutcome = { status: 'success'; state: PurchaseState } | { status: 'cancelled' } | { status: 'error'; message?: string };

export async function purchase(product: PurchasesStoreProduct): Promise<PurchaseOutcome> {
  if (!configured || !mod) return { status: 'error' };
  try {
    const { customerInfo } = await mod.default.purchaseStoreProduct(product);
    const state = purchaseStateFrom(customerInfo);
    onUpdate?.(state);
    return { status: 'success', state };
  } catch (error) {
    const e = error as { code?: string; userCancelled?: boolean | null; message?: string };
    if (e.userCancelled || e.code === mod.PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return { status: 'cancelled' };
    return { status: 'error', message: e.message };
  }
}

export async function restore(): Promise<PurchaseState | null> {
  if (!configured || !mod) return null;
  const state = purchaseStateFrom(await mod.default.restorePurchases());
  onUpdate?.(state);
  return state;
}

/**
 * Opens the official code redemption: Apple's sheet inside the app on iOS, the Google Play
 * redeem page on Android. Call `refreshPurchases` when the user comes back.
 */
export async function redeemStoreCode(): Promise<boolean> {
  if (Platform.OS === 'ios') {
    if (!(await whenPurchasesReady()) || !mod) return false;
    await mod.default.presentCodeRedemptionSheet();
    return true;
  }
  if (Platform.OS === 'android') {
    await Linking.openURL('https://play.google.com/redeem');
    return true;
  }
  return false;
}
