/*
 * Store build once selling is on (decision of 8 Dec 2026, L1-04 and L1-05). The preview is off and PREVIEW_CONTENT is null,
 * as in a store build. With plansStore on (and the chat, for the plan lines), «Planes» lists the 2 retos, Plan completo,
 * Glúteos, Solo rutina and Solo dieta; the product sheet shows the store's own price and no example note; the requirements
 * offer the real purchase. With plansStore off, nothing can be bought or opened. The chat has its own build variable.
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import PlansScreen from '../../app/(tabs)/plans';
import PlanEligibilityScreen from '../../app/plan-eligibility';
import PlanProductScreen from '../../app/plan-product';
import i18n from '../../i18n';
import { lineProducts } from '../../lib/plans';
import type { Profile } from '../../lib/types';
import { useApp } from '../../store/app';
import { NotAvailable } from '../../components/NotAvailable';

jest.setTimeout(30000);
let mockParams: Record<string, string> = {};
const mockPush = jest.fn();
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-video', () => ({ useVideoPlayer: () => ({}), VideoView: () => null }));
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: (...a: unknown[]) => mockPush(...a), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
    useLocalSearchParams: () => mockParams,
    useNavigation: () => ({ addListener: () => () => undefined }),
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
const mockFlags = { plansStore: false, chat: false };
jest.mock('../../config', () => {
  const real = jest.requireActual('../../config');
  return {
    ...real,
    PREVIEW_CONTENT: null,
    FEATURES: new Proxy(real.FEATURES, {
      get: (t, k) => (k === 'plansStore' ? mockFlags.plansStore : k === 'chat' ? mockFlags.chat : k === 'plansPreview' ? false : t[k]),
    }),
  };
});
jest.mock('../../lib/plans', () => ({ ...jest.requireActual('../../lib/plans'), questionsFor: () => [], evaluateEligibility: () => 'eligible' }));
jest.mock('../../db/planRepo', () => ({ createExampleService: jest.fn(), listBoughtServices: async () => [], getExampleService: async () => null }));
jest.mock('../../db/repo', () => ({ kvGet: async () => null, kvSet: async () => undefined, kvDelete: async () => undefined }));
jest.mock('../../lib/accountState', () => ({ getLinkedAccount: async () => ({ appUserId: 'u1' }) }));
jest.mock('../../lib/planSyncRunner', () => ({ syncPlans: async () => undefined }));
jest.mock('../../lib/api', () => ({ ...jest.requireActual('../../lib/api'), plansCapacity: jest.fn(async () => ({ full: false, held: true })), plansReleaseHold: jest.fn(async () => ({ released: true })) }));
const mockLoadPlanProduct = jest.fn();
jest.mock('../../lib/purchases', () => ({ loadPlanProduct: (...a: unknown[]) => mockLoadPlanProduct(...a), purchase: jest.fn(async () => ({ status: 'cancelled' })) }));

const PROFILE: Profile = { sex: 'female', birthYear: 1990, heightCm: 165, weightKg: 62, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric' };
const flush = () => act(async () => { await new Promise((res) => setTimeout(res, 0)); });

let r: ReactTestRenderer;
/** The screen draws only «No disponible» with Back (UI audit A23): nothing of the sheet, never a blank page. */
const expectNotAvailable = (renderer: ReactTestRenderer) => {
  expect(renderer.root.children.map((child) => (typeof child === 'string' ? child : child.type))).toEqual([NotAvailable]);
  expect(JSON.stringify(renderer.toJSON())).toContain(i18n.t('notAvailable.title'));
};
async function render(el: React.ReactElement) {
  await act(async () => {
    r = create(el);
  });
  await flush();
}
const allText = () =>
  r.root
    .findAll((n) => typeof n.props.children === 'string' || typeof n.props.accessibilityLabel === 'string' || typeof n.props.title === 'string')
    .map((n) => [n.props.children, n.props.accessibilityLabel, n.props.title].filter((x) => typeof x === 'string').join(' '))
    .join(' | ');
