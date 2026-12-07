import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Alert } from 'react-native';

import { SetLog } from '../../components/SetLog';
import { Button, ErrorNote, Field, IconButton } from '../../components/ui';
import i18n from '../../i18n';
import { todayKey } from '../../lib/dates';
import type { WorkoutSet } from '../../db/repo';
import { ownExercise } from '../../lib/ownExercises';

let mockOwner: string | null;
let mockEpoch = 0;
let mockFocus: (() => void) | undefined;
let mockSwitching = false;
let mockTransition: ((phase: 'begin' | 'end') => void) | undefined;
const mockAdd = jest.fn<Promise<number>, [unknown, string?]>();
const mockDelete = jest.fn<Promise<void>, [number, string?]>();
const mockList = jest.fn(async (_exercise: string): Promise<WorkoutSet[]> => []);
const mockSaved = jest.fn();
const mockDeleted = jest.fn();
jest.mock('../../db/repo', () => ({
  listWorkoutSets: (id: string) => mockList(id),
  addWorkoutSet: (set: unknown, owner?: string) => mockAdd(set, owner),
  deleteWorkoutSet: (id: number, owner?: string) => mockDelete(id, owner),
}));
jest.mock('../../lib/accountState', () => ({
  getAccountTransitionVersion: () => mockEpoch,
  isAccountTransitioning: () => mockSwitching,
  subscribeAccountTransition: (cb: typeof mockTransition) => {
    mockTransition = cb;
    return () => { mockTransition = undefined; };
  },
}));
jest.mock('../../lib/workoutJournalOwner', () => ({ getWorkoutJournalOwner: async () => mockOwner }));
jest.mock('../../store/app', () => ({
  useApp: (selector: (value: unknown) => unknown) => selector({ profile: { units: 'metric' }, touchData: jest.fn() }),
}));
jest.mock('expo-router', () => {
  const react = jest.requireActual<typeof import('react')>('react');
  return { useFocusEffect: (cb: () => void) => react.useEffect(() => { mockFocus = cb; cb(); }, [cb]) };
});
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null, MaterialCommunityIcons: () => null }));
jest.mock('react-native-reanimated', () => ({ getUseOfValueInStyleWarning: () => null }));

let view: ReactTestRenderer | undefined;
beforeEach(async () => {
  await i18n.changeLanguage('es');
  mockOwner = 'fixture-a';
  mockEpoch = 0;
  mockSwitching = false;
  mockAdd.mockReset().mockResolvedValue(1);
  mockDelete.mockReset().mockResolvedValue();
  mockList.mockReset().mockResolvedValue([]);
  mockSaved.mockClear();
  mockDeleted.mockClear();
});
afterEach(async () => {
  await act(async () => { view?.unmount(); });
  view = undefined;
});
const mount = async () => act(async () => { view = create(<SetLog exercise={ownExercise('squat')!} source="free" onSaved={mockSaved} onDeleted={mockDeleted} />); });
const fields = () => view!.root.findAllByType(Field);
const save = () => view!.root.findAllByType(Button).find((b) => b.props.title === i18n.t('workout.addSet'))!.props.onPress();
const fill = async () => act(async () => {
  fields()[0].props.onChangeText('60,25');
  fields()[1].props.onChangeText('8');
});

it('keeps the typed draft and reports a localized inline failure if ownership becomes unavailable without a switch', async () => {
  mockAdd.mockRejectedValueOnce(new Error('workout_owner_unavailable'));
  await mount();
  await fill();
  await act(async () => { save(); });
  expect(JSON.stringify(view!.toJSON())).toContain('No pudimos verificar el perfil de entrenamiento.');
  expect(fields().map((f) => f.props.value)).toEqual(['60,25', '8']);
  expect(mockSaved).not.toHaveBeenCalled();
  await act(async () => { save(); });
  expect(mockAdd).toHaveBeenLastCalledWith(expect.objectContaining({ kg: 60.25, reps: 8 }), 'fixture-a');
  expect(fields().map((f) => f.props.value)).toEqual(['', '']);
  expect(mockSaved).toHaveBeenCalledTimes(1);
});

it('notifies the exact persisted set only after its owned deletion succeeds', async () => {
  const row: WorkoutSet = { id: 17, ownerAppUserId: 'fixture-a', date: todayKey(), exercise: 'squat', setNo: 1, kg: 60, reps: 8, seconds: null, source: 'free', createdAt: 1 };
  mockList.mockResolvedValue([row]);
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  try {
    await mount();
    await act(async () => { view!.root.findByType(IconButton).props.onPress(); });
    const actions = alert.mock.calls[0]?.[2] as { style?: string; onPress?: () => Promise<void> }[];
    const confirm = actions.find((action) => action.style === 'destructive');
    await act(async () => { await confirm?.onPress?.(); });
    expect(mockDelete).toHaveBeenCalledWith(17, 'fixture-a');
    expect(mockDeleted).toHaveBeenCalledWith({ id: 17, date: todayKey() });
  } finally {
    alert.mockRestore();
  }
});

