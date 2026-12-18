import { BODY_ZONES } from '../../lib/bodyMap21';
import { libraryRowThumb } from '../../lib/exerciseThumb';
import { CHALLENGE_EQUIVALENTS, ownExercises } from '../../lib/ownExercises';
import { sw15ExercisePoses } from '../../lib/sw15ExerciseDetail';
import { SW15_DISCIPLINES, sw15DisciplineExercises, sw15RegionExercises } from '../sw15Atlas';
import { zoneExercises } from '../zoneExercises';
import { exerciseZones, zoneRole } from '../zoneRoles';

const catalog = ownExercises();
const regions = BODY_ZONES.map(({ regionId }) => regionId);

test('preserves every original direct target and covers the 94 previously absent IDs', () => {
  const original = regions.flatMap((region) => sw15RegionExercises(region, 'all', 'es')
    .map(({ id }) => ({ id, region })));
  expect(original).toHaveLength(74);
  const legacy = new Set(original.map(({ id }) => id));
  expect(legacy.size).toBe(73);
  for (const { id, region } of original) expect(zoneRole(id, region)).toBe('directo');
  expect(catalog.filter(({ id }) => !legacy.has(id))).toHaveLength(94);
  expect(new Set(catalog.map(({ id }) => id)).size).toBe(167);
  for (const { id } of catalog) {
    const roles = exerciseZones(id);
    expect(roles.length).toBeGreaterThan(0);
    expect(new Set(roles.map((r) => r.regionId)).size).toBe(roles.length);
    for (const { regionId, rol } of roles) {
      expect(regions).toContain(regionId);
      expect(zoneRole(id, regionId)).toBe(rol);
    }
  }
});

test('reports distinct direct and indirect totals by region, even when there is no primary target', () => {
  const actual = Object.fromEntries(regions.map((region) => {
    const list = zoneExercises(region, 'all', 'es');
    const direct = list.filter(({ id }) => zoneRole(id, region) === 'directo').length;
    return [region, [direct, list.length - direct]];
  }));
  expect(actual).toEqual({
    'cuello': [0, 0],
    'deltoide-frontal': [10, 21],
    'pectoral': [16, 7],
    'biceps': [10, 25],
    'antebrazo': [9, 19],
    'oblicuos': [7, 3],
    'abdomen': [9, 20],
    'cuadriceps': [16, 7],
    'tibial': [0, 1],
    'soleo': [8, 5],
    'trapecio': [7, 22],
    'deltoide-lateral': [9, 5],
    'deltoide-posterior': [9, 8],
    'triceps': [11, 18],
    'dorsal': [15, 2],
    'lumbar': [1, 12],
    'gluteos': [18, 13],
    'abductores': [7, 4],
    'aductores': [2, 0],
    'isquiotibiales': [11, 7],
    'pantorrillas': [8, 5],
  });
});

test.each(['es', 'en'] as const)('filters every discipline in %s and sorts direct targets first', (locale) => {
  for (const discipline of SW15_DISCIPLINES) {
    const sorted = sw15DisciplineExercises(discipline, locale);
    for (const region of regions) {
      const expected = ['directo', 'indirecto'].flatMap((rol) =>
        sorted.filter(({ id }) => exerciseZones(id).some((r) => r.regionId === region && r.rol === rol)).map((x) => x.id));
      const list = zoneExercises(region, discipline, locale, [...catalog, ...catalog]);
      expect(list.map((x) => x.id)).toEqual(expected);
    }
  }
});

test('aliases remain canonical, unrelated names do not confer a role and results are independent', () => {
  for (const [id, alias] of Object.entries(CHALLENGE_EQUIVALENTS)) {
    expect(exerciseZones(alias)).toEqual(exerciseZones(id));
  }
  const squat = catalog.find((x) => x.id === 'squat')!;
  const alias = { ...squat, id: 'sentadilla-al-aire' };
  const unknown = { ...squat, id: 'cuadriceps' };
  expect(zoneExercises('cuadriceps', 'all', 'es', [squat, alias, unknown])).toHaveLength(1);
  expect(zoneExercises('constructor', 'all', 'en')).toEqual([]);
  expect(exerciseZones('__proto__')).toEqual([]);
  expect(zoneRole('walk', 'tibial')).toBe('indirecto');
  expect(zoneRole('curl-femoral-sentado', 'tibial')).toBeUndefined();
  exerciseZones('squat').splice(0);
  expect(zoneRole('squat', 'cuadriceps')).toBe('directo');
});

test('queries leave the source catalog, order and original atlas unchanged', () => {
  const before = JSON.stringify(catalog);
  const legacy = () => regions.map((region) =>
    sw15RegionExercises(region, 'all', 'es').map((x) => x.id));
  const baseline = legacy();
  const frozen = Object.freeze([...catalog]);
  for (const region of regions) zoneExercises(region, 'all', 'en', frozen).reverse();
  expect(JSON.stringify(ownExercises())).toBe(before);
  expect(legacy()).toEqual(baseline);
});

test('distinguishes row thumbnails from actual start and end pairs', () => {
  expect(catalog.filter(({ id }) => !libraryRowThumb(id)).map((x) => x.id)).toEqual([]);
  expect(catalog.filter(({ id }) => {
    const poses = sw15ExercisePoses(id);
    return !poses?.start.source || !poses.end.source;
  }).map((x) => x.id)).toEqual(['superman']);
});

test('rendimiento: each zone list is worked out once and every caller gets its own copy', () => {
  const first = zoneExercises('cuadriceps', 'all', 'es');
  const second = zoneExercises('cuadriceps', 'all', 'es');
  expect(second).toEqual(first);
  expect(second).not.toBe(first);
  first.reverse();
  expect(zoneExercises('cuadriceps', 'all', 'es')).toEqual(second);
  // Another language or filter is its own entry.
  expect(zoneExercises('cuadriceps', 'all', 'en').map((e) => e.id).sort()).toEqual(second.map((e) => e.id).sort());
});
