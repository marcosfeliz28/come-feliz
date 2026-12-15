/*
 * The Suplementos screens (catalog with its filters, the ficha, «Mis suplementos») were already editorial; the owner's rule of
 * 8 Dec 2026 is that light and dark share one structure. Light and dark show the same texts, controls and fields.
 */
import MySupplementsScreen from '../../app/my-supplements';
import SupplementScreen from '../../app/supplement';
import SupplementsScreen from '../../app/supplements';
import i18n from '../../i18n';
import { bothThemes } from '../../testSupport/themeOutline';
import { preloadCatalog } from '../../lib/supplementCatalog';
// The screen shows a loading shell until the catalog is read (QA 62); these tests are about the loaded screen.
beforeAll(() => preloadCatalog());

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
  Stack: { Screen: () => null },
  useFocusEffect: (fn: () => void | (() => void)) => {
    const react = jest.requireActual<typeof import('react')>('react');
    react.useEffect(() => fn(), []);
  },
  useLocalSearchParams: () => ({ id: 'vitamin-d' }),
  useNavigation: () => ({ getState: () => ({ routes: [] }) }),
}));
jest.mock('../../lib/useSupplementsTaking', () => ({
  useSupplementsTaking: () => ({ state: { ids: ['vitamin-d'], reminder: { enabled: false, hour: 9, minute: 0 } }, reload: async () => undefined, setTaking: jest.fn(), setReminder: jest.fn() }),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

beforeAll(async () => {
  await i18n.changeLanguage('es');
});

it.each([
  ['Suplementos (catálogo y filtros)', () => <SupplementsScreen />, 'supplements.title'],
  ['Ficha', () => <SupplementScreen />, null],
  ['Mis suplementos', () => <MySupplementsScreen />, null],
])('%s: the same texts, controls and fields in light and dark', async (_name, element, titleKey) => {
  const { light, dark } = await bothThemes(element);
  if (titleKey) expect(light.texts).toContain(i18n.t(titleKey));
  expect(light.texts.length).toBeGreaterThan(3);
  expect(dark).toEqual(light);
});
