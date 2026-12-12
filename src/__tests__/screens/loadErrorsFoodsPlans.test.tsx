/*
 * Same rule as loadErrors.test.tsx, for the screens that read foods, the diary of a day, the plans bought and the guide:
 * a failed read shows the ErrorNote (or the screen's own error line) with «Reintentar», never a blank or «not found»,
 * and the retry works. The repo, the plan repo, the food catalog and the network helpers are replaced by jest.fn.
 */
import type { ReactElement } from 'react';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import CoachScreen from '../../app/(tabs)/coach';
import AddScreen from '../../app/add';
import CompareScreen from '../../app/compare';
import FoodScreen from '../../app/food';
import GuideScreen from '../../app/guide';
import PlansScreen from '../../app/(tabs)/plans';
import WhatToEatScreen from '../../app/what-to-eat';
import i18n from '../../i18n';
import { EXAMPLE_TIPS } from '../../lib/guideTips';
import type { Goals, Profile } from '../../lib/types';
import { useApp } from '../../store/app';

jest.setTimeout(30000);
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-video', () => ({ useVideoPlayer: () => ({}), VideoView: () => null }));

const mockParams: Record<string, string> = {};
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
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
jest.mock('../../config', () => ({ ...jest.requireActual('../../config'), FEATURES: { ...jest.requireActual('../../config').FEATURES, plansStore: true, plansPreview: true } }));
jest.mock('../../db/repo', () => {
  const registry = new Map<string, jest.Mock>();
  (globalThis as { __repoMocks?: Map<string, jest.Mock> }).__repoMocks = registry;
  return new Proxy(
    {},
    {
      get: (_target, name) => {
        if (typeof name !== 'string' || name === '__esModule' || name === 'then') return undefined;
        if (!registry.has(name)) registry.set(name, jest.fn());
        return registry.get(name);
      },
    },
  );
});
jest.mock('../../db/planRepo', () => ({ getExampleService: jest.fn(), listBoughtServices: jest.fn(), getBoughtGuide: jest.fn(), getFinishedGuide: jest.fn(async () => null), listMarks: jest.fn(), lastServerTime: jest.fn() }));
jest.mock('../../lib/accountState', () => ({ getLinkedAccount: jest.fn() }));
jest.mock('../../lib/guideTemplateRuntime', () => ({ refreshTemplate: jest.fn() }));
jest.mock('../../lib/planSyncRunner', () => ({ syncPlans: jest.fn(async () => undefined) }));
jest.mock('../../lib/openfoodfacts', () => ({ searchProducts: jest.fn(), offErrorKind: jest.requireActual('../../lib/openfoodfacts').offErrorKind }));
jest.mock('../../lib/genericFoods', () => ({
  ...jest.requireActual('../../lib/genericFoods'),
  genericDb: jest.fn(() => Promise.reject(new Error('no generic list in this test'))),
}));
jest.mock('../../lib/foods', () => ({ ...jest.requireActual('../../lib/foods'), resolveFood: jest.fn(), listFavoriteFoods: jest.fn() }));

const repo = (name: string): jest.Mock => {
  const registry = (globalThis as { __repoMocks?: Map<string, jest.Mock> }).__repoMocks!;
  if (!registry.has(name)) registry.set(name, jest.fn());
  return registry.get(name)!;
};
const answering = (answers: Record<string, unknown>) => Object.entries(answers).forEach(([n, v]) => repo(n).mockResolvedValue(v));
const failing = (...names: string[]) => names.forEach((n) => repo(n).mockRejectedValue(new Error('db')));
const planRepo = () => jest.requireMock<Record<string, jest.Mock>>('../../db/planRepo');
const account = () => jest.requireMock<{ getLinkedAccount: jest.Mock }>('../../lib/accountState').getLinkedAccount;
const foods = () => jest.requireMock<{ resolveFood: jest.Mock; listFavoriteFoods: jest.Mock }>('../../lib/foods');
const realResolve = (key: string) => jest.requireActual<typeof import('../../lib/foods')>('../../lib/foods').resolveFood(key, 'es', 'ración');

