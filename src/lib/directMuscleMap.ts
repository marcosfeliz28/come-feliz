import type { Muscle } from './muscles';
import type { Locale } from './types';
import { filterOwnList, type OwnExercise, type OwnGear, type OwnZone } from './ownExercises';

/**
 * The 14 selectable areas approved for the SW-15 body map. This layer uses only Come Feliz's
 * store-safe own exercise ids; RepDB data is deliberately excluded because it does not ship in
 * commercial builds. Only reviewed original bilingual entries are added; no RepDB text, drawing
 * or route is used.
 */
export const DIRECT_MUSCLE_ZONES = [
  'pectoral',
  'biceps',
  'oblicuos',
  'abdomen',
  'cuadriceps',
  'soleo',
  'deltoide-lateral',
  'deltoide-posterior',
  'triceps',
  'dorsal',
  'gluteos',
  'abductores',
  'isquiotibiales',
  'pantorrillas',
] as const;

export type DirectMuscleZone = (typeof DIRECT_MUSCLE_ZONES)[number];

export type DirectMuscleZoneInfo = {
  id: DirectMuscleZone;
  side: 'front' | 'back';
  label: Record<Locale, string>;
  exerciseIds: readonly string[];
};

/**
 * Base associations come from MATRIZ-21-ZONAS-ES-EN.csv (blob
 * b847dec05e6536a4e1702a2189318f1c53b49486); additions are original ES/EN Come Feliz entries.
 * Challenge ids pushup/plank/glute_bridge resolve to their reviewed own-library equivalents.
 */
export const DIRECT_MUSCLE_ZONE_INFO: Record<DirectMuscleZone, DirectMuscleZoneInfo> = {
  pectoral: {
    id: 'pectoral',
    side: 'front',
    label: { es: 'Pectorales', en: 'Chest' },
    exerciseIds: ['apertura-en-maquina', 'pushup', 'press-de-pecho-en-el-piso', 'press-de-pecho-en-maquina', 'press-plano-con-barra'],
  },
  biceps: {
    id: 'biceps',
    side: 'front',
    label: { es: 'Bíceps', en: 'Biceps' },
    exerciseIds: ['curl-con-barra', 'curl-con-mancuernas', 'curl-en-maquina', 'cf-sw15-cable-curl', 'cf-sw15-concentration-curl'],
  },
  oblicuos: {
    id: 'oblicuos',
    side: 'front',
    label: { es: 'Oblicuos', en: 'Obliques' },
    exerciseIds: ['plancha-lateral-corta', 'rotacion-de-torso-en-maquina', 'toques-de-talon', 'cf-sw15-cable-pallof-press', 'cf-sw15-dumbbell-side-bend'],
  },
  abdomen: {
    id: 'abdomen',
    side: 'front',
    label: { es: 'Abdomen', en: 'Abs' },
    exerciseIds: ['abdominal-en-maquina', 'bicho-muerto', 'plank', 'rodar-barra-desde-rodillas', 'cf-sw15-reverse-crunches'],
  },
  cuadriceps: {
    id: 'cuadriceps',
    side: 'front',
    label: { es: 'Cuádriceps', en: 'Quads' },
    exerciseIds: ['extension-de-rodilla', 'cf-sw15-reverse-nordic-curl', 'cf-sw15-step-ups', 'cf-sw15-front-squat', 'cf-sw15-hack-squat'],
  },
  soleo: {
    id: 'soleo',
    side: 'front',
    label: { es: 'Sóleo', en: 'Soleus' },
    exerciseIds: ['pantorrilla-en-maquina-sentado', 'cf-sw15-dumbbell-calf-raise', 'cf-sw15-hack-squat-calf-raise', 'cf-sw15-seated-single-leg-dumbbell-calf-raise', 'cf-sw15-machine-calf-raise'],
  },
  'deltoide-lateral': {
    id: 'deltoide-lateral',
    side: 'back',
    label: { es: 'Deltoide lateral', en: 'Side delts' },
    exerciseIds: ['elevacion-lateral-con-mancuernas', 'cf-sw15-cable-lateral-raise', 'cf-sw15-plate-loaded-lateral-raise', 'cf-sw15-seated-dumbbell-lateral-raise', 'cf-sw15-side-lying-lateral-raise'],
  },
  'deltoide-posterior': {
    id: 'deltoide-posterior',
    side: 'back',
    label: { es: 'Deltoide posterior', en: 'Rear delts' },
    exerciseIds: ['apertura-posterior-con-mancuernas', 'apertura-posterior-en-maquina', 'cf-sw15-band-pull-apart', 'cf-sw15-barbell-rear-delt-row', 'cf-sw15-face-pull'],
  },
  triceps: {
    id: 'triceps',
    side: 'back',
    label: { es: 'Tríceps', en: 'Triceps' },
    exerciseIds: ['extension-de-triceps-con-mancuerna', 'extension-de-triceps-en-maquina', 'press-cerrado-con-barra', 'cf-sw15-cable-tricep-kickback', 'cf-sw15-bench-dips'],
  },
  dorsal: {
    id: 'dorsal',
    side: 'back',
    label: { es: 'Dorsales', en: 'Lats' },
    exerciseIds: ['dominada-asistida', 'jalon-al-pecho-en-maquina', 'cf-sw15-straight-arm-pulldown', 'cf-sw15-one-arm-lat-pulldown', 'cf-sw15-chest-supported-db-row'],
  },
  gluteos: {
    id: 'gluteos',
    side: 'back',
    label: { es: 'Glúteos', en: 'Glutes' },
    exerciseIds: ['empuje-de-cadera-con-barra', 'extension-de-cadera-en-maquina', 'patada-de-gluteo-en-cuatro', 'puente-con-mancuerna', 'glute_bridge'],
  },
  abductores: {
    id: 'abductores',
    side: 'back',
    label: { es: 'Abductores de cadera', en: 'Hip abductors' },
    exerciseIds: ['abduccion-en-maquina', 'cf-sw15-banded-fire-hydrant', 'cf-sw15-banded-lateral-walk', 'cf-sw15-banded-standing-hip-abduction', 'cf-sw15-side-lying-hip-abduction'],
  },
  isquiotibiales: {
    id: 'isquiotibiales',
    side: 'back',
    label: { es: 'Isquiotibiales', en: 'Hamstrings' },
    exerciseIds: ['curl-femoral-sentado', 'peso-muerto-rumano-con-mancuernas', 'peso-muerto-rumano-en-smith', 'cf-sw15-leg-curl', 'cf-sw15-banded-standing-curl'],
  },
  pantorrillas: {
    id: 'pantorrillas',
    side: 'back',
    label: { es: 'Pantorrillas', en: 'Calves' },
    // The wall stretch remains in the library as mobility, outside this five-strength list.
    exerciseIds: ['elevacion-de-talones-de-pie', 'pantorrilla-en-maquina-de-pie', 'pantorrilla-en-maquina-sentado', 'cf-sw15-single-leg-calf-raise', 'cf-sw15-smith-machine-calf-raise'],
  },
};

