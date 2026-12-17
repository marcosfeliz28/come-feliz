import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import RoutineEditScreen from '../../app/routine-edit';
import { ListRow, Small } from '../../components/ui';
import WorkoutMapScreen from '../../app/workout-map';
import { ExerciseThumb } from '../../components/ExerciseThumb';
import { FEATURES } from '../../config';
import { OWN_EXERCISE_STILLS } from '../../data/ownExerciseStills';
import { SELECTION_POSES } from '../../data/higgsfieldSelection';
import { SW15_APPROVED_CATALOG_POSES } from '../../data/sw15ApprovedCatalogPoses';
import { zoneExercises } from '../../data/zoneExercises';
import i18n from '../../i18n';
import { BODY_ZONES } from '../../lib/bodyMap21';
import { exerciseThumb } from '../../lib/exerciseThumb';
import { ownExercise, ownExercises } from '../../lib/ownExercises';
import { zoneRoleLabel } from '../../lib/zoneRoleLabels';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  router: { push: (...args: unknown[]) => mockPush(...args) },
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({ side: 'back', zone: 'lumbar' }),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('../../components/Sw15BodyMap', () => ({ Sw15BodyMap: () => null }));
jest.mock('../../components/edSubScreen', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { EdBackBar: () => null, EdSubTitle: () => null, EdSubScreen: View, EdSubLoading: () => null, EdPanel: View };
});
jest.mock('../../components/useUnsavedChangesGuard', () => ({ useUnsavedChangesGuard: () => ({ allowLeave: jest.fn() }) }));
jest.mock('../../lib/routineStore', () => ({ newRoutineId: () => 'qa' }));
jest.mock('../../lib/personalRoutineUi', () => ({
  openPersonalRoutineUiSession: async () => ({ ownerAppUserId: 'qa', routines: [] }),
}));
jest.mock('../../config', () => ({ ...jest.requireActual('../../config'), FEATURES: { ...jest.requireActual('../../config').FEATURES, plansPreview: true } }));

const setPreview = (enabled: boolean) => Object.assign(FEATURES, { plansPreview: enabled });
let tree: ReactTestRenderer;
let mounted = false;
afterEach(async () => {
  if (mounted) await act(async () => tree.unmount());
  mounted = false;
  setPreview(true);
  mockPush.mockClear();
});

it.each(['es', 'en'] as const)('opens expanded lumbar exercises with the selected role in %s', async (locale) => {
  await i18n.changeLanguage(locale);
  await act(async () => { tree = create(<WorkoutMapScreen />); mounted = true; });
  const toggle = tree.root.findByProps({ title: i18n.t('sw15Map.expanded') });
  await act(async () => toggle.props.onPress());
  const expected = zoneExercises('lumbar', 'all', locale);
  expect(tree.root.findAllByType(ExerciseThumb).map((node) => node.props.id)).toEqual(expected.map((e) => e.id));
  for (const [id, direct] of [['superman', true], ['remo-con-barra', false]] as const) {
    const label = ownExercise(id)!.name[locale];
    const row = tree.root.findAll((node) => node.props.accessibilityLabel === label && typeof node.props.onPress === 'function')[0];
    const role = locale === 'es' ? (direct ? 'Directo' : 'Indirecto') : (direct ? 'Direct' : 'Indirect');
    const zone = BODY_ZONES.find((item) => item.regionId === 'lumbar')![locale];
    expect(row.props.accessibilityValue.text).toBe(role + ' · ' + zone);
    await act(async () => { row.props.onPress(); });
    expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/workout-exercise', params: expect.objectContaining({
      id, expanded: '1', side: 'back', zone: 'lumbar', exerciseIds: expected.map((e) => e.id).join(','),
    }) });
  }
});

it('shows the thumbnail and roles before and after selecting an exercise in the routine builder', async () => {
  await i18n.changeLanguage('es');
  await act(async () => { tree = create(<RoutineEditScreen />); mounted = true; });
  const row = tree.root.findAllByType(ListRow).find((node) => node.props.title === ownExercise('squat')!.name.es)!;
  const roles = zoneRoleLabel('squat', 'es');
  expect(row.props.subtitle).toBe(roles);
  expect(row.props.image).toBe(exerciseThumb('squat', true));
  await act(async () => { row.props.onPress(); });
  expect(tree.root.findByType(ExerciseThumb).props.id).toBe('squat');
  expect(tree.root.findAllByType(Small).some((node) => node.props.children === roles)).toBe(true);
});

it('keeps expanded controls and labels out of the store UI', async () => {
  setPreview(false);
  await act(async () => { tree = create(<WorkoutMapScreen />); mounted = true; });
  expect(tree.root.findAllByProps({ title: i18n.t('sw15Map.expanded') })).toHaveLength(0);
  expect(tree.root.findAllByType(ExerciseThumb)).toHaveLength(0);
  expect(zoneRoleLabel('squat', 'es')).toBe('');
});

it('groups the roles by exercise and uses the local start image before the video poster', () => {
  expect(zoneRoleLabel('sentadilla-al-aire', 'es')).toBe(zoneRoleLabel('squat', 'es'));
  expect(zoneRoleLabel('squat', 'es')).toMatch(/^Directo · .+\nIndirecto · /);
  expect(zoneRoleLabel('squat', 'en')).toMatch(/^Direct · .+\nIndirect · /);
  expect(zoneRoleLabel('unavailable', 'es')).toBe('');
  for (const { id } of ownExercises()) {
    const start = SELECTION_POSES[id]?.thumb ?? SW15_APPROVED_CATALOG_POSES[id]?.thumb ?? OWN_EXERCISE_STILLS[id]?.[0];
    if (start !== undefined) expect(exerciseThumb(id, true)).toBe(start);
    else expect(exerciseThumb(id, true)).toBeDefined();
  }
});
