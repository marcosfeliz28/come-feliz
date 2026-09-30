import { Platform } from 'react-native';

import { ADMOB } from '../config';

/**
 * Google AdMob banners for the free plan. Consent (GDPR/UMP) is gathered first and, on iOS,
 * the App Tracking Transparency prompt is shown before ads are initialized. Without tracking
 * permission on iOS, ads are requested as non-personalized. Changing either choice reloads the
 * banner so the next request uses it. Loaded lazily so the app still runs where the native module
 * is missing (Expo Go).
 */
type AdsModule = typeof import('react-native-google-mobile-ads');

let mod: AdsModule | null = null;
let ready = false;
let initializing: Promise<boolean> | null = null;
/** iOS App Tracking Transparency answer (Android has no ATT: UMP consent governs there). */
let trackingAllowed = Platform.OS !== 'ios';
/** Bumped when a privacy choice changes, so banners make a new request with it. */
let epoch = 0;

export type AdsState = { ready: boolean; nonPersonalized: boolean; epoch: number };
const listeners = new Set<(state: AdsState) => void>();

export function loadAdsModule(): AdsModule | null {
  if (mod) return mod;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy: native module missing in Expo Go
    mod = require('react-native-google-mobile-ads') as AdsModule;
  } catch {
    mod = null;
  }
  return mod;
}

export const adsState = (): AdsState => ({ ready, nonPersonalized: !trackingAllowed, epoch });

export function onAdsChange(listener: (state: AdsState) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify() {
  const state = adsState();
  listeners.forEach((l) => l(state));
}

function trackingModule() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy, iOS only
  return require('expo-tracking-transparency') as typeof import('expo-tracking-transparency');
}

async function requestTracking() {
  if (Platform.OS !== 'ios') return;
  try {
    const tt = trackingModule();
    let { status } = await tt.getTrackingPermissionsAsync();
    if (status === 'undetermined') ({ status } = await tt.requestTrackingPermissionsAsync());
    trackingAllowed = status === 'granted';
  } catch {
    // Unknown answer: treat as not allowed (non-personalized ads).
    trackingAllowed = false;
  }
}

/**
 * Re-reads the tracking permission (it can be changed in iOS Settings while the app is in the
 * background). Call when the app comes back to the foreground.
 */
export async function refreshAdSignals(): Promise<void> {
  if (Platform.OS !== 'ios' || !ready) return;
  const before = trackingAllowed;
  try {
    const { status } = await trackingModule().getTrackingPermissionsAsync();
    trackingAllowed = status === 'granted';
  } catch {
    trackingAllowed = false;
  }
  if (trackingAllowed !== before) {
    epoch++;
    notify();
  }
}

export function initAds(): Promise<boolean> {
  if (ready) return Promise.resolve(true);
  if (initializing) return initializing;
  initializing = (async () => {
    const m = loadAdsModule();
    if (!m) return false;
    try {
      const consent = await m.AdsConsent.gatherConsent();
      await requestTracking();
      if (!consent.canRequestAds) return false;
      await m.default().initialize();
      ready = true;
      notify();
      return true;
    } catch (error) {
      console.warn('Ads init failed', error);
      return false;
    } finally {
      initializing = null;
    }
  })();
  return initializing;
}

/** Opens Google's consent form so the user can change their ad privacy choices, then applies them. */
export async function showAdPrivacyOptions(): Promise<void> {
  const m = loadAdsModule();
  if (!m) return;
  const info = await m.AdsConsent.showPrivacyOptionsForm();
  if (!info.canRequestAds && ready) {
    // Consent withdrawn: stop showing ads until it's given again.
    ready = false;
    epoch++;
    notify();
  } else if (info.canRequestAds && !ready) {
    await initAds();
  } else if (ready) {
    // Same or different choice: the banner makes a new request so it applies from now on.
    epoch++;
    notify();
  }
}

export async function adPrivacyOptionsRequired(): Promise<boolean> {
  const m = loadAdsModule();
  if (!m) return false;
  try {
    const info = await m.AdsConsent.getConsentInfo();
    return info.privacyOptionsRequirementStatus === m.AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
  } catch {
    return false;
  }
}

/** Test ads in development; in production, no banner until a real unit id is configured. */
export function bannerUnitId(): string {
  if (__DEV__) return loadAdsModule()?.TestIds.ADAPTIVE_BANNER ?? '';
  return Platform.OS === 'ios' ? ADMOB.bannerIos : ADMOB.bannerAndroid;
}
