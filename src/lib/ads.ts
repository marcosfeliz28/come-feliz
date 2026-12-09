import { applicationId } from 'expo-application';
import { Platform } from 'react-native';

import { ADMOB } from '../config';

/**
 * The internal QA app (APP_VARIANT=qa, package com.marcosfeliz.comefeliz.qa) carries the autolinked AdMob SDK but
 * no AdMob setup (plugins/withQaIsolation.cjs): the app never loads the ads module there, so it never gathers
 * consent, initializes the SDK or requests a banner (QA encargo 32, A1).
 */
const QA_APPLICATION_ID = 'com.marcosfeliz.comefeliz.qa';
const adsAllowedInThisApp = (): boolean => applicationId !== QA_APPLICATION_ID;

/**
 * Google AdMob banners for the free plan. Consent (GDPR/UMP) is gathered first and, on iOS, the App
 * Tracking Transparency prompt is shown only once that consent allows ads (`canRequestAds`), before ads
 * are initialized. A build without a banner unit id for this platform never gathers consent, asks for
 * tracking or starts the SDK (L1-11 review, 9 Dec 2026: a binary without ads must never ask for tracking). Without tracking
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

/**
 * What the app did with ads and consent in this session, in order (for the diagnostics screen; V13).
 * Only the step and its outcome: no ids. It shows the app's calls, not the network traffic of the
 * SDKs, which only a capture on a real phone can show (docs/AUDITORIA.md, «Comunicaciones y
 * consentimiento»).
 */
export type AdsEvent = { at: number; step: string; detail?: string };
const events: AdsEvent[] = [];
function logAds(step: string, detail?: string) {
  events.push({ at: Date.now(), step, ...(detail !== undefined ? { detail } : {}) });
  if (events.length > 50) events.shift();
}
export const adsEvents = (): readonly AdsEvent[] => [...events];

export function loadAdsModule(): AdsModule | null {
  if (mod) return mod;
  if (!adsAllowedInThisApp()) return null;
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
    if (!m) {
      logAds('module_missing');
      return false;
    }
    if (!adsConfigured()) {
      // No ad can ever be shown: no consent form, no tracking prompt, no SDK.
      logAds('no_ad_unit', 'no banner unit id in this build');
      return false;
    }
    try {
      logAds('consent_gather_start');
      const consent = await m.AdsConsent.gatherConsent();
      logAds('consent_gathered', `status=${String(consent.status)} canRequestAds=${consent.canRequestAds}`);
      if (!consent.canRequestAds) {
        // Someone who refused consent (EU) is never shown the tracking prompt either.
        logAds('sdk_not_initialized', 'no consent to request ads');
        return false;
      }
      await requestTracking();
      logAds('tracking', Platform.OS === 'ios' ? `allowed=${trackingAllowed}` : 'android: no ATT');
      // Only ads rated G (general audiences), set before the SDK starts so no request goes out without it (L1-11; the
      // AdMob console setting is Marcos's, separate). In this same try: if it fails, no ads.
      await m.default().setRequestConfiguration({ maxAdContentRating: m.MaxAdContentRating.G });
      logAds('rating', 'maxAdContentRating=G');
      await m.default().initialize();
      ready = true;
      logAds('sdk_initialized', `nonPersonalized=${!trackingAllowed}`);
      notify();
      return true;
    } catch (error) {
      logAds('init_failed');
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
  logAds('privacy_form_closed', `status=${String(info.status)} canRequestAds=${info.canRequestAds}`);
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

/** Current ads and consent state, for the diagnostics screen (no ids). */
export async function adsDiagnostics(): Promise<string[]> {
  const m = loadAdsModule();
  const lines = [`module=${m ? 'present' : 'missing'} ready=${ready} nonPersonalized=${!trackingAllowed} epoch=${epoch}`];
  if (!m) return lines;
  try {
    const info = await m.AdsConsent.getConsentInfo();
    lines.push(
      `consent status=${String(info.status)} canRequestAds=${info.canRequestAds} privacyOptions=${String(info.privacyOptionsRequirementStatus)}`,
    );
  } catch (error) {
    lines.push(`consent info unavailable: ${error instanceof Error ? error.message : String(error)}`);
  }
  return lines;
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

/** Whether this build can show a banner on this platform at all (a unit id is set). Without one, ads are never started. */
export function adsConfigured(): boolean {
  return bannerUnitId() !== '';
}
