import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import RoutineEditScreen from '../../app/routine-edit';
import { ListRow, Small } from '../../components/ui';
import WorkoutMapScreen from '../../app/workout-map';
import { ExerciseThumb } from '../../components/ExerciseThumb';
import { ScreenImage } from '../../components/ScreenImage';
import { FEATURES } from '../../config';
import { OWN_EXERCISE_STILLS } from '../../data/ownExerciseStills';
import { SELECTION_POSES } from '../../data/higgsfieldSelection';
import { SW15_APPROVED_CATALOG_POSES } from '../../data/sw15ApprovedCatalogPoses';
import { sw15ActiveRegions, sw15RegionExercises } from '../../data/sw15Atlas';
import { zoneExercises } from '../../data/zoneExercises';
import i18n from '../../i18n';
import { BODY_ZONES } from '../../lib/bodyMap21';
import { exerciseThumb } from '../../lib/exerciseThumb';
import { ownExercise, ownExercises } from '../../lib/ownExercises';
import { zoneRoleLabel } from '../../lib/zoneRoleLabels';

const mockPush = jest.fn();
const mockParams: { side: 'front' | 'back'; zone?: string } = { side: 'back', zone: 'lumbar' };
let mockWindowWidth = 390;
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ width: mockWindowWidth, height: 720, scale: 1, fontScale: 1 }),
}));
jest.mock('expo-router', () => ({
  router: { push: (...args: unknown[]) => mockPush(...args) },
  Stack: { Screen: () => null },
  useLocalSearchParams: () => mockParams,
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
  Object.assign(mockParams, { side: 'back', zone: 'lumbar' });
  mockWindowWidth = 390;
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

it.each([320, 390])('keeps active thumbnails legible and singly announced in the store UI at %i dp', async (width) => {
  mockWindowWidth = width;
  setPreview(false);
  const target = (['front', 'back'] as const).flatMap(side =>
    sw15ActiveRegions(side).map(area => ({ side, zone: area.id, count: sw15RegionExercises(area.id, 'all', 'es').length })),
  ).find(item => item.count > 0)!;
  Object.assign(mockParams, { side: target.side, zone: target.zone });
  await act(async () => { tree = create(<WorkoutMapScreen />); mounted = true; });
  expect(tree.root.findAllByProps({ title: i18n.t('sw15Map.expanded') })).toHaveLength(0);
  const thumbs = tree.root.findAllByType(ExerciseThumb);
  expect(thumbs.length).toBeGreaterThan(0);
  expect(tree.root.findAllByType(ScreenImage)).toHaveLength(thumbs.length);
  for (const image of tree.root.findAllByType(ScreenImage)) {
    expect(image.props).toMatchObject({ accessible: false, importantForAccessibility: 'no-hide-descendants' });
  }
  const rows = tree.root.findAll(node =>
    node.props.accessibilityRole === 'button' &&
    typeof node.props.accessibilityLabel === 'string' &&
    node.findAllByType(ExerciseThumb).length === 1,
  );
  const longest = rows.reduce((a, b) => a.props.accessibilityLabel.length >= b.props.accessibilityLabel.length ? a : b);
  expect(longest.findAllByType(ExerciseThumb)).toHaveLength(1);
  expect(longest.props.style({ pressed: false })).toMatchObject({ minHeight: 48, flexDirection: 'row', alignItems: 'center' });
  await act(async () => { longest.props.onPress(); });
  expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/workout-exercise', params: expect.objectContaining({
    id: expect.any(String), source: 'free', context: 'map',
  }) });
  expect(zoneRoleLabel('squat', 'es')).toBe('');
});

it('groups roles and resolves all 167 active thumbnails in preview and store modes, with a no-photo fallback', () => {
  expect(zoneRoleLabel('sentadilla-al-aire', 'es')).toBe(zoneRoleLabel('squat', 'es'));
  expect(zoneRoleLabel('squat', 'es')).toMatch(/^Directo · .+\nIndirecto · /);
  expect(zoneRoleLabel('squat', 'en')).toMatch(/^Direct · .+\nIndirect · /);
  expect(zoneRoleLabel('unavailable', 'es')).toBe('');
  expect(ownExercises()).toHaveLength(167);
  for (const { id } of ownExercises()) {
    const start = SELECTION_POSES[id]?.thumb ?? SW15_APPROVED_CATALOG_POSES[id]?.thumb ?? OWN_EXERCISE_STILLS[id]?.[0];
    if (start !== undefined) expect(exerciseThumb(id, true)).toBe(start);
    else expect(exerciseThumb(id, true)).toBeDefined();
    expect(exerciseThumb(id, false)).toBeDefined();
  }
  expect(exerciseThumb('qa-no-photo', true)).toBeUndefined();
  expect(exerciseThumb('qa-no-photo', false)).toBeUndefined();
});
