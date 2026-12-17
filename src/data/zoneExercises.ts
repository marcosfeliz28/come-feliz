import { canonicalOwnId, ownExercises, type OwnExercise } from '../lib/ownExercises';
import type { Locale } from '../lib/types';
import { sw15DisciplineExercises, type Sw15Discipline } from './sw15Atlas';
import { zoneRole } from './zoneRoles';

export function zoneExercises(
  regionId: string,
  discipline: Sw15Discipline,
  locale: Locale,
  catalog: readonly OwnExercise[] = ownExercises(),
): OwnExercise[] {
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
