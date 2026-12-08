import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Linking } from 'react-native';

import { en } from '../../i18n/en';
import { es } from '../../i18n/es';

let mockOS: 'ios' | 'android' = 'ios';
jest.mock('react-native/Libraries/Utilities/Platform', () => {
  // A Proxy (not a getter: jest copies a mock's getters once), so each test can pick the platform.
  const actual = jest.requireActual('react-native/Libraries/Utilities/Platform');
  const base = actual.default ?? actual;
  const platform = new Proxy(base, { get: (target, key) => (key === 'OS' ? mockOS : target[key]) });
  return actual.default ? { ...actual, __esModule: true, default: platform } : platform;
});
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({ __esModule: true, default: () => 'light' }));
jest.mock('react-i18next', () => ({
  initReactI18next: { type: '3rdParty', init: () => {} },
  useTranslation: () => ({ t: (k: string) => k }),
}));
jest.mock('../../i18n', () => ({ __esModule: true, default: { t: (k: string) => k }, currentLocale: () => 'es' }));
jest.mock('../../store/access', () => ({ useAccess: () => ({ noAds: false }) }));
const mockOpenPage = jest.fn(async (_url: string) => undefined);
jest.mock('../../lib/links', () => ({ openPage: (url: string) => mockOpenPage(url) }));
jest.mock('../../lib/ads', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const BannerAd = (props: Record<string, unknown>) => mockReact.createElement('BannerAd', props);
  return {
    adsState: () => ({ ready: true, nonPersonalized: true, epoch: 0 }),
    onAdsChange: () => () => undefined,
    bannerUnitId: () => 'unit',
    loadAdsModule: () => ({ BannerAd, BannerAdSize: { ANCHORED_ADAPTIVE_BANNER: 'A' } }),
  };
});

// eslint-disable-next-line import/first -- after the mocks
import { AdBanner, reportAd, reportAdMailto } from '../AdBanner';

const render = () => {
  let r!: ReactTestRenderer;
  act(() => {
    r = create(<AdBanner />);
  });
  return r;
};
const reportLink = (r: ReactTestRenderer) => r.root.findAll((n) => n.props.accessibilityRole === 'link' && n.props.accessibilityLabel === 'settings.reportAd');

beforeEach(() => {
  mockOS = 'ios';
  mockOpenPage.mockClear();
});

describe('Apple 2.5.18: report an ad on iPhone', () => {
  it('shows an accessible «Report this ad» link only after the ad loaded', () => {
    const r = render();
    expect(reportLink(r)).toHaveLength(0);
    act(() => (r.root.findByType('BannerAd' as never).props as { onAdLoaded: () => void }).onAdLoaded());
    expect(reportLink(r).length).toBeGreaterThan(0);
  });

  it('never on Android', () => {
    mockOS = 'android';
    const r = render();
    act(() => (r.root.findByType('BannerAd' as never).props as { onAdLoaded: () => void }).onAdLoaded());
    expect(reportLink(r)).toHaveLength(0);
  });

  it('opens an email to the contact address, or the support page when mail cannot open', async () => {
    expect(reportAdMailto('a@b.co', 'Reportar un anuncio', 'Hola y adiós')).toBe('mailto:a@b.co?subject=Reportar%20un%20anuncio&body=Hola%20y%20adi%C3%B3s');
    expect(reportAdMailto('', 's', 'b')).toBe('');
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValueOnce(true);
    await reportAd('es', 's', 'b');
    expect(open.mock.calls[0][0]).toMatch(/^mailto:/);
    expect(mockOpenPage).not.toHaveBeenCalled();
    open.mockRejectedValueOnce(new Error('no mail app'));
    await reportAd('en', 's', 'b');
    expect(mockOpenPage).toHaveBeenCalledWith(expect.stringMatching(/\/support\?lang=en$/));
    open.mockRestore();
  });

  it('has its texts in both languages', () => {
    expect(es.settings.reportAd).toBe('Reportar este anuncio');
    expect(en.settings.reportAd).toBe('Report this ad');
    for (const k of ['reportAdSubject', 'reportAdBody'] as const) {
      expect(es.settings[k].trim()).not.toBe('');
      expect(en.settings[k].trim()).not.toBe('');
    }
  });
});
