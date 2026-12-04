import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

import { API_URL } from '../config';
import {
  type AccountDevice,
  accountNonce,
  ApiError,
  deleteAccountRequest,
  type IdentityProof,
  linkAccountRequest,
  listDevicesRequest,
  revokeDeviceRequest,
  unlinkAccountRequest,
} from './api';
import {
  beginAccountTransition,
  endAccountTransition,
  type AccountProvider,
  getActiveAppUserId,
  getLinkedAccount,
  type LinkedAccount,
  setLinkedAccount,
  setStandaloneAppUserId,
} from './accountState';
import { refreshCredits } from './credits';
import { getIdentity } from './identity';
import { refreshPurchases, syncPurchasesUser } from './purchases';
import { resetSession } from './session';

export { getLinkedAccount, subscribeLinkedAccount, type AccountProvider, type LinkedAccount } from './accountState';
export type { AccountDevice } from './api';

/**
 * Optional linking with Sign in with Apple / Google (docs/API.md «Cuenta vinculada»), so purchases,
 * AI photo credits and Coach months can be used on another phone. The diary stays on the phone and no
 * account is ever required.
 *
 *   link:   server nonce → native sign-in (the nonce goes into Apple's token) → POST /v1/account/link
 *           → if the account's id is another one: sessions and RevenueCat switch to it, then refresh.
 *   unlink: POST /v1/account/unlink → back to this device's standalone id.
 *   delete: nonce → fresh sign-in → POST /v1/account/delete → back to the standalone id.
 *   devices / remove a phone: POST /v1/account/devices; nonce → fresh sign-in → POST /v1/account/revoke.
 *           The removed phone loses the account at once (its next request is refused) and goes back
 *           to its standalone id: its own id, or, if it founded the account (whose id is its own id),
 *           a new id the server gives it. The account, its purchases and the other phones stay.
 *
 * Nonce: Apple gets the server nonce as is (expo-apple-authentication passes it unmodified to
 * ASAuthorizationAppleIDRequest.nonce, and the token's `nonce` claim must equal it; the server also
 * accepts hex SHA-256(nonce)). The free @react-native-google-signin/google-signin cannot pass a nonce:
 * the server then requires a token issued in the last 5 minutes and accepts each token once.
 *
 * Both native modules are loaded lazily (like purchases.ts): in Expo Go, on web, or when a module or
 * its configuration is missing, `availableProviders()` is empty and the settings card is hidden.
 * No scopes are requested: no name or email (Google's SDK always includes its basic profile scopes;
 * the server ignores and never stores them).
 */
type AppleModule = typeof import('expo-apple-authentication');
type GoogleModule = typeof import('@react-native-google-signin/google-signin');

export const GOOGLE_SIGNIN = {
  /** OAuth client id of type "Web": the audience of Google ID tokens on Android (server GOOGLE_CLIENT_IDS). */
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '',
  /** OAuth client id of type "iOS" (its reversed form is the URL scheme in app.config.ts). */
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '',
};

let appleMod: AppleModule | null | undefined;
let googleMod: GoogleModule | null | undefined;

function loadApple(): AppleModule | null {
  if (appleMod === undefined) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy: native module may be missing
      appleMod = require('expo-apple-authentication') as AppleModule;
    } catch {
      appleMod = null;
    }
  }
  return appleMod;
}

function loadGoogle(): GoogleModule | null {
  if (googleMod === undefined) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy: native module missing in Expo Go
      googleMod = require('@react-native-google-signin/google-signin') as GoogleModule;
    } catch {
      googleMod = null;
    }
  }
  return googleMod;
}

/** The Apple module for the official button (AccountCard). Null where it can't be used. */
export function appleAuthentication(): AppleModule | null {
  return Platform.OS === 'ios' ? loadApple() : null;
}

const isExpoGo = () => Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

function googleConfigured(): boolean {
  if (!GOOGLE_SIGNIN.webClientId) return false;
  // On iOS the SDK needs the URL scheme that app.config.ts derives from this exact form of the id.
  return Platform.OS === 'android' || (Platform.OS === 'ios' && GOOGLE_SIGNIN.iosClientId.endsWith('.apps.googleusercontent.com'));
}

/** Sign-in buttons this build can offer (empty: hide linking). Apple only on iOS. */
export async function availableProviders(): Promise<AccountProvider[]> {
  if (!API_URL || Platform.OS === 'web' || isExpoGo()) return [];
  if (!(await getIdentity())) return [];
  const out: AccountProvider[] = [];
  const apple = appleAuthentication();
  if (apple && (await apple.isAvailableAsync().catch(() => false))) out.push('apple');
  if (googleConfigured() && loadGoogle()) out.push('google');
  return out;
}

