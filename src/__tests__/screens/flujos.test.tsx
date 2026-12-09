/*
 * Flows across screens, on real SQLite (node:sqlite, see src/testSupport/sqliteDb.ts) with the real repo functions, the real store
 * and the real screens. Only the router, the safe-area insets, the icons and the system color scheme are replaced; there is no network.
 * The date is fixed (only `Date` is faked), so «hoy» is always 29 Nov 2026.
 */
import { AccessibilityInfo, Alert, Appearance, Linking, Text, View, type AlertButton } from 'react-native';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import TodayScreen from '../../app/(tabs)/today';
import ProgressScreen from '../../app/(tabs)/progress';
import SettingsScreen from '../../app/(tabs)/settings';
import FoodScreen from '../../app/food';
import WeightScreen from '../../app/weight';
import { addEntry, getEntriesForDate, getWater, kvGet, listWeights, setWeight } from '../../db/repo';
import i18n from '../../i18n';
import { formatDateLong, formatNumber } from '../../lib/format';
import { calculateGoals } from '../../lib/nutrition';
import type { Goals, Profile } from '../../lib/types';
import { useApp } from '../../store/app';
import { closeTestDb, openTestDb } from '../../testSupport/sqliteDb';
import { applyAppearance, useScheme } from '../../theme';

jest.setTimeout(30000);
// The reanimated Babel plugin guards `style={{ flex: p.value }}` with a call into reanimated, which needs a native module; the app does not animate with it.
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));

const TODAY = '2026-11-29';
const mockParams: Record<string, string> = {};
jest.mock('../../db', () => jest.requireActual('../../testSupport/sqliteDb').dbModule());
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
    useLocalSearchParams: () => mockParams,
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

const mockRouter = (jest.requireMock('expo-router') as { router: Record<string, jest.Mock> }).router;
const PROFILE: Profile = { sex: 'male', birthYear: 1990, heightCm: 175, weightKg: 80, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric' };
const initialState = useApp.getState();
const fetchSpy = jest.fn(() => Promise.reject(new Error('no network in tests')));
const mounted: ReactTestRenderer[] = [];

beforeEach(async () => {
  // Only `Date` is faked (noon, local time); timers and promises stay real so the screens can load.
  jest.useFakeTimers({
    now: new Date(2026, 10, 29, 12, 0, 0),
    doNotFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'setImmediate', 'clearImmediate', 'queueMicrotask', 'nextTick', 'requestAnimationFrame', 'cancelAnimationFrame', 'requestIdleCallback', 'cancelIdleCallback', 'performance', 'hrtime'],
  });
  jest.spyOn(Appearance, 'getColorScheme').mockReturnValue('light');
  globalThis.fetch = fetchSpy as unknown as typeof fetch;
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  for (const k of Object.keys(mockParams)) delete mockParams[k];
  Object.values(mockRouter).forEach((f) => f.mockClear?.());
  fetchSpy.mockClear();
  await openTestDb();
  await i18n.changeLanguage('es');
  applyAppearance('system');
  useApp.setState(initialState, true);
});
afterEach(async () => {
  await act(async () => mounted.splice(0).forEach((r) => r.unmount()));
  closeTestDb();
  applyAppearance('system');
  jest.useRealTimers();
  jest.restoreAllMocks();
  // Nothing in any flow may reach the network.
  expect(fetchSpy).not.toHaveBeenCalled();
});

const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
async function mount(el: React.ReactElement): Promise<ReactTestRenderer> {
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(el);
  });
  mounted.push(r);
  await flush();
  return r;
}
async function unmount(r: ReactTestRenderer) {
  await act(async () => r.unmount());
  mounted.splice(mounted.indexOf(r), 1);
}

type Json = { type: string; children?: (Json | string)[] | null };
/** The words on screen: every `Text`, with its nested Texts flattened into one string. */
function words(node: Json | string | null): string[] {
  if (node === null || typeof node === 'string') return [];
  if (node.type === 'Text') return [flatten(node)];
  return (node.children ?? []).flatMap(words);
}
const flatten = (node: Json | string): string => (typeof node === 'string' ? node : (node.children ?? []).map(flatten).join(''));
const screenWords = (r: ReactTestRenderer) => words(r.toJSON() as Json);
const screenText = (r: ReactTestRenderer) => screenWords(r).join(' | ');
/** Everything a screen reader would hear: the words and the accessibility labels. */
const a11yLabels = (r: ReactTestRenderer) => r.root.findAll((n) => typeof n.props.accessibilityLabel === 'string').map((n) => n.props.accessibilityLabel as string);
const hasLoadError = (r: ReactTestRenderer) => screenText(r).includes(i18n.t('diary.loadError')) || screenText(r).includes(i18n.t('progress.loadError'));

