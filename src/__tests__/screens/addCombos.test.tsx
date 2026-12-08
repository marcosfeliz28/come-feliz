/*
 * Point 80 on the «Registrar» screen: one-tap combos log every food of the combo to the chosen meal with one insert and
 * one Undo, and «Repetir ayer» copies yesterday's same meal (one Undo). The repo is replaced by jest.fn.
 */
import type { ReactElement } from 'react';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import AddScreen from '../../app/add';
import i18n from '../../i18n';
import { FOOD_COMBOS } from '../../data/foodCombos';
import type { Goals, LogEntry, Profile } from '../../lib/types';
import { useAddSession } from '../../store/addSession';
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
jest.mock('../../db/planRepo', () => ({ getExampleService: jest.fn(), listBoughtServices: jest.fn(), getBoughtGuide: jest.fn(), listMarks: jest.fn(), lastServerTime: jest.fn() }));
jest.mock('../../lib/accountState', () => ({ getLinkedAccount: jest.fn() }));
jest.mock('../../lib/guideTemplateRuntime', () => ({ refreshTemplate: jest.fn() }));
jest.mock('../../lib/planSyncRunner', () => ({ syncPlans: jest.fn(async () => undefined) }));
jest.mock('../../lib/openfoodfacts', () => ({ searchProducts: jest.fn() }));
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
const foods = () => jest.requireMock<{ resolveFood: jest.Mock; listFavoriteFoods: jest.Mock }>('../../lib/foods');

const PROFILE: Profile = { sex: 'male', birthYear: 1990, heightCm: 175, weightKg: 80, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric' };
const GOALS: Goals = { kcal: 2000, protein: 120, carbs: 220, fat: 60, waterMl: 2000, custom: false };
const initialState = useApp.getState();

const flush = () =>
  act(async () => {
    await new Promise((res) => setTimeout(res, 0));
  });
let r: ReactTestRenderer | null = null;
const mount = async (el: ReactElement) => {
  await act(async () => {
    r = create(el);
  });
  await flush();
};
const button = (label: string): ReactTestInstance | undefined =>
  r!.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && n.props.accessibilityLabel === label)[0];
const press = async (node: ReactTestInstance) => {
  await act(async () => {
    node.props.onPress();
  });
  await flush();
};
const router = () => jest.requireMock<{ router: { dismissTo: jest.Mock } }>('expo-router').router;
const entry = (id: number, meal: LogEntry['meal']): LogEntry => ({
  id, date: '2026-12-06', meal, foodKey: 'local:do-mangu', name: 'Mangú', grams: 230, servingLabel: '1 taza', quantity: 1, kcal: 357, protein: 2, carbs: 62, fat: 12, createdAt: id,
});
const bandera = FOOD_COMBOS.find((c) => c.id === 'bandera')!;
const banderaLabel = (meal: string) =>
  i18n.t('add.comboA11y', { name: bandera.name.es, foods: 'Arroz blanco (con aceite), Habichuelas rojas guisadas, Pollo guisado, Ensalada verde (sin aderezo)', meal });

beforeEach(async () => {
  await i18n.changeLanguage('es');
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  for (const k of Object.keys(mockParams)) delete mockParams[k];
  (globalThis as { __repoMocks?: Map<string, jest.Mock> }).__repoMocks?.forEach((f) => f.mockReset());
  foods().listFavoriteFoods.mockReset();
  router().dismissTo.mockReset();
  answering({ getRecentEntries: [], listCustomFoods: [], listRecipes: [] });
  foods().listFavoriteFoods.mockResolvedValue([]);
  useApp.setState({ ...initialState, profile: PROFILE, goals: GOALS }, true);
});
afterEach(() => {
  if (r) act(() => r!.unmount());
  r = null;
  jest.restoreAllMocks();
});