export type AccountErrorCode =
  /** No connection or the server did not answer. */
  | 'network'
  /** This phone is in another linked account, or the account already has another Apple/Google account. */
  | 'already_linked'
  /** The Apple/Google account used to confirm is not the linked one. */
  | 'wrong_account'
  /** Sign-in with this provider is not set up (server or build). */
  | 'not_configured'
  /** Google Play services missing or outdated, or the native module is not available. */
  | 'unavailable'
  | 'busy'
  /** That phone is no longer in the account (removed meanwhile). */
  | 'device_gone'
  /** This phone is no longer in the account (removed from another phone, or the account was deleted). */
  | 'not_linked'
  /** This phone left too many accounts it created and can't create another one. */
  | 'too_many_accounts'
  | 'failed';

export type AccountResult =
  | { status: 'linked'; account: LinkedAccount; switched: boolean }
  | { status: 'unlinked' }
  | { status: 'deleted' }
  | { status: 'removed'; thisDevice: boolean }
  | { status: 'cancelled' }
  | { status: 'error'; code: AccountErrorCode };

class AccountFlowError extends Error {
  constructor(readonly code: AccountErrorCode) {
    super(code);
  }
}

function errorCode(error: unknown): AccountErrorCode {
  if (error instanceof AccountFlowError) return error.code;
  if (!(error instanceof ApiError)) return 'failed';
  switch (error.code) {
    case 'network':
      return 'network';
    case 'not_configured':
      return 'not_configured';
    case 'already_linked':
      return 'already_linked';
    case 'account_mismatch':
    case 'account_not_found':
      return 'wrong_account';
    case 'device_not_found':
      return 'device_gone';
    case 'too_many_accounts':
      return 'too_many_accounts';
    case 'too_many_requests':
      return 'busy';
    case 'identity_unavailable':
      return 'failed';
  }
  return error.status >= 500 ? 'network' : 'failed';
}

type NativeProof = { idToken: string; authorizationCode?: string };

/** Native sign-in carrying `nonce`. Null if the user cancelled. Google stays signed in only if `keepGoogle`. */
async function nativeSignIn(provider: AccountProvider, nonce: string, keepGoogle = false): Promise<NativeProof | null> {
  if (provider === 'apple') {
    const apple = appleAuthentication();
    if (!apple) throw new AccountFlowError('unavailable');
    try {
      // No requested scopes: Apple shares neither name nor email.
      const credential = await apple.signInAsync({ requestedScopes: [], nonce });
      if (!credential.identityToken) throw new AccountFlowError('failed');
      return { idToken: credential.identityToken, authorizationCode: credential.authorizationCode ?? undefined };
    } catch (error) {
      if ((error as { code?: string } | null)?.code === 'ERR_REQUEST_CANCELED') return null;
      throw error;
    }
  }

  const google = loadGoogle();
  if (!google || !googleConfigured()) throw new AccountFlowError(google ? 'not_configured' : 'unavailable');
  const { GoogleSignin, statusCodes } = google;
  GoogleSignin.configure({
    webClientId: GOOGLE_SIGNIN.webClientId,
    ...(GOOGLE_SIGNIN.iosClientId ? { iosClientId: GOOGLE_SIGNIN.iosClientId } : {}),
    scopes: [],
    offlineAccess: false,
  });
  try {
    if (Platform.OS === 'android') await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    // Signed out first, so the account picker shows and the token is new (the server wants < 5 min).
    await GoogleSignin.signOut().catch(() => undefined);
    const res = await GoogleSignin.signIn();
    if (res.type === 'cancelled') return null;
    if (!res.data.idToken) throw new AccountFlowError('failed');
    return { idToken: res.data.idToken };
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code === statusCodes.SIGN_IN_CANCELLED) return null;
    if (code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) throw new AccountFlowError('unavailable');
    throw error;
  } finally {
    // The app keeps nothing of Google's session.
    if (!keepGoogle) await GoogleSignin.signOut().catch(() => undefined);
  }
}

/**
 * Saves the linked state and, if the active app user id changed, moves everything to it:
 * sessions, RevenueCat (`logIn`), the purchase state and the AI credits. `standaloneId`: the id the
 * server says this phone uses outside the account (unlink, delete, revoke).
 */