export const DIRECT_MUSCLE_ZONES_BY_SIDE: Record<'front' | 'back', readonly DirectMuscleZone[]> = {
  front: DIRECT_MUSCLE_ZONES.filter((id) => DIRECT_MUSCLE_ZONE_INFO[id].side === 'front'),
  back: DIRECT_MUSCLE_ZONES.filter((id) => DIRECT_MUSCLE_ZONE_INFO[id].side === 'back'),
};

export function directMapActive(
  view: 'zones' | 'muscle',
  searching: boolean,
  catalogMode: boolean,
  names: 'zones' | 'muscles',
  hasFocusedArea = false,
): boolean {
  return view === 'muscle' && !searching && !catalogMode && (names === 'muscles' || hasFocusedArea);
}

export const DIRECT_MAP_COPY: Record<
  Locale,
  { title: string; choose: string; count: (shown: number, total: number) => string }
> = {
  es: {
    title: 'Zona muscular',
    choose: 'Selecciona una zona para ver sus ejercicios.',
    count: (shown, total) => (shown === total ? `${total} ejercicios directos` : `${shown} de ${total} ejercicios`),
  },
  en: {
    title: 'Muscle area',
    choose: 'Choose an area to see its exercises.',
    count: (shown, total) => (shown === total ? `${total} direct exercises` : `${shown} of ${total} exercises`),
  },
};

export function directExercisesForZone(all: readonly OwnExercise[], zone: DirectMuscleZone): OwnExercise[] {
  const byId = new Map(all.map((exercise) => [exercise.id, exercise]));
  return DIRECT_MUSCLE_ZONE_INFO[zone].exerciseIds.flatMap((id) => {
    const exercise = byId.get(id);
    return exercise ? [exercise] : [];
  });
}

export function directExerciseCountsForZone(
  all: readonly OwnExercise[],
  zone: DirectMuscleZone,
  filters: { query: string; gear: OwnGear | null; locale: Locale },
): { shown: number; total: number } {
  const direct = directExercisesForZone(all, zone);
  return {
    shown: filterOwnList(direct, filters).length,
    total: direct.length,
  };
}

