import { canonicalOwnId, ownExercises, parseOwnExercises } from '../../lib/ownExercises';
import { normalizeText } from '../../lib/search';
import { EXTRA_ZONE_EXERCISES as candidates } from '../extraZoneExercises';
import { zoneExercises } from '../zoneExercises';

test('all 51 non-retained inventory pairs and 16 new concepts are distinct bilingual exercise cards', () => {
  const sources = candidates.map(e => e.source);
  const inventory = [5, 8, 9, 11, 13, 14, 15, 16, 18, 24, 27, 28, 29, 30, 31, 49, 50, 51, 54, 56, 58, 63,
    70, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 91, 92, 93, 96, 97, 98, 99, 100, 102, 106, 108,
    113, 114, 115, 116];
  expect(sources.sort()).toEqual([
    ...inventory.map(n => 'CSV' + String(n).padStart(2, '0')),
    ...Array.from({ length: 16 }, (_, i) => 'P' + String(i + 1).padStart(2, '0')),
  ].sort());
  const all = [...ownExercises(), ...candidates];
  expect(new Set(all.map(e => canonicalOwnId(e.id))).size).toBe(all.length);
  for (const locale of ['es', 'en'] as const) {
    const names = new Set(ownExercises().map(e => normalizeText(e.name[locale])));
    for (const card of candidates) {
      const name = normalizeText(card.name[locale]);
      expect(names).not.toContain(name);
      names.add(name);
      const [start, finish] = (locale === 'es' ? card : card.en).steps;
      expect(start).not.toBe(finish);
    }
  }
  const parsed = parseOwnExercises(candidates.map(e => ({
    id: e.id, nombre: e.name.es, nombre_en: e.name.en, equipo: e.gear, nivel: e.level, zona: e.zone,
    pasos: e.steps, pasos_en: e.en.steps, errores: e.mistakes, errores_en: e.en.mistakes,
    musculos: e.muscles, musculos_en: e.en.muscles,
  })));
  expect(parsed.rejected).toEqual([]);
  expect(parsed.exercises).toHaveLength(67);
});

test('75 unique exercise-region pairs, preserving the direct and supporting assignments of the photo brief', () => {
  const links = candidates.flatMap(e => e.roles.map(r => ({ id: e.id, ...r })));
  expect(links).toHaveLength(75);
  expect(new Set(links.map(r => r.id + '/' + r.regionId)).size).toBe(75);
  const counts = Object.fromEntries(Array.from(new Set(links.map(r => r.regionId)), regionId => {
    const assignments = links.filter(r => r.regionId === regionId);
    const direct = assignments.filter(r => r.rol === 'directo').length;
    const baseline = zoneExercises(regionId, 'all', 'es');
    return [regionId, [direct, assignments.length - direct, 20 - baseline.length - assignments.length]];
  }));
  // Direct, indirect and remaining gap if accepted. The baseline stays unchanged.
  expect(counts).toEqual({
    aductores: [9, 3, 6], abductores: [3, 6, 0], isquiotibiales: [2, 0, 0],
    soleo: [4, 3, 0], pantorrillas: [6, 1, 0], tibial: [7, 0, 12], cuello: [2, 0, 18],
    oblicuos: [4, 6, 0], lumbar: [4, 3, 0], 'deltoide-lateral': [1, 5, 0],
    'deltoide-posterior': [1, 2, 0], dorsal: [3, 0, 0],
  });
});
