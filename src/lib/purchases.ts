import type { CustomerInfo, PurchasesStoreProduct } from 'react-native-purchases';

import { REVENUECAT } from '../config';
import { tierFromEntitlements } from './tiers';
import type { Tier } from './types';

/**
 * In-app purchases through RevenueCat (one-time, non-consumable products).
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

export function tierFromCustomerInfo(info: CustomerInfo): Tier {
  return tierFromEntitlements(Object.keys(info.entitlements.active), REVENUECAT.entitlements);
}

/** Configures RevenueCat once and reports tier changes. Resolves false if purchases are unavailable. */
export function initPurchases(onTier: (tier: Tier) => void): Promise<boolean> {
  if (!initPromise) initPromise = configure(onTier);
  return initPromise;
}

/** Waits for `initPurchases` (started at app launch) to finish. */
export function whenPurchasesReady(): Promise<boolean> {
  return initPromise ?? Promise.resolve(false);
}

async function configure(onTier: (tier: Tier) => void): Promise<boolean> {
  if (!REVENUECAT.apiKey) return false;
  const m = load();
  if (!m) return false;
  try {
    const Purchases = m.default;
    Purchases.configure({ apiKey: REVENUECAT.apiKey });
    configured = true;
    Purchases.addCustomerInfoUpdateListener((info) => onTier(tierFromCustomerInfo(info)));
    const info = await Purchases.getCustomerInfo();
    onTier(tierFromCustomerInfo(info));
    return true;
  } catch (error) {
    console.warn('RevenueCat init failed', error);
    return configured;
  }
}

export async function getAppUserId(): Promise<string | null> {
  if (!configured || !mod) return null;
  try {
    return await mod.default.getAppUserID();
  } catch {
    return null;
  }
}

export type ProductMap = Partial<Record<PaidTier, PurchasesStoreProduct>>;

/** Loads store products (waits for RevenueCat to be configured). Throws on network/store errors. */
export async function loadProducts(): Promise<ProductMap> {
  await whenPurchasesReady();
  if (!configured || !mod) return {};
  const ids = REVENUECAT.products;
  const products = await mod.default.getProducts(
    [ids.basic, ids.plus, ids.coach],
    mod.PRODUCT_CATEGORY.NON_SUBSCRIPTION,
  );
  const map: ProductMap = {};
  for (const tier of PAID_TIERS) {
    const product = products.find((p) => p.identifier === ids[tier]);
    if (product) map[tier] = product;
  }
  return map;
}

export type PurchaseOutcome = { status: 'success'; tier: Tier } | { status: 'cancelled' } | { status: 'error'; message?: string };

export async function purchase(product: PurchasesStoreProduct): Promise<PurchaseOutcome> {
  if (!configured || !mod) return { status: 'error' };
  try {
    const { customerInfo } = await mod.default.purchaseStoreProduct(product);
    return { status: 'success', tier: tierFromCustomerInfo(customerInfo) };
  } catch (error) {
    const e = error as { code?: string; userCancelled?: boolean | null; message?: string };
    if (e.userCancelled || e.code === mod.PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return { status: 'cancelled' };
    return { status: 'error', message: e.message };
  }
}

export async function restore(): Promise<Tier | null> {
  if (!configured || !mod) return null;
  const info = await mod.default.restorePurchases();
  return tierFromCustomerInfo(info);
}
