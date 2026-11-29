import { normalizeText } from './search';
import type { OwnExercise, OwnZone } from './ownExercises';

/*
 * The 13 muscle groups of the muscle map (the 3D atlas proposed by ChatGPT uses the same 13), each with its
 * technical name and the simple zone it belongs to. Owner's decision (24 November 2026): technical names AND the
 * option of simple zones. The exercise library tags each exercise with a zone and, in Spanish, the muscles it works;
 * a muscle finds its exercises by those words (accents ignored), or by its zone when no exercise names it.
 * Words are precise (audit L09): the generic «piernas» names neither quadriceps nor hamstrings, and the trapezius and
 * rhomboids are not passed off as lats. Lumbares has no exercise in the own catalog that names it: it shows the honest empty state.
 */

export const MUSCLES = [
  'deltoids',
  'pectorals',
  'biceps',
  'triceps',
  'forearms',
  'abs',
  'obliques',
  'lats',
  'lowerBack',
  'glutes',
  'quads',
  'hamstrings',
  'calves',
] as const;
export type Muscle = (typeof MUSCLES)[number];

export type MuscleInfo = {
  id: Muscle;
  /** Technical name (the atlas's labels). */
  technical: { es: string; en: string };
  zone: OwnZone;
  side: 'front' | 'back' | 'both';
  /** Words that name it in the library's `muscles` (Spanish, without accents). */
  words: string[];
};

export const MUSCLE_INFO: Record<Muscle, MuscleInfo> = {
  deltoids: { id: 'deltoids', technical: { es: 'Deltoides', en: 'Deltoids' }, zone: 'shoulders', side: 'both', words: ['deltoide', 'hombro'] },
  pectorals: { id: 'pectorals', technical: { es: 'Pectorales', en: 'Pectorals' }, zone: 'chest', side: 'front', words: ['pectoral', 'pecho'] },
  biceps: { id: 'biceps', technical: { es: 'Bíceps', en: 'Biceps' }, zone: 'arms', side: 'front', words: ['biceps', 'braquial'] },
  triceps: { id: 'triceps', technical: { es: 'Tríceps', en: 'Triceps' }, zone: 'arms', side: 'back', words: ['triceps'] },
  forearms: { id: 'forearms', technical: { es: 'Antebrazos', en: 'Forearms' }, zone: 'arms', side: 'both', words: ['antebrazo', 'agarre'] },
  abs: { id: 'abs', technical: { es: 'Abdomen (recto abdominal)', en: 'Abs (rectus abdominis)' }, zone: 'core', side: 'front', words: ['abdomen', 'abdominal', 'recto abdominal'] },
  obliques: { id: 'obliques', technical: { es: 'Oblicuos', en: 'Obliques' }, zone: 'core', side: 'front', words: ['oblicuo'] },
  lats: { id: 'lats', technical: { es: 'Dorsales', en: 'Lats' }, zone: 'back', side: 'back', words: ['dorsal', 'espalda alta'] },
  lowerBack: { id: 'lowerBack', technical: { es: 'Lumbares', en: 'Lower back' }, zone: 'back', side: 'back', words: ['lumbar', 'espalda baja', 'erector'] },
  glutes: { id: 'glutes', technical: { es: 'Glúteos', en: 'Glutes' }, zone: 'glutes', side: 'back', words: ['gluteo'] },
  quads: { id: 'quads', technical: { es: 'Cuádriceps', en: 'Quadriceps' }, zone: 'legs', side: 'front', words: ['cuadriceps'] },
  hamstrings: { id: 'hamstrings', technical: { es: 'Isquiotibiales', en: 'Hamstrings' }, zone: 'legs', side: 'back', words: ['isquiotibial', 'femoral'] },
  calves: { id: 'calves', technical: { es: 'Pantorrillas', en: 'Calves' }, zone: 'calves', side: 'both', words: ['pantorrilla', 'gemelo', 'soleo', 'gastrocnemio'] },
};

/** The muscles of a simple zone (e.g. «Brazos» → bíceps, tríceps, antebrazos). */
export function musclesOfZone(zone: OwnZone): Muscle[] {
  return MUSCLES.filter((m) => MUSCLE_INFO[m].zone === zone);
}

/** Does this exercise work this muscle, by the words of its `muscles`? */
export function worksMuscle(e: Pick<OwnExercise, 'muscles'>, muscle: Muscle): boolean {
  const words = MUSCLE_INFO[muscle].words;
  return e.muscles.some((m) => {
    const n = normalizeText(m);
    return words.some((w) => n.includes(w));
  });
}

/**
 * The exercises for a muscle: those that name it; if none does (the 8 challenge exercises have no muscle list yet),
 * those of its zone. Never an invented list: an empty result stays empty (e.g. no direct lower-back exercise).
 */
export function exercisesForMuscle<T extends Pick<OwnExercise, 'muscles' | 'zone'>>(all: readonly T[], muscle: Muscle): T[] {
  const named = all.filter((e) => worksMuscle(e, muscle));
  if (named.length) return named;
  const anyTagged = all.some((e) => e.muscles.length > 0 && e.zone === MUSCLE_INFO[muscle].zone);
  return anyTagged ? [] : all.filter((e) => e.zone === MUSCLE_INFO[muscle].zone);
}

/** Atlas labels (Spanish or English) to muscle ids, for the 3D view's messages. */
export function muscleFromLabel(label: string): Muscle | null {
  const n = normalizeText(label);
  for (const m of MUSCLES) {
    const t = MUSCLE_INFO[m].technical;
    if (normalizeText(t.es).startsWith(n) || normalizeText(t.en).startsWith(n) || n.startsWith(normalizeText(t.es.split(' ')[0]!)) || n === normalizeText(t.en)) return m;
  }
  return null;
}
