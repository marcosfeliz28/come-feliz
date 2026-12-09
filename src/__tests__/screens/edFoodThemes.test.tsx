/*
 * UI audit of 8 Dec 2026, §4.6: the food logging sub-screens move to the editorial design (back bar with the brand, serif
 * title, editorial cards). The theme changes only the colors: light and dark show the same texts, controls and fields, in
 * the same order, with real data loaded (the repo is replaced by jest.fn; nothing touches a database).
 */
import CopyMealScreen from '../../app/copy-meal';
import i18n from '../../i18n';
import { bothThemes } from '../../testing/themeParity';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
let mockParams: Record<string, string> = {};
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true, setParams: jest.fn() },
    Stack: { Screen: () => null },
    useRoute: () => ({ key: undefined }),
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
    useLocalSearchParams: () => mockParams,
    useNavigation: () => ({ addListener: () => () => undefined, setOptions: jest.fn() }),
    usePathname: () => '/',
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../db/repo', () => ({
  listDayMeals: jest.fn(),
  copyMeal: jest.fn(),
}));

const repo = jest.requireMock<Record<string, jest.Mock>>('../../db/repo');
const ENTRY = { id: 1, date: '2026-12-06', meal: 'lunch', foodKey: 'g:1', name: 'Arroz', brand: null, grams: 100, servingLabel: '100 g', quantity: 1, kcal: 130, protein: 2.7, carbs: 28, fat: 0.3, createdAt: 1 };

beforeAll(async () => {
  await i18n.changeLanguage('es');
});

it('copiar comida: the editorial title, the day card and its button, the same in light and dark', async () => {
  mockParams = { meal: 'lunch', date: '2026-12-07' };
  repo.listDayMeals.mockResolvedValue([{ date: '2026-12-06', meal: 'lunch', entries: [ENTRY], kcal: 130 }]);
  const { light, dark } = await bothThemes(() => <CopyMealScreen />);
  expect(light.texts).toContain(i18n.t('copyMeal.title', { meal: i18n.t('meals.lunch') }));
  expect(light.texts).toContain('Arroz');
  expect(light.roles).toEqual(expect.arrayContaining([`button:${i18n.t('common.back')}`, `header:`, `button:${i18n.t('copyMeal.copy', { count: 1 })}`]));
  expect(dark).toEqual(light);
});
