/// <reference types="jest" />
import type * as AdsModule from '../ads';

type Consent = { canRequestAds: boolean };
const mock = {
  gather: { canRequestAds: true } as Consent,
  form: { canRequestAds: true } as Consent,
  tracking: 'undetermined' as string,
  trackingAnswer: 'denied' as string,
  initialize: jest.fn(async () => undefined),
  setRequestConfiguration: jest.fn(async (_config: unknown) => undefined),
  requestTracking: jest.fn(),
  gatherConsent: jest.fn(async (): Promise<Consent> => mock.gather),
};

/** A fresh ads module on the given platform, with the native SDKs mocked. */
function load(platform: 'ios' | 'android', applicationId = 'com.marcosfeliz.comefeliz', admob?: { bannerIos: string; bannerAndroid: string }): typeof AdsModule {
  jest.resetModules();
  jest.doMock('react-native', () => ({ Platform: { OS: platform } }));
  if (admob) jest.doMock('../../config', () => ({ ADMOB: admob }));
  jest.doMock('expo-application', () => ({ applicationId }));
  jest.doMock('react-native-google-mobile-ads', () => ({
    __esModule: true,
    default: () => ({ initialize: mock.initialize, setRequestConfiguration: mock.setRequestConfiguration }),
    MaxAdContentRating: { G: 'G', PG: 'PG', T: 'T', MA: 'MA' },
    AdsConsent: {
      gatherConsent: () => mock.gatherConsent(),
      showPrivacyOptionsForm: async () => mock.form,
      getConsentInfo: async () => ({ privacyOptionsRequirementStatus: 'REQUIRED' }),
    },
    AdsConsentPrivacyOptionsRequirementStatus: { REQUIRED: 'REQUIRED' },
    TestIds: { ADAPTIVE_BANNER: 'test' },
  }));
  jest.doMock('expo-tracking-transparency', () => ({
    getTrackingPermissionsAsync: async () => ({ status: mock.tracking }),
    requestTrackingPermissionsAsync: async () => {
      mock.requestTracking();
      mock.tracking = mock.trackingAnswer;
      return { status: mock.tracking };
    },
  }));
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- fresh module state per test
  return require('../ads');
}

beforeEach(() => {
  Object.assign(mock, { gather: { canRequestAds: true }, form: { canRequestAds: true }, tracking: 'undetermined', trackingAnswer: 'denied' });
  mock.initialize.mockClear();
  mock.setRequestConfiguration.mockClear();
  mock.requestTracking.mockClear();
  mock.gatherConsent.mockClear();
});

describe('the internal QA app (QA encargo 32, A1)', () => {
  it.each(['android', 'ios'] as const)('never loads the ads SDK, gathers consent or initializes it on %s', async (platform) => {
    const ads = load(platform, 'com.marcosfeliz.comefeliz.qa');
    expect(ads.loadAdsModule()).toBeNull();
    expect(await ads.initAds()).toBe(false);
    await ads.showAdPrivacyOptions();
    expect(mock.initialize).not.toHaveBeenCalled();
    expect(mock.setRequestConfiguration).not.toHaveBeenCalled();
    expect(mock.requestTracking).not.toHaveBeenCalled();
    expect(ads.adsState().ready).toBe(false);
  });

  it('the normal app still loads it', () => {
    expect(load('android').loadAdsModule()).not.toBeNull();
    expect(load('android', 'com.marcosfeliz.comefeliz.dev').loadAdsModule()).not.toBeNull();
  });
});

