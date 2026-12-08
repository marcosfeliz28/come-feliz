/*
 * Point 70: logging several foods of one meal in a row. «Agregar» on a food opened from the search goes back to that search (no
 * jump to Hoy), which confirms what was added and offers «Añadir otro a Desayuno» and «Listo»; «Listo» opens Hoy on that day
 * with one Deshacer for everything added. Real SQLite (src/testSupport/sqliteDb.ts), real repo and stores; only the router,
 * insets, icons and the color scheme are replaced. Points 77 (meal picker) and 85 (remaining from rounded numbers) too.
 */
import { Appearance } from 'react-native';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import AddScreen from '../../app/add';
import FoodScreen from '../../app/food';
import PlateScreen from '../../app/plate';
import { getEntriesForDate } from '../../db/repo';
import i18n from '../../i18n';
import { remainingOf } from '../../lib/tuDia';
import { useAddSession } from '../../store/addSession';
import { useApp } from '../../store/app';
import { usePlateDraft } from '../../store/plateDraft';
import { closeTestDb, openTestDb } from '../../testSupport/sqliteDb';

jest.setTimeout(30000);
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));

const TODAY = '2026-12-07';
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
const initialApp = useApp.getState();
const mounted: ReactTestRenderer[] = [];

beforeEach(async () => {
  // 7:30 in the morning: breakfast time.
  jest.useFakeTimers({
    now: new Date(2026, 11, 7, 7, 30, 0),
    doNotFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'setImmediate', 'clearImmediate', 'queueMicrotask', 'nextTick', 'requestAnimationFrame', 'cancelAnimationFrame', 'requestIdleCallback', 'cancelIdleCallback', 'performance', 'hrtime'],
  });
  jest.spyOn(Appearance, 'getColorScheme').mockReturnValue('light');
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  globalThis.fetch = jest.fn(() => Promise.reject(new Error('no network in tests'))) as unknown as typeof fetch;
  for (const k of Object.keys(mockParams)) delete mockParams[k];
  Object.values(mockRouter).forEach((f) => f.mockClear?.());
  await openTestDb();
  await i18n.changeLanguage('es');
  useApp.setState(initialApp, true);
  useAddSession.setState({ added: [], nonce: 0 });
});
afterEach(async () => {
  await act(async () => mounted.splice(0).forEach((r) => r.unmount()));
  closeTestDb();
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
async function mount(el: React.ReactElement) {
  let r!: ReactTestRenderer;
  await act(async () => { r = create(el); });
  mounted.push(r);
  await flush();
  return r;
}
async function unmount(r: ReactTestRenderer) {
  await act(async () => r.unmount());
  mounted.splice(mounted.indexOf(r), 1);
}
const textOf = (node: ReactTestInstance | string): string => (typeof node === 'string' ? node : node.children.map((c) => textOf(c)).join(''));
const textsUnder = (node: ReactTestInstance): string[] =>
  (node.type as unknown) === 'Text' ? [textOf(node)] : node.children.flatMap((c) => (typeof c === 'string' ? [] : textsUnder(c)));
const screenText = (r: ReactTestRenderer) => textsUnder(r.root).join(' | ');
const pressables = (r: ReactTestRenderer, match: string) =>
  r.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.disabled !== true && (n.props.accessibilityLabel === match || textsUnder(n).includes(match)));
const press = async (r: ReactTestRenderer, match: string) => {
  const found = pressables(r, match);
  if (found.length === 0) throw new Error(`no pressable «${match}»`);
  await act(async () => { found[0].props.onPress(); });
  await flush();
};

/** «Agregar» on a catalog food opened from the search for breakfast. */
async function addFromSearch(key: string) {
  for (const k of Object.keys(mockParams)) delete mockParams[k];
  Object.assign(mockParams, { key, meal: 'breakfast', date: TODAY, mode: 'log', from: 'add' });
  const food = await mount(<FoodScreen />);
  await press(food, 'Agregar a Desayuno');
  await unmount(food);
}

describe('point 70: after «Agregar», the search of the same meal stays open', () => {
  it('three foods, then «Listo»: one Deshacer on Hoy for the three, on the right day', async () => {
    for (const k of Object.keys(mockParams)) delete mockParams[k];
    Object.assign(mockParams, { meal: 'breakfast', date: TODAY });
    const add = await mount(<AddScreen />);
    // Nothing added yet: no confirmation.
    expect(pressables(add, i18n.t('add.sessionDoneA11y'))).toHaveLength(0);
    // A result of the search opens the food for this meal, marked as coming from the search.
    const search = add.root.find((n) => n.props.accessibilityLabel === i18n.t('add.searchPlaceholder') && typeof n.props.onChangeText === 'function');
    await act(async () => search.props.onChangeText('arroz blanco hervido'));
    await flush();
    const row = add.root.findAll((n) => typeof n.props.onPress === 'function' && textsUnder(n).some((w) => w.startsWith('Arroz blanco hervido')))[0];
    await act(async () => row.props.onPress());
    expect(mockRouter.push).toHaveBeenCalledWith({ pathname: '/food', params: expect.objectContaining({ meal: 'breakfast', date: TODAY, mode: 'log', from: 'add' }) });

    await addFromSearch('local:b-arroz-blanco-hervido');
    // Back to the search, never to Hoy, and nothing offered on Hoy yet.
    expect(mockRouter.back).toHaveBeenCalledTimes(1);
    expect(mockRouter.dismissTo).not.toHaveBeenCalled();
    expect(useApp.getState().undo).toBeNull();
    await flush();
    expect(screenText(add)).toContain('1 taza de Arroz blanco hervido (sin aceite) quedó en Desayuno');
    expect(pressables(add, i18n.t('add.addAnotherA11y', { meal: 'Desayuno' })).length).toBeGreaterThan(0);

    await addFromSearch('local:b-arroz-blanco-hervido');
    await addFromSearch('local:b-arroz-blanco-hervido');
    await flush();
    expect(screenText(add)).toContain(i18n.t('add.sessionCount', { count: 3 }));
    const saved = await getEntriesForDate(TODAY);
    expect(saved).toHaveLength(3);
    expect(saved.every((e) => e.meal === 'breakfast')).toBe(true);

    await press(add, i18n.t('add.sessionDoneA11y'));
    expect(mockRouter.dismissTo).toHaveBeenCalledWith({ pathname: '/today', params: { date: TODAY } });
    expect(useApp.getState().undo).toEqual({ message: '3 alimentos quedaron en Desayuno', ids: saved.map((e) => e.id) });
    expect(useAddSession.getState().added).toEqual([]);
  });

  it('«Deshacer» on the confirmation removes only the food just added', async () => {
    Object.assign(mockParams, { meal: 'breakfast', date: TODAY });
    const add = await mount(<AddScreen />);
    await addFromSearch('local:b-arroz-blanco-hervido');
    await addFromSearch('local:b-arroz-blanco-hervido');
    await flush();
    const [first] = await getEntriesForDate(TODAY);
    // The confirmation names the portion of the entry that «Deshacer» removes (L2-02).
    expect(screenText(add)).toContain('1 taza de Arroz blanco hervido (sin aceite) quedó en Desayuno');
    await press(add, i18n.t('common.undo'));
    expect((await getEntriesForDate(TODAY)).map((e) => e.id)).toEqual([first.id]);
    expect(useAddSession.getState().added.map((f) => f.id)).toEqual([first.id]);
  });

  it('logging for another day: the header and the confirmation say which day, and «Deshacer» acts on that day (L2-01)', async () => {
    const SUNDAY = '2026-12-06';
    Object.assign(mockParams, { meal: 'breakfast', date: SUNDAY });
    const add = await mount(<AddScreen />);
    expect(screenText(add)).toContain('Para el domingo 6 de diciembre');
    for (const k of Object.keys(mockParams)) delete mockParams[k];
    Object.assign(mockParams, { key: 'local:b-arroz-blanco-hervido', meal: 'breakfast', date: SUNDAY, mode: 'log', from: 'add' });
    const food = await mount(<FoodScreen />);
    await press(food, 'Agregar a Desayuno');
    await unmount(food);
    await flush();
    const confirmation = screenText(add);
    expect(confirmation).toContain('1 taza de Arroz blanco hervido (sin aceite) quedó en Desayuno');
    expect(confirmation.match(/Para el domingo 6 de diciembre/g)).toHaveLength(2);
    expect(await getEntriesForDate(SUNDAY)).toHaveLength(1);
    expect(await getEntriesForDate(TODAY)).toHaveLength(0);
    await press(add, i18n.t('common.undo'));
    expect(await getEntriesForDate(SUNDAY)).toHaveLength(0);
  });

  it('logging for today says no day (L2-01)', async () => {
    Object.assign(mockParams, { meal: 'breakfast', date: TODAY });
    const add = await mount(<AddScreen />);
    await addFromSearch('local:b-arroz-blanco-hervido');
    await flush();
    expect(screenText(add)).not.toContain('Para el ');
  });

  it('the day total sits in the scrolling header, follows adds and «Deshacer», and hides with «Ocultar números» (L2-03)', async () => {
    useApp.setState({ goals: { kcal: 2000, protein: 150, carbs: 120, fat: 60, waterMl: 2000, custom: false } });
    Object.assign(mockParams, { meal: 'breakfast', date: TODAY });
    const add = await mount(<AddScreen />);
    const line = () => add.root.findAll((n) => n.props.testID === 'add-day-total' && (n.type as unknown) === 'Text');
    const header = add.root.find((n) => n.props.testID === 'add-list-header');
    expect(header.findAll((n) => n.props.testID === 'add-day-total' && (n.type as unknown) === 'Text')).toHaveLength(1);
    expect(textOf(line()[0])).toBe('Llevas 0 kcal · te quedan 2,000');
    await addFromSearch('local:b-arroz-blanco-hervido');
    await flush();
    const [entry] = await getEntriesForDate(TODAY);
    const eaten = Math.round(entry.kcal);
    expect(textOf(line()[0])).toBe(`Llevas ${eaten} kcal · te quedan ${(2000 - eaten).toLocaleString('en-US')}`);
    await press(add, i18n.t('common.undo'));
    expect(textOf(line()[0])).toBe('Llevas 0 kcal · te quedan 2,000');
    // Above the goal: neutral words.
    useApp.setState({ goals: { kcal: 100, protein: 10, carbs: 10, fat: 5, waterMl: 2000, custom: false } });
    await addFromSearch('local:b-arroz-blanco-hervido');
    await flush();
    expect(textOf(line()[0])).toBe(`Llevas ${eaten} kcal · te pasaste por ${eaten - 100}`);
    await act(async () => useApp.setState({ hideNumbers: true }));
    expect(line()).toHaveLength(0);
  });

  it('the day total is the chosen day\'s, and only while logging to the diary (L2-03)', async () => {
    // Something logged today; the search opened for Sunday counts only Sunday.
    Object.assign(mockParams, { meal: 'breakfast', date: TODAY });
    const add = await mount(<AddScreen />);
    await addFromSearch('local:b-arroz-blanco-hervido');
    await unmount(add);
    for (const k of Object.keys(mockParams)) delete mockParams[k];
    Object.assign(mockParams, { meal: 'breakfast', date: '2026-12-06' });
    const other = await mount(<AddScreen />);
    const lineOf = (r: ReactTestRenderer) => r.root.findAll((n) => n.props.testID === 'add-day-total' && (n.type as unknown) === 'Text');
    expect(textOf(lineOf(other)[0])).toMatch(/^Llevas 0 kcal/);
    await unmount(other);
    Object.assign(mockParams, { mode: 'recipe' });
    const recipe = await mount(<AddScreen />);
    expect(lineOf(recipe)).toHaveLength(0);
  });

  it('a food opened from anywhere else still returns to Hoy with its own Deshacer', async () => {
    Object.assign(mockParams, { key: 'local:b-arroz-blanco-hervido', meal: 'lunch', date: TODAY });
    const food = await mount(<FoodScreen />);
    await press(food, 'Agregar a Almuerzo');
    expect(mockRouter.dismissTo).toHaveBeenCalledWith({ pathname: '/today', params: { date: TODAY } });
    expect(mockRouter.back).not.toHaveBeenCalled();
    expect(useApp.getState().undo?.ids).toHaveLength(1);
    expect(useApp.getState().undo?.message).toBe('1 taza de Arroz blanco hervido (sin aceite) quedó en Almuerzo');
    expect(useAddSession.getState().added).toEqual([]);
  });

  it('a «Comparar» search opened on top does not end the visit', async () => {
    Object.assign(mockParams, { meal: 'breakfast', date: TODAY });
    await mount(<AddScreen />);
    await addFromSearch('local:b-arroz-blanco-hervido');
    Object.assign(mockParams, { mode: 'compare', a: 'local:b-arroz-blanco-hervido' });
    const compare = await mount(<AddScreen />);
    await unmount(compare);
    expect(useAddSession.getState().added).toHaveLength(1);
  });

  it('leaving the search forgets the confirmation (the entries stay)', async () => {
    Object.assign(mockParams, { meal: 'breakfast', date: TODAY });
    const add = await mount(<AddScreen />);
    await addFromSearch('local:b-arroz-blanco-hervido');
    await unmount(add);
    expect(useAddSession.getState().added).toEqual([]);
    expect(await getEntriesForDate(TODAY)).toHaveLength(1);
  });
});

describe('point 77: the meal can be chosen in the search and in «Arma tu plato»', () => {
  it('the search starts with the meal of this time of day and the food opens in the chosen one', async () => {
    Object.assign(mockParams, { date: TODAY });
    const add = await mount(<AddScreen />);
    expect(screenText(add)).toContain('Añadir a Desayuno');
    await press(add, 'Cena');
    expect(screenText(add)).toContain('Añadir a Cena');
    await press(add, i18n.t('plateBuilder.start'));
    expect(usePlateDraft.getState().meal).toBe('dinner');
  });

  it('the plate can move to another meal before saving', async () => {
    usePlateDraft.getState().start('breakfast', TODAY);
    const plate = await mount(<PlateScreen />);
    await press(plate, 'Almuerzo');
    expect(usePlateDraft.getState().meal).toBe('lunch');
    expect(screenText(plate)).toContain(i18n.t('plateBuilder.title', { meal: 'Almuerzo' }));
  });
});

describe('point 85: what is left is the goal minus what was eaten, as shown', () => {
  it('357 eaten of 1,410 leaves 1,053, not 1,054', () => {
    expect(remainingOf(1410, 356.5)).toEqual({ kind: 'left', amount: 1053 });
    expect(remainingOf(1410, 1411.4)).toEqual({ kind: 'above', amount: 1 });
  });
});
