import type { Muscle } from './muscles';
import type { Locale } from './types';
import type { OwnExercise } from './ownExercises';

/**
 * The 14 selectable areas approved for the SW-15 body map. This layer uses only Come Feliz's
 * store-safe own exercise ids; RepDB data is deliberately excluded because it does not ship in
 * commercial builds. The 32 catalog candidates remain outside this active map until original
 * bilingual entries are reviewed and installed.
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
 * Verified direct associations from MATRIZ-21-ZONAS-ES-EN.csv
 * (blob b847dec05e6536a4e1702a2189318f1c53b49486).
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
    exerciseIds: ['curl-con-barra', 'curl-con-mancuernas', 'curl-en-maquina'],
  },
  oblicuos: {
    id: 'oblicuos',
    side: 'front',
    label: { es: 'Oblicuos', en: 'Obliques' },
    exerciseIds: ['plancha-lateral-corta', 'rotacion-de-torso-en-maquina', 'toques-de-talon'],
  },
  abdomen: {
    id: 'abdomen',
    side: 'front',
    label: { es: 'Abdomen', en: 'Abs' },
    exerciseIds: ['abdominal-en-maquina', 'bicho-muerto', 'plank', 'rodar-barra-desde-rodillas'],
  },
  cuadriceps: {
    id: 'cuadriceps',
    side: 'front',
    label: { es: 'Cuádriceps', en: 'Quads' },
    exerciseIds: ['extension-de-rodilla'],
  },
  soleo: {
    id: 'soleo',
    side: 'front',
    label: { es: 'Sóleo', en: 'Soleus' },
    exerciseIds: ['pantorrilla-en-maquina-sentado'],
  },
  'deltoide-lateral': {
    id: 'deltoide-lateral',
    side: 'back',
    label: { es: 'Deltoide lateral', en: 'Side delts' },
    exerciseIds: ['elevacion-lateral-con-mancuernas'],
  },
  'deltoide-posterior': {
    id: 'deltoide-posterior',
    side: 'back',
    label: { es: 'Deltoide posterior', en: 'Rear delts' },
    exerciseIds: ['apertura-posterior-con-mancuernas', 'apertura-posterior-en-maquina'],
  },
  triceps: {
    id: 'triceps',
    side: 'back',
    label: { es: 'Tríceps', en: 'Triceps' },
    exerciseIds: ['extension-de-triceps-con-mancuerna', 'extension-de-triceps-en-maquina', 'press-cerrado-con-barra'],
  },
  dorsal: {
    id: 'dorsal',
    side: 'back',
    label: { es: 'Dorsales', en: 'Lats' },
    exerciseIds: ['dominada-asistida', 'jalon-al-pecho-en-maquina'],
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
    exerciseIds: ['abduccion-en-maquina'],
  },
  isquiotibiales: {
    id: 'isquiotibiales',
    side: 'back',
    label: { es: 'Isquiotibiales', en: 'Hamstrings' },
    exerciseIds: ['curl-femoral-sentado', 'peso-muerto-rumano-con-mancuernas', 'peso-muerto-rumano-en-smith'],
  },
  pantorrillas: {
    id: 'pantorrillas',
    side: 'back',
    label: { es: 'Pantorrillas', en: 'Calves' },
    exerciseIds: ['elevacion-de-talones-de-pie', 'estiramiento-de-pantorrilla-en-pared', 'pantorrilla-en-maquina-de-pie', 'pantorrilla-en-maquina-sentado'],
  },
};

export const DIRECT_MUSCLE_ZONES_BY_SIDE: Record<'front' | 'back', readonly DirectMuscleZone[]> = {
  front: DIRECT_MUSCLE_ZONES.filter((id) => DIRECT_MUSCLE_ZONE_INFO[id].side === 'front'),
  back: DIRECT_MUSCLE_ZONES.filter((id) => DIRECT_MUSCLE_ZONE_INFO[id].side === 'back'),
};

export const DIRECT_MAP_COPY: Record<Locale, { title: string; choose: string; count: (n: number) => string }> = {
  es: { title: 'Zona muscular', choose: 'Selecciona una zona para ver sus ejercicios.', count: (n) => `${n} ejercicios directos` },
  en: { title: 'Muscle area', choose: 'Choose an area to see its exercises.', count: (n) => `${n} direct exercises` },
};

export function directExercisesForZone(all: readonly OwnExercise[], zone: DirectMuscleZone): OwnExercise[] {
  const byId = new Map(all.map((exercise) => [exercise.id, exercise]));
  return DIRECT_MUSCLE_ZONE_INFO[zone].exerciseIds.flatMap((id) => {
    const exercise = byId.get(id);
    return exercise ? [exercise] : [];
  });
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

export function directZoneFromAtlas(muscle: Muscle, side: 'front' | 'back'): DirectMuscleZone | null {
  switch (muscle) {
    case 'pectorals': return 'pectoral';
    case 'biceps': return 'biceps';
    case 'obliques': return 'oblicuos';
    case 'abs': return 'abdomen';
    case 'quads': return 'cuadriceps';
    case 'calves': return side === 'front' ? 'soleo' : 'pantorrillas';
    case 'deltoids': return side === 'back' ? 'deltoide-posterior' : null;
    case 'triceps': return 'triceps';
    case 'lats': return 'dorsal';
    case 'glutes': return 'gluteos';
    case 'hamstrings': return 'isquiotibiales';
    default: return null;
  }
}
