/*
 * QA 61 (C57 S): Compartir, Mis alimentos, Versión completa and Suplementos use the editorial frame (hidden stack bar, «‹ Atrás» on the
 * left and the brand on the right), the same in light and dark. In Suplementos the bar was reversed.
 */
import SupplementsScreen from '../../app/supplements';
import MyFoodsScreen from '../../app/my-foods';
import PremiumScreen from '../../app/premium';
import ShareScreen from '../../app/share';
import i18n from '../../i18n';
import { bothThemes } from '../../testSupport/themeOutline';
import { preloadCatalog } from '../../lib/supplementCatalog';
// The screen shows a loading shell until the catalog is read (QA 62); these tests are about the loaded screen.
beforeAll(() => preloadCatalog());

jest.setTimeout(30000);
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
const mockHidden = jest.fn();
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
  Stack: { Screen: (p: { options?: { headerShown?: boolean } }) => (mockHidden(p.options?.headerShown), null) },
  useFocusEffect: (fn: () => void | (() => void)) => {
    const react = jest.requireActual<typeof import('react')>('react');
    react.useEffect(() => fn(), []);
  },
  useLocalSearchParams: () => ({}),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('react-native-view-shot', () => ({ captureRef: jest.fn(), releaseCapture: jest.fn() }));
jest.mock('expo-sharing', () => ({ isAvailableAsync: async () => true, shareAsync: jest.fn() }));
jest.mock('../../db/repo', () => ({
  ...jest.requireActual('../../db/repo'),
  kvGet: jest.fn(async () => null),
  kvSet: jest.fn(async () => undefined),
  kvDelete: jest.fn(async () => undefined),
  getEntriesForDate: jest.fn(async () => []),
  listLoggedDays: jest.fn(async () => []),
  listCustomFoods: jest.fn(async () => []),
  listRecipes: jest.fn(async () => []),
}));
jest.mock('../../lib/useRestorePurchases', () => ({ useRestorePurchases: () => ({ restoring: false, doRestore: async () => undefined }) }));
jest.mock('../../lib/credits', () => ({ refreshCredits: jest.fn() }));
jest.mock('../../lib/purchases', () => ({
  loadProducts: async () => ({}),
  offeredTools: () => ['macrosAvanzada', 'completa'],
  purchase: jest.fn(),
  purchasesAvailable: () => true,
  restore: jest.fn(),
}));
jest.mock('../../lib/useSupplementsTaking', () => ({
  useSupplementsTaking: () => ({ state: { ids: [], reminder: { enabled: false, hour: 9, minute: 0 } }, reload: async () => undefined, setTaking: jest.fn(), setReminder: jest.fn() }),
}));

beforeAll(async () => {
  await i18n.changeLanguage('es');
});
beforeEach(() => mockHidden.mockClear());

it.each([
  ['Compartir', () => <ShareScreen />],
  ['Mis alimentos', () => <MyFoodsScreen />],
  ['Versión completa', () => <PremiumScreen />],
  ['Suplementos', () => <SupplementsScreen />],
])('%s: hides the stack bar, «Atrás» comes before the brand, same in light and dark', async (_name, element) => {
  const { light, dark } = await bothThemes(element);
  expect(mockHidden).toHaveBeenCalledWith(false);
  const back = i18n.t('common.back');
  expect(light.controls).toContain(`button:${back}`);
  const iBack = light.texts.indexOf(back);
  const iBrand = light.texts.findIndex((t) => /^come/i.test(t.trim()));
  expect(iBack).toBeGreaterThanOrEqual(0);
  expect(iBrand).toBeGreaterThan(iBack);
  expect(dark).toEqual(light);
});
