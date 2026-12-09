/*
 * Every published plan line opens its product sheet (owner, 7 Dec 2026; audit §7.10-13): Plan completo, Glúteos 1/2/3 months,
 * Solo rutina and Solo dieta 1 month. Each sheet says what the client gets, shows the QA reference price (Glúteos 128/242/280,
 * Solo 70) or the store's own price when the store answers, and leads to the requirements, where a plan holds its weekly slot
 * BEFORE the store's sheet opens (a full week means no purchase at all).
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import PlansScreen from '../../app/(tabs)/plans';
import PlanEligibilityScreen from '../../app/plan-eligibility';
import PlanProductScreen from '../../app/plan-product';
import i18n from '../../i18n';
import type { Profile } from '../../lib/types';
import { useApp } from '../../store/app';
import { bothThemes } from '../../testSupport/themeOutline';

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
let mockPlansStore = false;
jest.mock('../../config', () => {
  const real = jest.requireActual('../../config');
  return {
    ...real,
    FEATURES: new Proxy(real.FEATURES, { get: (t, k) => (k === 'plansStore' ? mockPlansStore : k === 'plansPreview' || k === 'chat' ? true : t[k]) }),
  };
});
jest.mock('../../lib/plans', () => ({ ...jest.requireActual('../../lib/plans'), questionsFor: () => [], evaluateEligibility: () => 'eligible' }));
let mockFinishedReto: unknown = null;
jest.mock('../../db/planRepo', () => ({
  createExampleService: jest.fn(),
  listBoughtServices: async () => [],
  getExampleService: async () => null,
  getBoughtGuide: async () => null,
  getFinishedGuide: async () => mockFinishedReto,
}));
jest.mock('../../db/repo', () => ({ kvGet: async () => null, kvSet: async () => undefined, kvDelete: async () => undefined }));
jest.mock('../../lib/accountState', () => ({ getLinkedAccount: async () => ({ appUserId: 'u1' }) }));
jest.mock('../../lib/planSyncRunner', () => ({ syncPlans: async () => undefined }));
const mockCapacity = jest.fn();
const mockRelease = jest.fn(async () => ({ serverTime: 0, released: true }));
jest.mock('../../lib/api', () => ({ ...jest.requireActual('../../lib/api'), plansCapacity: (...a: unknown[]) => mockCapacity(...a), plansReleaseHold: () => mockRelease() }));
const mockLoadPlanProduct = jest.fn();
const mockPurchase = jest.fn();
const mockRestore = jest.fn(async () => ({ entitlements: [] }));
jest.mock('../../lib/purchases', () => ({
  loadPlanProduct: (...a: unknown[]) => mockLoadPlanProduct(...a),
  purchase: (...a: unknown[]) => mockPurchase(...a),
  restore: () => mockRestore(),
  purchasesAvailable: () => true,
  ownsSomething: () => false,
}));
const mockRefreshCredits = jest.fn();
jest.mock('../../lib/credits', () => ({ refreshCredits: (...a: unknown[]) => mockRefreshCredits(...a) }));
const mockEnsurePermission = jest.fn(async () => true);
const mockApplyReminders = jest.fn(async (..._a: unknown[]) => undefined);
jest.mock('../../lib/notifications', () => ({
  ensurePermission: () => mockEnsurePermission(),
  applyReminders: (...a: unknown[]) => mockApplyReminders(...a),
  reminderTexts: () => ({}),
}));
let mockAsked: number | null = null;
const mockAsk = jest.fn(async (at: number) => {
  mockAsked = at;
});
jest.mock('../../lib/planNoticeSource', () => ({
  askCapacityNotice: (at: number) => mockAsk(at),
  askedCapacityNotice: async () => mockAsked,
  dropCapacityNotice: async () => {
    mockAsked = null;
  },
}));

const PROFILE: Profile = { sex: 'female', birthYear: 1990, heightCm: 165, weightKg: 62, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric' };
const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });

let r: ReactTestRenderer;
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

beforeAll(() => i18n.changeLanguage('es'));
beforeEach(() => {
  useApp.setState({ profile: PROFILE, ready: true } as never);
  mockPush.mockReset();
  mockCapacity.mockReset();
  mockRelease.mockClear();
  mockLoadPlanProduct.mockReset();
  mockLoadPlanProduct.mockResolvedValue(null);
  mockPurchase.mockReset();
  mockPurchase.mockResolvedValue({ status: 'cancelled' });
  mockPlansStore = false;
  mockParams = {};
});
afterEach(() => act(() => r.unmount()));

describe('«Planes» lists every published plan line, each one opens', () => {
  it('Glúteos, Solo rutina and Solo dieta are rows that open their own sheet (no «No disponible»)', async () => {
    await render(<PlansScreen />);
    const text = allText();
    expect(text).not.toContain('Aún no se ofrece');
    expect(text).not.toMatch(/por definir/i);
    await pressByText('Plan Glúteos');
    expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/plan-product', params: { line: 'gluteos', weeks: '8' } });
    await pressByText('Solo rutina');
    expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/plan-product', params: { line: 'solo-rutina' } });
    await pressByText('Solo dieta');
    expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/plan-product', params: { line: 'solo-dieta' } });
  });
});

describe('a finished reto stays reachable from Planes (L3-23)', () => {
  it('«Tu reto» opens the challenge screen, where its summary and next step are', async () => {
    mockPlansStore = true;
    mockFinishedReto = { id: 'r1', product: 'guide_cut', state: 'finished', startDate: '2026-10-01', example: false, epoch: 0, validUntil: 0 };
    try {
      await render(<PlansScreen />);
      expect(allText()).toContain(i18n.t('plans.guide.coachDone'));
      await pressByText(i18n.t('plans.guide.myRetoRow'));
      expect(mockPush).toHaveBeenLastCalledWith('/guide');
    } finally {
      mockFinishedReto = null;
    }
  });
});

describe('«Restaurar compras» also in Planes and on the product sheet (L3-25)', () => {
  it.each([
    ['Planes', () => <PlansScreen />],
    ['the sheet', () => <PlanProductScreen />],
  ])('%s: the same restore, with the line about Apple or Google', async (_name, el) => {
    mockRestore.mockClear();
    mockParams = { line: 'plan' };
    await render(el());
    expect(allText()).toContain(i18n.t('premium.restorePlansNote'));
    await pressByText(i18n.t('premium.restore'));
    expect(mockRestore).toHaveBeenCalledTimes(1);
    expect(mockRefreshCredits).toHaveBeenCalledWith(true);
  });
});

describe('the product sheet of each line', () => {
  it.each([
    ['gluteos', '4', 'gluteos_4', '128 USD', 'centradas en glúteos'],
    ['gluteos', '8', 'gluteos_8', '242 USD', 'centradas en glúteos'],
    ['gluteos', '12', 'gluteos_12', '280 USD', 'centradas en glúteos'],
    ['solo-rutina', '', 'rutina_4', '70 USD', 'No incluye dieta'],
    ['solo-dieta', '', 'dieta_4', '70 USD', 'No incluye rutina'],
  ])('%s %s weeks → %s, reference price %s in the preview, and what it includes', async (line, weeks, product, price, says) => {
    mockParams = weeks ? { line, weeks } : { line };
    await render(<PlanProductScreen />);
    const text = allText();
    expect(text).toContain(price);
    expect(text).toContain(says);
    expect(text).toMatch(/Chequeo semanal/);
    expect(text).toMatch(/chat de la app/);
    // A one-month line has no length to choose: it says «1 mes».
    if (!weeks) expect(text).toContain('1 mes (4 semanas)');
    await pressByText('Comprobar los requisitos');
    expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/plan-eligibility', params: { product } });
  });

  it.each([
    [{ line: 'gluteos', weeks: '8' }, 'plans.product.afterEndPlan'],
    [{ line: 'solo-dieta' }, 'plans.product.afterEndPlan'],
    [{}, 'plans.product.afterEndGuide'],
  ])('the sheet says what stays and what ends (%j) (L2-19)', async (params, key) => {
    mockParams = params as Record<string, string>;
    await render(<PlanProductScreen />);
    const text = allText();
    expect(text).toContain(i18n.t('plans.product.afterEndTitle'));
    expect(text).toContain(i18n.t(key));
    expect(i18n.t(key)).toMatch(/si ninguna compra tuya l[oa]s? incluye, vuelven los anuncios/);
  });

  it('Glúteos changes product when another length is chosen', async () => {
    mockParams = { line: 'gluteos', weeks: '8' };
    await render(<PlanProductScreen />);
    await pressByText('12 semanas');
    expect(allText()).toContain('280 USD');
    await pressByText('Comprobar los requisitos');
    expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/plan-eligibility', params: { product: 'gluteos_12' } });
  });

  it('with the store on, the store price replaces the reference price', async () => {
    mockPlansStore = true;
    mockLoadPlanProduct.mockResolvedValue({ identifier: 'comefeliz_rutina_4', priceString: 'RD$ 4,100.00' });
    mockParams = { line: 'solo-rutina' };
    await render(<PlanProductScreen />);
    expect(mockLoadPlanProduct).toHaveBeenCalledWith('comefeliz_rutina_4');
    const text = allText();
    expect(text).toContain('RD$ 4,100.00');
    expect(text).not.toContain('70 USD');
  });

  it('an unknown line falls back to the reto (the older links keep working)', async () => {
    mockParams = { line: 'nope' };
    await render(<PlanProductScreen />);
    expect(allText()).toContain(i18n.t('plans.guideTitle'));
  });
});

describe('the requirements hold a weekly slot for every new plan line before paying', () => {
  async function tryToBuy(product: string) {
    mockParams = { product };
    mockPlansStore = true;
    await render(<PlanEligibilityScreen />);
    await act(async () => {
      r.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.selected !== undefined)[0]?.props.onPress();
    });
    await pressByText('Comprobar requisitos');
    await pressByText(i18n.t('plans.eligibility.buy'));
  }

  it.each(['gluteos_4', 'gluteos_8', 'gluteos_12', 'rutina_4', 'dieta_4'])('%s: slot held, then the store product is asked', async (product) => {
    mockCapacity.mockResolvedValue({ full: false, held: true, limit: 10, used: 3 });
    await tryToBuy(product);
    expect(mockCapacity).toHaveBeenCalledWith(product, true);
    const storeId = { gluteos_4: 'comefeliz_plan_gluteos_4', gluteos_8: 'comefeliz_plan_gluteos_8', gluteos_12: 'comefeliz_plan_gluteos_12', rutina_4: 'comefeliz_rutina_4', dieta_4: 'comefeliz_dieta_4' }[product];
    expect(mockLoadPlanProduct).toHaveBeenCalledWith(storeId);
  });

  it.each(['gluteos_8', 'rutina_4', 'dieta_4'])('%s: a full week opens no purchase sheet', async (product) => {
    mockCapacity.mockResolvedValue({ full: true, held: false, limit: 10, used: 10 });
    await tryToBuy(product);
    expect(mockCapacity).toHaveBeenCalledWith(product, true);
    expect(mockLoadPlanProduct).not.toHaveBeenCalled();
    expect(mockPurchase).not.toHaveBeenCalled();
    expect(allText()).toContain(i18n.t('plans.eligibility.buyProblem.weekFull'));
  });
});

describe('«Avísame el lunes» when the week is full (L3-22)', () => {
  // The server's resetsAt: the next week of slots opens on Monday 14 December at 09:30 here (any time the server says).
  const resetsAt = new Date(2026, 11, 14, 9, 30).getTime();
  async function fullWeek() {
    jest.useFakeTimers({ now: new Date(2026, 11, 10, 12), doNotFake: ['setTimeout', 'clearTimeout', 'setImmediate', 'nextTick', 'queueMicrotask'] });
    mockParams = { product: 'plan_4' };
    mockPlansStore = true;
    mockCapacity.mockResolvedValue({ full: true, held: false, limit: 10, used: 10, resetsAt });
    await render(<PlanEligibilityScreen />);
    await pressByText('Comprobar requisitos');
    await pressByText(i18n.t('plans.eligibility.buy'));
  }
  beforeEach(() => {
    mockAsked = null;
    mockAsk.mockClear();
    mockApplyReminders.mockClear();
    mockEnsurePermission.mockReset();
    mockEnsurePermission.mockResolvedValue(true);
  });
  afterEach(() => jest.useRealTimers());

  it('takes the day and time from the server\'s resetsAt, asks permission, plans it and says it holds no slot', async () => {
    await fullWeek();
    expect(allText()).toContain(i18n.t('plans.eligibility.notifyOpenHint'));
    await pressByText('Avísame el lunes');
    expect(mockEnsurePermission).toHaveBeenCalled();
    expect(mockAsk).toHaveBeenCalledWith(resetsAt);
    expect(mockApplyReminders).toHaveBeenCalled();
    expect(allText()).toContain('Te avisamos el lunes, 14 de diciembre a las 09:30. No te guarda cupo.');
    await pressByText(i18n.t('plans.eligibility.notifyCancel'));
    expect(mockAsked).toBeNull();
    expect(allText()).toContain('Avísame el lunes');
  });

  it('without permission nothing is saved and it says how to allow it', async () => {
    mockEnsurePermission.mockResolvedValue(false);
    await fullWeek();
    await pressByText('Avísame el lunes');
    expect(mockAsk).not.toHaveBeenCalled();
    expect(allText()).toContain(i18n.t('plans.eligibility.notifyDenied'));
  });
});

describe('the server does not answer the weekly-slot check (L2-13)', () => {
  it.each(['plan_4', 'gluteos_8', 'rutina_4'])('%s: no store sheet, a clear note and «Reintentar», which asks again', async (product) => {
    mockParams = { product };
    mockPlansStore = true;
    mockCapacity.mockRejectedValue(new Error('timeout'));
    await render(<PlanEligibilityScreen />);
    await pressByText('Comprobar requisitos');
    await pressByText(i18n.t('plans.eligibility.buy'));
    expect(mockCapacity).toHaveBeenCalledWith(product, true);
    expect(mockLoadPlanProduct).not.toHaveBeenCalled();
    expect(mockPurchase).not.toHaveBeenCalled();
    expect(mockRelease).not.toHaveBeenCalled();
    expect(allText()).toContain(i18n.t('plans.eligibility.buyProblem.noAnswer'));
    expect(allText()).toContain(i18n.t('common.retry'));
    expect(allText()).not.toContain(i18n.t('plans.eligibility.buy'));
    // The server is back: «Reintentar» holds the slot and only then asks the store.
    mockCapacity.mockResolvedValue({ full: false, held: true, limit: 10, used: 3 });
    mockLoadPlanProduct.mockResolvedValue(null);
    await pressByText(i18n.t('common.retry'));
    expect(mockCapacity).toHaveBeenCalledTimes(2);
    expect(mockLoadPlanProduct).toHaveBeenCalled();
  });
});

describe('a cancelled or failed payment gives the weekly slot back at once (L1-07)', () => {
  async function buyWith(product: string, outcome: unknown, storeProduct: unknown = { identifier: 'x', priceString: 'RD$ 1' }) {
    mockParams = { product };
    mockPlansStore = true;
    mockCapacity.mockResolvedValue({ full: false, held: true, limit: 10, used: 3 });
    mockLoadPlanProduct.mockResolvedValue(storeProduct);
    mockPurchase.mockResolvedValue(outcome);
    await render(<PlanEligibilityScreen />);
    await pressByText('Comprobar requisitos');
    await pressByText(i18n.t('plans.eligibility.buy'));
  }

  it.each([
    ['cancelled in the store sheet', { status: 'cancelled' }],
    ['no store identity', { status: 'error', reason: 'identity' }],
  ])('%s → the hold is released', async (_label, outcome) => {
    await buyWith('plan_4', outcome);
    expect(mockPurchase).toHaveBeenCalled();
    expect(mockRelease).toHaveBeenCalledTimes(1);
  });

  it('no store product after holding → released, and no purchase sheet', async () => {
    await buyWith('gluteos_8', null, null);
    expect(mockPurchase).not.toHaveBeenCalled();
    expect(mockRelease).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['a lost answer (may be paid)', { status: 'error', reason: 'network' }],
    ['a pending payment', { status: 'error', reason: 'pending' }],
    ['the store catch-all error (may have charged)', { status: 'error', reason: 'other' }],
  ])('%s → the hold is kept until it expires', async (_label, outcome) => {
    await buyWith('plan_4', outcome);
    expect(mockPurchase).toHaveBeenCalled();
    expect(mockRelease).not.toHaveBeenCalled();
  });

  it('a reto holds nothing, so nothing is released', async () => {
    await buyWith('guide_cut', { status: 'cancelled' });
    expect(mockCapacity).not.toHaveBeenCalled();
    expect(mockRelease).not.toHaveBeenCalled();
  });
});

describe('one structure in light and dark (owner, 8 Dec 2026)', () => {
  it.each([
    ['the product sheet', () => <PlanProductScreen />],
    ['the requirements', () => <PlanEligibilityScreen />],
  ])('%s shows the same texts, controls and fields in both themes', async (_label, element) => {
    mockParams = { line: 'plan' };
    const { light, dark } = await bothThemes(element);
    expect(light.texts.length).toBeGreaterThan(3);
    expect(dark).toEqual(light);
  });
});