/** The approved atlas remains unchanged; this adapter only selects the nearest exact list area. */
export const DIRECT_ZONE_TO_ATLAS: Record<DirectMuscleZone, Muscle> = {
  pectoral: 'pectorals',
  biceps: 'biceps',
  oblicuos: 'obliques',
  abdomen: 'abs',
  cuadriceps: 'quads',
  soleo: 'calves',
  'deltoide-lateral': 'deltoids',
  'deltoide-posterior': 'deltoids',
  triceps: 'triceps',
  dorsal: 'lats',
  gluteos: 'glutes',
  abductores: 'glutes',
  isquiotibiales: 'hamstrings',
  pantorrillas: 'calves',
};

export const DIRECT_ZONE_TO_BODY_ZONE: Record<DirectMuscleZone, OwnZone> = {
  pectoral: 'chest',
  biceps: 'arms',
  oblicuos: 'core',
  abdomen: 'core',
  cuadriceps: 'legs',
  soleo: 'calves',
  'deltoide-lateral': 'shoulders',
  'deltoide-posterior': 'shoulders',
  triceps: 'arms',
  dorsal: 'back',
  gluteos: 'glutes',
  abductores: 'glutes',
  isquiotibiales: 'legs',
  pantorrillas: 'calves',
};

/**
 * The 2D drawing has six broad shapes per side. A touch opens a legitimate direct default;
 * the adjacent 14 labels expose the finer alternatives that the unchanged drawing cannot distinguish.
 */
export function directZonesFromBodyZone(zone: OwnZone, side: 'front' | 'back'): readonly DirectMuscleZone[] {
  if (side === 'front') {
    switch (zone) {
      case 'chest': return ['pectoral'];
      case 'arms': return ['biceps'];
      case 'core': return ['abdomen', 'oblicuos'];
      case 'legs': return ['cuadriceps'];
      case 'calves': return ['soleo'];
      default: return [];
    }
  }
  switch (zone) {
    case 'back': return ['dorsal'];
    case 'shoulders': return ['deltoide-lateral', 'deltoide-posterior'];
    case 'arms': return ['triceps'];
    case 'glutes': return ['gluteos', 'abductores'];
    case 'legs': return ['isquiotibiales'];
    case 'calves': return ['pantorrillas'];
    default: return [];
  }
}

/** Auto-select only a broad area with exactly one legitimate direct destination. */
export function directZoneFromBodyZone(zone: OwnZone, side: 'front' | 'back'): DirectMuscleZone | null {
  const choices = directZonesFromBodyZone(zone, side);
  return choices.length === 1 ? choices[0] : null;
}

export function directZonesFromAtlas(muscle: Muscle, side: 'front' | 'back'): readonly DirectMuscleZone[] {
  switch (muscle) {
    case 'pectorals': return ['pectoral'];
    case 'biceps': return ['biceps'];
    case 'obliques': return ['oblicuos'];
    case 'abs': return ['abdomen'];
    case 'quads': return ['cuadriceps'];
    case 'calves': return [side === 'front' ? 'soleo' : 'pantorrillas'];
    case 'deltoids': return side === 'back' ? ['deltoide-lateral', 'deltoide-posterior'] : [];
    case 'triceps': return ['triceps'];
    case 'lats': return ['dorsal'];
    case 'glutes': return ['gluteos', 'abductores'];
    case 'hamstrings': return ['isquiotibiales'];
    default: return [];
  }
}

/** Auto-select only an atlas area with exactly one legitimate direct destination. */
export function directZoneFromAtlas(muscle: Muscle, side: 'front' | 'back'): DirectMuscleZone | null {
  const choices = directZonesFromAtlas(muscle, side);
  return choices.length === 1 ? choices[0] : null;
}

/** A 3D muscle is retained in navigation only when it belongs to the approved 14-area layer. */
export function directAtlasMuscleOrNull(muscle: Muscle, side: 'front' | 'back'): Muscle | null {
  return directZonesFromAtlas(muscle, side).length > 0 ? muscle : null;
}

/** Existing approved editorial details reachable from an exact direct area. */
export const DIRECT_ZONE_TO_EDITORIAL_MUSCLE: Readonly<Partial<Record<DirectMuscleZone, Muscle>>> = {
  pectoral: 'pectorals',
  biceps: 'biceps',
  oblicuos: 'obliques',
  abdomen: 'abs',
  cuadriceps: 'quads',
  soleo: 'calves',
  'deltoide-lateral': 'deltoids',
  'deltoide-posterior': 'deltoids',
  triceps: 'triceps',
  dorsal: 'lats',
  gluteos: 'glutes',
  isquiotibiales: 'hamstrings',
  pantorrillas: 'calves',
};
