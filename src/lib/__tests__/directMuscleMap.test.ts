import {
  DIRECT_MAP_COPY,
  DIRECT_MUSCLE_ZONE_INFO,
  DIRECT_MUSCLE_ZONES,
  DIRECT_MUSCLE_ZONES_BY_SIDE,
  directAtlasMuscleOrNull,
  directExerciseCountsForZone,
  directExercisesForZone,
  directMapActive,
  directZoneFromAtlas,
  directZoneFromBodyZone,
  directZonesFromAtlas,
  directZonesFromBodyZone,
  DIRECT_ZONE_TO_BODY_ZONE,
  DIRECT_ZONE_TO_EDITORIAL_MUSCLE,
} from '../directMuscleMap';
import { ownExercise, ownExercises } from '../ownExercises';

describe('SW-15 direct muscle map', () => {
  it('exposes exactly the approved 6 front and 8 back areas', () => {
    expect(DIRECT_MUSCLE_ZONES).toHaveLength(14);
    expect(DIRECT_MUSCLE_ZONES_BY_SIDE.front).toHaveLength(6);
    expect(DIRECT_MUSCLE_ZONES_BY_SIDE.back).toHaveLength(8);
    expect(new Set(DIRECT_MUSCLE_ZONES).size).toBe(14);
  });

  it('keeps 70 store-safe direct associations: exactly five per area', () => {
    const counts = DIRECT_MUSCLE_ZONES.map((zone) => DIRECT_MUSCLE_ZONE_INFO[zone].exerciseIds.length);
    expect(counts.reduce((sum, count) => sum + count, 0)).toBe(70);
    DIRECT_MUSCLE_ZONES.forEach((zone) => {
      expect(DIRECT_MUSCLE_ZONE_INFO[zone].exerciseIds).toHaveLength(5);
    });
    DIRECT_MUSCLE_ZONES.forEach((zone) => {
      const ids = DIRECT_MUSCLE_ZONE_INFO[zone].exerciseIds;
      expect(new Set(ids).size).toBe(ids.length);
    });
  });

  it('resolves every visible row through the store-safe own catalog', () => {
    const catalog = ownExercises();
    DIRECT_MUSCLE_ZONES.forEach((zone) => {
      const ids = DIRECT_MUSCLE_ZONE_INFO[zone].exerciseIds;
      expect(directExercisesForZone(catalog, zone).map((exercise) => exercise.id)).toEqual(ids);
      ids.forEach((id) => expect(ownExercise(id)).toBeDefined());
    });
  });

  it('counts exactly the rows shown after gear and search filters in ES and EN', () => {
    const catalog = ownExercises();
    const allEs = directExerciseCountsForZone(catalog, 'pectoral', { query: '', gear: null, locale: 'es' });
    const bodyweightEn = directExerciseCountsForZone(catalog, 'pectoral', { query: '', gear: 'ninguno', locale: 'en' });
    const noneEs = directExerciseCountsForZone(catalog, 'pectoral', {
      query: 'sin-coincidencias-sw15',
      gear: null,
      locale: 'es',
    });

    expect(allEs).toEqual({ shown: 5, total: 5 });
    expect(bodyweightEn).toEqual({ shown: 1, total: 5 });
    expect(noneEs).toEqual({ shown: 0, total: 5 });
    expect(DIRECT_MAP_COPY.es.count(allEs.shown, allEs.total)).toBe('5 ejercicios directos');
    expect(DIRECT_MAP_COPY.en.count(bodyweightEn.shown, bodyweightEn.total)).toBe('1 of 5 exercises');
    expect(DIRECT_MAP_COPY.es.count(noneEs.shown, noneEs.total)).toBe('0 de 5 ejercicios');
  });

  it('uses the reviewed challenge routes for the three merged aliases', () => {
    expect(ownExercise('pushup')?.id).toBe('pushup');
    expect(ownExercise('plank')?.id).toBe('plank');
    expect(ownExercise('glute_bridge')?.id).toBe('glute_bridge');
    expect(ownExercise('flexion-en-el-piso')?.id).toBe('pushup');
    expect(ownExercise('plancha-en-antebrazos')?.id).toBe('plank');
    expect(ownExercise('puente-de-gluteos')?.id).toBe('glute_bridge');
  });

  it('adapts only atlas areas with a legitimate direct destination', () => {
    expect(directZoneFromAtlas('calves', 'front')).toBe('soleo');
    expect(directZoneFromAtlas('calves', 'back')).toBe('pantorrillas');
    expect(directZoneFromAtlas('deltoids', 'back')).toBeNull();
    expect(directZonesFromAtlas('deltoids', 'back')).toEqual(['deltoide-lateral', 'deltoide-posterior']);
    expect(directZoneFromAtlas('glutes', 'back')).toBeNull();
    expect(directZonesFromAtlas('glutes', 'back')).toEqual(['gluteos', 'abductores']);
    expect(directZoneFromAtlas('forearms', 'front')).toBeNull();
    expect(directZonesFromAtlas('forearms', 'front')).toEqual([]);
    expect(directAtlasMuscleOrNull('forearms', 'front')).toBeNull();
    expect(directZoneFromAtlas('lowerBack', 'back')).toBeNull();
    expect(directZonesFromAtlas('lowerBack', 'back')).toEqual([]);
    expect(directAtlasMuscleOrNull('lowerBack', 'back')).toBeNull();
    expect(directAtlasMuscleOrNull('pectorals', 'front')).toBe('pectorals');
  });

  it('keeps full-catalog navigation separate from a saved muscle preference', () => {
    expect(directMapActive('muscle', false, false, 'muscles')).toBe(true);
    expect(directMapActive('muscle', false, false, 'zones', true)).toBe(true);
    expect(directMapActive('muscle', false, false, 'zones', false)).toBe(false);
    expect(directMapActive('muscle', false, true, 'muscles')).toBe(false);
    expect(directMapActive('muscle', true, false, 'muscles')).toBe(false);
    expect(directMapActive('zones', false, false, 'muscles')).toBe(false);
  });

  it('preserves explicit access to every compatible approved editorial detail', () => {
    expect(Object.keys(DIRECT_ZONE_TO_EDITORIAL_MUSCLE)).toHaveLength(13);
    expect(DIRECT_ZONE_TO_EDITORIAL_MUSCLE.pectoral).toBe('pectorals');
    expect(DIRECT_ZONE_TO_EDITORIAL_MUSCLE.oblicuos).toBe('obliques');
    expect(DIRECT_ZONE_TO_EDITORIAL_MUSCLE['deltoide-lateral']).toBe('deltoids');
    expect(DIRECT_ZONE_TO_EDITORIAL_MUSCLE.abductores).toBeUndefined();
  });

  it('connects broad 2D shapes to a direct default and leaves finer areas to accessible labels', () => {
    expect(directZoneFromBodyZone('chest', 'front')).toBe('pectoral');
    expect(directZoneFromBodyZone('core', 'front')).toBeNull();
    expect(directZonesFromBodyZone('core', 'front')).toEqual(['abdomen', 'oblicuos']);
    expect(directZoneFromBodyZone('calves', 'front')).toBe('soleo');
    expect(directZoneFromBodyZone('back', 'back')).toBe('dorsal');
    expect(directZoneFromBodyZone('glutes', 'back')).toBeNull();
    expect(directZonesFromBodyZone('glutes', 'back')).toEqual(['gluteos', 'abductores']);
    expect(directZoneFromBodyZone('shoulders', 'back')).toBeNull();
    expect(directZonesFromBodyZone('shoulders', 'back')).toEqual(['deltoide-lateral', 'deltoide-posterior']);
    expect(directZoneFromBodyZone('calves', 'back')).toBe('pantorrillas');
    expect(directZoneFromBodyZone('shoulders', 'front')).toBeNull();
    expect(DIRECT_ZONE_TO_BODY_ZONE.oblicuos).toBe('core');
    expect(DIRECT_ZONE_TO_BODY_ZONE.abductores).toBe('glutes');
  });
});
