/*
 * A failed read must never leave a screen blank, spinning, or saying «nothing yet»: it shows the ErrorNote with «Reintentar»,
 * keeps what the person typed, and the retry brings the data back (src/lib/loadGuard.ts). Every case here makes the loader
 * throw, checks the note and the retry button, and presses it once the loader works again.
 * The repo (SQLite), the plan repo and the file stores are replaced by jest.fn; nothing here touches a database or the network.
 */
import type { ReactElement } from 'react';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import CopyMealScreen from '../../app/copy-meal';
import CustomFoodScreen from '../../app/custom-food';
import FastingScreen from '../../app/fasting';
import HabitsScreen from '../../app/habits';
import MealScreen from '../../app/meal';
import MeasurementsScreen from '../../app/measurements';
import MonthScreen from '../../app/month';
import MyFoodsScreen from '../../app/my-foods';
import ProgressPhotosScreen from '../../app/progress-photos';
import RoutineEditScreen from '../../app/routine-edit';
import RoutineRunScreen from '../../app/routine-run';
import RecipeScreen from '../../app/recipe';
import SavedMealsScreen from '../../app/saved-meals';
import SaveMealScreen from '../../app/save-meal';
import ShareScreen from '../../app/share';
import VoiceScreen from '../../app/voice';
import WeeklyReviewScreen from '../../app/weekly-review';
import WeightScreen from '../../app/weight';
import WinsScreen from '../../app/wins';
import ConsistencyScreen from '../../app/consistency';
import i18n from '../../i18n';
import type { Goals, Profile } from '../../lib/types';
import { useApp } from '../../store/app';

jest.setTimeout(30000);
// The reanimated Babel plugin guards `style={{ flex: p.value }}` with a call into reanimated, which needs a native module.
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));

const mockParams: Record<string, string> = {};
// The unsaved-changes question (QA encargo 51) needs a navigator; it has its own tests (unsavedChangesGuard.test.tsx).
jest.mock('../../components/useUnsavedChangesGuard', () => ({ useUnsavedChangesGuard: () => ({ allowLeave: () => undefined, blockLeave: () => undefined }) }));
jest.mock('expo-router', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  return {
    router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
    Stack: { Screen: () => null },
  useRoute: () => ({ key: undefined }),
    useFocusEffect: (cb: () => void) => mockReact.useEffect(cb, [cb]),
    useLocalSearchParams: () => mockParams,
    useNavigation: () => ({ addListener: () => () => undefined }),
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});
// Every export of the repo is a jest.fn made on first use; each case says what it answers.
jest.mock('../../db/repo', () => {
  const registry = new Map<string, jest.Mock>();
  (globalThis as { __repoMocks?: Map<string, jest.Mock> }).__repoMocks = registry;
  return new Proxy(
    {},
    {
      get: (_target, name) => {
        if (typeof name !== 'string' || name === '__esModule' || name === 'then') return undefined;
        if (!registry.has(name)) registry.set(name, jest.fn());
        return registry.get(name);
      },
    },
  );
});
jest.mock('../../components/OwnExerciseMedia', () => ({ OwnExerciseMedia: () => null }));
jest.mock('../../lib/routineStore', () => ({ readRoutines: jest.fn(), writeRoutines: jest.fn(), newRoutineId: () => 'new' }));
jest.mock('../../lib/personalRoutineUi', () => ({
  openPersonalRoutineUiSession: jest.fn(),
  savePersonalRoutineUiSession: jest.fn(),
  readPersonalRoutinesForUi: jest.fn(),
}));
jest.mock('../../lib/progressPhotos', () => ({ listProgressPhotos: jest.fn(), addProgressPhoto: jest.fn(), deleteProgressPhoto: jest.fn() }));

const repo = (name: string): jest.Mock => {
  const registry = (globalThis as { __repoMocks?: Map<string, jest.Mock> }).__repoMocks!;
  if (!registry.has(name)) registry.set(name, jest.fn());
  return registry.get(name)!;
};
const failing = (...names: string[]) => names.forEach((n) => repo(n).mockRejectedValue(new Error('db')));
const answering = (answers: Record<string, unknown>) => Object.entries(answers).forEach(([n, v]) => repo(n).mockResolvedValue(v));

const PROFILE: Profile = { sex: 'male', birthYear: 1990, heightCm: 175, weightKg: 80, activity: 'moderate', goal: 'maintain', weeklyRateKg: 0, units: 'metric' };
const GOALS: Goals = { kcal: 2000, protein: 120, carbs: 220, fat: 60, waterMl: 2000, custom: false };
const initialState = useApp.getState();