async function applyLinkedAccount(account: LinkedAccount | null, standaloneId?: string): Promise<void> {
  beginAccountTransition();
  try {
    const before = await getActiveAppUserId();
    if (standaloneId) await setStandaloneAppUserId(standaloneId);
    await setLinkedAccount(account);
    const after = await getActiveAppUserId();
    if (before === after) return;
    resetSession();
    await syncPurchasesUser();
    await refreshPurchases();
    await refreshCredits(true);
  } finally {
    endAccountTransition();
  }
}

async function run(flow: () => Promise<AccountResult>): Promise<AccountResult> {
  try {
    return await flow();
  } catch (error) {
    const code = errorCode(error);
    if (code === 'failed') console.warn('Account flow failed', error instanceof ApiError ? error.code : error);
    return { status: 'error', code };
  }
}

/** Links this phone with Apple or Google. On `switched`, the app now uses the account's purchases. */
export function linkAccount(provider: AccountProvider): Promise<AccountResult> {
  return run(async () => {
    const nonce = await accountNonce(provider);
    const proof = await nativeSignIn(provider, nonce);
    if (!proof) return { status: 'cancelled' };
    const res = await linkAccountRequest({ provider, nonce, idToken: proof.idToken } satisfies IdentityProof);
    const account: LinkedAccount = { appUserId: res.appUserId, provider, linkedAt: new Date().toISOString() };
    await applyLinkedAccount(account);
    return { status: 'linked', account, switched: res.switched };
  });
}

/** This phone leaves the linked account and goes back to its own id (and its own purchases). */
export function unlinkAccount(): Promise<AccountResult> {
  return run(async () => {
    const res = await unlinkAccountRequest();
    await applyLinkedAccount(null, res.appUserId);
    return { status: 'unlinked' };
  });
}

/**
 * Deletes the linked account on the server after a fresh sign-in with the same provider (Apple also
 * sends its authorization code, so the server can revoke the token when that is configured).
 * Purchases stay in the stores and RevenueCat; this phone goes back to its own id.
 */
export function deleteAccount(): Promise<AccountResult> {
  return run(async () => {
    const linked = await getLinkedAccount();
    if (!linked) return { status: 'error', code: 'failed' };
    const nonce = await accountNonce(linked.provider);
    const proof = await nativeSignIn(linked.provider, nonce, true);
    if (!proof) return { status: 'cancelled' };
    let res: { appUserId: string };
    try {
      res = await deleteAccountRequest({ provider: linked.provider, nonce, ...proof });
      if (linked.provider === 'google') await loadGoogle()?.GoogleSignin.revokeAccess().catch(() => undefined);
    } finally {
      if (linked.provider === 'google') await loadGoogle()?.GoogleSignin.signOut().catch(() => undefined);
    }
    await applyLinkedAccount(null, res.appUserId);
    return { status: 'deleted' };
  });
}

export type DevicesResult = { status: 'ok'; devices: AccountDevice[] } | { status: 'error'; code: AccountErrorCode };

/** The phones in the linked account. If this phone was removed meanwhile, it leaves the account. */
export async function listAccountDevices(): Promise<DevicesResult> {
  try {
    return { status: 'ok', devices: await listDevicesRequest() };
  } catch (error) {
    // 404: the account was deleted or this phone removed from it while the token was still valid.
    if (error instanceof ApiError && error.code === 'account_not_found') {
      if (await getLinkedAccount()) await applyLinkedAccount(null);
      return { status: 'error', code: 'not_linked' };
    }
    return { status: 'error', code: errorCode(error) };
  }
}

/**
 * Removes a phone from the linked account (another one, a lost one, or this one) after a fresh
 * sign-in with the linked provider, like delete: someone holding a phone without the account's
 * Apple/Google sign-in can't remove the owner's phones. The account and its purchases stay.
 */
export function removeDevice(deviceId: string): Promise<AccountResult> {
  return run(async () => {
    const linked = await getLinkedAccount();
    if (!linked) return { status: 'error', code: 'failed' };
    const nonce = await accountNonce(linked.provider);
    const proof = await nativeSignIn(linked.provider, nonce);
    if (!proof) return { status: 'cancelled' };
    const res = await revokeDeviceRequest(deviceId, { provider: linked.provider, nonce, idToken: proof.idToken });
    if (res.thisDevice) await applyLinkedAccount(null, res.appUserId);
    return { status: 'removed', thisDevice: res.thisDevice };
  });
}