const pressByText = async (label: string) => {
  const node = r.root.find((n) => typeof n.props.onPress === 'function' && n.findAll((m) => [m.props.children].flat().join('') === label || m.props.accessibilityLabel === label || m.props.title === label).length > 0);
  await act(async () => {
    node.props.onPress();
  });
  await flush();
};
/** What a store build must never show: example content, «not offered», reference prices in USD, «preview». */
const FORBIDDEN = /ejemplo|example|Aún no se ofrece|Not offered|aún no está activa|not active yet|\bUSD\b|Vista previa|Preview|por definir|to be (set|decided)|nutricionista lo revisa|revisa una nutricionista/i;

const LINE_TITLES = () => [
  i18n.t('plans.guideTitle'),
  i18n.t('plans.planTitle'),
  i18n.t('plans.product.lines.gluteos.title'),
  i18n.t('plans.product.lines.soloRutina.title'),
  i18n.t('plans.product.lines.soloDieta.title'),
];

beforeAll(() => i18n.changeLanguage('es'));
beforeEach(() => {
  useApp.setState({ profile: PROFILE, ready: true } as never);
  mockPush.mockReset();
  mockLoadPlanProduct.mockReset();
  mockLoadPlanProduct.mockImplementation(async (id: string) => ({ identifier: id, priceString: 'RD$ 1,800.00' }));
  mockFlags.plansStore = false;
  mockFlags.chat = false;
  mockParams = {};
});
afterEach(() => act(() => r.unmount()));

describe('store build with plansStore ON (and the chat): the real products', () => {
  beforeEach(() => {
    mockFlags.plansStore = true;
    mockFlags.chat = true;
  });

  it('«Planes» lists the retos and every plan line, with no example content', async () => {
    await render(<PlansScreen />);
    const text = allText();
    for (const title of LINE_TITLES()) expect(text).toContain(title);
    expect(text).not.toMatch(FORBIDDEN);
    expect(text).not.toContain(i18n.t('plans.hub.storeEmpty'));
    await pressByText(i18n.t('plans.guideTitle'));
    expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/plan-product', params: { kind: 'guide' } });
    await pressByText(i18n.t('plans.planTitle'));
    expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/plan-product', params: { kind: 'plan', weeks: '8' } });
  });

  it.each([
    [{ kind: 'guide' }, 'guide_cut', 'comefeliz_reto_secado'],
    [{ kind: 'plan', weeks: '8' }, 'plan_8', null],
    [{ line: 'gluteos', weeks: '4' }, 'gluteos_4', 'comefeliz_plan_gluteos_4'],
    [{ line: 'solo-rutina' }, 'rutina_4', 'comefeliz_rutina_4'],
    [{ line: 'solo-dieta' }, 'dieta_4', 'comefeliz_dieta_4'],
  ])('the product sheet %j shows the store price and no example note', async (params, product, storeId) => {
    mockParams = params as Record<string, string>;
    await render(<PlanProductScreen />);
    expect(r.toJSON()).not.toBeNull();
    const text = allText();
    expect(text).toContain('RD$ 1,800.00');
    expect(text).not.toMatch(FORBIDDEN);
    if (storeId) expect(mockLoadPlanProduct).toHaveBeenCalledWith(storeId);
    await pressByText(i18n.t('plans.product.check'));
    expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/plan-eligibility', params: { product } });
  });

  it('the requirements offer the real purchase, never the example guide', async () => {
    mockParams = { product: 'guide_cut' };
    await render(<PlanEligibilityScreen />);
    await pressByText('Comprobar requisitos');
    const text = allText();
    expect(text).toContain(i18n.t('plans.eligibility.buy'));
    expect(text).not.toContain(i18n.t('plans.eligibility.buySoon'));
    expect(text).not.toContain(i18n.t('plans.eligibility.tryExample'));
    expect(text).not.toMatch(FORBIDDEN);
  });
});

