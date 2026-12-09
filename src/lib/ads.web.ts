import type { AdsEvent, AdsState } from './ads';

/** Web preview only: AdMob has no web SDK, so ads are disabled. Mirrors ads.ts (see ads.test.ts). */
export type { AdsEvent, AdsState };

export function loadAdsModule(): null {
  return null;
}
export const adsState = (): AdsState => ({ ready: false, nonPersonalized: true, epoch: 0 });
export function onAdsChange(_listener: (state: AdsState) => void): () => void {
  return () => {};
}
export const refreshAdSignals = async () => {};
export const initAds = async () => false;
export const showAdPrivacyOptions = async () => {};
export const adPrivacyOptionsRequired = async () => false;
export const bannerUnitId = () => '';
export const adsConfigured = () => false;
export const adsEvents = (): readonly AdsEvent[] => [];
export const adsDiagnostics = async () => ['web: no ads'];
