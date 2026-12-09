/*
 * Ads from useStartup (L1-11 review, 9 Dec 2026): initAds (consent form, iOS tracking prompt, SDK) only on the free level
 * and only in a build that has a banner unit id; a binary without ads never asks for tracking.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

const mockAds = { configured: true, noAds: false };
const mockInitAds = jest.fn(async () => true);

jest.mock('../../config', () => ({ FEATURES: { plansStore: false } }));
jest.mock('../planSyncRunner', () => ({ syncPlans: jest.fn(async () => ({ status: 'ok', at: 0 })) }));
jest.mock('../foreground', () => ({ useForeground: () => undefined }));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k: string) => k, i18n: { language: 'es' } }) }));
jest.mock('../ads', () => ({ adsConfigured: () => mockAds.configured, initAds: () => mockInitAds(), refreshAdSignals: jest.fn() }));
jest.mock('../credits', () => ({ refreshCredits: jest.fn() }));
jest.mock('../notifications', () => ({ applyReminders: jest.fn(async () => undefined), reminderTexts: () => ({}) }));
jest.mock('../purchases', () => ({ initPurchases: jest.fn(async () => false), refreshPurchases: jest.fn(async () => null) }));
jest.mock('../../store/access', () => ({ useAccess: () => ({ noAds: mockAds.noAds, nextChange: null }) }));
jest.mock('../accessServices', () => ({ refreshAccessServices: jest.fn(async () => undefined) }));
jest.mock('../accountState', () => ({ subscribeLinkedAccount: () => () => undefined }));
jest.mock('../../store/plateDraft', () => ({ restorePlateDraft: jest.fn() }));
jest.mock('../../store/app', () => {
  const state = { tick: jest.fn(), setPurchaseState: jest.fn(), coachUntil: null, dataVersion: 0, reminders: {} };
  return { useApp: Object.assign((sel: (s: typeof state) => unknown) => sel(state), { getState: () => state }), useTier: () => 'free' };
});

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { useStartup } from '../startup';
/* eslint-enable import/first */

function Probe({ ready }: { ready: boolean }) {
  useStartup(ready);
  return null;
}

const mounted: ReactTestRenderer[] = [];
async function render(ready: boolean) {
  await act(async () => {
    mounted.push(create(<Probe ready={ready} />));
  });
}

beforeEach(() => {
  jest.useFakeTimers();
  mockInitAds.mockClear();
  Object.assign(mockAds, { configured: true, noAds: false });
});

afterEach(() => {
  act(() => mounted.splice(0).forEach((r) => r.unmount()));
  jest.useRealTimers();
});

describe('useStartup and ads', () => {
  it('starts ads on the free level when the build has a banner unit id', async () => {
    await render(true);
    expect(mockInitAds).toHaveBeenCalledTimes(1);
  });

  it('never starts ads (no consent form, no tracking prompt) in a build without banner unit ids', async () => {
    mockAds.configured = false;
    await render(true);
    expect(mockInitAds).not.toHaveBeenCalled();
  });

  it('never starts ads while something bought removes them, nor before local data is ready', async () => {
    mockAds.noAds = true;
    await render(true);
    mockAds.noAds = false;
    await render(false);
    expect(mockInitAds).not.toHaveBeenCalled();
  });
});
