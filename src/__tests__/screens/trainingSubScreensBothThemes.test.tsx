/*
 * UI audit of 8 Dec 2026, §4.6: the sub-screens of Entrenar now use the editorial shell (EdSubScreen: «‹ Atrás», the brand,
 * the serif title, EdCard). The theme changes only the colors: light and dark show the same texts, controls and fields, in the
 * same order.
 */
import RecordsScreen from '../../app/records';
import RecordsCompareScreen from '../../app/records-compare';
import RoutineEditScreen from '../../app/routine-edit';
import RoutineRunScreen from '../../app/routine-run';
import TrainingInProgressScreen from '../../app/training-in-progress';
import WorkoutScreen from '../../app/workout';
import RoutinesScreen from '../../app/routines';
import WorkoutAgenda from '../../app/workout-agenda';
import WorkoutExerciseScreen from '../../app/workout-exercise';
import WorkoutLibraryScreen from '../../app/workout-library';
import WorkoutMapScreen from '../../app/workout-map';
import WorkoutTools from '../../app/workout-tools';
import i18n from '../../i18n';
import { useApp } from '../../store/app';
import { bothThemes } from '../../testSupport/themeOutline';

let mockParams: Record<string, string> = {};
const mockSets = [
  { id: 1, ownerAppUserId: 'owner-a', date: '2026-12-01', exercise: 'squat', setNo: 1, kg: 40, reps: 10, seconds: null, source: 'free', createdAt: 1 },
  { id: 2, ownerAppUserId: 'owner-a', date: '2026-12-05', exercise: 'squat', setNo: 1, kg: 42.5, reps: 8, seconds: null, source: 'free', createdAt: 2 },
];
const mockRoutine = { id: 'r1', name: 'Pierna', items: [{ exercise: 'squat', sets: 3, reps: 10 }], createdAt: 1, updatedAt: 1 };

jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
  Stack: { Screen: () => null },
  Redirect: () => null,
  useFocusEffect: (fn: () => void | (() => void)) => {
    const react = jest.requireActual<typeof import('react')>('react');
    react.useEffect(() => fn(), []);
  },
  useLocalSearchParams: () => mockParams,
  useNavigation: () => ({ addListener: () => () => undefined, getState: () => undefined }),
  useRoute: () => ({ key: 'k' }),
  usePathname: () => '/training',
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => {
  const mockReact = jest.requireActual<typeof import('react')>('react');
  const icon = () => mockReact.createElement('Icon');
  return { Ionicons: icon, MaterialCommunityIcons: icon };
});

