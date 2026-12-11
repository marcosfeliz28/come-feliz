import { OWN_ZONES, ownExercises, type OwnExercise, type OwnZone } from '../lib/ownExercises';
import { normalizeText } from '../lib/search';
import type { Locale } from '../lib/types';
import { BODY_ZONES } from '../lib/bodyMap21';

export type Sw15Side = 'front' | 'back';
type RegionShape = { x: number; y: number; path: string };
export type Sw15Region = {
  id: string; es: string; en: string; regional?: boolean; redirect?: string; xref?: RegionShape;
  x?: number; y?: number; path?: string;
};
function regionsOf(side: Sw15Side): Sw15Region[] {
  return BODY_ZONES.filter((zone) => zone.side === side).map((zone) => ({
    id: zone.regionId, es: zone.es, en: zone.en, ...(zone.regional ? { regional: true } : null),
    x: zone.x, y: zone.y, path: zone.paths.join(' '),
  }));
}
/** The 21 zones of the humanoid map (10 front, 11 rear), keyed by the exercise-region ids below. */
export const SW15_REGIONS: Readonly<Record<Sw15Side, readonly Sw15Region[]>> = { front: regionsOf('front'), back: regionsOf('back') };
export const SW15_DISCIPLINES = ['all', 'strength', 'cardio', 'stretch', 'plyometric'] as const;
export type Sw15Discipline = (typeof SW15_DISCIPLINES)[number];

/** Any of the 21 map zones, tappable even while it has no verified exercises (the screen then says so). */
export function sw15MapRegion(side: Sw15Side, id: unknown): Sw15Region | undefined {
  return typeof id === 'string' ? SW15_REGIONS[side].find((region) => region.id === id) : undefined;
}

export function sw15Region(side: Sw15Side, id: unknown): Sw15Region | undefined {
  if (typeof id !== 'string' || !sw15IsActive(id)) return undefined;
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
  'deltoide-frontal': /\bdeltoides? anterior(es)?\b/,
  pectoral: /\b(pectorales?|pecho)\b/,
  biceps: /\bbiceps\b/,
  antebrazo: /\bantebrazos?\b/,
  oblicuos: /\boblicuos?\b/,
  abdomen: /\b(abdomen|abdominal(?:es)?)\b/,
  cuadriceps: /\bcuadriceps\b/,
  soleo: /\bsoleos?\b/,
  'deltoide-lateral': /\bdeltoides? lateral(es)?\b/,
  'deltoide-posterior': /\bdeltoides? posterior(es)?\b/,
  triceps: /\btriceps\b/,
  dorsal: /\b(dorsal|dorsales)\b/,
  abductores: /\bgluteos? (medio|menor)\b/,
  trapecio: /\btrapecio\b/,
  gluteos: /\bgluteos?\b/,
  isquiotibiales: /\b(isquiotibiales?|femorales?)\b/,
  pantorrillas: /\b(pantorrillas?|gemelos?|soleos?|gastrocnemios?)\b/,
};
/** Reviewed direct objectives from the canonical exercise title, explicit muscle label and motion.
 * Being a stabilizer or listed as a supporting muscle is insufficient. */
