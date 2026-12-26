import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import RoutineEditScreen from '../../app/routine-edit';
import { ownExercises } from '../../lib/ownExercises';
import type { Routine } from '../../lib/routines';

// The real library and search; only the store, navigation and drawing are replaced.
const mockParams: { id?: string } = {};
let mockRoutines: Routine[] = [];
jest.mock('../../components/useUnsavedChangesGuard', () => ({ useUnsavedChangesGuard: () => ({ allowLeave: () => undefined }) }));
jest.mock('expo-router', () => ({ router: { back: () => undefined }, useLocalSearchParams: () => mockParams }));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
jest.mock('../../i18n', () => ({ currentLocale: () => 'es' }));
jest.mock('../../store/app', () => ({ useApp: () => jest.fn() }));
jest.mock('../../lib/routineStore', () => ({ newRoutineId: (() => { let id = 0; return () => `k${++id}`; })() }));
jest.mock('../../lib/personalRoutineUi', () => ({
  openPersonalRoutineUiSession: async () => ({ ownerAppUserId: 'synthetic-owner', routines: mockRoutines }),
  savePersonalRoutineUiSession: async (_session: unknown, routines: Routine[]) => { mockRoutines = JSON.parse(JSON.stringify(routines)); },
}));
jest.mock('../../lib/exerciseThumb', () => ({ exerciseThumb: () => undefined }));
jest.mock('../../lib/zoneRoleLabels', () => ({ zoneRoleLabel: () => '' }));
jest.mock('../../components/ExerciseThumb', () => ({ ExerciseThumb: () => null }));
jest.mock('../../components/approvedObjects', () => ({ TANDA3_OBJECTS: { inv15: {} } }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('../../theme', () => ({ font: {}, type: {}, spacing: {}, DENSITY: {}, useColors: () => ({}) }));
jest.mock('../../components/edSubScreen', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { EdSubScreen: View, EdPanel: View, EdSubLoading: () => null };
});
jest.mock('../../components/typography', () => ({ Text: jest.requireActual('react-native').Text }));
jest.mock('../../components/ui', () => {
  const { createElement } = jest.requireActual<typeof import('react')>('react');
  const { Text, View, Pressable, TextInput } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    Button: ({ title, onPress }: { title: string; onPress: () => void }) => createElement(Pressable, { accessibilityLabel: title, onPress }),
    Field: ({ label, value, onChangeText }: { label?: string; value: string; onChangeText: (v: string) => void }) => createElement(TextInput, { testID: label ?? 'search', value, onChangeText }),
    ListRow: ({ title, icon, onPress }: { title: string; icon?: string; onPress: () => void }) => createElement(Pressable, { testID: `row:${title}`, accessibilityHint: icon, onPress }),
    Small: Text, SectionTitle: Text, IconButton: View, EmptyState: View, ErrorNote: View,
  };
});

let tree: ReactTestRenderer;
beforeEach(() => { delete mockParams.id; mockRoutines = []; });
afterEach(async () => { await act(async () => tree.unmount()); });

const open = async () => { await act(async () => { tree = create(<RoutineEditScreen />); }); };
const host = (match: (id: string) => boolean) => tree.root.findAll((n) => typeof n.type === 'string' && typeof n.props.testID === 'string' && match(n.props.testID));
const row = (name: string) => tree.root.findAll((n) => n.props.testID === `row:${name}` && typeof n.props.onPress === 'function')[0].props.onPress as () => void;
const tap = async (name: string) => { await act(async () => { row(name)(); }); };
const added = () => host((id) => id === 'routines.setsLabel').length;
const shown = () => tree.root.findAll((n) => String(n.type) === 'Text' && /^\d+\. /.test(String(n.props.children))).map((n) => String(n.props.children));
const save = async () => {
  await act(async () => { tree.root.findByProps({ testID: 'routines.nameLabel' }).props.onChangeText('Casa'); });
  await act(async () => { await tree.root.findAll((n) => n.props.accessibilityLabel === 'routines.save' && n.props.onPress)[0].props.onPress(); });
};

const FOUR = ['Abdominal con giro en banco inclinado', 'Abdominal en máquina', 'Superman', 'Zancada hacia atrás'];

it('adds four different exercises, saves, reopens and keeps four different ones', async () => {
  await open();
  for (const name of FOUR) await tap(name);
  await save();
  const ids = mockRoutines[0].items.map((i) => i.exercise);
  expect(ids).toEqual(FOUR.map((n) => ownExercises().find((e) => e.name.es === n)!.id));
  expect(new Set(ids).size).toBe(4);
  mockParams.id = mockRoutines[0].id;
  await act(async () => tree.unmount());
  await open();
  expect(shown()).toEqual(FOUR.map((n, i) => `${i + 1}. ${n}`));
});

it('tapping the same row three times keeps one copy and says so', async () => {
  await open();
  for (let i = 0; i < 3; i++) await tap(FOUR[0]);
  expect(added()).toBe(1);
  expect(JSON.stringify(tree.toJSON())).toContain('routines.alreadyInRoutine');
  await tap(FOUR[1]);
  expect(added()).toBe(2);
  expect(JSON.stringify(tree.toJSON())).not.toContain('routines.alreadyInRoutine');
});

it('two taps before a re-render still add one copy', async () => {
  await open();
  await act(async () => {
    const onPress = row(FOUR[0]);
    onPress();
    onPress();
  });
  expect(added()).toBe(1);
});

it('the tapped row itself shows it is already added, and only that row', async () => {
  const mark = (name: string) => tree.root.findAll((n) => n.props.testID === `row:${name}`)[0].props.accessibilityHint;
  await open();
  expect(mark(FOUR[0])).toBe('add-circle-outline');
  await tap(FOUR[0]);
  expect(mark(FOUR[0])).toBe('checkmark-circle');
  expect(mark(FOUR[1])).toBe('add-circle-outline');
});

it('an old routine saved with repeats keeps them on saving, and one can be removed', async () => {
  const id = (name: string) => ownExercises().find((e) => e.name.es === name)!.id;
  await open();
  await tap(FOUR[0]);
  await save();
  const [item] = mockRoutines[0].items;
  mockRoutines = [{ ...mockRoutines[0], items: [item, { ...item }, { ...item }, { ...item, exercise: id(FOUR[1]) }] }];
  mockParams.id = mockRoutines[0].id;
  await act(async () => tree.unmount());
  await open();
  const repeated = [`1. ${FOUR[0]}`, `2. ${FOUR[0]}`, `3. ${FOUR[0]}`, `4. ${FOUR[1]}`];
  expect(shown()).toEqual(repeated);
  await save();
  expect(mockRoutines[0].items.map((i) => i.exercise)).toEqual([id(FOUR[0]), id(FOUR[0]), id(FOUR[0]), id(FOUR[1])]);

  await act(async () => tree.unmount());
  await open();
  await act(async () => { tree.root.findAll((n) => n.props.label === 'routines.remove' && n.props.onPress)[0].props.onPress(); });
  expect(shown()).toEqual([`1. ${FOUR[0]}`, `2. ${FOUR[0]}`, `3. ${FOUR[1]}`]);
  await save();
  expect(mockRoutines[0].items).toHaveLength(3);
});
