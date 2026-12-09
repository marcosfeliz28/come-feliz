import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import RoutineEditScreen from '../../app/routine-edit';
import { ROUTINE_LIMITS, type Routine } from '../../lib/routines';

const mockParams: { id?: string; add?: string } = {};
let mockLocale: 'es' | 'en';
let mockRoutines: Routine[];
const mockWrite = jest.fn(async (_routines: Routine[], _owner?: string) => undefined);
let mockOwner = 'synthetic-owner';
let mockWriteFailures = 0;
const mockBack = jest.fn();
// The unsaved-changes question (QA encargo 51) needs a navigator; it has its own tests (unsavedChangesGuard.test.tsx).
jest.mock('../../components/useUnsavedChangesGuard', () => ({ useUnsavedChangesGuard: () => ({ allowLeave: () => undefined, blockLeave: () => undefined }) }));
jest.mock('expo-router', () => ({
  router: { back: () => mockBack() }, Stack: { Screen: () => null },
  useLocalSearchParams: () => mockParams,
}));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      if (key !== 'routines.alreadyInRoutine') return key;
      const { es } = jest.requireActual<typeof import('../../i18n/es')>('../../i18n/es');
      const { en } = jest.requireActual<typeof import('../../i18n/en')>('../../i18n/en');
      return (mockLocale === 'es' ? es : en).routines.alreadyInRoutine;
    },
  }),
}));
jest.mock('../../i18n', () => ({ currentLocale: () => mockLocale }));
jest.mock('../../store/app', () => ({ useApp: () => jest.fn() }));
jest.mock('../../lib/routineStore', () => ({
  newRoutineId: (() => { let id = 0; return () => String(++id); })(),
}));
jest.mock('../../lib/personalRoutineUi', () => ({
  openPersonalRoutineUiSession: async () => ({ ownerAppUserId: mockOwner, permit: { owner: mockOwner }, routines: mockRoutines }),
  savePersonalRoutineUiSession: async (session: { permit: { owner: string } }, routines: Routine[]) => {
    // A stale permit (another owner now, or a failure injected by the test) is refused, like the real store does.
    if (mockWriteFailures > 0 || session.permit.owner !== mockOwner) {
      mockWriteFailures = Math.max(0, mockWriteFailures - 1);
      throw new Error('personal_routine_owner_changed');
    }
    return mockWrite(routines, session.permit.owner);
  },
}));
jest.mock('react-native/Libraries/Alert/Alert', () => ({ alert: jest.fn() }));
jest.mock('../../lib/exerciseThumb', () => ({ exerciseThumb: () => undefined }));
jest.mock('../../lib/workoutDisplay', () => ({ timedUnit: () => null }));
jest.mock('../../components/ExerciseThumb', () => ({ ExerciseThumb: () => null }));
jest.mock('../../theme', () => ({ font: {}, type: {}, spacing: {}, DENSITY: {}, useColors: () => ({}) }));
jest.mock('../../components/edSubScreen', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { EdSubScreen: View, EdPanel: View, EdSubLoading: () => null };
});
jest.mock('../../lib/ownExercises', () => {
  const canonicalOwnId = (id: string) => id === 'sentadilla-al-aire' ? 'squat' : id;
  return {
    canonicalOwnId,
    ownExercise: (id: string) => ({
      id: canonicalOwnId(id),
      name: { es: canonicalOwnId(id), en: canonicalOwnId(id) },
    }),
    searchOwn: () => [],
  };
});
jest.mock('../../components/typography', () => ({ Text: jest.requireActual('react-native').Text }));
jest.mock('../../components/ui', () => {
  const { createElement } = jest.requireActual<typeof import('react')>('react');
  const { Text, View, Pressable, TextInput } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    Button: ({ title, onPress }: { title: string; onPress: () => void }) =>
      createElement(Pressable, { accessibilityLabel: title, onPress }, createElement(Text, null, title)),
    Field: ({ label, value }: { label: string; value: string }) => createElement(TextInput, { testID: label, value }),
    Card: View, Screen: View, Small: Text, SectionTitle: Text, ListRow: View,
    IconButton: View, EmptyState: View, ErrorNote: View, PageHeader: () => null, Loading: () => null,
  };
});