it('drops the draft and ignores a late save result across a complete account switch', async () => {
  let finish!: (id: number) => void;
  mockAdd.mockReturnValueOnce(new Promise<number>((resolve) => { finish = resolve; }));
  await mount();
  await fill();
  await act(async () => { save(); save(); });
  expect(mockAdd).toHaveBeenCalledTimes(1);
  await act(async () => { mockEpoch++; mockSwitching = true; mockTransition?.('begin'); });
  expect(fields()).toHaveLength(0);
  await act(async () => { mockOwner = 'fixture-b'; mockSwitching = false; mockTransition?.('end'); });
  expect(fields().map((field) => field.props.value)).toEqual(['', '']);
  // Not silently empty: the form says the typed values were not carried over to this profile.
  expect(JSON.stringify(view!.toJSON())).toContain(i18n.t('workout.draftClearedBySwitch'));
  await act(async () => { finish(42); });
  expect(mockSaved).not.toHaveBeenCalled();
  expect(mockAdd).toHaveBeenCalledTimes(1);
});

it('does not query series without an owner and offers retry instead of showing a form', async () => {
  mockOwner = null;
  await i18n.changeLanguage('en');
  await mount();
  expect(mockList).not.toHaveBeenCalled();
  expect(fields()).toHaveLength(0);
  const state = view!.root.findByType(ErrorNote);
  expect(state.props.text).toBe('We could not verify your training profile. Try again.');
  await act(async () => { mockOwner = 'fixture-a'; await state.props.onRetry(); });
  expect(fields()).toHaveLength(2);
});

it.each(['missing', 'unavailable'] as const)('hides loaded series and capture during an unverified refresh (%s)', async (kind) => {
  const row: WorkoutSet = { id: 1, ownerAppUserId: 'fixture-a', date: todayKey(), exercise: 'squat', setNo: 1, kg: 63.5, reps: 8, seconds: null, source: 'free', createdAt: 1 };
  mockList.mockResolvedValue([row]);
  await mount();
  await fill();
  expect(JSON.stringify(view!.toJSON())).toMatch(/63[.,]5 kg/);
  const obsoleteSave = view!.root.findAllByType(Button).find((b) => b.props.title === i18n.t('workout.addSet'))!.props.onPress;
  if (kind === 'missing') mockOwner = null;
  else mockList.mockRejectedValueOnce(new Error('workout_owner_unavailable'));
  await act(async () => { mockFocus?.(); });
  expect(fields()).toHaveLength(0);
  expect(view!.root.findAllByType(Button).some((b) => b.props.title === i18n.t('workout.addSet'))).toBe(false);
  expect(JSON.stringify(view!.toJSON())).not.toMatch(/63[.,]5 kg/);
  await act(async () => { obsoleteSave(); });
  expect(mockAdd).not.toHaveBeenCalled();

  const retry = view!.root.findByType(ErrorNote).props.onRetry;
  await act(async () => { mockOwner = 'fixture-a'; await retry(); });
  expect(fields().map((f) => f.props.value)).toEqual(['60,25', '8']);
});

// The epoch does not change here: a real profile switch also fires the transition listener, which drops the draft
// (covered above). This only checks that the error itself never fails silently or clears the fields.
it.each(['workout_owner_changed', 'workout_owner_transition'])('keeps the draft and says why when a save is rejected with %s without a completed switch (en)', async (code) => {
  await i18n.changeLanguage('en');
  mockAdd.mockRejectedValueOnce(new Error(code));
  await mount();
  await fill();
  await act(async () => { save(); });
  expect(JSON.stringify(view!.toJSON())).toContain('We could not verify your training profile. Try again.');
  expect(fields().map((f) => f.props.value)).toEqual(['60,25', '8']);
  expect(mockSaved).not.toHaveBeenCalled();
});

it('says nothing about a lost draft when a profile switch finds the form empty', async () => {
  await mount();
  await act(async () => { mockEpoch++; mockSwitching = true; mockTransition?.('begin'); });
  await act(async () => { mockOwner = 'fixture-b'; mockSwitching = false; mockTransition?.('end'); });
  expect(fields()).toHaveLength(2);
  expect(JSON.stringify(view!.toJSON())).not.toContain(i18n.t('workout.draftClearedBySwitch'));
});

it('tells about typed values dropped by a profile switch, then clears the note on the next save', async () => {
  await mount();
  await fill();
  await act(async () => { mockEpoch++; mockSwitching = true; mockTransition?.('begin'); });
  await act(async () => { mockOwner = 'fixture-b'; mockSwitching = false; mockTransition?.('end'); });
  expect(fields().map((f) => f.props.value)).toEqual(['', '']);
  expect(JSON.stringify(view!.toJSON())).toContain(i18n.t('workout.draftClearedBySwitch'));
  await fill();
  await act(async () => { save(); });
  expect(mockAdd).toHaveBeenLastCalledWith(expect.objectContaining({ kg: 60.25, reps: 8 }), 'fixture-b');
  expect(JSON.stringify(view!.toJSON())).not.toContain(i18n.t('workout.draftClearedBySwitch'));
});
