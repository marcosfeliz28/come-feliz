/*
 * UI audit of 8 Dec 2026, §4.6 (group «Coach»): «Chequeo semanal», «Enviar resumen» and «Mi plan» with the chat off now use
 * the editorial shell (EdSubScreen). The theme changes only the colors: light and dark show the same texts, controls and fields.
 */
import CheckInScreen from '../../app/checkin';
import CoachSendScreen from '../../app/coach-send';
import MyPlanScreen from '../../app/my-plan';
import i18n from '../../i18n';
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
jest.mock('../../config', () => ({ ...jest.requireActual('../../config'), FEATURES: { ...jest.requireActual('../../config').FEATURES, chat: false } }));
jest.mock('../../lib/secureScreen', () => ({ useSecureScreen: () => undefined }));
jest.mock('../../lib/accountState', () => ({
  getActiveAppUserId: async () => 'owner-a',
  getAccountTransitionVersion: () => 0,
  isAccountTransitioning: () => false,
  subscribeAccountTransition: () => () => undefined,
  getLinkedAccount: async () => ({ appUserId: 'owner-a' }),
  subscribeLinkedAccount: () => () => undefined,
}));
jest.mock('../../lib/checkinDraft', () => ({
  ...jest.requireActual('../../lib/checkinDraft'),
  checkInDraftStore: { get: async () => null, set: async () => undefined, remove: async () => undefined },
}));
jest.mock('../../db/planRepo', () => ({ listBoughtServices: async () => [] }));
jest.mock('../../db/repo', () => {
  const methods = new Map<string, unknown>();
  return new Proxy(
    { kvGet: jest.fn(async () => null), latestWeight: jest.fn(async () => null), countCheckInLoggedDays: jest.fn(async () => 2) },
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

it.each([
  ['Chequeo semanal', () => <CheckInScreen />, 'checkin.title'],
  ['Enviar resumen', () => <CoachSendScreen />, 'coachSend.title'],
  ['Mi plan (chat apagado)', () => <MyPlanScreen />, 'myPlan.title'],
])('%s: the same texts, controls and fields in light and dark', async (_name, element, titleKey) => {
  const { light, dark } = await bothThemes(element);
  expect(light.texts).toContain(i18n.t(titleKey));
  expect(light.controls[0]).toBe(`button:${i18n.t('common.back')}`);
  expect(dark).toEqual(light);
});
