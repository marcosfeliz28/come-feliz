/*
 * Plan sync from useStartup: once when the app is ready and again each time it returns to the foreground;
 * a no-op while plansStore is off.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

const mockFlags = { plansStore: true };
const mockSync = jest.fn(async () => ({ status: 'ok', at: 0 }));
let mockForegroundCbs: (() => void)[] = [];
let mockCalls = 0;
const mockForeground = () => mockForegroundCbs.forEach((cb) => cb());

jest.mock('../../config', () => ({
  FEATURES: {
    get plansStore() {
      return mockFlags.plansStore;
    },
  },
}));
jest.mock('../planSyncRunner', () => ({ syncPlans: () => mockSync() }));
jest.mock('../foreground', () => ({
  useForeground: (cb: () => void) => {
    // useStartup registers two foreground hooks; keep the latest callback of each.
    mockForegroundCbs[mockCalls++ % 2] = cb;
  },
}));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k: string) => k, i18n: { language: 'es' } }) }));
jest.mock('../ads', () => ({ initAds: jest.fn(), refreshAdSignals: jest.fn() }));
jest.mock('../credits', () => ({ refreshCredits: jest.fn() }));
jest.mock('../notifications', () => ({ applyReminders: jest.fn(async () => undefined), reminderTexts: () => ({}) }));
jest.mock('../purchases', () => ({ initPurchases: jest.fn(async () => false), refreshPurchases: jest.fn(async () => null) }));
jest.mock('../tiers', () => ({ hasFeature: () => true }));
jest.mock('../../store/access', () => ({ useAccess: () => ({ noAds: true, nextChange: null }) }));
jest.mock('../accessServices', () => ({ refreshAccessServices: jest.fn(async () => undefined) }));
jest.mock('../accountState', () => ({ subscribeLinkedAccount: () => () => undefined }));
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
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(<Probe ready={ready} />);
  });
  mounted.push(r);
  return r;
}

beforeEach(() => {
  jest.useFakeTimers();
  mockSync.mockClear();
  mockForegroundCbs = [];
  mockCalls = 0;
  mockFlags.plansStore = true;
});
afterEach(() => {
  act(() => mounted.splice(0).forEach((r) => r.unmount()));
  jest.useRealTimers();
});

describe('plan sync at startup and foreground', () => {
  it('syncs once when ready, and again on every return to the foreground', async () => {
    await render(true);
    expect(mockSync).toHaveBeenCalledTimes(1);
    await act(async () => mockForeground());
    expect(mockSync).toHaveBeenCalledTimes(2);
  });

  it('does nothing before the app is ready', async () => {
    await render(false);
    expect(mockSync).not.toHaveBeenCalled();
    await act(async () => mockForeground());
    expect(mockSync).not.toHaveBeenCalled();
  });

  it('is a no-op while plansStore is off', async () => {
    mockFlags.plansStore = false;
    await render(true);
    await act(async () => mockForeground());
    expect(mockSync).not.toHaveBeenCalled();
  });
});
