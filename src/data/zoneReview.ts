import { canonicalOwnId } from '../lib/ownExercises';
import type { Locale } from '../lib/types';
import { EXTRA_ZONE_EXERCISES, type ExtraZoneExercise } from './extraZoneExercises';
import { PROPOSED_ZONE_EXERCISES } from './proposedZoneExercises';
import type { Sw15Discipline } from './sw15Atlas';
import type { ZoneRole } from './zoneRoles';

export type ZoneDraft = { exercise: ExtraZoneExercise; role: ZoneRole };

// Candidates are separate from ownExercises and its aliases, media, routines and journal IDs.
// They must never enter the list of available exercises sent to the exercise viewer.
const drafts = [...EXTRA_ZONE_EXERCISES, ...PROPOSED_ZONE_EXERCISES];

const cache = new Map<string, Map<string, ZoneDraft[]>>();

/** The drafts are fixed in the app: worked out once per filter and language. A caller gets its own copy. */
export function reviewByZone(discipline: Sw15Discipline, locale: Locale): Map<string, ZoneDraft[]> {
  const key = `${discipline}|${locale}`;
  let byZone = cache.get(key);
  if (!byZone) cache.set(key, byZone = build(discipline, locale));
  return new Map([...byZone].map(([zone, list]) => [zone, list.slice()]));
}

function build(discipline: Sw15Discipline, locale: Locale) {
  const byZone = new Map<string, ZoneDraft[]>();
  if (discipline !== 'all' && discipline !== 'strength') return byZone;
  const seen = new Set<string>();
  for (const exercise of drafts) {
    // The incline walk and the ankle hops belong to cardio and plyometrics respectively.
    if (discipline === 'strength' && (exercise.zone === 'stretch' || exercise.zone === 'full_body'
      || exercise.source === 'P09' || exercise.source === 'P10')) continue;
    for (const { regionId, rol } of exercise.roles) {
      const key = regionId + '/' + canonicalOwnId(exercise.id);
      if (seen.has(key)) continue;
      seen.add(key);
      const list = byZone.get(regionId) ?? [];
      list.push({ exercise, role: rol });
      byZone.set(regionId, list);
    }
  }
  for (const list of byZone.values()) {
    list.sort((a, b) => a.role === b.role
      ? a.exercise.name[locale].localeCompare(b.exercise.name[locale], locale)
      : a.role === 'directo' ? -1 : 1);
  }
  return byZone;
}
