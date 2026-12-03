import { OWN_ZONES, ownExercises, type OwnExercise, type OwnZone } from '../lib/ownExercises';
import { normalizeText } from '../lib/search';
import type { Locale } from '../lib/types';
import regions from './sw15AtlasRegions.json';

export type Sw15Side = 'front' | 'back';
type RegionShape = { x: number; y: number; path: string };
export type Sw15Region = {
  id: string; es: string; en: string; regional?: boolean; redirect?: string; xref?: RegionShape;
  x?: number; y?: number; path?: string;
};
export const SW15_REGIONS: Readonly<Record<Sw15Side, readonly Sw15Region[]>> = regions;
export const SW15_DISCIPLINES = ['all', 'strength', 'cardio', 'stretch', 'plyometric'] as const;
export type Sw15Discipline = (typeof SW15_DISCIPLINES)[number];

export function sw15Region(side: Sw15Side, id: unknown): Sw15Region | undefined {
  if (typeof id !== 'string') return undefined;
  const direct = SW15_REGIONS[side].find((region) => region.id === id);
  if (direct) return direct;
  // Sóleo is named in the front list but is only visually outlined on the approved rear view.
  const referral = SW15_REGIONS.front.find((region) => region.id === id && region.redirect === side);
  return referral?.xref ? { ...referral, ...referral.xref } : undefined;
}

export function sw15Discipline(value: unknown): Sw15Discipline {
  return SW15_DISCIPLINES.find((discipline) => discipline === value) ?? 'all';
}

export const SW15_APPROXIMATE = ['soleo', 'lumbar', 'abductores', 'aductores'] as const;

/** Match reviewed labels, never an inferred neighbour, sport, or arbitrary substring ("tibial" != "isquiotibiales"). */
const LABELS: Readonly<Record<string, RegExp>> = {
  'deltoide-frontal': /\bdeltoides? anteriores?\b/,
  pectoral: /\b(pectorales?|pecho)\b/,
  biceps: /\bbiceps\b/,
  antebrazo: /\bantebrazos?\b/,
  oblicuos: /\boblicuos?\b/,
  abdomen: /\b(abdomen|abdominal(?:es)?)\b/,
  cuadriceps: /\bcuadriceps\b/,
  soleo: /\bsoleos?\b/,
  'deltoide-lateral': /\bdeltoides? laterales?\b/,
  'deltoide-posterior': /\bdeltoides? posteriores?\b/,
  triceps: /\btriceps\b/,
  dorsal: /\b(dorsal|dorsales)\b/,
  gluteos: /\bgluteos?\b/,
  isquiotibiales: /\b(isquiotibiales?|femorales?)\b/,
  pantorrillas: /\b(pantorrillas?|gemelos?|soleos?|gastrocnemios?)\b/,
};
const CARDIO = new Set(['walk', 'jumping_jack', 'remo-en-maquina-de-aire']);
const STRENGTH_ZONES: ReadonlySet<OwnZone> = new Set(OWN_ZONES.filter((z) => z !== 'stretch' && z !== 'full_body'));
/** Discipline is evidenced by explicit IDs or the recorded stretch / resistance-library zone. Unknown is not plyometric. */
function belongsToDiscipline(exercise: OwnExercise, discipline: Sw15Discipline): boolean {
  switch (discipline) {
    case 'all': return true;
    case 'stretch': return exercise.zone === 'stretch';
    case 'cardio': return CARDIO.has(exercise.id);
    case 'strength': return STRENGTH_ZONES.has(exercise.zone) && !CARDIO.has(exercise.id);
    case 'plyometric': return false;
  }
}

/** Results are "related": the source does not grade primary versus secondary muscle involvement. */
export function sw15RegionExercises(
  regionId: string,
  discipline: Sw15Discipline,
  locale: Locale,
  catalog: readonly OwnExercise[] = ownExercises(),
): OwnExercise[] {
  const label = LABELS[regionId];
  if (!(label instanceof RegExp)) return [];
  return catalog
    .filter((exercise) => exercise.muscles.some((muscle) => label.test(normalizeText(muscle))) && belongsToDiscipline(exercise, discipline))
    .sort((a, b) => a.name[locale].localeCompare(b.name[locale], locale) || a.id.localeCompare(b.id));
}