const PROFILE: Profile = { sex: 'male', birthYear: 1990, heightCm: 175, weightKg: 80, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric' };
const GOALS: Goals = { kcal: 2000, protein: 120, carbs: 220, fat: 60, waterMl: 2000, custom: false };
const initialState = useApp.getState();
const RICE = 'local:b-arroz-blanco-hervido';
const BEANS = 'local:b-arroz-blanco-hervido';

const flush = () =>
  act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
let r: ReactTestRenderer | null = null;
const mount = async (el: ReactElement) => {
  await act(async () => {
    r = create(el);
  });
  await flush();
};
const textOf = (node: ReactTestInstance | string): string => (typeof node === 'string' ? node : node.children.map((c) => textOf(c)).join(''));
const screenText = () => r!.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => textOf(n).replace(/ /g, ' '));
const has = (text: string) => screenText().includes(text);
const retryButtons = () =>
  r!.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && n.findAll((m) => (m.type as unknown) === 'Text' && textOf(m) === i18n.t('common.retry')).length > 0);
const pressRetry = async () => {
  const buttons = retryButtons();
  expect(buttons.length).toBeGreaterThan(0);
  await act(async () => {
    buttons[0].props.onPress();
  });
  await flush();
};

beforeEach(async () => {
  await i18n.changeLanguage('es');
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  for (const k of Object.keys(mockParams)) delete mockParams[k];
  (globalThis as { __repoMocks?: Map<string, jest.Mock> }).__repoMocks?.forEach((f) => f.mockReset());
  Object.values(planRepo()).forEach((f) => f.mockReset());
  account().mockReset();
  foods().resolveFood.mockReset();
  foods().listFavoriteFoods.mockReset();
  useApp.setState({ ...initialState, profile: PROFILE, goals: GOALS }, true);
});
afterEach(() => {
  if (r) act(() => r!.unmount());
  r = null;
  jest.restoreAllMocks();
});

describe('Detalle de alimento', () => {
  it('a failed read is not «no encontrado»: it shows the note with «Reintentar», and the retry opens the food', async () => {
    Object.assign(mockParams, { key: RICE });
    answering({ listCustomPortions: [], isFavorite: false });
    foods().resolveFood.mockRejectedValue(new Error('catalog'));
    await mount(<FoodScreen />);
    expect(has(i18n.t('common.loadError'))).toBe(true);
    expect(has(i18n.t('food.notFound'))).toBe(false);
    const item = await realResolve(RICE);
    foods().resolveFood.mockResolvedValue(item);
    await pressRetry();
    expect(has(i18n.t('common.loadError'))).toBe(false);
    expect(has(item!.name)).toBe(true);
  });
});

describe('Comparar', () => {
  it('a failed read is not «no encontrado»: it shows the note with «Reintentar», and the retry shows the comparison', async () => {
    Object.assign(mockParams, { a: RICE, b: BEANS });
    foods().resolveFood.mockRejectedValue(new Error('catalog'));
    await mount(<CompareScreen />);
    expect(has(i18n.t('common.loadError'))).toBe(true);
    expect(has(i18n.t('food.notFound'))).toBe(false);
    const item = await realResolve(RICE);
    foods().resolveFood.mockResolvedValue(item);
    await pressRetry();
    expect(has(i18n.t('common.loadError'))).toBe(false);
    expect(has(i18n.t('food.notFound'))).toBe(false);
  });
});

describe('Qué como ahora', () => {
  it('a failed read of the day shows the note with «Reintentar» instead of spinning, and the retry shows the ideas', async () => {
    Object.assign(mockParams, { date: '2026-11-29', meal: 'lunch' });
    answering({ listFoodUseCounts: new Map(), kvGet: null, listFavoriteKeys: [] });
    failing('getEntriesForDate');
    await mount(<WhatToEatScreen />);
    expect(has(i18n.t('common.loadError'))).toBe(true);
    answering({ getEntriesForDate: [] });
    await pressRetry();
    expect(has(i18n.t('common.loadError'))).toBe(false);
    expect(retryButtons()).toHaveLength(0);
  });
});

