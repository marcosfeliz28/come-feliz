import type { ReactElement } from 'react';
import { Platform, View } from 'react-native';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import TrainingScreen from '../../app/(tabs)/training';
import RoutinesScreen from '../../app/routines';
import RecordsScreen from '../../app/records';
import RecordsCompareScreen from '../../app/records-compare';
import WorkoutAgenda from '../../app/workout-agenda';
import WorkoutTools from '../../app/workout-tools';
import WorkoutScreen from '../../app/workout';
import WorkoutExerciseScreen from '../../app/workout-exercise';
import WorkoutLibraryScreen from '../../app/workout-library';
import WorkoutMapScreen from '../../app/workout-map';
import { ExerciseDemo } from '../../components/ExerciseDemo';
import { Atlas3D } from '../../components/Atlas3D';
import { Sw15BodyMap } from '../../components/Sw15BodyMap';
import { ZoneDetailScreen } from '../../components/zoneDetailEditorial';
import i18n from '../../i18n';
import { SW15_REGIONS, sw15ActiveRegions, sw15DisciplineExercises, sw15RegionExercises } from '../../data/sw15Atlas';
import { SW15_APPROVED_CATALOG_POSES } from '../../data/sw15ApprovedCatalogPoses';
import { SELECTION_POSES } from '../../data/higgsfieldSelection';
import { OWN_EXERCISE_STILLS } from '../../data/ownExerciseStills';
import { DIRECT_TAB_ROUTES, MORE_TAB_ROUTES } from '../../lib/bottomTabs';
import { ownExercise, ownExercises } from '../../lib/ownExercises';
import { useApp } from '../../store/app';

