import { MUSCLE_INFO } from '../muscles';
import { filterOwnList, ownExercises } from '../ownExercises';
import { DETAIL_FOR_CARD, DETAIL_MUSCLES, DETAIL_ZONES, detailForMuscle, exercisesForDetail, exercisesForZone, TRAINING_ZONES, ZONE_LABEL_KEY, ZONE_MUSCLES } from '../trainingZones';
import { es } from '../../i18n/es';
import { en } from '../../i18n/en';

// Node's own modules, required (no @types/node in this project), as easConfig.test does.
/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { existsSync } = require('node:fs') as { existsSync(p: string): boolean };
const { join } = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

describe('Entrenar photo cards', () => {
  it('has the six zones', () => {
    expect([...TRAINING_ZONES]).toEqual(['legs', 'glutes', 'back', 'chest', 'core', 'arms']);
  });

  it.each(TRAINING_ZONES)('%s maps to existing muscle keys of the same body area and has exercises', (zone) => {
    expect(ZONE_MUSCLES[zone].length).toBeGreaterThan(0);
    for (const m of ZONE_MUSCLES[zone]) expect(MUSCLE_INFO[m]).toBeDefined();
    expect(exercisesForZone(ownExercises(), zone).length).toBeGreaterThan(0);
  });

  it.each(TRAINING_ZONES)('%s has its 1024 and 384 photos and a name in both languages', (zone) => {
    for (const f of [`${zone}.webp`, `${zone}@384.webp`]) {
      expect(existsSync(join(process.cwd(), 'assets/zones', f))).toBe(true);
    }
    const key = ZONE_LABEL_KEY[zone];
    expect(es.workout.zone[key]).toBeTruthy();
    expect(en.workout.zone[key]).toBeTruthy();
  });

  it('lists each exercise of a zone once', () => {
    for (const zone of TRAINING_ZONES) {
      const ids = exercisesForZone(ownExercises(), zone).map((e) => e.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('search filters the own list by name in Spanish and English', () => {
    const all = ownExercises();
    const es1 = filterOwnList(all, { query: 'sentadilla', locale: 'es' });
    expect(es1.length).toBeGreaterThan(0);
    expect(es1.length).toBeLessThan(all.length);
    expect(es1.every((e) => `${e.name.es} ${e.name.en}`.toLowerCase().includes('sentadilla') || e.muscles.length > 0)).toBe(true);
    const en1 = filterOwnList(all, { query: 'squat', locale: 'en' });
    expect(en1.map((e) => e.id)).toContain(es1.find((e) => e.name.es.toLowerCase().includes('goblet'))?.id);
    expect(filterOwnList(all, { query: 'zzzzqq', locale: 'es' })).toEqual([]);
    expect(filterOwnList(all, { query: 'SENTADILLA ', locale: 'es' }).length).toBe(es1.length);
  });
});

describe('Entrenar editorial zone detail', () => {
  it('lists the six approved zones, each with real exercises from the own catalog', () => {
    expect([...DETAIL_ZONES]).toEqual(['pectorals', 'glutes', 'hamstrings', 'calves', 'lats', 'abs']);
    for (const z of DETAIL_ZONES) {
      for (const m of DETAIL_MUSCLES[z]) expect(MUSCLE_INFO[m]).toBeDefined();
      const list = exercisesForDetail(ownExercises(), z);
      expect(list.length).toBeGreaterThan(0);
      expect(new Set(list.map((e) => e.id)).size).toBe(list.length);
    }
  });

  it('opens from the cards of the same zone and from a picked muscle; Cuádriceps and Espalda baja keep the plain list', () => {
    expect(DETAIL_FOR_CARD).toEqual({ chest: 'pectorals', glutes: 'glutes', core: 'abs' });
    expect(detailForMuscle('hamstrings')).toBe('hamstrings');
    expect(detailForMuscle('calves')).toBe('calves');
    expect(detailForMuscle('lats')).toBe('lats');
    expect(detailForMuscle('quads')).toBeNull();
    expect(detailForMuscle('lowerBack')).toBeNull();
    expect(detailForMuscle(null)).toBeNull();
  });

  it.each(DETAIL_ZONES)('%s has its subtitle in both languages', (z) => {
    const key = { pectorals: 'zoneChestSub', glutes: 'zoneGlutesSub', hamstrings: 'zoneHamstringsSub', calves: 'zoneCalvesSub', lats: 'zoneLatsSub', abs: 'zoneAbsSub' }[z] as keyof typeof es.workout;
    expect(es.workout[key]).toBeTruthy();
    expect(en.workout[key]).toBeTruthy();
  });

  it('has the loose approved Pectorales pieces as app-size WebP', () => {
    for (const f of ['pectorales-flexion-1280.webp', 'pectoral-frontal-512.webp', 'pectoral-tres-cuartos-512.webp']) {
      expect(existsSync(join(process.cwd(), 'assets/ui/fotos', f))).toBe(true);
    }
  });
});