describe('Combos de un toque', () => {
  it('logs every food of «La bandera» to the chosen meal in one insert, with one Undo, and goes back to Today', async () => {
    Object.assign(mockParams, { meal: 'lunch', date: '2026-12-07' });
    answering({ getEntriesForDate: [], addEntries: [11, 12, 13, 14] });
    await mount(<AddScreen />);
    const chip = button(banderaLabel(i18n.t('meals.lunch')));
    expect(chip).toBeDefined();
    await press(chip!);
    expect(repo('addEntries')).toHaveBeenCalledTimes(1);
    const logged = repo('addEntries').mock.calls[0][0] as LogEntry[];
    expect(logged.map((e) => [e.foodKey, e.grams, e.meal, e.date])).toEqual([
      ['local:do-arroz-blanco', 240, 'lunch', '2026-12-07'],
      ['local:do-habichuelas-rojas', 130, 'lunch', '2026-12-07'],
      ['local:do-pollo-guisado', 130, 'lunch', '2026-12-07'],
      ['local:do-ensalada-verde', 100, 'lunch', '2026-12-07'],
    ]);
    expect(useApp.getState().undo).toEqual({ message: i18n.t('add.comboDone', { name: bandera.name.es, count: 4, meal: i18n.t('meals.lunch') }), ids: [11, 12, 13, 14] });
    expect(router().dismissTo).toHaveBeenCalledWith({ pathname: expect.any(String), params: { date: '2026-12-07' } });
  });

  it('keeps the foods already added in this visit («Añadir otro») in the same Undo', async () => {
    Object.assign(mockParams, { meal: 'lunch', date: '2026-12-07' });
    answering({ getEntriesForDate: [], addEntries: [11, 12, 13, 14] });
    await mount(<AddScreen />);
    await act(async () => {
      useAddSession.getState().record({ id: 5, name: 'Mangú', meal: 'lunch', date: '2026-12-07', portion: '1 taza' });
    });
    await flush();
    await press(button(banderaLabel(i18n.t('meals.lunch')))!);
    expect(useApp.getState().undo).toEqual({ message: i18n.t('add.sessionSavedMixed', { count: 5 }), ids: [5, 11, 12, 13, 14] });
    expect(useAddSession.getState().added).toEqual([]);
  });

  it('point 79: searching «bandera» shows that combo above the results, without «Repetir ayer»', async () => {
    Object.assign(mockParams, { meal: 'lunch', date: '2026-12-07', q: 'bandera con pollo' });
    answering({ getEntriesForDate: [entry(1, 'lunch')], addEntries: [11, 12, 13, 14] });
    await mount(<AddScreen />);
    expect(button(banderaLabel(i18n.t('meals.lunch')))).toBeDefined();
    expect(r!.root.findAll((n) => n.props.accessibilityLabel === i18n.t('add.repeatYesterdayA11y', { count: 1, meal: i18n.t('meals.lunch') }))).toHaveLength(0);
    expect(r!.root.findAll((n) => n.props.children === i18n.t('add.noResults', { query: 'bandera con pollo' }))).toHaveLength(0);
  });

  it('is not offered while building a recipe or a plate', async () => {
    Object.assign(mockParams, { mode: 'recipe' });
    answering({ getEntriesForDate: [] });
    await mount(<AddScreen />);
    expect(button(banderaLabel(i18n.t('meals.snack')))).toBeUndefined();
  });
});

describe('Repetir ayer', () => {
  it('copies yesterday’s same meal (one Undo); without entries in that meal there is no chip', async () => {
    Object.assign(mockParams, { meal: 'breakfast', date: '2026-12-07' });
    answering({ getEntriesForDate: [entry(1, 'breakfast'), entry(2, 'breakfast'), entry(3, 'lunch')], copyMeal: [21, 22] });
    await mount(<AddScreen />);
    expect(repo('getEntriesForDate')).toHaveBeenCalledWith('2026-12-06');
    const chip = button(i18n.t('add.repeatYesterdayA11y', { count: 2, meal: i18n.t('meals.breakfast') }));
    expect(chip).toBeDefined();
    await press(chip!);
    expect(repo('copyMeal')).toHaveBeenCalledWith({ date: '2026-12-06', meal: 'breakfast' }, { date: '2026-12-07', meal: 'breakfast' });
    expect(useApp.getState().undo).toEqual({ message: i18n.t('copyMeal.done', { count: 2, meal: i18n.t('meals.breakfast') }), ids: [21, 22] });
    act(() => r!.unmount());
    r = null;

    Object.assign(mockParams, { meal: 'dinner' });
    await mount(<AddScreen />);
    expect(r!.root.findAll((n) => typeof n.props.accessibilityLabel === 'string' && n.props.accessibilityLabel.startsWith('Repetir')).length).toBe(0);
  });
});