describe('Añadir alimento', () => {
  it('a list that could not be read says so instead of «nothing yet», and the retry brings it back', async () => {
    Object.assign(mockParams, { meal: 'lunch', date: '2026-11-29' });
    answering({ getRecentEntries: [], listRecipes: [] });
    failing('listCustomFoods');
    foods().listFavoriteFoods.mockResolvedValue([]);
    await mount(<AddScreen />);
    expect(has(i18n.t('common.loadError'))).toBe(true);
    expect(has(i18n.t('add.emptyRecent'))).toBe(false);
    answering({ listCustomFoods: [] });
    await pressRetry();
    expect(has(i18n.t('common.loadError'))).toBe(false);
    expect(has(i18n.t('add.emptyRecent'))).toBe(true);
  });

  it('a failed online search shows the note with «Reintentar» and keeps the typed search; the retry shows the results', async () => {
    Object.assign(mockParams, { meal: 'lunch', date: '2026-11-29', q: 'arroz' });
    answering({ getRecentEntries: [], listCustomFoods: [], listRecipes: [] });
    foods().listFavoriteFoods.mockResolvedValue([]);
    const search = jest.requireMock<{ searchProducts: jest.Mock }>('../../lib/openfoodfacts').searchProducts;
    search.mockRejectedValue(new Error('offline'));
    await mount(<AddScreen />);
    const online = r!.root.find((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && n.findAll((m) => (m.type as unknown) === 'Text' && textOf(m) === i18n.t('add.searchOnline', { query: 'arroz' })).length > 0);
    await act(async () => online.props.onPress());
    await flush();
    expect(has(i18n.t('add.offError.network'))).toBe(true);
    expect(r!.root.findAll((n) => (n.type as unknown) === 'TextInput')[0].props.value).toBe('arroz');
    // QA encargo 51: Open Food Facts answering with an error is not «revisa tu internet».
    search.mockRejectedValue(Object.assign(new Error('Open Food Facts HTTP 503'), { offKind: 'service' }));
    await pressRetry();
    expect(has(i18n.t('add.offError.service'))).toBe(true);
    expect(has(i18n.t('add.offError.network'))).toBe(false);
    search.mockResolvedValue([]);
    await pressRetry();
    expect(has(i18n.t('add.offError.service'))).toBe(false);
    expect(has(i18n.t('add.noOnlineResults'))).toBe(true);
  });
});

describe('Retos y planes', () => {
  it('a failed read of the example guide shows the note with «Reintentar», and the retry shows its row', async () => {
    planRepo().getExampleService.mockRejectedValue(new Error('db'));
    await mount(<PlansScreen />);
    expect(has(i18n.t('common.loadError'))).toBe(true);
    expect(has(i18n.t('coachS2.resources'))).toBe(true);
    planRepo().getExampleService.mockResolvedValue(null);
    await pressRetry();
    expect(has(i18n.t('common.loadError'))).toBe(false);
  });
});

describe('Coach: mis planes', () => {
  it('plans that could not be read are not hidden as if there were none: the note offers «Reintentar»', async () => {
    account().mockResolvedValue({ appUserId: 'u1' });
    planRepo().listBoughtServices.mockRejectedValue(new Error('db'));
    await mount(<CoachScreen />);
    expect(has(i18n.t('common.loadError'))).toBe(true);
    planRepo().listBoughtServices.mockResolvedValue([]);
    await pressRetry();
    expect(has(i18n.t('common.loadError'))).toBe(false);
  });
});

let mockApplicationId: string | null = null;
jest.mock('expo-application', () => ({ get applicationId() { return mockApplicationId; } }));

describe('Coach: Enviar chequeo', () => {
  afterEach(() => { mockApplicationId = null; });
  it('a store build without the chat does not offer «Enviar chequeo» (no inert action)', async () => {
    mockApplicationId = 'com.marcosfeliz.comefeliz';
    account().mockResolvedValue(null);
    planRepo().listBoughtServices.mockResolvedValue([]);
    await mount(<CoachScreen />);
    expect(has('Enviar chequeo')).toBe(false);
  });

  it('the QA app offers «Enviar chequeo» without the chat and opens /checkin from Coach', async () => {
    mockApplicationId = 'com.marcosfeliz.comefeliz.qa';
    const { FEATURES } = jest.requireActual<typeof import('../../config')>('../../config');
    expect(FEATURES.chat).toBe(false);
    account().mockResolvedValue(null);
    planRepo().listBoughtServices.mockResolvedValue([]);
    await mount(<CoachScreen />);
    expect(has('Enviar chequeo')).toBe(true);
    const row = r!.root.findAll((n) => typeof n.props.onPress === 'function' && n.findAll((m) => (m.type as unknown) === 'Text' && textOf(m) === 'Enviar chequeo').length > 0);
    expect(row.length).toBeGreaterThan(0);
    await act(async () => { row[0].props.onPress(); });
    const push = jest.requireMock<{ router: { push: jest.Mock } }>('expo-router').router.push;
    expect(push).toHaveBeenCalledWith({ pathname: '/checkin', params: { from: 'coach' } });
  });

  it('the scroll content ends at least the fixed «Ver servicios» height plus a gap above it (also with large text)', async () => {
    mockApplicationId = 'com.marcosfeliz.comefeliz.qa';
    account().mockResolvedValue(null);
    planRepo().listBoughtServices.mockResolvedValue([]);
    await mount(<CoachScreen />);
    const bottomPadding = () => {
      const scroll = r!.root.find((n) => (n.type as unknown) === 'RCTScrollView');
      const style = ([] as unknown[]).concat(scroll.props.contentContainerStyle).flat(Infinity) as ({ paddingBottom?: number } | null | undefined)[];
      return style.reduce<number>((acc, s) => (s && typeof s.paddingBottom === 'number' ? s.paddingBottom : acc), 0);
    };
    expect(bottomPadding()).toBeGreaterThanOrEqual(79 + 16); // Before measuring: fallback height + gap.
    const bar = r!.root.find((n) => n.props.testID === 'coach-services-bar' && typeof n.props.onLayout === 'function');
    await act(async () => { bar.props.onLayout({ nativeEvent: { layout: { x: 0, y: 0, width: 320, height: 131.4 } } }); }); // fontScale 2.
    expect(bottomPadding()).toBeGreaterThanOrEqual(132 + 16);
  });
});

describe('Coach: Suplementos (audit point 43)', () => {
  it('offers a discreet row that opens Suplementos', async () => {
    account().mockResolvedValue(null);
    planRepo().listBoughtServices.mockResolvedValue([]);
    await mount(<CoachScreen />);
    const label = `${i18n.t('supplements.title')}. ${i18n.t('supplements.coachRowText')}`;
    const row = r!.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function');
    expect(row.length).toBeGreaterThan(0);
    await act(async () => { row[0].props.onPress(); });
    await act(async () => { await new Promise((res) => setTimeout(res, 120)); }); // QA 62: shows progress first, then navigates.
    const push = jest.requireMock<{ router: { push: jest.Mock } }>('expo-router').router.push;
    expect(push).toHaveBeenCalledWith('/supplements');
  });
});

describe('Guía', () => {
  it('a stored template that cannot be read ends in the error line with «Reintentar», not an endless spinner', async () => {
    const refresh = jest.requireMock<{ refreshTemplate: jest.Mock }>('../../lib/guideTemplateRuntime').refreshTemplate;
    refresh.mockRejectedValue(new Error('kv'));
    account().mockResolvedValue(null);
    answering({ kvGet: null });
    planRepo().lastServerTime.mockResolvedValue(null);
    planRepo().getExampleService.mockResolvedValue(null);
    await mount(<GuideScreen />);
    expect(has(i18n.t('plans.guide.error'))).toBe(true);
    refresh.mockResolvedValue(undefined);
    await pressRetry();
    expect(has(i18n.t('plans.guide.error'))).toBe(false);
  });

  it('shows the day\'s tip at the top, and «?day=N» (a tap on its notification) opens that day', async () => {
    const refresh = jest.requireMock<{ refreshTemplate: jest.Mock }>('../../lib/guideTemplateRuntime').refreshTemplate;
    refresh.mockResolvedValue(undefined);
    account().mockResolvedValue(null);
    answering({ kvGet: null });
    planRepo().lastServerTime.mockResolvedValue(null);
    planRepo().listMarks.mockResolvedValue({});
    const start = new Date();
    start.setDate(start.getDate() - 1);
    const startDate = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-${String(start.getDate()).padStart(2, '0')}`;
    planRepo().getExampleService.mockResolvedValue({ id: 'ex', product: 'guide_cut', state: 'active', startDate, example: true, epoch: 0, validUntil: null });
    mockParams.day = '5';
    try {
      await mount(<GuideScreen />);
      expect(has(i18n.t('plans.guide.dayOf', { day: 5, total: 28 }))).toBe(true);
      expect(has(i18n.t('plans.guide.tipTitle'))).toBe(true);
      expect(has(EXAMPLE_TIPS.cut[4]!.es)).toBe(true);
    } finally {
      delete mockParams.day;
    }
  });

  it('L3-23: a challenge the server finished still opens with its summary, both weights and the next step, without pressure', async () => {
    const refresh = jest.requireMock<{ refreshTemplate: jest.Mock }>('../../lib/guideTemplateRuntime').refreshTemplate;
    refresh.mockResolvedValue(undefined);
    account().mockResolvedValue({ appUserId: 'u1' });
    answering({ kvGet: null });
    const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const start = new Date();
    start.setDate(start.getDate() - 40);
    const day = (n: number) => {
      const d = new Date(start);
      d.setDate(d.getDate() + n - 1);
      return key(d);
    };
    repo('listWeights').mockResolvedValue([{ date: day(2), kg: 80 }, { date: day(15), kg: 79 }, { date: day(27), kg: 78.4 }]);
    planRepo().lastServerTime.mockResolvedValue(null);
    planRepo().listMarks.mockResolvedValue({});
    planRepo().getBoughtGuide.mockResolvedValue(null);
    planRepo().getFinishedGuide.mockResolvedValue({ id: 'r1', product: 'guide_bulk', state: 'finished', startDate: key(start), example: false, epoch: 0, validUntil: 0 });
    const push = jest.requireMock<{ router: { push: jest.Mock } }>('expo-router').router.push;
    push.mockClear();
    await mount(<GuideScreen />);
    expect(has(i18n.t('plans.guide.summaryTitle'))).toBe(true);
    expect(screenText().filter((x) => x.includes('peso'))).toEqual(['Tu peso: 80 kg al empezar y 78.4 kg al terminar.']);
    expect(has(i18n.t('plans.guide.offlineTooLong'))).toBe(false);
    expect(has(i18n.t('plans.guide.plansHint'))).toBe(true);
    // «Repetir el reto» buys a new one through its requirements; the finished one is never reset.
    const repeat = r!.root.findAll((n) => typeof n.props.onPress === 'function' && n.findAll((m) => (m.type as unknown) === 'Text' && textOf(m) === i18n.t('plans.guide.repeat')).length > 0)[0]!;
    await act(async () => repeat.props.onPress());
    expect(push).toHaveBeenCalledWith({ pathname: '/plan-eligibility', params: { product: 'guide_bulk' } });
    account().mockResolvedValue(null);
    planRepo().getFinishedGuide.mockResolvedValue(null);
  });
});