/** The words of one `Text` instance, with its nested Texts flattened. */
const textOf = (node: ReactTestInstance | string): string =>
  typeof node === 'string' ? node.replace(/\u00A0/g, ' ') : node.children.map((c) => textOf(c)).join('');
/** The words under a node, outermost `Text` only (its nested Texts are already inside it). */
const textsUnder = (node: ReactTestInstance): string[] =>
  (node.type as unknown) === 'Text' ? [textOf(node)] : node.children.flatMap((c) => (typeof c === 'string' ? [] : textsUnder(c)));

const pressable = (r: ReactTestRenderer, match: string): ReactTestInstance => {
  const found = r.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.disabled !== true && (n.props.accessibilityLabel === match || textsUnder(n).includes(match)));
  if (found.length === 0) throw new Error(`no pressable «${match}»`);
  return found[0];
};
const press = async (r: ReactTestRenderer, match: string) => {
  await act(async () => {
    pressable(r, match).props.onPress();
  });
  await flush();
};
/** The «Tu día» card: the nearest ancestor of its title that also holds the ring and the goal buttons. */
const tuDiaWords = (r: ReactTestRenderer): string[] => {
  let node = r.root.find((n) => (n.type as unknown) === 'Text' && textOf(n) === i18n.t('diary.atAGlance'));
  while (node.parent && textsUnder(node).length < 3) node = node.parent;
  return textsUnder(node);
};

const n = (v: number) => formatNumber(v, 'es');
const kcal = (v: number) => `${n(v)} ${i18n.t('common.kcal')}`;
const LUNCH_RICE = { key: 'local:b-arroz-blanco-hervido', meal: 'lunch', date: TODAY };

/** The catalog food «Arroz blanco hervido»: 1 taza (158 g) = 205 kcal, 4.3 g protein, 44.6 g carbs, 0.5 g fat. */
async function logRiceThroughFoodScreen(date = TODAY) {
  Object.assign(mockParams, LUNCH_RICE, { date });
  const food = await mount(<FoodScreen />);
  expect(screenText(food)).toContain('Arroz blanco hervido');
  await press(food, 'Agregar a Almuerzo');
  await unmount(food);
}
async function saveProfile() {
  await useApp.getState().saveProfile(PROFILE);
}

describe('harness', () => {
  it('reads back what the repo wrote (a mis-wired database would look like an empty day)', async () => {
    const id = await addEntry({ date: TODAY, meal: 'lunch', foodKey: 'x', name: 'Prueba', brand: null, grams: 100, servingLabel: '1', quantity: 1, kcal: 10, protein: 1, carbs: 1, fat: 1 });
    expect((await getEntriesForDate(TODAY)).map((e) => e.id)).toEqual([id]);
    expect(new Date().getFullYear()).toBe(2026);
  });
});

