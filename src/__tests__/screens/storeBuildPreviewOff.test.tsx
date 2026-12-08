/*
 * Store builds (audit of 7 Dec 2026, E6, E14, T4): the plans preview and code redemption are off, so «Retos y planes»
 * shows no example content, no «Aún no se ofrece», no reference price and no row that only says it is not active; the
 * product sheet and the price block draw nothing; the Coach tab has no «¿Tienes un código?». The config decides it from
 * the build (src/config.ts PREVIEW_BUILD): checked here too, with the store profile's variables.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import CoachScreen from '../../app/(tabs)/coach';
import PlansScreen from '../../app/(tabs)/plans';
import PlanProductScreen from '../../app/plan-product';
import { PriceBlock } from '../../components/coachServicesEditorial';
import i18n from '../../i18n';
import type { Profile } from '../../lib/types';
import { useApp } from '../../store/app';
import { NotAvailable } from '../../components/NotAvailable';

jest.setTimeout(30000);
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-video', () => ({ useVideoPlayer: () => ({}), VideoView: () => null }));
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
    useLocalSearchParams: () => ({ kind: 'plan', weeks: '4' }),
    useNavigation: () => ({ addListener: () => () => undefined }),
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
// What a store build gets from src/config.ts (checked against the real module in the last describe).
jest.mock('../../config', () => {
  const real = jest.requireActual('../../config');
  return { ...real, PREVIEW_CONTENT: null, FEATURES: { ...real.FEATURES, plansPreview: false, plansStore: false, chat: false } };
});
jest.mock('../../db/planRepo', () => ({
  getExampleService: jest.fn(async () => null),
  listBoughtServices: jest.fn(async () => []),
  getBoughtGuide: jest.fn(async () => null),
  listMarks: jest.fn(async () => []),
  lastServerTime: jest.fn(async () => null),
}));
jest.mock('../../lib/accountState', () => ({ getLinkedAccount: jest.fn(async () => null) }));
jest.mock('../../lib/planSyncRunner', () => ({ syncPlans: jest.fn(async () => undefined) }));

const PROFILE: Profile = { sex: 'male', birthYear: 1990, heightCm: 175, weightKg: 80, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric' };

async function render(el: React.ReactElement): Promise<ReactTestRenderer> {
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(el);
  });
  await act(async () => undefined);
  return r;
}

const allText = (r: ReactTestRenderer): string =>
  r.root
    .findAll((n) => typeof n.props.children === 'string' || typeof n.props.accessibilityLabel === 'string' || typeof n.props.title === 'string')
    .map((n) => [n.props.children, n.props.accessibilityLabel, n.props.title].filter((x) => typeof x === 'string').join(' '))
    .join(' | ');

const FORBIDDEN = /ejemplo|example|Aún no se ofrece|Not offered|aún no está activa|not active yet|\bUSD\b|Vista previa|Preview|por definir|to be (set|decided)/i;

beforeEach(() => {
  useApp.setState({ profile: PROFILE, ready: true } as never);
});

describe.each(['es', 'en'])('store build (%s): no preview content, no code redemption', (lang) => {
  beforeAll(async () => {
    await i18n.changeLanguage(lang);
  });

  it('«Retos y planes» shows only its heading and an honest empty line', async () => {
    const r = await render(<PlansScreen />);
    const text = allText(r);
    expect(text).not.toMatch(FORBIDDEN);
    expect(text).toContain(i18n.t('plans.hub.storeEmpty'));
    act(() => r.unmount());
  });

  it('the product sheet draws only «No disponible» (never a blank page); its reference price draws nothing', async () => {
    const r = await render(<PlanProductScreen />);
    expect(r.root.children.map((child) => (typeof child === 'string' ? child : child.type))).toEqual([NotAvailable]);
    expect(allText(r)).toContain(i18n.t('notAvailable.title'));
    expect(allText(r)).not.toMatch(FORBIDDEN);
    act(() => r.unmount());
    const price = await render(<PriceBlock label="x" price={null} note="y" />);
    expect(price.toJSON()).toBeNull();
    // The same check sees a price when there is one (preview builds).
    const shown = await render(<PriceBlock label="x" price={{ text: '150 USD', a11y: '150 USD' }} note="y" />);
    expect(allText(shown)).toMatch(FORBIDDEN);
  });

  it('the Coach tab has no code redemption button', async () => {
    const r = await render(<CoachScreen />);
    const text = allText(r);
    // L3-49: the redemption texts are gone with it.
    expect(text).not.toMatch(/Tengo un código|Canjear otro código/);
    expect(text).not.toMatch(FORBIDDEN);
    act(() => r.unmount());
  });
});

describe('src/config.ts decides it from the build', () => {
  const load = (env: Record<string, string | undefined>, dev: boolean) => {
    const saved = { ...process.env };
    const savedDev = (globalThis as { __DEV__?: boolean }).__DEV__;
    Object.assign(process.env, env);
    for (const [k, v] of Object.entries(env)) if (v === undefined) delete process.env[k];
    (globalThis as { __DEV__?: boolean }).__DEV__ = dev;
    try {
      let mod!: typeof import('../../config');
      jest.isolateModules(() => {
        mod = jest.requireActual('../../config');
      });
      return { plansPreview: mod.FEATURES.plansPreview, codeRedemption: 'codeRedemption' in mod.FEATURES, content: mod.PREVIEW_CONTENT !== null };
    } finally {
      process.env = saved;
      (globalThis as { __DEV__?: boolean }).__DEV__ = savedDev;
    }
  };
  const off = { plansPreview: false, codeRedemption: false, content: false };
  // L3-49: code redemption was retired, so no build has it (not even preview ones).
  const on = { plansPreview: true, codeRedemption: false, content: true };

  it('store profile (production: neither flag) → off; preview profile and the QA app → on; development → on', () => {
    expect(load({ EXPO_PUBLIC_PLANS_PREVIEW: undefined, EXPO_PUBLIC_PREVIEW_CONTENT: undefined }, false)).toEqual(off);
    expect(load({ EXPO_PUBLIC_PLANS_PREVIEW: '0', EXPO_PUBLIC_PREVIEW_CONTENT: undefined }, false)).toEqual(off);
    expect(load({ EXPO_PUBLIC_PLANS_PREVIEW: '1', EXPO_PUBLIC_PREVIEW_CONTENT: undefined }, false)).toEqual(on);
    expect(load({ EXPO_PUBLIC_PLANS_PREVIEW: '0', EXPO_PUBLIC_PREVIEW_CONTENT: '1' }, false)).toEqual(on);
    expect(load({ EXPO_PUBLIC_PLANS_PREVIEW: undefined, EXPO_PUBLIC_PREVIEW_CONTENT: undefined }, true)).toEqual(on);
  });

  it('eas.json: only the QA profile sets EXPO_PUBLIC_PREVIEW_CONTENT, and production sets no preview flag', () => {
    const eas = require('../../../eas.json') as { build: Record<string, { env?: Record<string, string> }> };
    expect(eas.build.qa!.env!.EXPO_PUBLIC_PREVIEW_CONTENT).toBe('1');
    expect(eas.build.production!.env?.EXPO_PUBLIC_PREVIEW_CONTENT).toBeUndefined();
    expect(eas.build.production!.env?.EXPO_PUBLIC_PLANS_PREVIEW).toBeUndefined();
  });
});
