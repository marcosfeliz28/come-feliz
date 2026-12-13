import { loadAdsModule, adsState, onAdsChange, refreshAdSignals, initAds, showAdPrivacyOptions, adPrivacyOptionsRequired, bannerUnitId, adsEvents, adsDiagnostics } from '../ads.web';

describe('ads.web', () => {
  it('loadAdsModule returns null', () => {
    expect(loadAdsModule()).toBeNull();
  });

  it('adsState returns ready=false, nonPersonalized=true', () => {
    const state = adsState();
    expect(state.ready).toBe(false);
    expect(state.nonPersonalized).toBe(true);
    expect(state.epoch).toBe(0);
  });

  it('onAdsChange returns unsubscribe function', () => {
    const unsubscribe = onAdsChange(() => {});
    expect(typeof unsubscribe).toBe('function');
    expect(() => unsubscribe()).not.toThrow();
  });

  it('refreshAdSignals resolves', async () => {
    await expect(refreshAdSignals()).resolves.toBeUndefined();
  });

  it('initAds resolves to false', async () => {
    await expect(initAds()).resolves.toBe(false);
  });

  it('showAdPrivacyOptions resolves', async () => {
    await expect(showAdPrivacyOptions()).resolves.toBeUndefined();
  });

  it('adPrivacyOptionsRequired resolves to false', async () => {
    await expect(adPrivacyOptionsRequired()).resolves.toBe(false);
  });

  it('bannerUnitId returns empty string', () => {
    expect(bannerUnitId()).toBe('');
  });

  it('adsEvents returns empty array', () => {
    expect(adsEvents()).toEqual([]);
  });

  it('adsDiagnostics returns web: no ads', async () => {
    const diag = await adsDiagnostics();
    expect(diag).toEqual(['web: no ads']);
  });
});