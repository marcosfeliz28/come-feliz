/*
 * L2-23: with a challenge running, Hoy shows «Día N de tu reto», the meal of that day for this time with its foods, and a
 * button that opens the challenge on that day. It is read after the diary and never fails it. Real SQLite like the other
 * screen flows; the running challenge is faked.
 */
import { Appearance } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import TodayScreen from '../../app/(tabs)/today';
import { addEntry } from '../../db/repo';
import i18n from '../../i18n';
import { guideDay, mealFoods } from '../../lib/guideExample';
import { tipText } from '../../lib/guideTips';
import type { Profile } from '../../lib/types';
import { useApp } from '../../store/app';
import { closeTestDb, openTestDb } from '../../testSupport/sqliteDb';
import { applyAppearance } from '../../theme';

jest.setTimeout(30000);
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('../../db', () => jest.requireActual('../../testSupport/sqliteDb').dbModule());
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
    useLocalSearchParams: () => ({}),
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
const mockReto = jest.fn();
jest.mock('../../lib/retoTipSource', () => ({ ...jest.requireActual('../../lib/retoTipSource'), retoToday: (...a: unknown[]) => mockReto(...a) }));

const PROFILE: Profile = { sex: 'female', birthYear: 1990, heightCm: 165, weightKg: 65, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric' };
const initialState = useApp.getState();
const fetchSpy = jest.fn(() => Promise.reject(new Error('no network in tests')));

beforeEach(async () => {
  jest.useFakeTimers({
    now: new Date(2026, 10, 29, 12, 0, 0),
    doNotFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'setImmediate', 'clearImmediate', 'queueMicrotask', 'nextTick', 'requestAnimationFrame', 'cancelAnimationFrame', 'requestIdleCallback', 'cancelIdleCallback', 'performance', 'hrtime'],
  });
  jest.spyOn(Appearance, 'getColorScheme').mockReturnValue('light');
  globalThis.fetch = fetchSpy as unknown as typeof fetch;
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  await openTestDb();
  await i18n.changeLanguage('es');
  applyAppearance('system');
  useApp.setState(initialState, true);
  mockReto.mockReset();
});
afterEach(() => {
  closeTestDb();
  jest.useRealTimers();
  jest.restoreAllMocks();
});

type Json = { type: string; children?: (Json | string)[] | null };
const flatten = (node: Json | string): string => (typeof node === 'string' ? node : (node.children ?? []).map(flatten).join(''));
const words = (node: Json | string | null): string[] =>
  node === null || typeof node === 'string' ? [] : node.type === 'Text' ? [flatten(node)] : (node.children ?? []).flatMap(words);
const screenText = (r: ReactTestRenderer) => words(r.toJSON() as Json).join(' | ');
const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
const router = () => (jest.requireMock('expo-router') as { router: { push: jest.Mock } }).router;

async function mountHoy() {
  await useApp.getState().saveProfile(PROFILE);
  await addEntry({ date: '2026-11-29', meal: 'lunch', foodKey: 'x', name: 'Mangú de prueba', brand: null, grams: 100, servingLabel: '1', quantity: 1, kcal: 210, protein: 4, carbs: 40, fat: 5 });
  let hoy!: ReactTestRenderer;
  await act(async () => {
    hoy = create(<TodayScreen />);
  });
  await flush();
  await flush();
  return hoy;
}

describe('«Día N de tu reto» on Hoy (L2-23)', () => {
  it('with a challenge running: the day, the meal of this time with its foods, and a button to that day; never the day\'s tip', async () => {
    const content = guideDay('cut', 5);
    mockReto.mockResolvedValue({ day: 5, goal: 'cut', content });
    const hoy = await mountHoy();
    const text = screenText(hoy);
    expect(text).toContain('Mangú de prueba');
    expect(text).toContain(i18n.t('retoToday.title', { day: 5 }));
    // 12:00 is lunch.
    const lunch = content.meals.find((m) => m.meal === 'lunch')!;
    expect(text).toContain(i18n.t('retoToday.meal', { meal: i18n.t('meals.lunch') }));
    expect(text).toContain(mealFoods(lunch, 'es').map((f) => f.name).join(', '));
    if (content.tip) expect(text).not.toContain(tipText(content.tip, 'es'));
    const label = i18n.t('retoToday.open', { day: 5 });
    const open = hoy.root.findAll((n) => typeof n.props.onPress === 'function' && n.findAll((m) => (m.type as unknown) === 'Text' && m.props.children === label).length > 0)[0];
    await act(async () => open!.props.onPress());
    expect(router().push).toHaveBeenCalledWith({ pathname: '/guide', params: { day: '5' } });
    await act(async () => hoy.unmount());
  });

  it('no challenge running, or reading it fails: no card, and the diary is shown as usual', async () => {
    mockReto.mockResolvedValue(null);
    const none = await mountHoy();
    expect(screenText(none)).toContain('Mangú de prueba');
    expect(none.root.findAll((n) => n.props.testID === 'reto-day-card')).toHaveLength(0);
    await act(async () => none.unmount());
    mockReto.mockRejectedValue(new Error('db'));
    const failed = await mountHoy();
    expect(screenText(failed)).toContain('Mangú de prueba');
    expect(screenText(failed)).not.toContain(i18n.t('diary.loadError'));
    expect(failed.root.findAll((n) => n.props.testID === 'reto-day-card')).toHaveLength(0);
    await act(async () => failed.unmount());
  });
});
