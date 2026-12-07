import { Linking, Platform } from 'react-native';
import type { CustomerInfo, PurchasesStoreProduct } from 'react-native-purchases';

import { REVENUECAT } from '../config';
import { getActiveAppUserId, subscribeLinkedAccount } from './accountState';
import { entryByStoreId, ENTITLEMENT_IDS } from './serviceCatalog';
import { coachTimeActive, coachUntilFrom, tierFromEntitlements } from './tiers';
import type { Tier } from './types';

/**
 * In-app purchases through RevenueCat (src/lib/serviceCatalog.ts):
 * - tools bought once (non-consumables with the entitlements macros_avanzada / rutina_avanzada),
 * - AI photo packs (consumable),
 * - challenges and plans (loadPlanProduct; the server reads them and signs each service).
 * The retired tiers (basic / plus / coach entitlements, Coach months) are still READ, never sold: only QA/test accounts
 * can have them, and they keep no ads and their photo credits (src/lib/access.ts).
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

/** The tools the paywall offers: only the published ones (Rutina Avanzada waits for Marcos's programmes). */
export type ToolKey = keyof typeof REVENUECAT.tools;
export function offeredTools(): ToolKey[] {
  return (Object.keys(REVENUECAT.tools) as ToolKey[]).filter((k) => entryByStoreId(REVENUECAT.tools[k])?.published === true);
}

/** What the store says the user owns: the retired tier (QA/test data only), Coach months and the active entitlements. */
export type PurchaseState = { tier: Tier; coachUntil: string | null; entitlements: string[] };

export function purchaseStateFrom(info: CustomerInfo): PurchaseState {
  const active = Object.keys(info.entitlements.active);
  return {
    tier: tierFromEntitlements(active, REVENUECAT.legacy.entitlements),
    coachUntil: coachUntilFrom(info.nonSubscriptionTransactions, REVENUECAT.legacy.coachMonth),
    entitlements: ENTITLEMENT_IDS.filter((id) => active.includes(id)),
  };
}

/** Whether a restore found anything the person owns. */
export function ownsSomething(state: PurchaseState | null): boolean {
  return !!state && (state.tier !== 'free' || coachTimeActive(state.coachUntil) || state.entitlements.length > 0);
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
    // RevenueCat uses the active id (accountState.ts): the linked account's or this device's key id
    // (identity.ts), the same id the server's sessions prove. Without an identity (web) RevenueCat
    // keeps its own anonymous id.
    const appUserId = await getActiveAppUserId();
    Purchases.configure(appUserId ? { apiKey: REVENUECAT.apiKey, appUserID: appUserId } : { apiKey: REVENUECAT.apiKey });
    configured = true;
    // An update is shown only while RevenueCat is on the app's active id (never one account's snapshot under another).
    Purchases.addCustomerInfoUpdateListener((info) => {
      void identityMatches().then((ok) => {
        if (ok) onUpdate?.(purchaseStateFrom(info));
      });
    });
    // Linked, unlinked or deleted (also from another phone): follow the new active id.
    subscribeLinkedAccount(() => {
      syncPurchasesUser();
    });
    onUpdate?.(purchaseStateFrom(await Purchases.getCustomerInfo()));
    return true;
  } catch (error) {
    console.warn('RevenueCat init failed', errorCode(error));
    return configured;
  }
}

/** True when RevenueCat is using the app's active id (or the app has no id to compare, e.g. web). Never throws. */
async function identityMatches(): Promise<boolean> {
  if (!mod) return false;
  try {
    const target = await getActiveAppUserId();
    return !target || (await mod.default.getAppUserID()) === target;
  } catch {
    return false;
  }
}

/**
 * Makes sure RevenueCat is on the active app user id before entitlements are shown or anything is bought or
 * restored (audit D01): if not, tries `logIn` once. False means «not confirmed»: callers must not use any
 * snapshot RevenueCat could give, because it may belong to the previous account.
 */
async function ensureIdentity(): Promise<boolean> {
  if (!(await whenPurchasesReady()) || !mod) return false;
  await syncPurchasesUser();
  return identityMatches();
}

/** Re-reads purchases from RevenueCat (after redeeming a code in the store, or on returning to the app). */
export async function refreshPurchases(): Promise<PurchaseState | null> {
  if (!(await whenPurchasesReady()) || !mod) return null;
  try {
    if (!(await ensureIdentity())) return null;
    await mod.default.invalidateCustomerInfoCache();
    const state = purchaseStateFrom(await mod.default.getCustomerInfo());
    onUpdate?.(state);
    return state;
  } catch (error) {
    console.warn('RevenueCat refresh failed', errorCode(error));
    return null;
  }
}