describe('1. Log a meal → Hoy → Progreso', () => {
  it('shows the logged food in «Tu día» and the day in Progreso', async () => {
    await saveProfile();
    const goals = useApp.getState().goals!;
    await logRiceThroughFoodScreen();

    const saved = await getEntriesForDate(TODAY);
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ name: 'Arroz blanco hervido (sin aceite)', meal: 'lunch' });
    expect(saved[0].kcal).toBeCloseTo(205.4, 1);
    expect(mockRouter.dismissTo).toHaveBeenCalledWith({ pathname: '/today', params: { date: TODAY } });

    const hoy = await mount(<TodayScreen />);
    expect(hasLoadError(hoy)).toBe(false);
    expect(screenText(hoy)).toContain(i18n.t('common.today'));
    expect(screenText(hoy)).toContain(i18n.t('common.undo'));
    const card = tuDiaWords(hoy);
    expect(card).toContain(i18n.t('diary.atAGlance'));
    expect(card).toContain('205');
    expect(card).toContain(kcal(goals.kcal));
    expect(card).toContain(kcal(goals.kcal - 205));
    // The three macros, as «eaten / goal g».
    expect(card).toContain(`4 / ${Math.round(goals.protein)} g`);
    expect(card).toContain(`45 / ${Math.round(goals.carbs)} g`);
    // 0.47 g of fat rounds to 0.
    expect(card).toContain(`0 / ${Math.round(goals.fat)} g`);
    expect(card).not.toContain(i18n.t('diary.noEntriesYet'));
    // The meal appears in the list of the day, under Almuerzo.
    expect(screenText(hoy)).toContain('Arroz blanco hervido');

    const progreso = await mount(<ProgressScreen />);
    expect(hasLoadError(progreso)).toBe(false);
    const text = screenText(progreso);
    // The average of the 7-day range counts only the days with something logged: just today, so 205 kcal.
    expect(text).toContain(i18n.t('progress.avgTitle'));
    expect(text).toContain('205 kcal');
    expect(text).toContain(i18n.t('progress.avgOf', { n: 1, total: 7 }));
    expect(text).toContain('1/7');
    expect(text).not.toContain(i18n.t('progress.noData'));
    // The chart's table, one row a day: today has the 205 kcal, the others are «sin registro» (not zero).
    await press(progreso, i18n.t('progress.showTable'));
    const table = screenWords(progreso);
    const day = table.indexOf('Domingo, 29 de noviembre');
    expect(table.slice(day, day + 2)).toEqual(['Domingo, 29 de noviembre', '205 kcal']);
    expect(table[table.indexOf('Lunes, 23 de noviembre') + 1]).toBe(i18n.t('progress.noRecord'));
  });

  it('moves an already-mounted Hoy to the saved past date and Undo deletes only the new IDs', async () => {
    await saveProfile();
    const previous = '2026-11-28';
    const controlId = await addEntry({
      date: previous,
      meal: 'lunch',
      foodKey: 'control',
      name: 'Entrada control',
      brand: null,
      grams: 50,
      servingLabel: '1',
      quantity: 1,
      kcal: 50,
      protein: 2,
      carbs: 8,
      fat: 1,
    });

    const hoy = await mount(<TodayScreen />);
    expect(screenText(hoy)).not.toContain('Entrada control');

    await logRiceThroughFoodScreen(previous);
    await act(async () => hoy.update(<TodayScreen />));
    await flush();

    expect(mockRouter.dismissTo).toHaveBeenLastCalledWith({ pathname: '/today', params: { date: previous } });
    expect(screenText(hoy)).toContain(formatDateLong(previous, 'es'));
    expect(screenText(hoy)).toContain('Entrada control');
    expect(screenText(hoy)).toContain('Arroz blanco hervido');
    expect(screenText(hoy)).toContain(i18n.t('common.undo'));

    const beforeUndo = await getEntriesForDate(previous);
    const newIds = beforeUndo.filter((entry) => entry.id !== controlId).map((entry) => entry.id);
    expect(newIds).toHaveLength(1);
    expect(useApp.getState().undo?.ids).toEqual(newIds);

    await press(hoy, i18n.t('common.undo'));
    expect((await getEntriesForDate(previous)).map((entry) => entry.id)).toEqual([controlId]);
    expect(screenText(hoy)).toContain('Entrada control');
    expect(screenText(hoy)).not.toContain('Arroz blanco hervido');
  });
});

describe('2. Water', () => {
  it('+250 ml updates the total and it is still there after a fresh mount', async () => {
    await saveProfile();
    const goalMl = useApp.getState().goals!.waterMl;
    const water = (ml: number) => `${n(ml)} / ${n(goalMl)} ml`;
    const hoy = await mount(<TodayScreen />);
    expect(screenWords(hoy)).toContain(water(0));
    await press(hoy, i18n.t('diary.waterAdd'));
    expect(screenWords(hoy)).toContain(water(250));
    await press(hoy, i18n.t('diary.waterAdd'));
    expect(screenWords(hoy)).toContain(water(500));
    expect(await getWater(TODAY)).toBe(500);
    expect(hasLoadError(hoy)).toBe(false);

    // Persisted: a new mount reads it back from SQLite.
    await unmount(hoy);
    const again = await mount(<TodayScreen />);
    expect(screenWords(again)).toContain(water(500));
    expect(screenWords(again)).not.toContain(water(0));
  });
});

