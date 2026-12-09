/*
 * UI audit of 8 Dec 2026, §4.6: «Foto con IA» and «Registrar con voz» move to the editorial design (back bar with the brand,
 * serif title, editorial cards, the results under a bold heading). The theme changes only the colors: light and dark show the
 * same texts, controls and fields, in the same order. No network, camera or microphone: they are replaced.
 */
import PhotoScreen from '../../app/photo';
import VoiceScreen from '../../app/voice';
import i18n from '../../i18n';
import { useApp } from '../../store/app';
import { bothThemes } from '../../testSupport/themeOutline';

jest.setTimeout(30000);
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
    useLocalSearchParams: () => ({ meal: 'lunch', date: '2026-12-07' }),
    useNavigation: () => ({ addListener: () => () => undefined }),
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(async () => ({ granted: true })),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));
jest.mock('expo-image-manipulator', () => ({ SaveFormat: { JPEG: 'jpeg' }, ImageManipulator: { manipulate: jest.fn() } }));
jest.mock('expo-crypto', () => ({ CryptoDigestAlgorithm: { SHA256: 'SHA-256' }, digestStringAsync: jest.fn(async () => 'hash'), randomUUID: () => 'key-1' }));
jest.mock('../../db/repo', () => {
  const fns = new Map<string, jest.Mock>();
  return new Proxy(
    {},
    {
      get: (_t, name) => {
        if (typeof name !== 'string' || name === '__esModule' || name === 'then') return undefined;
        if (!fns.has(name)) fns.set(name, jest.fn(async () => (name === 'kvGet' ? null : name.startsWith('list') || name.startsWith('get') ? [] : undefined)));
        return fns.get(name);
      },
    },
  );
});
jest.mock('../../lib/api', () => ({ ...jest.requireActual('../../lib/api'), analyzePhoto: jest.fn(), reportAiResult: jest.fn() }));
jest.mock('../../lib/purchases', () => ({ getAppUserId: async () => 'u1', refreshPurchases: async () => undefined }));
jest.mock('../../lib/credits', () => ({ refreshCredits: jest.fn() }));
jest.mock('../../lib/pendingPhotos', () => ({ pendingPhotoUri: async () => null }));

const initial = useApp.getState();

beforeAll(async () => {
  await i18n.changeLanguage('es');
});
beforeEach(() => {
  useApp.setState({ ...initial, credits: { granted: 5, used: 0, remaining: 5 } }, true);
});

it('foto con IA: the editorial title, the credits and the take / pick buttons, the same in light and dark', async () => {
  const { light, dark } = await bothThemes(() => <PhotoScreen />);
  expect(light.texts).toEqual(expect.arrayContaining([i18n.t('photo.title'), i18n.t('credits.remaining', { count: 5 })]));
  expect(light.controls).toContain(`button:${i18n.t('common.back')}`);
  expect(light.controls.filter((r) => r.startsWith('button:')).length).toBeGreaterThan(2);
  expect(dark).toEqual(light);
});

it('registrar con voz: the editorial title, the text field and its button, the same in light and dark', async () => {
  const { light, dark } = await bothThemes(() => <VoiceScreen />);
  expect(light.texts).toContain(i18n.t('voice.title'));
  expect(light.controls).toContain(`button:${i18n.t('common.back')}`);
  expect(light.inputs.length).toBeGreaterThanOrEqual(1);
  expect(dark).toEqual(light);
});