let syncing: Promise<PurchaseState | null> = Promise.resolve(null);

/**
 * Makes RevenueCat use the active app user id after linking or unlinking (one call at a time).
 * Our ids are custom ids, never RevenueCat anonymous ids, so `logIn` just switches users without
 * merging purchases. `logOut` is not used: it would switch to a new anonymous id that the server's
 * sessions don't know. Resolves with the new purchase state, or null if nothing changed or it failed.
 */
export function syncPurchasesUser(): Promise<PurchaseState | null> {
  syncing = syncing.then(async () => {
    if (!(await whenPurchasesReady()) || !mod) return null;
    try {
      const target = await getActiveAppUserId();
      if (!target || (await mod.default.getAppUserID()) === target) return null;
      const { customerInfo } = await mod.default.logIn(target);
      if ((await mod.default.getAppUserID()) !== target) throw new Error('identity_mismatch');
      const state = purchaseStateFrom(customerInfo);
      onUpdate?.(state);
      return state;
    } catch (error) {
      console.warn('RevenueCat logIn failed', errorCode(error));
      // Identity not confirmed: the previous account's entitlements must not stay on screen for the new one.
      onUpdate?.({ tier: 'free', coachUntil: null, entitlements: [] });
      return null;
    }
  });
  return syncing;
}

export async function getAppUserId(): Promise<string | null> {
  if (!(await whenPurchasesReady()) || !mod) return null;
  try {
    return await mod.default.getAppUserID();
  } catch {
    return null;
  }
}

export type ProductMap = Partial<Record<ToolKey | 'photoPack', PurchasesStoreProduct>>;

/**
 * Loads the store products the paywall offers (waits for RevenueCat to be configured): the published tools and the photo
 * pack. An unpublished product is never requested. Throws on network/store errors.
 */
export async function loadProducts(): Promise<ProductMap> {
  await whenPurchasesReady();
  if (!configured || !mod) return {};
  const offered = offeredTools();
  const ids = [...offered.map((k) => REVENUECAT.tools[k]), REVENUECAT.photoPack];
  const products = await mod.default.getProducts(ids, mod.PRODUCT_CATEGORY.NON_SUBSCRIPTION);
  const map: ProductMap = {};
  for (const key of offered) {
    const product = products.find((p) => p.identifier === REVENUECAT.tools[key]);
    if (product) map[key] = product;
  }
  const pack = products.find((p) => p.identifier === REVENUECAT.photoPack);
  if (pack) map.photoPack = pack;
  return map;
}

/** One challenge or plan product (docs/FASE_B.md), or null if the store does not have it. Throws on network/store errors. */
export async function loadPlanProduct(storeProductId: string): Promise<PurchasesStoreProduct | null> {
  await whenPurchasesReady();
  if (!configured || !mod) return null;
  const products = await mod.default.getProducts([storeProductId], mod.PRODUCT_CATEGORY.NON_SUBSCRIPTION);
  return products.find((p) => p.identifier === storeProductId) ?? null;
}

/** Why a purchase failed, in terms the app can explain in the user's language (the SDK's own message is in English). */
export type PurchaseFailure = 'network' | 'pending' | 'identity' | 'other';

export type PurchaseOutcome = { status: 'success'; state: PurchaseState } | { status: 'cancelled' } | { status: 'error'; reason: PurchaseFailure };

/** The error code only: SDK errors can carry the purchase user id, which must not reach the logs. */
const errorCode = (error: unknown) => String((error as { code?: unknown } | null)?.code ?? 'unknown');

export async function purchase(product: PurchasesStoreProduct): Promise<PurchaseOutcome> {
  if (!configured || !mod) return { status: 'error', reason: 'other' };
  // Never charge a purchase that RevenueCat could attach to another account's id.
  if (!(await ensureIdentity())) return { status: 'error', reason: 'identity' };
  try {
    const { customerInfo } = await mod.default.purchaseStoreProduct(product);
    const state = purchaseStateFrom(customerInfo);
    onUpdate?.(state);
    return { status: 'success', state };
  } catch (error) {
    const e = (error ?? {}) as { code?: string; userCancelled?: boolean | null; message?: string };
    if (e.userCancelled || e.code === mod.PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return { status: 'cancelled' };
    if (e.code === mod.PURCHASES_ERROR_CODE.NETWORK_ERROR) return { status: 'error', reason: 'network' };
    if (e.code === mod.PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR) return { status: 'error', reason: 'pending' };
    return { status: 'error', reason: 'other' };
  }
}

export async function restore(): Promise<PurchaseState | null> {
  if (!configured || !mod) return null;
  if (!(await ensureIdentity())) throw new Error('identity_unconfirmed');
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
