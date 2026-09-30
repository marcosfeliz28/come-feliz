/** Web preview only: AdMob has no web SDK, so ads are disabled. Mirrors ads.ts. */
export function loadAdsModule(): null {
  return null;
}
export const adsReady = () => false;
export function onAdsReady(_listener: (ready: boolean) => void): () => void {
  return () => {};
}
export const initAds = async () => false;
export const showAdPrivacyOptions = async () => {};
export const adPrivacyOptionsRequired = async () => false;
export const bannerUnitId = () => '';