let tree: ReactTestRenderer;
const existing = { exercise: 'sentadilla-al-aire', sets: 4, reps: 7 };
beforeEach(() => {
  mockParams.id = 'qa-routine';
  mockParams.add = 'squat';
  mockLocale = 'es';
  mockRoutines = [{ id: 'qa-routine', name: 'QA', items: [existing], createdAt: 1, updatedAt: 1 }];
  mockWrite.mockClear();
  mockBack.mockClear();
  mockOwner = 'synthetic-owner';
  mockWriteFailures = 0;
});
afterEach(async () => { await act(async () => tree?.unmount()); });

const open = async () => { await act(async () => { tree = create(<RoutineEditScreen />); }); };
const sets = () => tree.root.findAll((node) => typeof node.type === 'string' && node.props.testID === 'routines.setsLabel');

it.each([
  ['es', 'Este ejercicio ya está en la rutina.'],
  ['en', 'This exercise is already in the routine.'],
] as const)('does not stage a second copy via an alias (%s)', async (locale, notice) => {
  mockLocale = locale;
  await open();
  expect(JSON.stringify(tree.toJSON())).toContain(notice);
  expect(sets()).toHaveLength(1);
  expect(sets()[0].props.value).toBe('4');
  expect(mockWrite).not.toHaveBeenCalled();
});

it('keeps a full editable routine within the item limit', async () => {
  mockParams.add = 'bench';
  mockRoutines[0].items = Array.from({ length: ROUTINE_LIMITS.items }, () => existing);
  await open();
  expect(JSON.stringify(tree.toJSON())).toContain('routines.itemsFull');
  expect(sets()).toHaveLength(ROUTINE_LIMITS.items);
  expect(mockWrite).not.toHaveBeenCalled();
});

it('stages a new exercise but does not save without confirmation', async () => {
  mockParams.add = 'bench';
  await open();
  expect(sets().map((item) => item.props.value)).toEqual(['4', '3']);
  expect(mockWrite).not.toHaveBeenCalled();
});

const pressSave = async () => {
  const save = tree.root.findAll((node) => node.props.accessibilityLabel === 'routines.save' && typeof node.props.onPress === 'function')[0];
  await act(async () => { await save.props.onPress(); });
};

it('reloads a stale permit on a save failure and saves the same draft, without losing it', async () => {
  mockParams.add = 'bench';
  await open();
  mockWriteFailures = 1;
  await pressSave();
  expect(mockWrite).toHaveBeenCalledTimes(1);
  expect(mockWrite.mock.calls[0][0][0].items.map((item) => item.exercise)).toEqual(['sentadilla-al-aire', 'bench']);
  expect(mockBack).toHaveBeenCalledTimes(1);
});

it('if the profile changed, keeps the draft on screen with a message and never saves it into the other profile', async () => {
  mockParams.add = 'bench';
  await open();
  mockOwner = 'synthetic-other-owner';
  await pressSave();
  expect(mockWrite).not.toHaveBeenCalled();
  expect(mockBack).not.toHaveBeenCalled();
  expect(JSON.stringify(tree.toJSON())).toContain('routines.ownerChangedDraft');
  expect(sets().map((item) => item.props.value)).toEqual(['4', '3']);
  // Still the other profile: nothing is saved.
  await pressSave();
  expect(mockWrite).not.toHaveBeenCalled();
  // The same profile is back: the draft is saved to it.
  mockOwner = 'synthetic-owner';
  await pressSave();
  expect(mockWrite).toHaveBeenCalledWith(expect.any(Array), 'synthetic-owner');
  expect(mockBack).toHaveBeenCalledTimes(1);
});
