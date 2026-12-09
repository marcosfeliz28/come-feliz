/*
 * L2-05: the routine's rest survives closing the app. Where the run is (the exercise and the end of the rest) is kept on the
 * phone; reopening comes back to the same exercise and the same end; at 0 it vibrates once; a rest already over when the app
 * is opened again is not brought back and never vibrates; «Saltar» removes it and plans the reminders again (its notice goes).
 */
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { AppState, type AppStateStatus } from 'react-native';
import RoutineRunScreen from '../../app/routine-run';
import { restClockShowing } from '../../lib/restTimer';

let mockEpoch = 0;
let mockSwitching = false;
const mockAccountListeners = new Set<(phase: 'begin' | 'end') => void>();
jest.mock('../../lib/accountState', () => ({
  getActiveAppUserId: async () => 'fixture-A',
  getAccountTransitionVersion: () => mockEpoch,
  isAccountTransitioning: () => mockSwitching,
  subscribeAccountTransition: (fn: (phase: 'begin' | 'end') => void) => {
    mockAccountListeners.add(fn);
    return () => { mockAccountListeners.delete(fn); };
  },
}));

const mockPush = jest.fn();
const mockSetLogRender = jest.fn();
let mockWindowWidth = 390;
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: mockWindowWidth, height: 720, scale: 1, fontScale: 1 }),
}));
jest.mock('expo-router', () => ({
  router: { push: (...args: unknown[]) => mockPush(...args), replace: jest.fn() },
  Stack: { Screen: () => null },
  useNavigation: () => undefined,
  useRoute: () => ({ key: undefined }),
  useLocalSearchParams: () => ({ id: 'qa-routine' }),
}));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, params?: { done?: number }) => {
      if (key === 'routines.run.doneOf') return `Total QA: ${params?.done}`;
      const { es } = jest.requireActual<typeof import('../../i18n/es')>('../../i18n/es');
      const name = key.startsWith('trainingCopy.') ? key.slice('trainingCopy.'.length) : '';
      return name in es.trainingCopy ? es.trainingCopy[name as keyof typeof es.trainingCopy] : key;
    },
  }),
}));
jest.mock('../../i18n', () => ({ currentLocale: () => 'es' }));
const mockKv = new Map<string, unknown>();
jest.mock('../../db/repo', () => ({
  listWorkoutSetsForDate: jest.fn(async (date: string) => [{ id: 71, date, exercise: 'squat' }, { id: 98, date, exercise: 'squat' }]),
  kvGet: jest.fn(async (k: string) => mockKv.get(k) ?? null),
  kvSet: jest.fn(async (k: string, v: unknown) => void mockKv.set(k, JSON.parse(JSON.stringify(v)))),
  kvDelete: jest.fn(async (k: string) => void mockKv.delete(k)),
}));
const mockApply = jest.fn(async (..._a: unknown[]) => undefined);
jest.mock('../../lib/notifications', () => ({ applyReminders: (...a: unknown[]) => mockApply(...a), reminderTexts: () => ({}) }));
jest.mock('../../store/app', () => ({ useApp: { getState: () => ({ reminders: {} }) } }));
const mockHaptic = jest.fn(async (..._a: unknown[]) => undefined);
jest.mock('expo-haptics', () => ({ notificationAsync: (...a: unknown[]) => mockHaptic(...a), NotificationFeedbackType: { Success: 'success' } }));
jest.mock('../../lib/personalRoutineUi', () => ({
  readPersonalRoutinesForUi: jest.fn(async () => [{ id: 'qa-routine', name: 'QA', items: [{ exercise: 'squat', sets: 3, reps: 10 }, { exercise: 'lunge', sets: 3, reps: 10 }] }]),
}));
jest.mock('../../lib/ownExercises', () => ({
  canonicalOwnId: (id: string) => id,
  ownExercise: (id: string) => ({ id, name: { es: 'Sentadilla', en: 'Squat' } }),
}));
jest.mock('../../components/ExerciseThumb', () => ({ ExerciseThumb: () => null }));
jest.mock('../../components/OwnExerciseMedia', () => ({ OwnExerciseMedia: () => null }));
jest.mock('../../theme', () => ({
  font: {}, type: {}, DENSITY: { section: 14 }, spacing: { md: 12, lg: 16 }, useColors: () => ({}),
}));
jest.mock('../../components/edSubScreen', () => {
  const { createElement } = jest.requireActual<typeof import('react')>('react');
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    EdSubScreen: ({ children, contentStyle }: React.PropsWithChildren<{ contentStyle?: import('react-native').StyleProp<import('react-native').ViewStyle> }>) =>
      createElement(View, { testID: 'active-routine-screen', style: contentStyle }, children),
    EdPanel: View, EdSubTitle: () => null, EdSubLoading: () => null,
  };
});
jest.mock('../../components/typography', () => ({ Text: jest.requireActual('react-native').Text }));
jest.mock('../../components/ui', () => {
  const { createElement } = jest.requireActual<typeof import('react')>('react');
  const { Text, View, Pressable } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    Button: ({ title, accessibilityLabel, onPress }: { title: string; accessibilityLabel?: string; onPress: () => void }) =>
      createElement(Pressable, { accessibilityLabel: accessibilityLabel ?? title, onPress }, createElement(Text, null, title)),
    Card: View,
    Screen: ({ children, contentStyle }: React.PropsWithChildren<{ contentStyle?: import('react-native').StyleProp<import('react-native').ViewStyle> }>) =>
      createElement(View, { testID: 'active-routine-screen', style: contentStyle }, children),
    Small: Text, SectionTitle: Text,
    EmptyState: View, ErrorNote: View, PageHeader: () => null, Loading: () => null,
  };
});
jest.mock('../../components/SetLog', () => {
  const { createElement, useState } = jest.requireActual<typeof import('react')>('react');
  const { View, TextInput, Pressable } = jest.requireActual<typeof import('react-native')>('react-native');
  function SetLog({ onSaved, onDeleted }: {
    onSaved: (payload: { id: number; date: string; records: string[] }) => void;
    onDeleted: (payload: { id: number; date: string }) => void;
  }) {
    const [draft, setDraft] = useState('');
    mockSetLogRender();
    return createElement(View, null,
      createElement(TextInput, { testID: 'series-qa-draft', value: draft, onChangeText: setDraft }),
      createElement(Pressable, { accessibilityLabel: 'qa-save', onPress: () => onSaved({ id: 71, date: '2026-12-04', records: [] }) }),
      createElement(Pressable, { accessibilityLabel: 'qa-delete', onPress: () => onDeleted({ id: 71, date: '2026-12-04' }) }),
    );
  }
  return { SetLog };
});


