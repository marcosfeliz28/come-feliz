/*
 * QA encargo 45 (P1): «Registrar comida» must scroll at every text size. Only the search stays pinned; the title, the meal
 * picker, the nine actions, the tabs and the combos are inside the list (its ListHeaderComponent), so they scroll with it.
 */
import type { ReactElement } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import AddScreen from '../../app/add';
import i18n from '../../i18n';
import type { Goals, Profile } from '../../lib/types';
import { useApp } from '../../store/app';
import { applyTextSize, TEXT_SCALES } from '../../theme';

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
/** Every string drawn under a node (host Text children). */
const strings = (node: ReactTestInstance): string[] =>
  node.findAll((n) => (n.type as unknown) === 'Text').flatMap((n) => n.children.filter((ch): ch is string => typeof ch === 'string'));
const count = (all: string[], label: string) => all.filter((s) => s === label).length;

beforeEach(async () => {
  await i18n.changeLanguage('es');
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  for (const k of Object.keys(mockParams)) delete mockParams[k];
  (globalThis as { __repoMocks?: Map<string, jest.Mock> }).__repoMocks?.forEach((f) => f.mockReset());
  answering({ getRecentEntries: [], listCustomFoods: [], listRecipes: [], getEntriesForDate: [] });
  foods().listFavoriteFoods.mockResolvedValue([]);
  useApp.setState({ ...initialState, profile: PROFILE, goals: GOALS }, true);
});
afterEach(() => {
  if (r) act(() => r!.unmount());
  r = null;
  applyTextSize('normal');
  jest.restoreAllMocks();
});

const ACTIONS = ['add.scan', 'add.photo', 'add.voice', 'pending.later', 'plateBuilder.start', 'add.savedMeals', 'add.copyFromDay', 'add.create', 'add.createRecipe'];
const TABS = ['add.tabs.recent', 'add.tabs.favorites', 'add.tabs.mine'];

describe('Registrar comida scrolls at every text size (QA encargo 45)', () => {
  it.each(Object.keys(TEXT_SCALES) as (keyof typeof TEXT_SCALES)[])('at «%s» the actions, tabs and combos are inside the scrollable list', async (size) => {
    applyTextSize(size);
    Object.assign(mockParams, { meal: 'lunch', date: '2026-12-07' });
    await mount(<AddScreen />);
    const list = r!.root.findByType(FlatList);
    const inList = strings(list);
    const everywhere = strings(r!.root);
    const labels = [...ACTIONS, ...TABS].map((k) => i18n.t(k));
    labels.push(i18n.t('add.titleLog', { meal: i18n.t('meals.lunch') }));
    labels.push(i18n.t('add.combos'));
    for (const label of labels) {
      expect(count(inList, label)).toBeGreaterThan(0);
      // Nothing of it is left in a fixed header outside the list.
      expect([label, count(everywhere, label)]).toEqual([label, count(inList, label)]);
    }
    // The search stays pinned, outside the list, with its label.
    const search = r!.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityLabel === i18n.t('add.searchPlaceholder'));
    expect(search.length).toBeGreaterThan(0);
    expect(list.findAll((n) => typeof n.type === 'string' && n.props.accessibilityLabel === i18n.t('add.searchPlaceholder'))).toHaveLength(0);
  });

  it('really draws the labels bigger at the largest factor', async () => {
    const sizeOf = async (size: keyof typeof TEXT_SCALES) => {
      applyTextSize(size);
      Object.assign(mockParams, { meal: 'lunch', date: '2026-12-07' });
      await mount(<AddScreen />);
      const label = r!.root.findByType(FlatList).findAll((n) => (n.type as unknown) === 'Text' && n.children.includes(i18n.t('add.savedMeals')))[0];
      const fontSize = StyleSheet.flatten(label.props.style)?.fontSize;
      act(() => r!.unmount());
      r = null;
      return fontSize;
    };
    const normal = await sizeOf('normal');
    const xlarge = await sizeOf('xlarge');
    expect(typeof normal).toBe('number');
    expect(xlarge).toBeGreaterThan(normal as number);
  });
});