describe('3. Weight', () => {
  const typeWeight = async (r: ReactTestRenderer, value: string) => {
    const input = r.root.find((n) => n.props.accessibilityLabel === i18n.t('weight.logTitle') && typeof n.props.onChangeText === 'function');
    await act(async () => input.props.onChangeText(value));
  };

  it('logs a weight: Progreso shows it and the goals are recalculated for it', async () => {
    await saveProfile();
    const before = useApp.getState().goals!;
    expect(before.custom).toBe(false);

    const peso = await mount(<WeightScreen />);
    await typeWeight(peso, '76,5');
    await press(peso, i18n.t('common.save'));
    expect(await listWeights()).toEqual([{ date: TODAY, kg: 76.5 }]);
    expect(screenText(peso)).toContain('76.5 kg');

    // The profile follows the weigh-in and the goals are the ones calculateGoals gives for the new weight.
    const expected = calculateGoals({ ...PROFILE, weightKg: 76.5 }, new Date());
    const after = useApp.getState().goals!;
    expect(useApp.getState().profile?.weightKg).toBe(76.5);
    expect(after).toEqual(expected);
    expect(after.kcal).toBeLessThan(before.kcal);
    expect(await kvGet<Goals>('goals')).toEqual(expected);
    await unmount(peso);

    const progreso = await mount(<ProgressScreen />);
    expect(hasLoadError(progreso)).toBe(false);
    expect(a11yLabels(progreso).some((l) => l.includes('76.5 kg'))).toBe(true);
    expect(screenText(progreso)).not.toContain(i18n.t('progress.noData'));
    // Hoy: the goal of the summary card is the new one.
    const hoy = await mount(<TodayScreen />);
    expect(tuDiaWords(hoy)).toContain(kcal(after.kcal));
  });

  it('QA encargo 51: a second weight on the first day keeps «Inicio»; the change is measured from it', async () => {
    await saveProfile();
    // The welcome saves the first weigh-in of the day (onboarding.tsx finish).
    await setWeight(TODAY, 80);
    const peso = await mount(<WeightScreen />);
    await typeWeight(peso, '79');
    await press(peso, i18n.t('common.save'));
    expect(await listWeights()).toEqual([{ date: TODAY, kg: 79 }]);
    expect(await kvGet('weightStart')).toEqual({ date: TODAY, kg: 80 });
    const stats = screenWords(peso);
    expect(stats[stats.indexOf(i18n.t('weight.start')) - 1]).toBe('80 kg');
    expect(stats[stats.indexOf(i18n.t('weight.current')) - 1]).toBe('79 kg');
    expect(stats[stats.indexOf(i18n.t('weight.change')) - 1]).toBe('−1 kg');

    // A third weight the same day still measures from the first one, also after a fresh mount.
    await typeWeight(peso, '78,5');
    await press(peso, i18n.t('common.save'));
    await unmount(peso);
    const again = await mount(<WeightScreen />);
    const later = screenWords(again);
    expect(later[later.indexOf(i18n.t('weight.start')) - 1]).toBe('80 kg');
    expect(later[later.indexOf(i18n.t('weight.change')) - 1]).toBe('−1.5 kg');
  });

  it('QA encargo 51: 9999 lb is not silently refused; the range is written and said, and nothing is saved', async () => {
    await useApp.getState().saveProfile({ ...PROFILE, units: 'imperial' });
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
    const peso = await mount(<WeightScreen />);
    await typeWeight(peso, '9999');
    const message = i18n.t('weight.invalid', { min: '66', max: '661', unit: 'lb' });
    // Written under the field as soon as it is out of range, and the button stays pressable.
    expect(screenText(peso)).toContain(message);
    await press(peso, i18n.t('common.save'));
    expect(announce).toHaveBeenCalledWith(message);
    expect(await listWeights()).toEqual([]);
    // Fixed: the message goes and the weight is saved.
    await typeWeight(peso, '170');
    expect(screenText(peso)).not.toContain(message);
    await press(peso, i18n.t('common.save'));
    expect((await listWeights()).map((w) => w.date)).toEqual([TODAY]);
  });

  it('hand-edited goals stay when a weight is logged', async () => {
    await saveProfile();
    const custom: Goals = { ...useApp.getState().goals!, kcal: 1800, custom: true };
    await useApp.getState().saveGoals(custom);
    const peso = await mount(<WeightScreen />);
    await typeWeight(peso, '76.5');
    await press(peso, i18n.t('common.save'));
    expect(useApp.getState().profile?.weightKg).toBe(76.5);
    expect(useApp.getState().goals).toEqual(custom);
  });
});

