/*
 * UI audit of 8 Dec 2026, §4.6: the sub-screens of Ajustes («Qué sale de tu teléfono», Perfil, Exportar datos) now use the
 * editorial shell (EdSubScreen). The theme changes only the colors: light and dark show the same texts, controls and fields.
 * (Antes de cambiar de teléfono, Diagnóstico and the chat's security code have the same check in their own tests.)
 */
import ExportDataScreen from '../../app/export-data';
import PrivacyInfoScreen from '../../app/privacy-info';
import ProfileScreen from '../../app/profile';
import i18n from '../../i18n';
import { useApp } from '../../store/app';
import { bothThemes } from '../../testSupport/themeOutline';

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
  Stack: { Screen: () => null },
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
jest.mock('expo-file-system', () => ({ Directory: jest.fn(), File: jest.fn(), Paths: {} }));
jest.mock('expo-sharing', () => ({ isAvailableAsync: async () => true, shareAsync: jest.fn() }));
jest.mock('../../lib/secureScreen', () => ({ useSecureScreen: () => undefined }));
jest.mock('../../lib/accountState', () => ({
  getActiveAppUserId: async () => 'owner-a',
  getLinkedAccount: async () => null,
  subscribeLinkedAccount: () => () => undefined,
  isAccountTransitioning: () => false,
  subscribeAccountTransition: () => () => undefined,
}));
jest.mock('../../lib/progressPhotos', () => ({ listProgressPhotos: jest.fn(async () => []) }));
jest.mock('../../db/repo', () => {
  const methods = new Map<string, unknown>();
  return new Proxy(
    { kvGet: jest.fn(async () => null) },
    {
      get(target, name: string) {
        if (typeof name !== 'string' || name === '__esModule' || name === 'then') return undefined;
        if (Object.prototype.hasOwnProperty.call(target, name)) return target[name as keyof typeof target];
        if (!methods.has(name)) methods.set(name, jest.fn(async () => []));
        return methods.get(name);
      },
    },
  );
});

beforeAll(async () => {
  await i18n.changeLanguage('es');
});

it('«Qué sale de tu teléfono»: the same texts and rows in light and dark', async () => {
  const { light, dark } = await bothThemes(() => <PrivacyInfoScreen />);
  expect(light.texts).toContain(i18n.t('privacyInfo.title'));
  expect(light.controls[0]).toBe(`button:${i18n.t('common.back')}`);
  expect(light.texts).toContain(i18n.t('privacyInfo.policy'));
  expect(dark).toEqual(light);
});

it('Perfil: the same texts, choices and fields in light and dark', async () => {
  useApp.setState({
    profile: { name: 'Ana', sex: 'female', birthYear: 1990, heightCm: 165, weightKg: 62, activity: 'light', goal: 'maintain', units: 'metric' } as never,
  });
  const { light, dark } = await bothThemes(() => <ProfileScreen />);
  expect(light.texts).toContain(i18n.t('settings.profile'));
  expect(light.texts).toContain(i18n.t('profile.activityTitle'));
  expect(light.inputs.length).toBeGreaterThan(0);
  expect(dark).toEqual(light);
});

it('Exportar datos: the same texts and buttons in light and dark', async () => {
  const { light, dark } = await bothThemes(() => <ExportDataScreen />);
  expect(light.texts).toContain(i18n.t('exportData.title'));
  expect(dark).toEqual(light);
});