describe('ads consent and tracking', () => {
  it('never initializes ads without consent to request them', async () => {
    mock.gather = { canRequestAds: false };
    const ads = load('android');
    expect(await ads.initAds()).toBe(false);
    expect(mock.initialize).not.toHaveBeenCalled();
    expect(ads.adsState().ready).toBe(false);
  });

  it('on iOS asks for tracking after consent, and without permission asks only for non-personalized ads', async () => {
    const ads = load('ios');
    expect(await ads.initAds()).toBe(true);
    expect(mock.requestTracking).toHaveBeenCalledTimes(1);
    expect(ads.adsState()).toMatchObject({ ready: true, nonPersonalized: true });
  });

  it('on iOS with tracking allowed, ads may be personalized (as far as consent allows)', async () => {
    mock.trackingAnswer = 'granted';
    const ads = load('ios');
    await ads.initAds();
    expect(ads.adsState()).toMatchObject({ ready: true, nonPersonalized: false });
  });

  it('on Android there is no tracking prompt; consent (UMP) decides', async () => {
    const ads = load('android');
    await ads.initAds();
    expect(mock.requestTracking).not.toHaveBeenCalled();
    expect(ads.adsState()).toMatchObject({ ready: true, nonPersonalized: false });
  });

  it('withdrawing consent in the privacy form stops ads at once', async () => {
    const ads = load('android');
    await ads.initAds();
    const seen: AdsModule.AdsState[] = [];
    ads.onAdsChange((s) => seen.push(s));
    mock.form = { canRequestAds: false };
    await ads.showAdPrivacyOptions();
    expect(seen.at(-1)).toMatchObject({ ready: false });
  });

  it('any new privacy choice makes the banner request again (new epoch)', async () => {
    const ads = load('android');
    await ads.initAds();
    const before = ads.adsState().epoch;
    await ads.showAdPrivacyOptions();
    expect(ads.adsState()).toMatchObject({ ready: true, epoch: before + 1 });
  });

  it('notices a tracking permission changed in iOS Settings when the app comes back', async () => {
    mock.trackingAnswer = 'granted';
    const ads = load('ios');
    await ads.initAds();
    const seen: AdsModule.AdsState[] = [];
    ads.onAdsChange((s) => seen.push(s));
    mock.tracking = 'denied';
    await ads.refreshAdSignals();
    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatchObject({ nonPersonalized: true });
    await ads.refreshAdSignals();
    expect(seen).toHaveLength(1); // unchanged: no reload
  });
});

describe('web stub', () => {
  it('exports the same functions as the native module (a missing one crashes the web build)', () => {
    const native = load('ios');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const web = require('../ads.web') as Record<string, unknown>;
    const functions = (m: object) =>
      Object.entries(m)
        .filter(([, v]) => typeof v === 'function')
        .map(([k]) => k)
        .sort();
    expect(functions(web)).toEqual(functions(native));
    expect((web.adsState as () => AdsModule.AdsState)()).toMatchObject({ ready: false });
  });
});

describe('AdMob content rating (L1-11)', () => {
  it.each(['android', 'ios'] as const)('on %s asks only for G-rated ads, before the SDK is initialized', async (platform) => {
    const ads = load(platform);
    expect(await ads.initAds()).toBe(true);
    expect(mock.setRequestConfiguration).toHaveBeenCalledTimes(1);
    expect(mock.setRequestConfiguration).toHaveBeenCalledWith({ maxAdContentRating: 'G' });
    expect(mock.setRequestConfiguration.mock.invocationCallOrder[0]).toBeLessThan(mock.initialize.mock.invocationCallOrder[0]);
  });

  it('without consent sets nothing and starts nothing; if the rating cannot be set, no ads', async () => {
    mock.gather = { canRequestAds: false };
    expect(await load('android').initAds()).toBe(false);
    expect(mock.setRequestConfiguration).not.toHaveBeenCalled();
    mock.gather = { canRequestAds: true };
    mock.setRequestConfiguration.mockRejectedValueOnce(new Error('native'));
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    const ads = load('android');
    expect(await ads.initAds()).toBe(false);
    expect(mock.initialize).not.toHaveBeenCalled();
    expect(ads.adsState().ready).toBe(false);
    warn.mockRestore();
  });
});