describe('4. «Sin números» (hideNumbers)', () => {
  it('Hoy shows the meals ring in words and no calories or macros', async () => {
    await saveProfile();
    await logRiceThroughFoodScreen();
    const withNumbers = await mount(<TodayScreen />);
    expect(tuDiaWords(withNumbers)).toContain('205');
    await unmount(withNumbers);

    await useApp.getState().setHideNumbers(true);
    expect(await kvGet('hideNumbers')).toBe(true);
    const hoy = await mount(<TodayScreen />);
    expect(hasLoadError(hoy)).toBe(false);
    const card = tuDiaWords(hoy);
    expect(card).toContain(i18n.t('noNumbers.meals', { count: 1 }));
    expect(card).toContain(i18n.t('noNumbers.hint'));
    expect(card.join(' ')).not.toMatch(/205|kcal|\d+ \/ \d+ g/);
    // The ring's accessible name is the words, not the figures.
    expect(a11yLabels(hoy)).toContain(`${i18n.t('noNumbers.meals', { count: 1 })}. ${i18n.t('noNumbers.hint')}`);
    // The balance card and the summary lines are gone from the whole screen.
    const text = screenText(hoy);
    expect(text).not.toContain('205');
        expect(text).not.toMatch(/\d+ \/ \d+ g/);
    // The water card keeps its own numbers: it is not food.
    expect(screenWords(hoy)).toContain(`0 / ${n(useApp.getState().goals!.waterMl)} ml`);
  });

  it('with nothing logged, it says so in words', async () => {
    await saveProfile();
    await useApp.getState().setHideNumbers(true);
    const hoy = await mount(<TodayScreen />);
    expect(tuDiaWords(hoy)).toContain(i18n.t('noNumbers.empty'));
  });
});

describe('5. Appearance setting', () => {
  function Probe() {
    return <Text testID="scheme">{useScheme()}</Text>;
  }
  const scheme = (r: ReactTestRenderer) => r.root.findByProps({ testID: 'scheme' }).props.children as string;

  it('choosing Oscuro makes useScheme dark while the system is light', async () => {
    const r = await mount(
      <View>
        <Probe />
        <SettingsScreen />
      </View>,
    );
    expect(Appearance.getColorScheme()).toBe('light');
    expect(scheme(r)).toBe('light');
    await press(r, i18n.t('settings.appearanceDark'));
    expect(useApp.getState().appearance).toBe('dark');
    expect(await kvGet('appearance')).toBe('dark');
    expect(scheme(r)).toBe('dark');
    expect(Appearance.getColorScheme()).toBe('light');

    // Back to «Sistema»: it follows the (light) phone again.
    await press(r, i18n.t('settings.appearanceSystem'));
    expect(scheme(r)).toBe('light');
  });
});

describe('5. Ajustes › «Permisos» (QA encargo 51)', () => {
  it('no longer opens the privacy page with no permission in it: it says which permissions and opens the phone settings', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue(undefined);
    const r = await mount(<SettingsScreen />);
    await press(r, i18n.t('editorial.settingsPermissions'));
    expect(mockRouter.push).not.toHaveBeenCalledWith('/privacy-info');
    expect(alert).toHaveBeenCalledTimes(1);
    const [title, body, buttons] = alert.mock.calls[0] as [string, string, AlertButton[]];
    expect(title).toBe(i18n.t('editorial.settingsPermissions'));
    expect(body).toBe(i18n.t('editorial.permissionsBody'));
    expect(buttons.map((b) => b.text)).toEqual([i18n.t('common.close'), i18n.t('settings.privacyInfo'), i18n.t('editorial.permissionsOpen')]);
    act(() => buttons[2].onPress?.());
    expect(openSettings).toHaveBeenCalledTimes(1);
    act(() => buttons[1].onPress?.());
    expect(mockRouter.push).toHaveBeenCalledWith('/privacy-info');
  });
});

describe('5. Suplementos from Hoy (audit point 43)', () => {
  it('today\'s «Tu día» ends with a discreet row that opens Suplementos', async () => {
    await saveProfile();
    const hoy = await mount(<TodayScreen />);
    const label = `${i18n.t('supplements.title')}. ${i18n.t('supplements.entryHint')}`;
    expect(a11yLabels(hoy)).toContain(label);
    const row = hoy.root.findAll((n) => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];
    act(() => row.props.onPress());
    expect(mockRouter.push).toHaveBeenCalledWith('/supplements');
  });
});