jest.mock('expo-haptics', () => ({ notificationAsync: jest.fn(), NotificationFeedbackType: { Success: 'success' } }));
jest.mock('../../lib/notifications', () => ({ applyReminders: jest.fn(async () => undefined), reminderTexts: () => ({}) }));
jest.mock('expo-video', () => ({ useVideoPlayer: () => ({}), VideoView: () => null }));
// The leave-without-saving guard needs a navigator; this test only reads the page.
jest.mock('../../components/useUnsavedChangesGuard', () => ({ useUnsavedChangesGuard: () => ({ allowLeave: () => undefined, blockLeave: () => undefined }) }));
jest.mock('../../components/SetLog', () => ({ SetLog: () => null }));
jest.mock('../../components/OwnExerciseMedia', () => ({ OwnExerciseMedia: () => null }));
jest.mock('../../components/TrainingRunBridgeLauncher', () => ({ TrainingRunBridgeLauncher: () => null }));
jest.mock('../../components/Atlas3D', () => ({ Atlas3D: () => null }));
jest.mock('../../lib/accountState', () => ({
  getActiveAppUserId: async () => 'owner-a',
  isAccountTransitioning: () => false,
  getAccountTransitionVersion: () => 0,
  subscribeAccountTransition: () => () => undefined,
  getLinkedAccount: async () => null,
  subscribeLinkedAccount: () => () => undefined,
}));
jest.mock('../../lib/personalRoutineUi', () => ({
  openPersonalRoutineUiSession: jest.fn(async () => ({ ownerAppUserId: 'owner-a', permit: {}, routines: [mockRoutine] })),
  savePersonalRoutineUiSession: jest.fn(async () => undefined),
  readPersonalRoutinesForUi: jest.fn(async () => [mockRoutine]),
}));
jest.mock('../../lib/sw15Agenda', () => ({
  readSw15Agenda: jest.fn(async () => {
    const dates = jest.requireActual<typeof import('../../lib/dates')>('../../lib/dates');
    return { [dates.addDays(dates.todayKey(), -1)]: 'r1' };
  }),
  writeSw15AgendaDay: jest.fn(async () => ({})),
}));
jest.mock('../../db/repo', () => {
  const methods = new Map<string, unknown>();
  return new Proxy(
    {
      listWorkoutSets: jest.fn(async (exercise: string) => mockSets.filter((s) => s.exercise === exercise)),
      listOwnWorkoutSets: jest.fn(async () => mockSets),
      kvGet: jest.fn(async () => null),
    },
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
beforeEach(() => {
  mockParams = {};
  useApp.setState({ mode: 'advanced' });
});

it.each([
  ['Agenda', () => <WorkoutAgenda />, 'areas.training.agenda.title'],
  ['Comparar récords', () => <RecordsCompareScreen />, 'compareRecords.title'],
  ['Biblioteca', () => <WorkoutLibraryScreen />, 'sw15Library.title'],
  ['Mis rutinas', () => <RoutinesScreen />, 'routines.title'],
  ['Mis récords', () => <RecordsScreen />, 'trainingCopy.history'],
  ['Mapa corporal', () => <WorkoutMapScreen />, 'sw15Map.title'],
  ['Ejercicios por zona', () => <WorkoutScreen />, 'workout.title'],
  ['Entrenamiento en curso', () => <TrainingInProgressScreen />, 'trainingBridge.title'],
])('%s: the same texts, controls and fields in light and dark', async (_name, element, titleKey) => {
  const { light, dark } = await bothThemes(element);
  expect(light.texts).toContain(i18n.t(titleKey));
  expect(light.controls[0]).toBe(`button:${i18n.t('common.back')}`);
  expect(dark).toEqual(light);
});

it('Agenda and Comparar récords show their loaded content, not the waiting state', async () => {
  expect((await bothThemes(() => <WorkoutAgenda />)).light.controls).toContain('button:Pierna');
  expect((await bothThemes(() => <RecordsCompareScreen />)).light.texts).toContain(i18n.t('compareRecords.pick'));
});

it('Editar rutina: the same texts, controls and fields in light and dark, with the routine loaded', async () => {
  mockParams = { id: 'r1' };
  const { light, dark } = await bothThemes(() => <RoutineEditScreen />);
  expect(light.texts).toContain(i18n.t('routines.editTitle'));
  expect(light.inputs).toContain(i18n.t('routines.nameLabel'));
  expect(dark).toEqual(light);
});

it('Rutina en curso: the same step, texts and controls in light and dark', async () => {
  mockParams = { id: 'r1' };
  const { light, dark } = await bothThemes(() => <RoutineRunScreen />);
  expect(light.texts).toContain('Pierna');
  expect(light.texts).toContain(i18n.t('routines.run.step', { n: 1, total: 1 }));
  expect(dark).toEqual(light);
});

it('Mis rutinas lists the routine', async () => {
  expect((await bothThemes(() => <RoutinesScreen />)).light.texts).toContain('Pierna');
});

it('Ficha del ejercicio: the same texts and controls in light and dark', async () => {
  mockParams = { id: 'squat' };
  const { light, dark } = await bothThemes(() => <WorkoutExerciseScreen />);
  expect(light.texts).toContain(i18n.t('workout.steps'));
  expect(light.controls).toContain(`button:${i18n.t('workout.addToRoutine')}`);
  expect(dark).toEqual(light);
});

it('Herramientas: the same texts and buttons in light and dark', async () => {
  const { light, dark } = await bothThemes(() => <WorkoutTools />);
  expect(light.texts).toContain(i18n.t('areas.training.tools.title'));
  expect(light.controls).toEqual([
    `button:${i18n.t('common.back')}`,
    `button:${i18n.t('common.home')}`,
    `button:${i18n.t('areas.training.tools.compare')}`,
    `button:${i18n.t('areas.training.tools.records')}`,
  ]);
  expect(dark).toEqual(light);
});