const mockParams: Record<string, string> = {};
const mockRouter = {
  push: jest.fn(), back: jest.fn(), replace: jest.fn(), navigate: jest.fn(), setParams: jest.fn(),
  dismissTo: jest.fn(), canGoBack: () => true,
};
const mockListWorkoutSets = jest.fn(async (_exercise: string) => [] as unknown[]);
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
  isAccountTransitioning: () => false,
  subscribeAccountTransition: () => () => undefined,
  getLinkedAccount: jest.fn(async () => null),
  subscribeLinkedAccount: jest.fn(() => () => undefined),
}));
jest.mock('../../lib/personalRoutineUi', () => ({
  openPersonalRoutineUiSession: jest.fn(async () => ({ ownerAppUserId: 'synthetic-owner', permit: {}, routines: [] })),
  savePersonalRoutineUiSession: jest.fn(async () => undefined),
  readPersonalRoutinesForUi: jest.fn(async () => []),
}));
jest.mock('../../db/repo', () => {
  const methods = new Map();
  return new Proxy({
    get listWorkoutSets() { return mockListWorkoutSets; },
    // «Mis récords» reads all the profile's sets in one query: the same fixture rows, every exercise.
    listOwnWorkoutSets: jest.fn(async () => mockListWorkoutSets('squat')),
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
jest.mock('../../components/SetLog', () => ({ SetLog: () => jest.requireActual<typeof import('react')>('react').createElement('MockSetLog') }));
jest.mock('../../components/Atlas3D', () => ({ Atlas3D: () => null }));

jest.mock('../../lib/exerciseVideos', () => {
  const actual = jest.requireActual<typeof import('../../lib/exerciseVideos')>('../../lib/exerciseVideos');
  return {
    ...actual,
    ownExerciseVideo: (id: string, character: Parameters<typeof actual.ownExerciseVideo>[1]) =>
      id === 'squat'
        ? { video: 1, still: 2 }
        : actual.ownExerciseVideo(id, character),
  };
});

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
  mockListWorkoutSets.mockImplementation(async (exercise) => exercise === 'squat' ? [{ id: 1, ownerAppUserId: 'qa-sw15', exercise, date: '2026-01-01', setNo: 1, kg: 37.5, reps: 8, seconds: null, source: 'free', createdAt: 1 }] : []);
  useApp.setState({ mode: 'simple' });
  for (const key of Object.keys(mockParams)) delete mockParams[key];
  useApp.setState({ profile: { sex: 'male', birthYear: 1990, heightCm: 175, weightKg: 80, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric' } });
  await i18n.changeLanguage('es');
});
afterEach(async () => {
  if (screen) await act(async () => screen?.unmount());
  screen = undefined;
});

describe('SW-15 A · Explorar entrenamiento con datos de tienda', () => {
  it('Entrenar abre la lista y el mapa propios sin reconfigurar 5 + Más ni Registrar', async () => {
    await mount(<TrainingScreen />);
    await press('Lista de ejercicios');
    expect(mockRouter.push).toHaveBeenLastCalledWith('/workout-library');
    await mount(<WorkoutLibraryScreen />);
    await press('Mapa corporal');
    expect(mockRouter.push).toHaveBeenLastCalledWith('/workout-map');
    expect(DIRECT_TAB_ROUTES).toEqual(['index', 'training', 'log', 'plans', 'coach']);
    expect(MORE_TAB_ROUTES).toEqual(['progress', 'settings']);
    expect(i18n.t('tabs.log')).toBe('Registrar');
  });

  it('Sencillo ofrece Crear rutina, Registrar entrenamiento y Mis récords sin Agenda ni Herramientas', async () => {
    await mount(<TrainingScreen />);
    expect(screenText()).not.toContain('Crear rutina');
    await press('Mis rutinas');
    expect(mockRouter.push).toHaveBeenLastCalledWith('/routines');
    await press('Registrar entrenamiento');
    expect(mockRouter.push).toHaveBeenLastCalledWith({ pathname: '/workout-library', params: { intent: 'log' } });
    await press('Mis récords');
    expect(mockRouter.push).toHaveBeenLastCalledWith('/records');
    await press(i18n.t('areas.training.explore.tiles.map'));
    expect(mockRouter.push).toHaveBeenLastCalledWith('/workout-map');
    expect(screenText()).not.toMatch(/Agenda|Herramientas/);
    await mount(<RoutinesScreen />);
    const routineText = screenText();
    const createLabel = i18n.t('routines.new');
    const emptyText = i18n.t('routines.empty');
    expect(routineText).toContain(createLabel);
    expect(routineText).toContain(emptyText);
    expect(routineText.indexOf(createLabel)).toBeLessThan(routineText.indexOf(emptyText));
    await press(createLabel);
    expect(mockRouter.push).toHaveBeenLastCalledWith('/routine-edit');
    mockParams.intent = 'log';
    await mount(<WorkoutLibraryScreen />);
    expect(screenText()).toContain('Elige el ejercicio que quieres registrar.');
    await press(i18n.t('areas.training.explore.logExercise', { exercise: ownExercise(squat)!.name.es }));
    const detailParams = lastDetailRoute();
    expect(detailParams).toEqual(expect.objectContaining({ id: squat, intent: 'log' }));
    Object.assign(mockParams, detailParams);
    await mount(<WorkoutExerciseScreen />);
    expect(view().findAll(n => (n.type as unknown) === 'MockSetLog')).toHaveLength(1);
    delete mockParams.intent;
    await mount(<WorkoutExerciseScreen />);
    expect(view().findAll(n => (n.type as unknown) === 'MockSetLog')).toHaveLength(0);
  });

  it('Mis récords en Sencillo abre la ficha de una fila y no muestra Comparar', async () => {
    await mount(<RecordsScreen />);
    expect(screenText()).not.toMatch(/Comparar|Fechas|Historial de entrenamiento/);
    await press(/^Sentadilla/);
    expect(mockRouter.push).toHaveBeenLastCalledWith({ pathname: '/workout-exercise', params: { id: squat } });
  });

  it('Sencillo redirige enlaces directos de Agenda, Comparar y Herramientas', async () => {
    for (const Route of [WorkoutAgenda, RecordsCompareScreen, WorkoutTools]) {
      await mount(<Route />);
      const redirects = view().findAll(n => (n.type as unknown) === 'Redirect');
      expect(redirects).toHaveLength(1);
      expect(redirects[0].props.href).toBe('/training');
    }
  });

  it('Avanzado en inglés añade Agenda y Herramientas y conserva Log workout', async () => {
    useApp.setState({ mode: 'advanced' });
    await i18n.changeLanguage('en');
    await mount(<TrainingScreen />);
    await press('Log workout');
    expect(mockRouter.push).toHaveBeenLastCalledWith({ pathname: '/workout-library', params: { intent: 'log' } });
    await press(i18n.t('areas.training.explore.tiles.agenda'));
    expect(mockRouter.push).toHaveBeenLastCalledWith('/workout-agenda');
    await press(i18n.t('areas.training.explore.tiles.tools'));
    expect(mockRouter.push).toHaveBeenLastCalledWith('/workout-tools');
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

  /** The pair the app shows for an exercise that a Dot pair replaced: the selection pair, with the alt text built from the name. */
  const dotAsPair = (id: string) => {
    const dot = SELECTION_POSES[id]!;
    return {
      thumb: dot.thumb,
      start: { source: dot.start.source, alt: { es: `Inicio: ${ownExercise(id)!.name.es}.`, en: `Start: ${ownExercise(id)!.name.en}.` } },
      end: { source: dot.end.source, alt: { es: `Final: ${ownExercise(id)!.name.es}.`, en: `End: ${ownExercise(id)!.name.en}.` } },
    };
  };

  it.each(['es', 'en'] as const)('opens an approved SW-15 pair from the real exercise catalog in %s', async (locale) => {
    const id = 'cf-sw15-cable-curl';
    // Replaced by a Dot pair (10 Dec 2026): the Dot photos show, the earlier pair is only the fallback.
    const pair = dotAsPair(id);
    await i18n.changeLanguage(locale);
    await mount(<WorkoutLibraryScreen />);
    const label = locale === 'es' ? 'Abrir ficha de' : 'Open exercise details for';
    const rowLabel = label + ' ' + ownExercise(id)!.name[locale];
    const row = control(rowLabel);
    expect(row.findAll(n => n.props.source === pair.thumb).length).toBeGreaterThan(0);
    expect(row.findAll(n => (n.props.source === pair.start.source || n.props.source === pair.end.source) && n.props.style?.aspectRatio === 1.5)).toHaveLength(0);
    expect(pair.thumb).not.toBe(SW15_APPROVED_CATALOG_POSES[id]!.thumb);
    await press(rowLabel);
    const params = lastDetailRoute();
    expect(params.id).toBe(id);
    Object.assign(mockParams, params);
    await mount(<WorkoutExerciseScreen />);
    expect(screenText()).toContain(ownExercise(id)!.name[locale]);
    for (const pose of [pair.start, pair.end]) {
      expect(view().findAll(n => n.props.accessibilityLabel === pose.alt[locale] && n.props.source === pose.source).length).toBeGreaterThan(0);
    }
  });

  it('opens the right approved pair from a curated map region', async () => {
    const id = 'cf-sw15-cable-curl';
    const pair = dotAsPair(id);
    await mount(<WorkoutMapScreen />);
    const region = sw15ActiveRegions('front').find(item => item.id === 'biceps')!;
    await press(region.es);
    await press(ownExercise(id)!.name.es);
    const params = lastDetailRoute();
    expect(params).toMatchObject({ id, context: 'map', side: 'front', zone: 'biceps' });
    Object.assign(mockParams, params);
    await mount(<WorkoutExerciseScreen />);
    expect(view().findAll(n => n.props.accessibilityLabel === pair.start.alt.es && n.props.source === pair.start.source).length).toBeGreaterThan(0);
  });

  it('el mapa cambia lado e idioma y pasa a la ficha solo IDs propios de la zona elegida', async () => {
    await mount(<WorkoutMapScreen />);
    await press('Espalda');
    expect(() => control('Zona lumbar')).toThrow();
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
    expect(screenText()).toMatch(/Targeted exercises[^\n]*Chest|Targeted exercises[^\n]*Pectorals?/i);
    await press('Back');
    expect(mockRouter.back).toHaveBeenCalledTimes(1);
  });

  it('matches the five Gluteos results from the rear hotspot and accessible list', async () => {
    const ids = [
      'empuje-de-cadera-con-barra',
      'extension-de-cadera-en-maquina',
      'glute_bridge',
      'patada-de-gluteo-en-cuatro',
      'puente-con-mancuerna',
    ];
    const assertResults = () => {
      expect(screenText()).toContain('5 ejercicios directos');
      expect(view().findAllByProps({ testID: 'sw15-results-heading' }).at(-1)?.props.accessibilityLabel)
        .toBe('Ejercicios directos · Glúteos');
      for (const id of ids) expect(control(ownExercise(id)!.name.es)).toBeDefined();
    };
    await mount(<WorkoutMapScreen />);
    await press('Espalda');
    const region = sw15ActiveRegions('back').find((r) => r.id === 'gluteos')!;
    const atlas = view().findByType(Sw15BodyMap);
    expect(atlas.props.side).toBe('back');
    await act(async () => atlas.props.onSelect(region));
    assertResults();

    await press(ownExercise(ids[0])!.name.es);
    const hotspotRoute = lastDetailRoute();
    const assertContext = (route: Record<string, string>) => {
      expect(route).toMatchObject({ id: ids[0], side: 'back', zone: 'gluteos', context: 'map', discipline: 'all' });
      expect(route.exerciseIds.split(',').sort()).toEqual([...ids].sort());
    };
    assertContext(hotspotRoute);

    await press('Frente');
    await press('Espalda');
    await press('Glúteos');
    assertResults();
    await press(ownExercise(ids[0])!.name.es);
    const listRoute = lastDetailRoute();
    assertContext(listRoute);
    expect(listRoute.exerciseIds).toBe(hotspotRoute.exerciseIds);

    Object.assign(mockParams, listRoute);
    await mount(<WorkoutExerciseScreen />);
    expect(screenText()).toContain(ownExercise(ids[0])!.name.es);
    await press('Ver mapa corporal');
    const returnRoute = mockRouter.navigate.mock.lastCall![0];
    expect(returnRoute).toEqual({ pathname: '/workout-map', params: { side: 'back', zone: 'gluteos', discipline: 'all' } });
    Object.keys(mockParams).forEach((key) => delete mockParams[key]);
    Object.assign(mockParams, returnRoute.params);
    await mount(<WorkoutMapScreen />);
    assertResults();
    await press('Atrás');
    expect(mockRouter.back).toHaveBeenCalledTimes(1);
  });

  it.each([...SW15_REGIONS.front.map((r) => ['front', r] as const), ...SW15_REGIONS.back.map((r) => ['back', r] as const)])(
    'el enlace profundo %s selecciona la zona %#',
    async (side, region) => {
      Object.assign(mockParams, { side, zone: region.id });
      await mount(<WorkoutMapScreen />);
      expect(screenText()).toContain(region.es + ' · ');
      if (sw15RegionExercises(region.id, 'all', 'es').length === 0) {
        expect(screenText()).toContain('Todavía no hay ejercicios verificados');
      }
    },
  );

  it('solo deja zonas con IDs principales verificados y no usa secundarios', () => {
    expect(sw15ActiveRegions('front').map((r) => r.id)).toEqual(['deltoide-frontal', 'pectoral', 'biceps', 'antebrazo', 'oblicuos', 'abdomen', 'cuadriceps', 'soleo']);
    expect(sw15ActiveRegions('back').map((r) => r.id)).toEqual(['trapecio', 'deltoide-lateral', 'deltoide-posterior', 'triceps', 'dorsal', 'gluteos', 'abductores', 'isquiotibiales', 'pantorrillas']);
    for (const id of ['cuello', 'tibial', 'lumbar', 'aductores']) expect(sw15RegionExercises(id, 'all', 'es')).toEqual([]);
    // QA 65: the zones with verified sheets (ChatGPT's table of 11 Dec): front delts, forearm (reverse curls) and traps (shrugs only).
    expect(sw15RegionExercises('deltoide-frontal', 'all', 'es').map((e) => e.id).sort()).toEqual(['elevacion-frontal-pie-barra-recta', 'elevacion-frontal-unilateral-mancuerna']);
    expect(sw15RegionExercises('antebrazo', 'all', 'es').map((e) => e.id).sort()).toEqual(['curl-inverso-barra', 'curl-inverso-polea', 'curl-predicador-inverso-barra', 'curl-predicador-inverso-polea']);
    expect(sw15RegionExercises('trapecio', 'all', 'es').map((e) => e.id).sort()).toEqual(['encogimiento-barra', 'encogimiento-mancuernas']);
    expect(sw15RegionExercises('tibial', 'all', 'es')).toEqual([]);
    expect(sw15RegionExercises('soleo', 'all', 'es').map((e) => e.id).sort()).toEqual([
      'cf-sw15-dumbbell-calf-raise', 'cf-sw15-machine-calf-raise', 'cf-sw15-seated-single-leg-dumbbell-calf-raise', 'pantorrilla-en-maquina-sentado',
    ]);
    expect(sw15RegionExercises('abductores', 'all', 'es').map((e) => e.id).sort()).toEqual([
      'abduccion-en-maquina', 'cf-sw15-banded-fire-hydrant', 'cf-sw15-banded-lateral-walk', 'cf-sw15-banded-standing-hip-abduction', 'cf-sw15-side-lying-hip-abduction',
    ]);
    // Every one of the 28 approved pairs is reachable from exactly its zone; singular labels («Deltoides lateral/posterior») count too.
    const zonesOf: Record<string, string[]> = {};
    for (const r of [...sw15ActiveRegions('front'), ...sw15ActiveRegions('back')]) {
      for (const e of sw15RegionExercises(r.id, 'all', 'es')) if (e.id.startsWith('cf-sw15-')) (zonesOf[e.id] ??= []).push(r.id);
    }
    expect(Object.keys(zonesOf).sort()).toEqual(Object.keys(SW15_APPROVED_CATALOG_POSES).sort());
    expect(zonesOf['cf-sw15-cable-lateral-raise']).toEqual(['deltoide-lateral']);
    expect(zonesOf['cf-sw15-band-pull-apart']).toEqual(['deltoide-posterior']);
    expect(sw15RegionExercises('deltoide-lateral', 'all', 'es')).toHaveLength(5);
    expect(sw15RegionExercises('deltoide-posterior', 'all', 'es')).toHaveLength(4);
  });

  it.each([['front', 'tibial', 'Tibial anterior'], ['back', 'lumbar', 'Zona lumbar']])('una zona sin ejercicios por enlace queda seleccionada y dice que no hay resultados (%s)', async (side, zone, name) => {
    Object.assign(mockParams, { side, zone });
    await mount(<WorkoutMapScreen />);
    // Same as a tap: the zone is selected and the screen says it has no verified exercises.
    expect(view().findByType(Sw15BodyMap).props.selected?.id).toBe(zone);
    expect(screenText()).toContain(name);
    expect(screenText()).toContain('Todavía no hay ejercicios verificados');
    expect(mockRouter.push).not.toHaveBeenCalled();
  });

  it.each(['front', 'back'] as const)('las zonas sin ejercicios verificados se pueden tocar y lo dicen (%s)', async (side) => {
    Object.assign(mockParams, { side });
    await mount(<WorkoutMapScreen />);
    const inactive = SW15_REGIONS[side].find((r) => !sw15ActiveRegions(side).some((a) => a.id === r.id))!;
    await act(async () => view().findByType(Sw15BodyMap).props.onSelect(inactive));
    expect(view().findByProps({ testID: 'sw15-results-count' }).props.children).toBe(i18n.t('sw15Map.resultCount', { count: 0 }));
    expect(view().findByType(Sw15BodyMap).props.selected.id).toBe(inactive.id);
    expect(mockRouter.push).not.toHaveBeenCalled();
  });

  it('envía el foco a la cabecera sólo por activación explícita, también tras remitir el Sóleo', async () => {
    const frame = jest.spyOn(globalThis, 'requestAnimationFrame').mockReturnValue(71);
    const focus = jest.spyOn(View.prototype, 'focus').mockImplementation(() => {});
    const originalOS = Platform.OS;
    Platform.OS = 'web';
    const heading = () => view().findAllByProps({ testID: 'sw15-results-heading' }).at(-1)!;
    try {
      await act(async () => {
        screen = create(<WorkoutMapScreen />);
      });
      expect(focus).not.toHaveBeenCalled();
      await press('Pectoral');
      await act(async () => { frame.mock.calls.at(-1)![0](0); });
      expect(heading().props.accessibilityLabel).toBe('Ejercicios directos · Pectoral');
      expect(heading().props.tabIndex).toBe(-1);
      expect(focus).toHaveBeenCalledTimes(1);
      focus.mockClear();
      await press('Sóleo');
      await act(async () => { frame.mock.calls.at(-1)![0](0); });
      expect(heading().props.accessibilityLabel).toBe('Ejercicios directos · Sóleo');
      expect(focus).toHaveBeenCalledTimes(1);
      await press('Atrás');
      expect(mockRouter.back).toHaveBeenCalledTimes(1);
      expect(focus).toHaveBeenCalledTimes(1);
    } finally {
      Platform.OS = originalOS;
      frame.mockRestore();
      focus.mockRestore();
    }
  });


  it.each(['es', 'en'] as const)('shows the exact direct row count, singular, and filtered zero in %s', async (locale) => {
    await i18n.changeLanguage(locale);
    await mount(<WorkoutMapScreen />);
    const count = () => view().findAll(n => n.props.testID === 'sw15-results-count').at(-1);
    expect(count()).toBeUndefined();
    const region = sw15ActiveRegions('front').find((item) => item.id === 'pectoral')!;
    await press(region[locale]);
    const expected = sw15RegionExercises(region.id, 'all', locale);
    expect(expected.length).toBeGreaterThan(1);
    expect(visibleText(count()!)).toBe(expected.length + (locale === 'es' ? ' ejercicios directos' : ' targeted exercises'));
    const catalogLabels = new Set(ownExercises().map((exercise) => exercise.name[locale]));
    const tileLabels = [...new Set(view().findAll(n => typeof n.props.onPress === 'function')
      .map(n => n.props.accessibilityLabel).filter((label): label is string => typeof label === 'string' && catalogLabels.has(label)))];
    expect(tileLabels).toEqual(expected.map((exercise) => exercise.name[locale]));
    const quad = sw15ActiveRegions('front').find((item) => item.id === 'cuadriceps')!;
    await press(quad[locale]);
    expect(visibleText(count()!)).toBe(locale === 'es' ? '5 ejercicios directos' : '5 targeted exercises');
    // QA 52: cardio and stretching do not go by zone; instead of «0» per zone the map lists them together.
    await press('Cardio');
    expect(count()).toBeUndefined();
    expect(screenText()).toContain(i18n.t('sw15Map.notByZone'));
    expect(() => control(ownExercise('extension-de-rodilla')!.name[locale])).toThrow();
    await press(locale === 'es' ? 'Estiramiento' : 'Stretching');
    expect(control(ownExercise('estiramiento-de-pantorrilla-en-pared')!.name[locale])).toBeDefined();
    await press(locale === 'es' ? 'Todas' : 'All');
    await press(locale === 'es' ? 'Espalda' : 'Rear');
    const calves = sw15ActiveRegions('back').find((item) => item.id === 'pantorrillas')!;
    await press(calves[locale]);
    expect(visibleText(count()!)).toBe(locale === 'es' ? '6 ejercicios directos' : '6 targeted exercises');
  });

  it.each(['es', 'en'] as const)('keeps one live result announcement when the area and filter change in %s', async (locale) => {
    await i18n.changeLanguage(locale);
    await mount(<WorkoutMapScreen />);
    const liveRegions = () => view().findAll(node =>
      typeof node.type === 'string' && node.props.accessibilityLiveRegion === 'polite');
    expect(liveRegions()).toHaveLength(1);
    expect(visibleText(liveRegions()[0])).toBe(locale === 'es'
      ? 'Elige una zona para ver sus ejercicios.'
      : 'Choose an area to see its exercises.');

    const region = sw15ActiveRegions('front').find((item) => item.id === 'pectoral')!;
    await press(region[locale]);
    expect(liveRegions()).toHaveLength(1);
    expect(visibleText(liveRegions()[0])).toBe(locale === 'es'
      ? '5 ejercicios directos'
      : '5 targeted exercises');

    await press('Cardio');
    expect(liveRegions()).toHaveLength(1);
    expect(visibleText(liveRegions()[0])).toBe(i18n.t('sw15Map.notByZoneHelp'));
  });

  it('cada zona dice cuántos ejercicios tiene (el mismo número que la lista), el vacío explica qué hacer', async () => {
    await mount(<WorkoutMapScreen />);
    expect(view().findByProps({ testID: 'sw15-empty-help' }).props.children).toBe(i18n.t('sw15Map.selectHelp'));
    const text = screenText();
    expect(text).not.toContain(i18n.t('sw15Map.seeBack', { zone: 'Sóleo' }));
    expect(text).not.toContain('↪');
    const row = control('Pectoral');
    const count = row.props.accessibilityValue.text as string;
    expect(count).toMatch(/^\d+ ejercicios?$/);
    await act(async () => { await row.props.onPress(); });
    const shown = Number(count.split(' ')[0]);
    expect(view().findByProps({ testID: 'sw15-results-count' }).props.children).toBe(i18n.t('sw15Map.resultCount', { count: shown }));
    if (shown > 0) expect(view().findAllByProps({ testID: 'sw15-empty-help' })).toHaveLength(0);
  });

  it.each(['cardio', 'stretch'] as const)('QA 52: «%s» no va por zona; lista sus ejercicios de la biblioteca en vez de 0 por zona', async (discipline) => {
    const expected = sw15DisciplineExercises(discipline, 'es');
    expect(expected.length).toBeGreaterThan(0);
    await mount(<WorkoutMapScreen />);
    await press(i18n.t(`sw15Map.${discipline}`));
    expect(view().findAllByProps({ testID: 'sw15-not-by-zone' }).length).toBeGreaterThan(0);
    const text = screenText();
    expect(text).toContain(i18n.t('sw15Map.notByZone'));
    expect(text).toContain(i18n.t('sw15Map.notByZoneHelp'));
    expect(text).not.toContain(i18n.t('sw15Map.areas'));
    for (const exercise of expected) expect(text).toContain(exercise.name.es);
    await press(expected[0]!.name.es);
    const params = lastDetailRoute();
    expect(params.id).toBe(expected[0]!.id);
    expect(params.exerciseIds.split(',')).toHaveLength(expected.length);
    await press(i18n.t('sw15Map.all'));
    expect(screenText()).toContain(i18n.t('sw15Map.areas'));
  });

  it('QA 52: Pliometría sin ejercicios lo dice y lleva a la lista de ejercicios', async () => {
    await mount(<WorkoutMapScreen />);
    await press(i18n.t('sw15Map.plyometric'));
    expect(screenText()).toContain(i18n.t('sw15Map.notByZoneNone'));
    await press(i18n.t('sw15Map.openLibrary'));
    expect(mockRouter.push).toHaveBeenLastCalledWith('/workout-library');
  });

  it('el Sóleo se elige en la vista frontal y conserva la zona exacta', async () => {
    await mount(<WorkoutMapScreen />);
    await press('Sóleo');
    expect(screenText()).toMatch(/Ejercicios directos[^\n]*Sóleo/);
    const result = view().findAll(node => typeof node.props.onPress === 'function' && !node.props.disabled)
      .find(node => typeof node.props.accessibilityLabel === 'string' && ownExerciseLabel(node.props.accessibilityLabel));
    expect(result).toBeDefined();
    await act(async () => { await result!.props.onPress(); });
    expect(lastDetailRoute()).toMatchObject({ context: 'map', side: 'front', zone: 'soleo' });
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

  it('rechaza ID desconocido y muestra las dos poses exactas del rumano aprobado en ES y EN', async () => {
    Object.assign(mockParams, { id: 'sw15-qa-no-existe' });
    await mount(<WorkoutExerciseScreen />);
    expect(screenText()).toContain(i18n.t('workout.notFound'));
    Object.assign(mockParams, { id: 'peso-muerto-rumano-con-mancuernas' });
    await mount(<WorkoutExerciseScreen />);
    expect(screenText()).not.toContain('Imagen no disponible');
    expect(screenText()).toContain('Video en revisión');
    expect(view().findAllByType(ExerciseDemo)).toHaveLength(0);
    const pose = (alt: string) => view().findAll(node => node.props.accessibilityLabel === alt && typeof node.props.onError === 'function');
    const start = pose('Peso muerto rumano con mancuernas, inicio: de pie con dos mancuernas junto a los muslos.').at(-1);
    const end = pose('Peso muerto rumano con mancuernas, fin de la bajada: cadera atrás y mancuernas cerca de las espinillas.').at(-1);
    expect(start?.props.source).toBe(require('../../../assets/exercises/sw15-approved/romanian-deadlift-dumbbells-start.webp'));
    expect(end?.props.source).toBe(require('../../../assets/exercises/sw15-approved/romanian-deadlift-dumbbells-end.webp'));
    expect(view().findAll(node => typeof node.props.onError === 'function' && /Sentadilla al aire|Peso muerto con barra/.test(String(node.props.accessibilityLabel)))).toHaveLength(0);
    expect(screenText()).not.toMatch(/RepDB free tier|Exercise data by RepDB/);
    await act(async () => { await i18n.changeLanguage('en'); });
    expect(pose('Dumbbell Romanian deadlift, start: standing with two dumbbells by the thighs.').length).toBeGreaterThan(0);
    expect(pose('Dumbbell Romanian deadlift, bottom position: hips back and dumbbells close to the shins.').length).toBeGreaterThan(0);
    expect(screenText()).not.toContain('Image unavailable');
    expect(screenText()).toContain('Video under review');
    expect(view().findAllByType(ExerciseDemo)).toHaveLength(0);

    Object.assign(mockParams, { id: squat });
    await mount(<WorkoutExerciseScreen />);
    expect(view().findAllByType(ExerciseDemo)).toHaveLength(1);

    // H4 (audit of 7 December 2026): no photos but a good video, so the video stands alone, without two placeholders.
    Object.assign(mockParams, { id: 'lunge' });
    await mount(<WorkoutExerciseScreen />);
    expect(screenText()).not.toContain('Image unavailable');
    expect(view().findAllByType(ExerciseDemo)).toHaveLength(1);
    expect(pose('Dumbbell Romanian deadlift, start: standing with two dumbbells by the thighs.')).toHaveLength(0);
  });

  // QA 35: only the squat showed photos; the other challenge exercises fell to «Imagen no disponible». Since the Higgsfield
  // selection (7 December 2026) they show their owner-approved photos, never the mannequin stills.
  it.each([
    ['glute_bridge', 'Puente de glúteos', 'glute_bridge', 'puente-de-gluteos'],
    ['puente-de-gluteos', 'Puente de glúteos', 'glute_bridge', 'puente-de-gluteos'],
    ['pushup', 'Flexiones', 'pushup', 'flexion-en-el-piso'],
    ['flexion-en-el-piso', 'Flexiones', 'pushup', 'flexion-en-el-piso'],
    ['plank', 'Plancha', 'plank', 'plancha-en-antebrazos'],
    ['plancha-en-antebrazos', 'Plancha', 'plank', 'plancha-en-antebrazos'],
  ])('la ficha de %s muestra las fotos aprobadas de inicio y final', async (id, name, pairId, stillsId) => {
    Object.assign(mockParams, { id });
    await mount(<WorkoutExerciseScreen />);
    expect(screenText()).not.toContain('Imagen no disponible');
    const shot = (alt: string) => view().findAll(node => node.props.accessibilityLabel === alt && typeof node.props.onError === 'function').at(-1);
    expect(shot(`Inicio: ${name}.`)?.props.source).toBe(SELECTION_POSES[pairId]!.start.source);
    expect(shot(`Final: ${name}.`)?.props.source).toBe(SELECTION_POSES[pairId]!.end.source);
    expect(view().findAll(node => node.props.source === OWN_EXERCISE_STILLS[stillsId]![0])).toHaveLength(0);
  });
});

function ownExerciseLabel(label: string) {
  // Own IDs and localized names come from the actual fixture catalog; fixtures are not created here.
  const rows = ownExercises();
  return rows.some(entry => label.includes(entry.name.es));
}