describe('ATT only after UMP consent allows ads (L1-11 review, 9 Dec 2026)', () => {
  it('on iOS, someone who refuses consent never sees the tracking prompt and no SDK starts', async () => {
    mock.gather = { canRequestAds: false };
    const ads = load('ios');
    expect(await ads.initAds()).toBe(false);
    expect(mock.gatherConsent).toHaveBeenCalledTimes(1);
    expect(mock.requestTracking).not.toHaveBeenCalled();
    expect(mock.setRequestConfiguration).not.toHaveBeenCalled();
    expect(mock.initialize).not.toHaveBeenCalled();
    expect(ads.adsState()).toMatchObject({ ready: false, nonPersonalized: true });
    expect(ads.adsEvents().map((e) => e.step)).not.toContain('tracking');
  });

  it('on iOS the order is consent → tracking prompt → rating G → initialize', async () => {
    const ads = load('ios');
    expect(await ads.initAds()).toBe(true);
    const order = [mock.gatherConsent, mock.requestTracking, mock.setRequestConfiguration, mock.initialize].map((f) => f.mock.invocationCallOrder[0]);
    expect(order.every((n) => typeof n === 'number')).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(ads.adsEvents().map((e) => e.step)).toEqual(['consent_gather_start', 'consent_gathered', 'tracking', 'rating', 'sdk_initialized']);
  });

  it('refusing first and accepting later in the privacy form asks for tracking only then', async () => {
    mock.gather = { canRequestAds: false };
    const ads = load('ios');
    expect(await ads.initAds()).toBe(false);
    expect(mock.requestTracking).not.toHaveBeenCalled();
    mock.gather = { canRequestAds: true };
    mock.form = { canRequestAds: true };
    await ads.showAdPrivacyOptions();
    expect(mock.requestTracking).toHaveBeenCalledTimes(1);
    expect(mock.initialize).toHaveBeenCalledTimes(1);
    expect(ads.adsState().ready).toBe(true);
  });
});

describe('a build without banner unit ids never starts ads nor asks for tracking (L1-11 review, 9 Dec 2026)', () => {
  const g = globalThis as unknown as { __DEV__: boolean };
  const dev = g.__DEV__;
  afterEach(() => {
    g.__DEV__ = dev;
  });

  /** A release (not __DEV__) ads module with these banner unit ids. */
  function loadRelease(platform: 'ios' | 'android', bannerIos: string, bannerAndroid: string): typeof AdsModule {
    g.__DEV__ = false;
    return load(platform, 'com.marcosfeliz.comefeliz', { bannerIos, bannerAndroid });
  }

  it.each(['ios', 'android'] as const)('on %s with no ids: no consent form, no tracking prompt, no SDK', async (platform) => {
    const ads = loadRelease(platform, '', '');
    expect(ads.adsConfigured()).toBe(false);
    expect(await ads.initAds()).toBe(false);
    expect(mock.gatherConsent).not.toHaveBeenCalled();
    expect(mock.requestTracking).not.toHaveBeenCalled();
    expect(mock.setRequestConfiguration).not.toHaveBeenCalled();
    expect(mock.initialize).not.toHaveBeenCalled();
    expect(ads.adsEvents().map((e) => e.step)).toEqual(['no_ad_unit']);
  });

  it('an iPhone build with only the Android id is a build without ads on iPhone (and the other way round)', async () => {
    const ios = loadRelease('ios', '', 'ca-app-pub-x/android');
    expect(ios.adsConfigured()).toBe(false);
    expect(await ios.initAds()).toBe(false);
    expect(mock.requestTracking).not.toHaveBeenCalled();
    const android = loadRelease('android', 'ca-app-pub-x/ios', '');
    expect(android.adsConfigured()).toBe(false);
    expect(await android.initAds()).toBe(false);
    expect(mock.gatherConsent).not.toHaveBeenCalled();
    expect(mock.initialize).not.toHaveBeenCalled();
  });

  it('the privacy form cannot start ads either in a build without ids', async () => {
    const ads = loadRelease('ios', '', '');
    await ads.showAdPrivacyOptions();
    expect(mock.requestTracking).not.toHaveBeenCalled();
    expect(mock.initialize).not.toHaveBeenCalled();
  });

  it('with the id for this platform, ads start as before (consent, then tracking on iOS)', async () => {
    const ads = loadRelease('ios', 'ca-app-pub-x/ios', '');
    expect(ads.adsConfigured()).toBe(true);
    expect(await ads.initAds()).toBe(true);
    expect(mock.gatherConsent).toHaveBeenCalledTimes(1);
    expect(mock.requestTracking).toHaveBeenCalledTimes(1);
    expect(mock.initialize).toHaveBeenCalledTimes(1);
  });

  it('the QA app stays without ads whatever the ids', async () => {
    g.__DEV__ = false;
    const ads = load('ios', 'com.marcosfeliz.comefeliz.qa', { bannerIos: 'ca-app-pub-x/ios', bannerAndroid: 'ca-app-pub-x/android' });
    expect(await ads.initAds()).toBe(false);
    expect(mock.gatherConsent).not.toHaveBeenCalled();
    expect(mock.requestTracking).not.toHaveBeenCalled();
    expect(ads.adsEvents().map((e) => e.step)).toEqual(['module_missing']);
  });
});
