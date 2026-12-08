/*
 * GPT-090: Hoy shows the day's entries before the weekly review's figures (two weeks of totals and the weights) are read.
 * On real SQLite like the other screen flows; only getDailyTotals is held back here, to show that the diary does not wait
 * for it, and that the review row stays in place (it says it is loading, then its real text).
 */
import { Appearance } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import TodayScreen from '../../app/(tabs)/today';
import { addEntry } from '../../db/repo';
import i18n from '../../i18n';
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
// The review's two weeks of totals: held until the test lets them through.
let mockReleaseTotals: (() => void) | null = null;
jest.mock('../../db/repo', () => {
  const actual = jest.requireActual<typeof import('../../db/repo')>('../../db/repo');
  return {
    ...actual,
    getDailyTotals: (...args: Parameters<typeof actual.getDailyTotals>) =>
      new Promise<Awaited<ReturnType<typeof actual.getDailyTotals>>>((resolve, reject) => {
        mockReleaseTotals = () => actual.getDailyTotals(...args).then(resolve, reject);
      }),
  };
});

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
  mockReleaseTotals = null;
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

it('shows the day\'s entries while the weekly review is still being computed, then fills in the review row in place', async () => {
  await useApp.getState().saveProfile(PROFILE);
  await useApp.getState().setMode('advanced');
  await addEntry({ date: '2026-11-29', meal: 'lunch', foodKey: 'x', name: 'Mangú de prueba', brand: null, grams: 100, servingLabel: '1', quantity: 1, kcal: 210, protein: 4, carbs: 40, fat: 5 });

  let hoy!: ReactTestRenderer;
  await act(async () => {
    hoy = create(<TodayScreen />);
  });
  await flush();
  await flush();

  // The review's totals are still held: the entry is already on screen, and the review row is there, loading.
  expect(mockReleaseTotals).not.toBeNull();
  const before = screenText(hoy);
  expect(before).toContain('Mangú de prueba');
  expect(before).toContain(i18n.t('review.title'));
  expect(before).toContain(i18n.t('common.loading'));
  expect(before).not.toContain(i18n.t('diary.loadError'));

  // Let the totals through: the same row now says what the review needs (not enough data in a new diary).
  await act(async () => {
    mockReleaseTotals!();
  });
  await flush();
  await flush();
  const after = screenText(hoy);
  expect(after).toContain('Mangú de prueba');
  expect(after).toContain(i18n.t('review.todayNeedsData'));
  expect(after.split(i18n.t('review.title')).length).toBe(before.split(i18n.t('review.title')).length);
  await act(async () => hoy.unmount());
  expect(fetchSpy).not.toHaveBeenCalled();
});

it('light and dark show the same Hoy: the same texts and the same buttons, in the same order (audit of 8 Dec 2026, §4.1)', async () => {
  await useApp.getState().saveProfile(PROFILE);
  await addEntry({ date: '2026-11-29', meal: 'lunch', foodKey: 'x', name: 'Mangú de prueba', brand: null, grams: 100, servingLabel: '1', quantity: 1, kcal: 210, protein: 4, carbs: 40, fat: 5 });
  const outline = async (scheme: 'light' | 'dark') => {
    applyAppearance(scheme);
    let hoy!: ReactTestRenderer;
    await act(async () => {
      hoy = create(<TodayScreen />);
    });
    await flush();
    await act(async () => {
      mockReleaseTotals?.();
    });
    await flush();
    await flush();
    const text = screenText(hoy);
    const buttons = hoy.root
      .findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.accessibilityLabel === 'string' && typeof n.props.onPress === 'function')
      .map((n) => n.props.accessibilityLabel as string);
    await act(async () => hoy.unmount());
    return { text, buttons: [...new Set(buttons)] };
  };
  const light = await outline('light');
  const dark = await outline('dark');
  expect(light.buttons).toContain(i18n.t('editorial.openReminders'));
  expect(light.text).toContain(i18n.t('editorial.moveCardTitle'));
  expect(dark).toEqual(light);
  applyAppearance('system');
});