const START = new Date('2026-12-04T18:00:00Z').getTime();
let tree: ReactTestRenderer | undefined;
const display = () => JSON.stringify(tree!.toJSON());
const press = async (label: string) => {
  const node = tree!.root.findAllByProps({ accessibilityLabel: label }).find((item) => typeof item.props.onPress === 'function');
  expect(node).toBeDefined();
  await act(async () => node!.props.onPress());
};
const mount = async () => {
  await act(async () => { tree = create(<RoutineRunScreen />); });
  await act(async () => { await Promise.resolve(); });
};
const unmount = async () => {
  await act(async () => { tree?.unmount(); });
  tree = undefined;
};
const stored = () => mockKv.get('routineRun') as { index: number; restUntil: number | null } | undefined;

let originalState: AppStateStatus;
beforeEach(() => {
  originalState = AppState.currentState;
  AppState.currentState = 'active';
  jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });
  jest.setSystemTime(START);
  mockKv.clear();
  mockApply.mockClear();
  mockHaptic.mockClear();
});
afterEach(async () => {
  await unmount();
  AppState.currentState = originalState;
  jest.useRealTimers();
});

it('closing and opening the app keeps the exercise and the end of the rest; at 0 it vibrates once', async () => {
  await mount();
  await press('routines.run.next');
  await press('qa-save');
  expect(display()).toContain('Descanso · 1:00');
  expect(stored()).toMatchObject({ index: 1, restUntil: START + 60_000, sets: [{ id: 71, step: 1, date: '2026-12-04' }] });
  expect(mockApply).toHaveBeenCalled();
  // The app is closed 20 s later and opened again.
  await unmount();
  await act(async () => { jest.advanceTimersByTime(20_000); });
  await mount();
  // Back on the second (last) exercise: its button is «Terminar», with the set saved before closing.
  expect(display()).toContain('routines.run.finish');
  expect(display()).toContain('1 / 3');
  expect(display()).toContain('0:40');
  expect(restClockShowing()).toBe(true);
  await act(async () => { jest.advanceTimersByTime(40_000); });
  expect(display()).not.toContain('Descanso ·');
  expect(mockHaptic).toHaveBeenCalledTimes(1);
  // The notice is delivered at 0: the clock still counts as showing then (no banner over it), and stops a little later.
  expect(restClockShowing()).toBe(true);
  await act(async () => { jest.advanceTimersByTime(5_000); });
  expect(restClockShowing()).toBe(false);
  // The summary counts the set saved before closing.
  await press('routines.run.finish');
  await act(async () => { await Promise.resolve(); await Promise.resolve(); });
  expect(display()).toContain('Total QA: 1');
});

it('a rest already over when the app opens again is not brought back and never vibrates', async () => {
  await mount();
  await press('qa-save');
  await unmount();
  await act(async () => { jest.advanceTimersByTime(5 * 60_000); });
  await mount();
  expect(display()).not.toContain('Descanso ·');
  expect(mockHaptic).not.toHaveBeenCalled();
});

it('«Saltar» removes the rest and plans the reminders again, so its notice is cancelled; «Terminar» forgets the run', async () => {
  await mount();
  await press('qa-save');
  const before = mockApply.mock.calls.length;
  await press('Saltar');
  expect(stored()).toMatchObject({ restUntil: null });
  expect(mockApply.mock.calls.length).toBeGreaterThan(before);
  expect(mockHaptic).not.toHaveBeenCalled();
  await press('routines.run.next');
  await press('routines.run.finish');
  await act(async () => { await Promise.resolve(); });
  expect(mockKv.has('routineRun')).toBe(false);
});