const DIRECT: Readonly<Record<string, readonly string[]>> = {
  'deltoide-frontal': ['elevacion-frontal-pie-barra-recta', 'elevacion-frontal-unilateral-mancuerna'],
  // Reverse curls: the sheets name «Braquiorradial (antebrazos)» as the target (direct for the brachioradialis, not isolated).
  antebrazo: ['curl-inverso-barra', 'curl-inverso-polea', 'curl-predicador-inverso-barra', 'curl-predicador-inverso-polea'],
  // Shrugs only (elevation of the shoulder blade); the upright rows are not listed here.
  trapecio: ['encogimiento-barra', 'encogimiento-mancuernas'],
  pectoral: ['apertura-en-maquina', 'press-de-pecho-en-el-piso', 'press-de-pecho-en-maquina', 'press-plano-con-barra', 'pushup'],
  biceps: ['curl-con-barra', 'curl-con-mancuernas', 'curl-en-maquina', 'cf-sw15-cable-curl', 'cf-sw15-concentration-curl'],
  oblicuos: ['plancha-lateral-corta', 'rotacion-de-torso-en-maquina', 'toques-de-talon', 'cf-sw15-cable-pallof-press'],
  abdomen: ['abdominal-en-maquina', 'bicho-muerto', 'plank', 'rodar-barra-desde-rodillas'],
  cuadriceps: ['extension-de-rodilla', 'cf-sw15-reverse-nordic-curl', 'cf-sw15-step-ups', 'cf-sw15-front-squat', 'cf-sw15-hack-squat'],
  soleo: ['pantorrilla-en-maquina-sentado', 'cf-sw15-dumbbell-calf-raise', 'cf-sw15-seated-single-leg-dumbbell-calf-raise', 'cf-sw15-machine-calf-raise'],
  'deltoide-lateral': ['elevacion-lateral-con-mancuernas', 'cf-sw15-cable-lateral-raise', 'cf-sw15-plate-loaded-lateral-raise', 'cf-sw15-seated-dumbbell-lateral-raise', 'cf-sw15-side-lying-lateral-raise'],
  'deltoide-posterior': ['apertura-posterior-con-mancuernas', 'apertura-posterior-en-maquina', 'cf-sw15-band-pull-apart', 'cf-sw15-barbell-rear-delt-row'],
  triceps: ['extension-de-triceps-con-mancuerna', 'extension-de-triceps-en-maquina', 'press-cerrado-con-barra', 'cf-sw15-cable-tricep-kickback', 'cf-sw15-bench-dips'],
  dorsal: ['dominada-asistida', 'jalon-al-pecho-en-maquina', 'cf-sw15-one-arm-lat-pulldown', 'cf-sw15-chest-supported-db-row'],
  gluteos: ['empuje-de-cadera-con-barra', 'extension-de-cadera-en-maquina', 'glute_bridge', 'patada-de-gluteo-en-cuatro', 'puente-con-mancuerna'],
  // Opens the knees against machine resistance, with explicit gluteus medius/minimus labels.
  abductores: ['abduccion-en-maquina', 'cf-sw15-banded-fire-hydrant', 'cf-sw15-banded-lateral-walk', 'cf-sw15-banded-standing-hip-abduction', 'cf-sw15-side-lying-hip-abduction'],
  isquiotibiales: ['curl-femoral-sentado', 'peso-muerto-rumano-con-mancuernas', 'peso-muerto-rumano-en-smith', 'cf-sw15-leg-curl', 'cf-sw15-banded-standing-curl'],
  pantorrillas: ['elevacion-de-talones-de-pie', 'pantorrilla-en-maquina-de-pie', 'pantorrilla-en-maquina-sentado', 'estiramiento-de-pantorrilla-en-pared', 'cf-sw15-single-leg-calf-raise', 'cf-sw15-smith-machine-calf-raise'],
};

export function sw15IsActive(id: string): boolean {
  return sw15RegionExercises(id, 'all', 'es').length > 0;
}

export function sw15ActiveRegions(side: Sw15Side): Sw15Region[] {
  return SW15_REGIONS[side].filter((region) => sw15IsActive(region.id));
}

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

/** Only curated direct objectives, and only while their exact ID and matching label remain in the own catalog. */
export function sw15RegionExercises(
  regionId: string,
  discipline: Sw15Discipline,
  locale: Locale,
  catalog: readonly OwnExercise[] = ownExercises(),
): OwnExercise[] {
  const label = LABELS[regionId];
  const ids = Object.hasOwn(DIRECT, regionId) ? DIRECT[regionId] : undefined;
  if (!ids || !(label instanceof RegExp)) return [];
  return catalog
    .filter((exercise) => ids.includes(exercise.id) && exercise.muscles.some((muscle) => label.test(normalizeText(muscle))) && belongsToDiscipline(exercise, discipline))
    .sort((a, b) => a.name[locale].localeCompare(b.name[locale], locale) || a.id.localeCompare(b.id));
}

/**
 * QA 52 (c20): Estiramiento, Cardio and Pliometría gave 0 exercises in every zone, though the library has stretches and
 * cardio. Those are not trained by muscle zone (a walk, a calf stretch against the wall): the map lists them by zone only
 * for «Todas» and «Pesas»; for the others it says they do not go by zone and lists the discipline's exercises together.
 */
const ZONED_DISCIPLINES: ReadonlySet<Sw15Discipline> = new Set(['all', 'strength']);
export function sw15DisciplineByZone(discipline: Sw15Discipline): boolean {
  return ZONED_DISCIPLINES.has(discipline);
}

/** Every exercise of a discipline in the own catalog, by the same evidence rule as the zones, sorted by name. */
export function sw15DisciplineExercises(
  discipline: Sw15Discipline,
  locale: Locale,
  catalog: readonly OwnExercise[] = ownExercises(),
): OwnExercise[] {
  return catalog
    .filter((exercise) => belongsToDiscipline(exercise, discipline))
    .sort((a, b) => a.name[locale].localeCompare(b.name[locale], locale) || a.id.localeCompare(b.id));
}
