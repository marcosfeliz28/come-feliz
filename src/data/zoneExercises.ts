import { canonicalOwnId, ownExercises, type OwnExercise } from '../lib/ownExercises';
import type { Locale } from '../lib/types';
import { sw15DisciplineExercises, type Sw15Discipline } from './sw15Atlas';
import { zoneRole } from './zoneRoles';

/**
 * The catalog and the roles are fixed in the app, so each zone's list is worked out once per filter and language
 * (the expanded map asks for all 21 zones at a time). A caller gets its own copy and may reorder it.
 */
const cache = new Map<string, readonly OwnExercise[]>();

export function zoneExercises(
  regionId: string,
  discipline: Sw15Discipline,
  locale: Locale,
  catalog?: readonly OwnExercise[],
): OwnExercise[] {
  if (catalog) return build(regionId, discipline, locale, catalog);
  const key = `${regionId}|${discipline}|${locale}`;
  let list = cache.get(key);
  if (!list) cache.set(key, list = build(regionId, discipline, locale, ownExercises()));
  return list.slice();
}

function build(regionId: string, discipline: Sw15Discipline, locale: Locale, catalog: readonly OwnExercise[]): OwnExercise[] {
  const seen = new Set<string>();
  const direct: OwnExercise[] = [];
  const indirect: OwnExercise[] = [];
  const matches = catalog.filter((exercise) => zoneRole(exercise.id, regionId));
  for (const exercise of sw15DisciplineExercises(discipline, locale, matches)) {
    const id = canonicalOwnId(exercise.id);
    if (seen.has(id)) continue;
    seen.add(id);
    (zoneRole(exercise.id, regionId) === 'directo' ? direct : indirect).push(exercise);
  }
  return direct.concat(indirect);
}
