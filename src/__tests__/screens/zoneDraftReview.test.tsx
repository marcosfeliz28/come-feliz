import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import WorkoutMapScreen from '../../app/workout-map';
import { ExerciseThumb } from '../../components/ExerciseThumb';
import { ZoneDrafts } from '../../components/ZoneDrafts';
import { FEATURES } from '../../config';
import { EXTRA_ZONE_EXERCISES } from '../../data/extraZoneExercises';
import { PROPOSED_ZONE_EXERCISES } from '../../data/proposedZoneExercises';
import { zoneExercises } from '../../data/zoneExercises';
import { reviewByZone } from '../../data/zoneReview';
import i18n from '../../i18n';
import { BODY_ZONES } from '../../lib/bodyMap21';
import { canonicalOwnId, ownExercise, ownExercises, ownTexts } from '../../lib/ownExercises';
import { normalizeText } from '../../lib/search';

const mockPush = jest.fn();
const mockParams: { expanded?: string } = {};
jest.mock('expo-router', () => ({
  router: { push: (...args: unknown[]) => mockPush(...args) },
  Stack: { Screen: () => null },
  useLocalSearchParams: () => mockParams,
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('../../components/Sw15BodyMap', () => ({ Sw15BodyMap: () => null }));
jest.mock('../../components/edSubScreen', () => ({ EdBackBar: () => null, EdSubTitle: () => null }));
jest.mock('../../config', () => ({ ...jest.requireActual('../../config'), FEATURES: { ...jest.requireActual('../../config').FEATURES, plansPreview: true } }));

test.each(['es', 'en'] as const)('fills only the 111 shortfalls in the review projection, without adding any to the live catalog (%s)', locale => {
  const drafts = reviewByZone('all', locale);
  const ids = [...EXTRA_ZONE_EXERCISES, ...PROPOSED_ZONE_EXERCISES].map(e => canonicalOwnId(e.id));
  expect(new Set(ids).size).toBe(ids.length);
  for (const id of ids) expect(ownExercise(id)).toBeUndefined();
  const names = new Set([...ownExercises(), ...EXTRA_ZONE_EXERCISES].map(e => normalizeText(e.name[locale])));
  for (const proposal of PROPOSED_ZONE_EXERCISES) {
    const name = normalizeText(proposal.name[locale]);
    expect(names).not.toContain(name);
    names.add(name);
  }
  expect(BODY_ZONES).toHaveLength(21);
  const rows = [...drafts.values()].flat();
  expect(rows).toHaveLength(111);
  expect(rows.filter(r => EXTRA_ZONE_EXERCISES.includes(r.exercise))).toHaveLength(75);
  expect(rows.filter(r => PROPOSED_ZONE_EXERCISES.includes(r.exercise))).toHaveLength(36);
  for (const { regionId } of BODY_ZONES) {
    const current = zoneExercises(regionId, 'all', locale);
    const candidates = drafts.get(regionId) ?? [];
    expect(candidates).toHaveLength(Math.max(0, 20 - current.length));
    const combined = [...current, ...candidates.map(r => r.exercise)];
    expect(new Set(combined.map(e => canonicalOwnId(e.id))).size).toBe(combined.length);
    expect(combined.length).toBeGreaterThanOrEqual(20);
    for (const { exercise, role } of candidates) {
      expect(exercise.roles).toContainEqual({ regionId, rol: role });
      expect(exercise.name[locale].trim()).not.toBe('');
      expect(ownTexts(exercise, locale).steps.length).toBeGreaterThanOrEqual(2);
    }
  }
  for (const { exercise } of [...reviewByZone('strength', locale).values()].flat()) {
    expect(['P09', 'P10']).not.toContain(exercise.source);
    expect(['stretch', 'full_body']).not.toContain(exercise.zone);
  }
  expect(reviewByZone('plyometric', locale).size).toBe(0);
});

let screen: ReactTestRenderer | undefined;
afterEach(async () => {
  await act(async () => { screen?.unmount(); });
  screen = undefined;
  Object.assign(FEATURES, { plansPreview: true });
  delete mockParams.expanded;
  mockPush.mockClear();
});

async function pressLabel(label: string) {
  const row = screen!.root.findAll(node => node.props.accessibilityLabel === label && typeof node.props.onPress === 'function')[0];
  await act(async () => { row.props.onPress(); });
}

test.each(['es', 'en'] as const)('opens a draft directly from the expanded neck zone, with technique and review status in %s', async locale => {
  await i18n.changeLanguage(locale);
  await act(async () => { screen = create(<WorkoutMapScreen />); });
  const tree = screen!;
  expect(tree.root.findAllByType(ZoneDrafts)).toHaveLength(0);
  await act(async () => { tree.root.findByProps({ title: i18n.t('sw15Map.expanded') }).props.onPress(); });
  const neck = BODY_ZONES.find(area => area.regionId === 'cuello')!;
  await pressLabel(neck[locale]);
  const rows = reviewByZone('all', locale).get('cuello')!;
  expect(rows).toHaveLength(20);
  expect(tree.root.findByType(ZoneDrafts).props.available).toBe(0);
  expect(tree.root.findAllByType(ExerciseThumb)).toHaveLength(0);
  const { exercise, role } = rows[0]!;
  const row = tree.root.findByProps({ testID: 'review-' + exercise.id });
  expect(row.props.accessibilityValue.text).toBe(i18n.t(role === 'directo' ? 'sw15Map.draftDirect' : 'sw15Map.draftIndirect'));
  await pressLabel(exercise.name[locale]);
  expect(row.props.accessibilityState.expanded).toBe(true);
  const detail = tree.root.findByProps({ testID: 'technique-' + exercise.id });
  for (const step of ownTexts(exercise, locale).steps) {
    expect(detail.findAll(n => Array.isArray(n.props.children) && n.props.children.includes(step)).length).toBeGreaterThan(0);
  }
  await pressLabel(exercise.name[locale]);
  expect(row.props.accessibilityState.expanded).toBe(false);
  expect(mockPush).not.toHaveBeenCalled();
  await act(async () => { tree.root.findByProps({ title: i18n.t('sw15Map.original') }).props.onPress(); });
  expect(tree.root.findAllByType(ZoneDrafts)).toHaveLength(0);
});

test('a store deep link cannot activate draft controls', async () => {
  mockParams.expanded = '1';
  Object.assign(FEATURES, { plansPreview: false });
  await act(async () => { screen = create(<WorkoutMapScreen />); });
  expect(screen!.root.findAllByProps({ title: i18n.t('sw15Map.expanded') })).toHaveLength(0);
  expect(screen!.root.findAllByType(ZoneDrafts)).toHaveLength(0);
});
