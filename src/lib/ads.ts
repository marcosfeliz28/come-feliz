import { Platform } from 'react-native';

import { ADMOB } from '../config';

/**
 * Google AdMob banners for the free plan. Consent (GDPR/UMP) is gathered first and, on iOS,
 * the App Tracking Transparency prompt is shown before ads are initialized.
 * Loaded lazily so the app still runs where the native module is missing (Expo Go).
 */
type AdsModule = typeof import('react-native-google-mobile-ads');

let mod: AdsModule | null = null;
let ready = false;
let initializing: Promise<boolean> | null = null;
const listeners = new Set<(ready: boolean) => void>();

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

export const adsReady = () => ready;

export function onAdsReady(listener: (ready: boolean) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

async function requestTracking() {
  if (Platform.OS !== 'ios') return;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy, iOS only
    const tt = require('expo-tracking-transparency') as typeof import('expo-tracking-transparency');
    const { status } = await tt.getTrackingPermissionsAsync();
    if (status === 'undetermined') await tt.requestTrackingPermissionsAsync();
  } catch {
    // Not critical: ads fall back to non-personalized.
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
      listeners.forEach((l) => l(true));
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
    listeners.forEach((l) => l(false));
  } else if (info.canRequestAds && !ready) {
    await initAds();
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
