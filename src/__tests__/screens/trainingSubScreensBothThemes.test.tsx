/*
 * UI audit of 8 Dec 2026, §4.6: the sub-screens of Entrenar now use the editorial shell (EdSubScreen: «‹ Atrás», the brand,
 * the serif title, EdCard). The theme changes only the colors: light and dark show the same texts, controls and fields, in the
 * same order.
 */
import WorkoutTools from '../../app/workout-tools';
import i18n from '../../i18n';
import { useApp } from '../../store/app';
import { bothThemes } from '../../testSupport/themeOutline';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
  Stack: { Screen: () => null },
  Redirect: () => null,
  useFocusEffect: (fn: () => void | (() => void)) => {
    const react = jest.requireActual<typeof import('react')>('react');
    react.useEffect(() => fn(), []);
  },
  useLocalSearchParams: () => ({}),
  usePathname: () => '/training',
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
beforeEach(() => {
  useApp.setState({ mode: 'advanced' });
});

it('Herramientas: the same texts and buttons in light and dark', async () => {
  const { light, dark } = await bothThemes(() => <WorkoutTools />);
  expect(light.texts).toContain(i18n.t('areas.training.tools.title'));
  expect(light.controls).toEqual([
    `button:${i18n.t('common.back')}`,
    `button:${i18n.t('common.home')}`,
    `button:${i18n.t('areas.training.tools.compare')}`,
    `button:${i18n.t('areas.training.tools.records')}`,
    `button:${i18n.t('areas.training.tools.progress')}`,
  ]);
  expect(dark).toEqual(light);
});