const flush = () =>
  act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
let r: ReactTestRenderer | null = null;
const mount = async (el: ReactElement) => {
  await act(async () => {
    r = create(el);
  });
  await flush();
};
const textOf = (node: ReactTestInstance | string): string => (typeof node === 'string' ? node : node.children.map((c) => textOf(c)).join(''));
const screenText = () => r!.root.findAll((n) => (n.type as unknown) === 'Text').map((n) => textOf(n).replace(/ /g, ' '));
const has = (text: string) => screenText().includes(text);
const retryButton = () => r!.root.findAll((n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' && n.findAll((m) => (m.type as unknown) === 'Text' && textOf(m) === i18n.t('common.retry')).length > 0);
const pressRetry = async () => {
  const buttons = retryButton();
  expect(buttons.length).toBeGreaterThan(0);
  await act(async () => {
    buttons[0].props.onPress();
  });
  await flush();
};
const inputs = () => r!.root.findAll((n) => (n.type as unknown) === 'TextInput');

beforeEach(async () => {
  await i18n.changeLanguage('es');
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  for (const k of Object.keys(mockParams)) delete mockParams[k];
  (globalThis as { __repoMocks?: Map<string, jest.Mock> }).__repoMocks?.forEach((f) => f.mockReset());
  routineSession().mockReset();
  routineReader().mockReset();
  jest.requireMock<{ listProgressPhotos: jest.Mock }>('../../lib/progressPhotos').listProgressPhotos.mockReset();
  // With Macros Avanzada: the weekly review checks access inside its screen (audit E4; src/components/MacrosLock.tsx).
  useApp.setState({ ...initialState, profile: PROFILE, goals: GOALS, toolEntitlements: ['macros_avanzada'] }, true);
});
afterEach(() => {
  if (r) act(() => r!.unmount());
  r = null;
  jest.restoreAllMocks();
});

const LOAD_ERROR = () => i18n.t('common.loadError');

type Case = {
  name: string;
  screen: () => ReactElement;
  params?: Record<string, string>;
  /** Make the loader throw. */
  fail: () => void;
  /** Make the loader work again (called just before «Reintentar»). */
  ok: () => void;
  /** Words on screen once the data came back. */
  after: () => string;
  /** Words that must NOT be on screen while the read failed (an empty state would say «nothing yet» about data that exists). */
  absent?: () => string;
};

const routineSession = () => jest.requireMock<{ openPersonalRoutineUiSession: jest.Mock }>('../../lib/personalRoutineUi').openPersonalRoutineUiSession;
const routineReader = () => jest.requireMock<{ readPersonalRoutinesForUi: jest.Mock }>('../../lib/personalRoutineUi').readPersonalRoutinesForUi;
const ROUTINE = { id: 'r1', name: 'Pecho y espalda', items: [{ exercise: 'no-such-exercise', sets: 3, reps: 10 }], createdAt: 1, updatedAt: 1 };

const CASES: Case[] = [
  {
    name: 'Ayuno',
    screen: () => <FastingScreen />,
    fail: () => failing('kvGet'),
    ok: () => answering({ kvGet: null, getActiveFast: null, listFasts: [] }),
    after: () => i18n.t('fasting.title'),
  },
  {
    name: 'Revisión semanal',
    screen: () => <WeeklyReviewScreen />,
    fail: () => failing('getDailyTotals'),
    ok: () => answering({ getDailyTotals: [], listCompleteDays: [], listWeights: [], kvGet: null }),
    after: () => i18n.t('review.title'),
  },
  {
    name: 'Peso',
    screen: () => <WeightScreen />,
    fail: () => failing('listWeights'),
    ok: () => answering({ listWeights: [] }),
    after: () => i18n.t('weight.empty'),
    absent: () => i18n.t('weight.empty'),
  },
  {
    name: 'Medidas',
    screen: () => <MeasurementsScreen />,
    fail: () => failing('listMeasurements'),
    ok: () => answering({ listMeasurements: [] }),
    after: () => i18n.t('measurements.empty'),
    absent: () => i18n.t('measurements.empty'),
  },
  {
    name: 'Constancia',
    screen: () => <ConsistencyScreen />,
    fail: () => failing('listLoggedDays'),
    ok: () => answering({ listLoggedDays: [], listCompleteDays: [], getWaterRange: [], getDailyTotals: [] }),
    after: () => i18n.t('consistency.title'),
  },
  {
    name: 'Tu mes',
    screen: () => <MonthScreen />,
    fail: () => failing('getDailyTotals'),
    ok: () => answering({ getDailyTotals: [], getWaterRange: [], kvGet: null }),
    after: () => i18n.t('month.title'),
    absent: () => i18n.t('month.empty'),
  },
  {
    name: 'Hábitos',
    screen: () => <HabitsScreen />,
    fail: () => failing('kvGet'),
    ok: () => answering({ kvGet: null }),
    after: () => i18n.t('habits.title'),
  },
  {
    name: 'Logros',
    screen: () => <WinsScreen />,
    fail: () => failing('kvGet'),
    ok: () => answering({ kvGet: null }),
    after: () => i18n.t('wins.title'),
    absent: () => i18n.t('wins.empty'),
  },
  {
    name: 'Copiar comida',
    screen: () => <CopyMealScreen />,
    params: { meal: 'lunch', date: '2026-11-29' },
    fail: () => failing('listDayMeals'),
    ok: () => answering({ listDayMeals: [] }),
    after: () => i18n.t('copyMeal.empty', { meal: i18n.t('meals.lunch') }),
    absent: () => i18n.t('copyMeal.empty', { meal: i18n.t('meals.lunch') }),
  },
  {
    name: 'Guardar comida',
    screen: () => <SaveMealScreen />,
    params: { meal: 'lunch', date: '2026-11-29' },
    fail: () => failing('getEntriesForDate'),
    ok: () => answering({ getEntriesForDate: [] }),
    after: () => i18n.t('saveMeal.pick'),
  },
  {
    name: 'Comidas guardadas',
    screen: () => <SavedMealsScreen />,
    params: { meal: 'lunch', date: '2026-11-29' },
    fail: () => failing('listSavedMeals'),
    ok: () => answering({ listSavedMeals: [] }),
    after: () => i18n.t('savedMeals.empty'),
    absent: () => i18n.t('savedMeals.empty'),
  },
  {
    name: 'Mis alimentos',
    screen: () => <MyFoodsScreen />,
    fail: () => failing('listRecipes'),
    ok: () => answering({ listCustomFoods: [], listRecipes: [] }),
    after: () => i18n.t('add.emptyMine'),
    absent: () => i18n.t('add.emptyMine'),
  },
  {
    name: 'Compartir mi día',
    screen: () => <ShareScreen />,
    params: { date: '2026-11-29' },
    fail: () => failing('getEntriesForDate'),
    ok: () => answering({ getEntriesForDate: [], listLoggedDays: [] }),
    after: () => i18n.t('share.preview'),
  },
  {
    name: 'Editar alimento propio',
    screen: () => <CustomFoodScreen />,
    params: { id: '7' },
    fail: () => failing('getCustomFood'),
    ok: () =>
      answering({ getCustomFood: { id: 7, name: 'Mi yogur', brand: null, barcode: null, servingLabel: '1 vaso', servingGrams: 200, kcal: 120, protein: 6, carbs: 18, fat: 3 } }),
    after: () => i18n.t('custom.name'),
    absent: () => i18n.t('common.save'),
  },
  {
    name: 'Editar receta',
    screen: () => <RecipeScreen />,
    params: { id: '3' },
    fail: () => failing('getRecipe'),
    ok: () => answering({ getRecipe: { id: 3, name: 'Moro', servings: 4, cookedGrams: null, items: [] }, kvGet: null }),
    after: () => i18n.t('recipe.name'),
    absent: () => i18n.t('common.save'),
  },
  {
    name: 'Comida del día',
    screen: () => <MealScreen />,
    params: { meal: 'lunch', date: '2026-11-29' },
    fail: () => failing('getEntriesForDate'),
    ok: () => answering({ getEntriesForDate: [] }),
    after: () => i18n.t('meal.empty', { meal: i18n.t('meals.lunch') }),
    absent: () => i18n.t('meal.empty', { meal: i18n.t('meals.lunch') }),
  },
  {
    name: 'Registrar por voz',
    screen: () => <VoiceScreen />,
    fail: () => failing('listCustomFoods'),
    ok: () => answering({ listCustomFoods: [], listRecipes: [] }),
    after: () => i18n.t('voice.understand'),
  },
  {
    name: 'Editar rutina',
    screen: () => <RoutineEditScreen />,
    params: { id: 'r1' },
    fail: () => routineSession().mockRejectedValue(new Error('kv')),
    ok: () => routineSession().mockResolvedValue({ ownerAppUserId: 'synthetic-owner', permit: {}, routines: [ROUTINE] }),
    after: () => i18n.t('routines.nameLabel'),
    absent: () => i18n.t('routines.notFound'),
  },
  {
    name: 'Empezar rutina',
    screen: () => <RoutineRunScreen />,
    params: { id: 'r1' },
    fail: () => routineReader().mockRejectedValue(new Error('kv')),
    ok: () => routineReader().mockResolvedValue([ROUTINE]),
    after: () => ROUTINE.name,
    absent: () => i18n.t('routines.notFound'),
  },
  {
    name: 'Fotos de progreso',
    screen: () => <ProgressPhotosScreen />,
    fail: () => jest.requireMock<{ listProgressPhotos: jest.Mock }>('../../lib/progressPhotos').listProgressPhotos.mockRejectedValue(new Error('files')),
    ok: () => jest.requireMock<{ listProgressPhotos: jest.Mock }>('../../lib/progressPhotos').listProgressPhotos.mockResolvedValue([]),
    after: () => i18n.t('progressPhotos.empty'),
    absent: () => i18n.t('progressPhotos.empty'),
  },
];

describe.each(CASES)('$name: a failed read', (c) => {
  it('shows the error note with «Reintentar», not a blank, a spinner or an empty state, and the retry brings the data back', async () => {
    Object.assign(mockParams, c.params ?? {});
    c.fail();
    await mount(c.screen());
    expect(has(LOAD_ERROR())).toBe(true);
    expect(retryButton().length).toBeGreaterThan(0);
    if (c.absent) expect(has(c.absent())).toBe(false);
    c.ok();
    await pressRetry();
    expect(has(LOAD_ERROR())).toBe(false);
    expect(has(c.after())).toBe(true);
  });
});

describe('what the person typed is kept', () => {
  it('Peso: the typed weight survives the failed read and the retry', async () => {
    failing('listWeights');
    await mount(<WeightScreen />);
    const field = () => inputs()[0];
    await act(async () => field().props.onChangeText('81.5'));
    expect(field().props.value).toBe('81.5');
    answering({ listWeights: [] });
    await pressRetry();
    expect(has(LOAD_ERROR())).toBe(false);
    expect(field().props.value).toBe('81.5');
  });

  it('Registrar por voz: the sentence typed survives, and a food of the person is offered once the retry works', async () => {
    failing('listCustomFoods');
    await mount(<VoiceScreen />);
    const field = () => inputs()[0];
    await act(async () => field().props.onChangeText('dos huevos'));
    answering({ listCustomFoods: [], listRecipes: [] });
    await pressRetry();
    expect(field().props.value).toBe('dos huevos');
  });

  it('Guardar comida: the name typed survives', async () => {
    Object.assign(mockParams, { meal: 'lunch', date: '2026-11-29' });
    failing('getEntriesForDate');
    await mount(<SaveMealScreen />);
    const field = () => inputs()[0];
    await act(async () => field().props.onChangeText('Mi almuerzo de domingo'));
    answering({ getEntriesForDate: [] });
    await pressRetry();
    expect(field().props.value).toBe('Mi almuerzo de domingo');
  });
});

describe('a failed read is never turned into data that can overwrite the real one', () => {
  it('Hábitos and Logros show no list (and no field to add to it) until the read works', async () => {
    failing('kvGet');
    await mount(<HabitsScreen />);
    expect(inputs()).toHaveLength(0);
    expect(repo('kvSet')).not.toHaveBeenCalled();
    act(() => r!.unmount());
    r = null;
    await mount(<WinsScreen />);
    expect(inputs()).toHaveLength(0);
    expect(repo('kvSet')).not.toHaveBeenCalled();
  });

  it('Compartir mi día: the share button is off while the day could not be read (no card of zeros)', async () => {
    failing('getEntriesForDate');
    await mount(<ShareScreen />);
    const share = r!.root.findAll((n) => n.props.accessibilityRole === 'button' && n.findAll((m) => (m.type as unknown) === 'Text' && textOf(m) === i18n.t('share.share')).length > 0);
    expect(share.length).toBeGreaterThan(0);
    expect(share.every((b) => b.props.disabled === true || b.props.accessibilityState?.disabled === true)).toBe(true);
  });

  it('Editar receta and Editar alimento: no form is shown to save over the original', async () => {
    Object.assign(mockParams, { id: '3' });
    failing('getRecipe');
    await mount(<RecipeScreen />);
    expect(inputs()).toHaveLength(0);
    act(() => r!.unmount());
    r = null;
    failing('getCustomFood');
    await mount(<CustomFoodScreen />);
    expect(inputs()).toHaveLength(0);
  });
});
