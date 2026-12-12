import { exercisesForMuscle, MUSCLE_INFO, worksMuscle } from '../muscles';
import { canonicalOwnId, filterOwnList, ownExercises } from '../ownExercises';
import { DETAIL_FOR_CARD, DETAIL_MUSCLES, DETAIL_ZONES, detailForMuscle, exercisesForDetail, exercisesForZone, TRAINING_ZONES, ZONE_LABEL_KEY, ZONE_MUSCLES } from '../trainingZones';
import { initialSelection, selectionResults, selectMuscle, selectZone } from '../workoutSelection';
import { es } from '../../i18n/es';
import { en } from '../../i18n/en';
import dotSheetIds from './fixtures/dotSheetIds.json';
import dotSheetIdsLotes from './fixtures/dotSheetIdsLotes.json';
import dotSheetIdsDot1212 from './fixtures/dotSheetIdsDot1212.json';

const DOT_SHEET_SET = new Set<string>([...dotSheetIds, ...dotSheetIdsLotes, ...dotSheetIdsDot1212]);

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
  it('lists the thirteen approved zones, each with real exercises from the own catalog (Lumbares has none verified: it shows the empty state)', () => {
    expect([...DETAIL_ZONES]).toEqual(['pectorals', 'glutes', 'hamstrings', 'calves', 'lats', 'abs', 'deltoids', 'biceps', 'triceps', 'forearms', 'obliques', 'lowerBack', 'quads']);
    for (const z of DETAIL_ZONES) {
      for (const m of DETAIL_MUSCLES[z]) expect(MUSCLE_INFO[m]).toBeDefined();
      const list = exercisesForDetail(ownExercises(), z);
      if (z === 'lowerBack') expect(list).toEqual([]);
      else expect(list.length).toBeGreaterThan(0);
      expect(new Set(list.map((e) => e.id)).size).toBe(list.length);
    }
  });

  it('Oblicuos lists the bent-knee side plank with its exact Spanish label and an English one; Cuádriceps lists seven own pieces (plus approved SW-15 pairs)', () => {
    const all = ownExercises();
    const obl = exercisesForDetail(all, 'obliques').filter((e) => !DOT_SHEET_SET.has(e.id));
    const plank = obl.find((e) => e.id === 'plancha-lateral-corta');
    expect(plank?.name).toEqual({ es: 'Plancha lateral con rodillas apoyadas', en: 'Bent-knee side plank' });
    expect(obl.map((e) => e.id)).toContain('rotacion-de-torso-en-maquina');
    // Four own pieces plus the approved SW-15 Pallof press (docs/REVISION-PARES-SW15-2026-12-06.md).
    expect(obl).toHaveLength(5);
    expect(obl.map((e) => e.id)).toContain('cf-sw15-cable-pallof-press');
    const quads = exercisesForDetail(all, 'quads').map((e) => e.id).filter((id) => !DOT_SHEET_SET.has(id));
    expect(quads.filter((id) => !id.startsWith('cf-sw15-'))).toHaveLength(7);
    expect(quads).toEqual(expect.arrayContaining([canonicalOwnId('sentadilla-al-aire'), 'prensa-de-piernas']));
    expect(exercisesForDetail(all, 'lowerBack')).toEqual([]);
  });

  it.each(['oblicuos', 'lumbares', 'cuadriceps'])('has the approved %s pieces as app-size WebP', (z) => {
    for (const f of [`${z}-hero-1280.webp`, `${z}-anatomia-512.webp`, `${z}-tarjeta-512.webp`]) {
      expect(existsSync(join(process.cwd(), 'assets/ui/fotos', f))).toBe(true);
    }
  });

  it('opens from the cards of the same zone and from a picked muscle; the Brazos card keeps the plain list', () => {
    expect(DETAIL_FOR_CARD).toEqual({ chest: 'pectorals', glutes: 'glutes', core: 'abs' });
    expect(detailForMuscle('hamstrings')).toBe('hamstrings');
    expect(detailForMuscle('calves')).toBe('calves');
    expect(detailForMuscle('lats')).toBe('lats');
    expect(detailForMuscle('quads')).toBe('quads');
    expect(detailForMuscle('lowerBack')).toBe('lowerBack');
    expect(detailForMuscle('obliques')).toBe('obliques');
    expect(detailForMuscle(null)).toBeNull();
  });

  it.each(DETAIL_ZONES)('%s has its subtitle in both languages', (z) => {
    const key = { pectorals: 'zoneChestSub', glutes: 'zoneGlutesSub', hamstrings: 'zoneHamstringsSub', calves: 'zoneCalvesSub', lats: 'zoneLatsSub', abs: 'zoneAbsSub', deltoids: 'zoneDeltoidsSub', biceps: 'zoneBicepsSub', triceps: 'zoneTricepsSub', forearms: 'zoneForearmsSub', obliques: 'zoneObliquesSub', lowerBack: 'zoneLowerBackSub', quads: 'zoneQuadsSub' }[z] as keyof typeof es.workout;
    expect(es.workout[key]).toBeTruthy();
    expect(en.workout[key]).toBeTruthy();
  });

  it('opens the four arm and shoulder zones from a picked muscle, not from the whole Brazos card', () => {
    for (const m of ['deltoids', 'biceps', 'triceps', 'forearms'] as const) expect(detailForMuscle(m)).toBe(m);
    expect(DETAIL_FOR_CARD.arms).toBeUndefined();
  });

  it('Antebrazos lists curl-martillo, curl-con-barra and caminata-con-mancuernas (full_body), from the detail screen and from the atlas', () => {
    const all = ownExercises();
    const wanted = ['curl-martillo', 'curl-con-barra', 'caminata-con-mancuernas'];
    expect(all.find((e) => e.id === 'caminata-con-mancuernas')?.zone).toBe('full_body');
    expect(exercisesForDetail(all, 'forearms').map((e) => e.id)).toEqual(expect.arrayContaining(wanted));
    // The atlas / muscle list: picking the muscle, with or without the Brazos zone picked first, never narrows by zone.
    const picked = selectMuscle(selectZone(initialSelection('muscles'), 'arms'), 'forearms');
    const ids = selectionResults(all, picked, { query: '', gear: null, locale: 'es' }).exercises.map((e) => e.id);
    expect(ids).toEqual(expect.arrayContaining(wanted));
    expect([...ids].sort()).toEqual(exercisesForMuscle(all, 'forearms').map((e) => e.id).sort());
    // Prefiltering by zone «arms» first would lose the full_body one: that is what must not happen.
    expect(exercisesForMuscle(all.filter((e) => e.zone === 'arms'), 'forearms').map((e) => e.id)).not.toContain('caminata-con-mancuernas');
  });

  it('every detail list names its muscle in each exercise (secondary muscles included, the same rule for all zones)', () => {
    const all = ownExercises();
    for (const z of DETAIL_ZONES) {
      for (const e of exercisesForDetail(all, z)) expect(DETAIL_MUSCLES[z].some((m) => worksMuscle(e, m))).toBe(true);
    }
  });

  it('Abdomen lists the quadruped glute kick because «abdomen» is a listed muscle of it (second, after glúteos), as other zones list secondary muscles', () => {
    const all = ownExercises();
    const kick = all.find((e) => e.id === 'patada-de-gluteo-en-cuatro');
    expect(kick?.zone).toBe('glutes');
    expect(kick?.muscles).toEqual(['glúteos', 'abdomen']);
    expect(exercisesForDetail(all, 'abs').map((e) => e.id)).toContain('patada-de-gluteo-en-cuatro');
    // The same rule elsewhere: Bíceps lists the pulldown, whose first muscle is dorsales.
    const pulldown = all.find((e) => e.id === 'jalon-al-pecho-en-maquina');
    expect(pulldown?.muscles[0]).toBe('dorsales');
    expect(exercisesForDetail(all, 'biceps').map((e) => e.id)).toContain('jalon-al-pecho-en-maquina');
  });

  it.each(['deltoides', 'biceps', 'triceps', 'antebrazos'])('has the approved %s pieces as app-size WebP', (z) => {
    for (const f of [`${z}-hero-1280.webp`, `${z}-anatomia-512.webp`, `${z}-tarjeta-512.webp`]) {
      expect(existsSync(join(process.cwd(), 'assets/ui/fotos', f))).toBe(true);
    }
  });

  it('has the loose approved Pectorales pieces as app-size WebP', () => {
    for (const f of ['pectorales-flexion-1280.webp', 'pectoral-frontal-512.webp', 'pectoral-tres-cuartos-512.webp']) {
      expect(existsSync(join(process.cwd(), 'assets/ui/fotos', f))).toBe(true);
    }
  });
});
