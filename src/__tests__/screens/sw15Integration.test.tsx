import type { ReactElement } from 'react';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import TrainingScreen from '../../app/(tabs)/training';
import RecordsCompareScreen from '../../app/records-compare';
import WorkoutAgenda from '../../app/workout-agenda';
import WorkoutTools from '../../app/workout-tools';
import WorkoutScreen from '../../app/workout';
import WorkoutExerciseScreen from '../../app/workout-exercise';
import WorkoutLibraryScreen from '../../app/workout-library';
import WorkoutMapScreen from '../../app/workout-map';
import { Atlas3D } from '../../components/Atlas3D';
import { ZoneDetailScreen } from '../../components/zoneDetailEditorial';
import i18n from '../../i18n';
import { DIRECT_TAB_ROUTES, MORE_TAB_ROUTES } from '../../lib/bottomTabs';
import { ownExercise, ownExercises } from '../../lib/ownExercises';
import { useApp } from '../../store/app';

const mockParams: Record<string, string> = {};
const mockRouter = {
  push: jest.fn(), back: jest.fn(), replace: jest.fn(), navigate: jest.fn(), setParams: jest.fn(),
  dismissTo: jest.fn(), canGoBack: () => true,
};
const mockFavoriteValues = new Map<string, unknown>();
jest.mock('expo-router', () => {
  const R = jest.requireActual<typeof import('react')>('react');
  return {
    get router() { return mockRouter; },
    useRouter: () => mockRouter,
    Redirect: ({ href }: { href: string }) => R.createElement('Redirect', { href }),
    Stack: { Screen: () => null },
    Link: ({ children }: { children: ReactElement }) => children,
    useLocalSearchParams: () => mockParams,
    useGlobalSearchParams: () => mockParams,
    useFocusEffect: (cb: () => void) => R.useEffect(cb, [cb]),
    useNavigation: () => ({ addListener: () => () => undefined }),
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 24, bottom: 24, left: 0, right: 0 }) }));
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-video', () => ({ useVideoPlayer: () => ({}), VideoView: () => null }));
jest.mock('@expo/vector-icons', () => {
  const R = jest.requireActual<typeof import('react')>('react');
  const icon = () => R.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
jest.mock('../../data/exercises.json', () => ({ exercises: [] }));
jest.mock('../../lib/accountState', () => ({
  getActiveAppUserId: async () => 'qa-sw15',
  getLinkedAccount: jest.fn(async () => null),
  subscribeLinkedAccount: jest.fn(() => () => undefined),
}));
jest.mock('../../lib/routineStore', () => ({ readRoutines: jest.fn(async () => []) }));
jest.mock('../../db/repo', () => {
  const methods = new Map();
  return new Proxy({
    kvGet: jest.fn(async (key: string) => mockFavoriteValues.get(key)),
    kvSet: jest.fn(async (key: string, value: unknown) => { mockFavoriteValues.set(key, value); }),
  }, {
    get(target, name: string) {
      if (typeof name !== 'string' || name === '__esModule' || name === 'then') return undefined;
      if (Object.prototype.hasOwnProperty.call(target, name)) return target[name as keyof typeof target];
      if (!methods.has(name)) methods.set(name, jest.fn(async () => []));
      return methods.get(name);
    },
  });
});
jest.mock('../../components/SetLog', () => ({ SetLog: () => null }));
jest.mock('../../components/Atlas3D', () => ({ Atlas3D: () => null }));

const squat = 'squat';
const deadlift = 'peso-muerto-rumano-con-mancuernas';

const visibleText = (node: ReactTestInstance | string): string =>
  typeof node === 'string' ? node : node.children.map(visibleText).join('');

let screen: ReactTestRenderer | undefined;
const view = () => screen!.root;
const screenText = () => view().findAll(n => (n.type as unknown) === 'Text').map(visibleText).join('\n');

async function mount(component: ReactElement) {
  if (screen) await act(async () => screen?.unmount());
  await act(async () => { screen = create(component); });
}

function control(label: string | RegExp) {
  const accepts = (name: string) => typeof label === 'string' ? name === label : label.test(name);
  const enabled = view().findAll(node => typeof node.props.onPress === 'function' && !node.props.disabled);
  const node = enabled.find(el => accepts(el.props.accessibilityLabel ?? '')) ??
    enabled.filter(el => accepts(visibleText(el))).at(-1);
  if (!node) throw new Error('No enabled control: ' + String(label));
  return node;
}

async function press(label: string | RegExp) {
  await act(async () => { await control(label).props.onPress(); });
}

function lastDetailRoute() {
  expect(mockRouter.push).toHaveBeenCalled();
  const call = mockRouter.push.mock.lastCall![0];
  expect(call).toEqual(expect.objectContaining({ pathname: '/workout-exercise', params: expect.objectContaining({ id: expect.any(String), exerciseIds: expect.any(String) }) }));
  expect(ownExercise(call.params.id)).toBeDefined();
  const ids = call.params.exerciseIds.split(',');
  expect(ids).toContain(call.params.id);
  expect(ids.every((id: string) => ownExercise(id))).toBe(true);
  return call.params;
}

beforeEach(async () => {
  jest.clearAllMocks();
  mockFavoriteValues.clear();
  for (const key of Object.keys(mockParams)) delete mockParams[key];
  useApp.setState({ mode: 'simple', profile: { sex: 'male', birthYear: 1990, heightCm: 175, weightKg: 80, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric' } });
  await i18n.changeLanguage('es');
});
afterEach(async () => {
  if (screen) await act(async () => screen?.unmount());
  screen = undefined;
});

describe('SW-15 A · Explorar entrenamiento con datos de tienda', () => {
  it('Entrenar abre la lista y el mapa propios sin reconfigurar 5 + Más ni Registrar', async () => {
    await mount(<TrainingScreen />);
    await press('Ejercicios');
    expect(mockRouter.push).toHaveBeenLastCalledWith('/workout-library');
    await press('Mapa corporal');
    expect(mockRouter.push).toHaveBeenLastCalledWith('/workout-map');
    expect(DIRECT_TAB_ROUTES).toEqual(['index', 'training', 'log', 'plans', 'coach']);
    expect(MORE_TAB_ROUTES).toEqual(['progress', 'settings']);
    expect(i18n.t('tabs.log')).toBe('Registrar');
  });

  it('SW-1 entra al mismo mapa HD desde Entrenar sin desactivar la selección del atlas 3D existente', async () => {
    await mount(<WorkoutScreen />);
    await press('Mapa muscular HD (2D)');
    expect(mockRouter.push).toHaveBeenLastCalledWith({ pathname: '/workout-map', params: { side: 'front' } });

    await press(i18n.t('workout.viewByMuscle'));
    const atlas = view().findByType(Atlas3D);
    expect(atlas.props.side).toBe('front');
    await act(async () => { atlas.props.onSelect('quads'); });
    expect(view().findByType(ZoneDetailScreen).props.zone).toBe('quads');
    await press(i18n.t('common.back'));
    await press(i18n.t('workout.side.back'));
    expect(view().findByType(Atlas3D).props.side).toBe('back');
    expect(view().findByType(Atlas3D).props.selected).not.toBe('quads');

    await act(async () => { await i18n.changeLanguage('en'); });
    await press('HD muscle map (2D)');
    expect(mockRouter.push).toHaveBeenLastCalledWith({ pathname: '/workout-map', params: { side: 'back' } });
  });

  it('la lista abre la ficha propia con su contexto aunque RepDB se sustituya por el catálogo vacío', async () => {
    await mount(<WorkoutLibraryScreen />);
    await press('Abrir ficha de ' + ownExercise(squat)!.name.es);
    const params = lastDetailRoute();
    expect(params.id).toBe(squat);
    expect(screenText()).not.toMatch(/RepDB free tier|Exercise data by RepDB/);
    Object.assign(mockParams, params);
    await mount(<WorkoutExerciseScreen />);
    expect(screenText()).toContain(ownExercise(squat)!.name.es);
    // Mounting a detail must not replace the screen from which it was opened.
    expect(mockRouter.replace).not.toHaveBeenCalled();
  });

  it('el mapa cambia lado e idioma y pasa a la ficha solo IDs propios de la zona elegida', async () => {
    await mount(<WorkoutMapScreen />);
    await press('Espalda');
    expect(control('Trapecio')).toBeDefined();
    await press('Frente');
    await press('Pectoral');
    const exerciseControl = view().findAll(node => typeof node.props.onPress === 'function' && !node.props.disabled)
      .find(node => typeof node.props.accessibilityLabel === 'string' &&
        node.props.accessibilityLabel !== 'Pectoral' && ownExerciseLabel(node.props.accessibilityLabel));
    expect(exerciseControl).toBeDefined();
    await act(async () => { await exerciseControl!.props.onPress(); });
    const params = lastDetailRoute();
    expect(params).toMatchObject({ context: 'map', side: 'front', zone: 'pectoral' });
    await act(async () => { await i18n.changeLanguage('en'); });
    expect(control('Back')).toBeDefined();
    expect(screenText()).toContain('Body map');
    expect(screenText()).toMatch(/Related exercises[^\n]*Chest|Related exercises[^\n]*Pectorals?/i);
    await press('Back');
    expect(mockRouter.back).toHaveBeenCalledTimes(1);
  });

  it('el Sóleo elegido de frente redirige a Espalda y conserva la zona exacta', async () => {
    await mount(<WorkoutMapScreen />);
    await press('Sóleo');
    expect(control('Trapecio')).toBeDefined();
    expect(screenText()).toMatch(/Ejercicios relacionados[^\n]*Sóleo/);
    const result = view().findAll(node => typeof node.props.onPress === 'function' && !node.props.disabled)
      .find(node => typeof node.props.accessibilityLabel === 'string' && ownExerciseLabel(node.props.accessibilityLabel));
    expect(result).toBeDefined();
    await act(async () => { await result!.props.onPress(); });
    expect(lastDetailRoute()).toMatchObject({ context: 'map', side: 'back', zone: 'soleo' });
  });

  it('la ficha recorre el orden de origen y conserva los parámetros del mapa, sin suplantar Registrar', async () => {
    Object.assign(mockParams, { id: squat, exerciseIds: squat + ',' + deadlift, source: 'free', context: 'map', side: 'front', zone: 'cuadriceps', discipline: 'strength' });
    await mount(<WorkoutExerciseScreen />);
    expect(control('Registrar')).toBeDefined();
    await press('Ejercicio siguiente');
    const route = mockRouter.replace.mock.lastCall?.[0];
    expect(mockRouter.push).not.toHaveBeenCalled();
    expect(route).toEqual(expect.objectContaining({ pathname: '/workout-exercise', params: expect.objectContaining({ id: deadlift, exerciseIds: squat + ',' + deadlift, context: 'map', side: 'front', zone: 'cuadriceps', discipline: 'strength' }) }));
    await act(async () => { await i18n.changeLanguage('en'); });
    expect(control('Log')).toBeDefined();
    expect(control('Add to favorites')).toBeDefined();
    await press('View body map');
    expect(mockRouter.navigate).toHaveBeenLastCalledWith({ pathname: '/workout-map', params: { side: 'front', zone: 'cuadriceps', discipline: 'strength' } });
  });

  it('busca sin coincidencias y ofrece un vacío propio de favoritos', async () => {
    await mount(<WorkoutLibraryScreen />);
    const field = view().findAll(node => node.props.accessibilityLabel === 'Nombre del ejercicio o músculo' &&
      typeof node.props.onChangeText === 'function').at(-1);
    expect(field).toBeDefined();
    await act(async () => { field!.props.onChangeText('zzz ninguna coincidencia 1823'); });
    expect(screenText()).toContain('No hay ejercicios que coincidan con esta búsqueda.');
    await press('Favoritos');
    expect(screenText()).toContain('Aún no hay favoritos.');
  });

  it('guarda y recupera favorito del ejercicio propio, sin escribir registros de entrenamiento', async () => {
    Object.assign(mockParams, { id: squat });
    await mount(<WorkoutExerciseScreen />);
    await press('Añadir a favoritos');
    expect(control('Quitar de favoritos')).toBeDefined();
    expect([...mockFavoriteValues.values()]).toContainEqual([squat]);
    await mount(<WorkoutExerciseScreen />);
    expect(control('Quitar de favoritos')).toBeDefined();
    await press('Quitar de favoritos');
    expect([...mockFavoriteValues.values()]).toEqual([[]]);
  });

  it('muestra dos poses reales de sentadilla al abrir su alias y dos del peso muerto con barra', async () => {
    Object.assign(mockParams, { id: 'sentadilla-al-aire' });
    await mount(<WorkoutExerciseScreen />);
    expect(view().findAll(node => node.props.accessibilityLabel === 'Sentadilla al aire, inicio: de pie con ambos pies apoyados.').length).toBeGreaterThan(0);
    expect(view().findAll(node => node.props.accessibilityLabel === 'Sentadilla al aire, fin de la bajada: caderas y rodillas flexionadas.').length).toBeGreaterThan(0);
    expect(screenText()).not.toContain('Imagen no disponible');

    Object.assign(mockParams, { id: 'peso-muerto-con-barra' });
    await mount(<WorkoutExerciseScreen />);
    expect(view().findAll(node => node.props.accessibilityLabel === 'Peso muerto con barra, inicio: barra en el suelo, sujeta con ambas manos.').length).toBeGreaterThan(0);
    expect(view().findAll(node => node.props.accessibilityLabel === 'Peso muerto con barra, fin de la subida: de pie con la barra junto a los muslos.').length).toBeGreaterThan(0);
    expect(screenText()).not.toContain('Imagen no disponible');
    await act(async () => { await i18n.changeLanguage('en'); });
    expect(view().findAll(node => node.props.accessibilityLabel === 'Barbell deadlift, start: the bar rests on the floor and is gripped with both hands.').length).toBeGreaterThan(0);
  });

  it('si falla la foto inicial, conserva la final y marca solo la inicial como no disponible', async () => {
    Object.assign(mockParams, { id: squat });
    await mount(<WorkoutExerciseScreen />);
    const startAlt = 'Sentadilla al aire, inicio: de pie con ambos pies apoyados.';
    const endAlt = 'Sentadilla al aire, fin de la bajada: caderas y rodillas flexionadas.';
    const initial = view().findAll(node => node.props.accessibilityLabel === startAlt && typeof node.props.onError === 'function').at(-1);
    expect(initial).toBeDefined();
    await act(async () => { initial!.props.onError({ nativeEvent: { error: 'fixture disappeared' } }); });
    expect(screenText()).toContain('Imagen no disponible');
    expect(view().findAll(node => node.props.accessibilityLabel === startAlt)).toHaveLength(0);
    expect(view().findAll(node => node.props.accessibilityLabel === endAlt).length).toBeGreaterThan(0);
  });

  it('rechaza ID desconocido y mantiene las dos poses del rumano no aprobado como ausentes', async () => {
    Object.assign(mockParams, { id: 'sw15-qa-no-existe' });
    await mount(<WorkoutExerciseScreen />);
    expect(screenText()).toContain(i18n.t('workout.notFound'));
    Object.assign(mockParams, { id: 'peso-muerto-rumano-con-mancuernas' });
    await mount(<WorkoutExerciseScreen />);
    expect(screenText().match(/Imagen no disponible/g)).toHaveLength(2);
    expect(view().findAll(node => typeof node.props.onError === 'function' && /Sentadilla al aire|Peso muerto con barra/.test(String(node.props.accessibilityLabel)))).toHaveLength(0);
    expect(screenText()).not.toMatch(/RepDB free tier|Exercise data by RepDB/);
    await act(async () => { await i18n.changeLanguage('en'); });
    expect(screenText().match(/Image unavailable/g)).toHaveLength(2);
  });
});

function ownExerciseLabel(label: string) {
  // Own IDs and localized names come from the actual fixture catalog; fixtures are not created here.
  const rows = ownExercises();
  return rows.some(entry => label.includes(entry.name.es));
}

describe('Rutas exclusivas de Entrenar avanzado', () => {
  it.each([
    ['Agenda', WorkoutAgenda],
    ['Comparar', RecordsCompareScreen],
    ['Herramientas', WorkoutTools],
  ] as const)('%s redirige a Entrenar en Sencillo y abre en Avanzado', async (_name, Route) => {
    await mount(<Route />);
    const redirects = () => view().findAll(n => (n.type as unknown) === 'Redirect');
    expect(redirects()).toHaveLength(1);
    expect(redirects()[0].props.href).toBe('/training');
    await act(async () => { useApp.setState({ mode: 'advanced' }); });
    expect(redirects()).toHaveLength(0);
    expect(screenText()).not.toBe('');
  });
});
