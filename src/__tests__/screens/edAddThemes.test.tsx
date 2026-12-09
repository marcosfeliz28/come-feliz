/*
 * UI audit of 8 Dec 2026, §4.6: «Registrar comida» (the search and its results) is now editorial from top to bottom: the back
 * bar with the brand and the pinned search, the serif title, and the results under bold section headings. The theme changes
 * only the colors: light and dark show the same texts, controls and search field, in the same order, also with results.
 */
import AddScreen from '../../app/add';
import WhatToEatScreen from '../../app/what-to-eat';
import i18n from '../../i18n';
import type { Goals, Profile } from '../../lib/types';
import { useApp } from '../../store/app';
import { bothThemes } from '../../testing/themeParity';

jest.setTimeout(30000);
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-video', () => ({ useVideoPlayer: () => ({}), VideoView: () => null }));
let mockParams: Record<string, string> = {};
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
    useLocalSearchParams: () => mockParams,
    useNavigation: () => ({ addListener: () => () => undefined }),
    usePathname: () => '/add',
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
const mockRepoAnswers: Record<string, unknown> = {};
jest.mock('../../db/repo', () => {
  const fns = new Map<string, jest.Mock>();
  return new Proxy(
    {},
    {
      get: (_t, name) => {
        if (typeof name !== 'string' || name === '__esModule' || name === 'then') return undefined;
        if (!fns.has(name)) fns.set(name, jest.fn(async () => (name in mockRepoAnswers ? mockRepoAnswers[name] : null)));
        return fns.get(name);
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
jest.mock('../../lib/foods', () => ({ ...jest.requireActual('../../lib/foods'), resolveFood: jest.fn(), listFavoriteFoods: jest.fn(async () => []) }));

const PROFILE: Profile = { sex: 'male', birthYear: 1990, heightCm: 175, weightKg: 80, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric' };
const GOALS: Goals = { kcal: 2000, protein: 120, carbs: 220, fat: 60, waterMl: 2000, custom: false };
const initial = useApp.getState();

beforeAll(async () => {
  await i18n.changeLanguage('es');
});
beforeEach(() => {
  Object.assign(mockRepoAnswers, { getRecentEntries: [], listCustomFoods: [], listRecipes: [], getEntriesForDate: [] });
  useApp.setState({ ...initial, profile: PROFILE, goals: GOALS }, true);
});

it('registrar comida: back bar, search, serif title, actions and tabs, the same in light and dark', async () => {
  mockParams = { meal: 'lunch', date: '2026-12-07' };
  const { light, dark } = await bothThemes(() => <AddScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('diary.logFood'), i18n.t('add.titleLog', { meal: i18n.t('meals.lunch') }), i18n.t('add.tabs.recent')]));
  expect(light.roles).toEqual(expect.arrayContaining([`button:${i18n.t('common.back')}`, `button:${i18n.t('common.home')}`]));
  expect(light.inputs).toEqual([i18n.t('add.searchPlaceholder')]);
  expect(dark).toEqual(light);
});

it('search results: the results under bold section headings, the same in light and dark', async () => {
  mockParams = { meal: 'lunch', date: '2026-12-07', q: 'arroz' };
  const { light, dark } = await bothThemes(() => <AddScreen />);
  const headers = light.roles.filter((r) => r.startsWith('header:'));
  expect(headers.length).toBeGreaterThan(1);
  expect(light.texts.some((x) => /arroz/i.test(x))).toBe(true);
  expect(dark).toEqual(light);
});

it('qué como ahora: the serif title, the search, the chip rows under sub-headings and the ideas, the same in light and dark', async () => {
  mockParams = { meal: 'lunch', date: '2026-12-07' };
  const { light, dark } = await bothThemes(() => <WhatToEatScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('whatToEat.title'), i18n.t('whatToEat.logTo')]));
  expect(light.roles).toEqual(expect.arrayContaining([`button:${i18n.t('common.back')}`, `header:`]));
  expect(light.inputs).toEqual([i18n.t('whatToEat.search')]);
  expect(dark).toEqual(light);
});
