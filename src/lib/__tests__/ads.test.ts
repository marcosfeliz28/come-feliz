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
};

/** A fresh ads module on the given platform, with the native SDKs mocked. */
function load(platform: 'ios' | 'android', applicationId = 'com.marcosfeliz.comefeliz'): typeof AdsModule {
  jest.resetModules();
  jest.doMock('react-native', () => ({ Platform: { OS: platform } }));
  jest.doMock('expo-application', () => ({ applicationId }));
  jest.doMock('react-native-google-mobile-ads', () => ({
    __esModule: true,
    default: () => ({ initialize: mock.initialize, setRequestConfiguration: mock.setRequestConfiguration }),
    MaxAdContentRating: { G: 'G', PG: 'PG', T: 'T', MA: 'MA' },
    AdsConsent: {
      gatherConsent: async () => mock.gather,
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