describe('store build with plansStore ON but no chat: only the retos (a plan form travels through the chat)', () => {
  it('lists the retos and no plan line; a plan sheet or its requirements draw nothing', async () => {
    mockFlags.plansStore = true;
    await render(<PlansScreen />);
    const text = allText();
    expect(text).toContain(i18n.t('plans.guideTitle'));
    for (const title of LINE_TITLES().slice(1)) expect(text).not.toContain(title);
    act(() => r.unmount());
    mockParams = { line: 'gluteos', weeks: '8' };
    await render(<PlanProductScreen />);
    expectNotAvailable(r);
    act(() => r.unmount());
    mockParams = { product: 'plan_8' };
    await render(<PlanEligibilityScreen />);
    expectNotAvailable(r);
  });
});

describe('store build with plansStore OFF: nothing purchasable', () => {
  it.each([false, true])('chat %s: «Planes» lists no product, the sheets and requirements draw nothing', async (chat) => {
    mockFlags.chat = chat;
    await render(<PlansScreen />);
    const text = allText();
    for (const title of LINE_TITLES()) expect(text).not.toContain(title);
    expect(text).not.toContain(i18n.t('plans.eligibility.buy'));
    expect(text).not.toMatch(FORBIDDEN);
    const sheets: Record<string, string>[] = [{ kind: 'guide' }, { kind: 'plan' }, { line: 'gluteos' }, { line: 'solo-rutina' }, { line: 'solo-dieta' }];
    for (const params of sheets) {
      act(() => r.unmount());
      mockParams = params;
      await render(<PlanProductScreen />);
      expectNotAvailable(r);
    }
    for (const line of ['reto', 'plan', 'gluteos', 'solo-rutina', 'solo-dieta'] as const) {
      for (const { id } of lineProducts(line)) {
        act(() => r.unmount());
        mockParams = { product: id };
        await render(<PlanEligibilityScreen />);
        expectNotAvailable(r);
      }
    }
    expect(mockLoadPlanProduct).not.toHaveBeenCalled();
  });
});

describe('src/config.ts: the chat has its own variable (L1-05)', () => {
  const load = (env: Record<string, string | undefined>) => {
    const saved = { ...process.env };
    const savedDev = (globalThis as { __DEV__?: boolean }).__DEV__;
    for (const [k, v] of Object.entries(env)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
    (globalThis as { __DEV__?: boolean }).__DEV__ = false;
    try {
      let mod!: typeof import('../../config');
      jest.isolateModules(() => {
        mod = jest.requireActual('../../config');
      });
      return { chat: mod.FEATURES.chat, plansPreview: mod.FEATURES.plansPreview, plansStore: mod.FEATURES.plansStore };
    } finally {
      process.env = saved;
      (globalThis as { __DEV__?: boolean }).__DEV__ = savedDev;
    }
  };

  it('a store build without the variable has the chat off; with it, on, and still no preview', () => {
    expect(load({ EXPO_PUBLIC_PLANS_PREVIEW: undefined, EXPO_PUBLIC_PREVIEW_CONTENT: undefined, EXPO_PUBLIC_CHAT_ENABLED: undefined })).toEqual({ chat: false, plansPreview: false, plansStore: false });
    expect(load({ EXPO_PUBLIC_PLANS_PREVIEW: undefined, EXPO_PUBLIC_PREVIEW_CONTENT: undefined, EXPO_PUBLIC_CHAT_ENABLED: '1' })).toEqual({ chat: true, plansPreview: false, plansStore: false });
  });

  it('the preview flag alone no longer turns the chat on; the preview profile sets the chat variable itself', () => {
    expect(load({ EXPO_PUBLIC_PLANS_PREVIEW: '1', EXPO_PUBLIC_CHAT_ENABLED: undefined }).chat).toBe(false);
    const eas = require('../../../eas.json') as { build: Record<string, { env?: Record<string, string> }> };
    expect(eas.build.preview!.env!.EXPO_PUBLIC_CHAT_ENABLED).toBe('1');
    expect(eas.build.production!.env?.EXPO_PUBLIC_CHAT_ENABLED).toBeUndefined();
    expect(eas.build.qa!.env?.EXPO_PUBLIC_CHAT_ENABLED).toBeUndefined();
  });
});
