import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { AccessibilityInfo, AppState, type AppStateStatus } from 'react-native';
import RoutineRunScreen from '../../app/routine-run';

let mockEpoch = 0;
let mockSwitching = false;
const mockAccountListeners = new Set<(phase: 'begin' | 'end') => void>();
const mockBegin = () => {
  mockEpoch += 1;
  mockSwitching = true;
  for (const fn of mockAccountListeners) fn('begin');
};
const mockEnd = () => {
  mockSwitching = false;
  for (const fn of mockAccountListeners) fn('end');
};
jest.mock('../../lib/accountState', () => ({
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
jest.mock('../../db/repo', () => ({
  listWorkoutSetsForDate: jest.fn(async (date: string) => [{ id: 71, date, exercise: 'squat' }, { id: 98, date, exercise: 'squat' }]),
}));
jest.mock('../../lib/personalRoutineUi', () => ({
  readPersonalRoutinesForUi: jest.fn(async () => [{ id: 'qa-routine', name: 'QA', items: [{ exercise: 'squat', sets: 3, reps: 10 }] }]),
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

it.each([[320, 12], [359, 12], [360, undefined], [390, undefined]] as const)(
  'solo reduce el espacio entre bloques debajo de 360 dp (ancho: %i)',
  async (width, gap) => {
    mockWindowWidth = width;
    let tree: ReactTestRenderer | undefined;
    try {
      await act(async () => { tree = create(<RoutineRunScreen />); });
      const screen = tree!.root.findAllByProps({ testID: 'active-routine-screen' }).at(-1)!;
      expect(screen.props.style).toEqual(gap === undefined ? undefined : { gap });
    } finally {
      await act(async () => { tree?.unmount(); });
      mockWindowWidth = 390;
    }
  },
);

it('conserva el borrador al alternar técnica, conserva la ficha y controla el descanso', async () => {
  const originalState = AppState.currentState;
  AppState.currentState = 'active';
  jest.useFakeTimers();
  jest.setSystemTime(new Date('2026-12-04T18:00:00Z'));
  let tree: ReactTestRenderer | undefined;
  try {
    await act(async () => { tree = create(<RoutineRunScreen />); });
    const draft = () => tree!.root.findAllByProps({ testID: 'series-qa-draft' }).at(-1)!;
    const button = (label: string) => tree!.root.findAllByProps({ accessibilityLabel: label }).find((node) => typeof node.props.onPress === 'function');
    const press = async (label: string) => {
      const control = button(label);
      expect(control).toBeDefined();
      await act(async () => control!.props.onPress());
    };
    await act(async () => draft().props.onChangeText('37.5'));
    await press('Ver técnica');
    expect(draft().props.value).toBe('37.5');
    await press('areas.training.explore.details');
    expect(mockPush).toHaveBeenCalledWith(expect.objectContaining({
      pathname: '/workout-exercise', params: expect.objectContaining({ id: 'squat', source: 'free' }),
    }));
    await press('Volver a la serie');
    expect(draft().props.value).toBe('37.5');
    await press('qa-save');
    expect(JSON.stringify(tree!.toJSON())).toContain('1 / 3');
    expect(JSON.stringify(tree!.toJSON())).toContain('Descanso · 1:00');
    await press('Añadir 15 segundos');
    expect(JSON.stringify(tree!.toJSON())).toContain('Descanso · 1:15');
    mockSetLogRender.mockClear();
    await act(async () => { jest.advanceTimersByTime(1000); });
    expect(mockSetLogRender).not.toHaveBeenCalled();
    await press('qa-delete');
    expect(JSON.stringify(tree!.toJSON())).toContain('0 / 3');
    expect(JSON.stringify(tree!.toJSON())).toContain('Descanso · 1:14');
    await press('Saltar');
    expect(button('Saltar')).toBeUndefined();
    await press('routines.run.finish');
    expect(JSON.stringify(tree!.toJSON())).toContain('Total QA: 0');
    expect(JSON.stringify(tree!.toJSON())).not.toContain('Total QA: 1');
  } finally {
    await act(async () => { tree?.unmount(); });
    AppState.currentState = originalState;
    jest.useRealTimers();
  }
});

it('retoma el descanso restante al volver al primer plano sin perder borrador ni serie', async () => {
  const originalState = AppState.currentState;
  AppState.currentState = 'active';
  jest.useFakeTimers();
  jest.setSystemTime(new Date('2026-12-04T18:00:00Z'));
  const subscriptions = new Set<(state: AppStateStatus) => void>();
  const observe = jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, listener) => {
    subscriptions.add(listener);
    return { remove: () => { subscriptions.delete(listener); } };
  });
  const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
  let tree: ReactTestRenderer | undefined;
  try {
    await act(async () => { tree = create(<RoutineRunScreen />); });
    const draft = () => tree!.root.findAllByProps({ testID: 'series-qa-draft' }).at(-1)!;
    const press = async (label: string) => {
      const node = tree!.root.findAllByProps({ accessibilityLabel: label }).find((item) => typeof item.props.onPress === 'function');
      expect(node).toBeDefined();
      await act(async () => node!.props.onPress());
    };
    const display = () => JSON.stringify(tree!.toJSON());
    const change = async (state: AppStateStatus) => {
      await act(async () => {
        AppState.currentState = state;
        for (const listener of subscriptions) listener(state);
      });
    };
    await press('qa-save');
    await act(async () => draft().props.onChangeText('37.5'));
    expect(display()).toContain('1 / 3');
    expect(display()).toContain('1:00');
    await change('background');
    await act(async () => jest.advanceTimersByTime(21000));
    expect(display()).toContain('1:00');
    await change('active');
    expect(display()).toContain('0:39');
    expect(draft().props.value).toBe('37.5');
    expect(display()).toContain('1 / 3');
    await change('background');
    await act(async () => jest.advanceTimersByTime(40000));
    await change('active');
    expect(display()).not.toContain('0:39');
    expect(draft().props.value).toBe('37.5');
    expect(announce).toHaveBeenCalledTimes(1);
    await change('active');
    expect(announce).toHaveBeenCalledTimes(1);
  } finally {
    await act(async () => { tree?.unmount(); });
    observe.mockRestore();
    announce.mockRestore();
    AppState.currentState = originalState;
    jest.useRealTimers();
  }
});

it('limpia borrador, contador y descanso al cambiar entre dos perfiles de prueba', async () => {
  let tree: ReactTestRenderer | undefined;
  const observe = jest.spyOn(AppState, 'addEventListener').mockReturnValue({ remove: () => {} });
  const readRoutine = jest.requireMock('../../lib/personalRoutineUi').readPersonalRoutinesForUi as jest.Mock;
  readRoutine.mockResolvedValueOnce([{ id: 'qa-routine', name: 'Perfil ficticio A', items: [{ exercise: 'squat', sets: 3, reps: 10 }] }]);
  readRoutine.mockResolvedValueOnce([{ id: 'qa-routine', name: 'Perfil ficticio B', items: [{ exercise: 'squat', sets: 4, reps: 10 }] }]);
  try {
    await act(async () => { tree = create(<RoutineRunScreen />); });
    const draft = () => tree!.root.findAllByProps({ testID: 'series-qa-draft' }).at(-1)!;
    const save = tree!.root.findAllByProps({ accessibilityLabel: 'qa-save' }).find((item) => typeof item.props.onPress === 'function');
    await act(async () => save!.props.onPress());
    await act(async () => draft().props.onChangeText('37.5'));
    expect(JSON.stringify(tree!.toJSON())).toContain('1 / 3');
    await act(async () => mockBegin());
    expect(tree!.root.findAllByProps({ testID: 'series-qa-draft' })).toHaveLength(0);
    await act(async () => mockEnd());
    expect(JSON.stringify(tree!.toJSON())).toContain('0 / 4');
    expect(JSON.stringify(tree!.toJSON())).not.toContain('Descanso');
    expect(draft().props.value).toBe('');
  } finally {
    if (mockSwitching) await act(async () => mockEnd());
    await act(async () => { tree?.unmount(); });
    observe.mockRestore();
  }
});
