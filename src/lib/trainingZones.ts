import { exercisesForMuscle, type Muscle } from './muscles';
import type { OwnExercise, OwnZone } from './ownExercises';
import { normalizeText } from './search';

/*
 * The six photo cards of «Entrenar». Each card is a body zone shown with a still taken from one of the app's own
 * exercise videos (Marcos). Each zone is tied to muscle keys that already exist in muscles.ts, so the exercise list
 * of a card is the one the body map shows: no second list to keep in step. Pure (no native imports).
 */

export const TRAINING_ZONES = ['legs', 'glutes', 'back', 'chest', 'core', 'arms'] as const;
export type TrainingZone = (typeof TRAINING_ZONES)[number];

/** The muscles of each card (keys of MUSCLE_INFO). */
export const ZONE_MUSCLES: Readonly<Record<TrainingZone, readonly Muscle[]>> = {
  legs: ['quads', 'hamstrings', 'calves'],
  glutes: ['glutes'],
  back: ['lats', 'lowerBack'],
  chest: ['pectorals'],
  core: ['abs', 'obliques'],
  arms: ['biceps', 'triceps', 'forearms'],
};

/** The exercise video each photo comes from (a movement already wired in OWN_EXERCISE_VIDEOS), for the record. */
export const ZONE_PHOTO_SOURCE: Readonly<Record<TrainingZone, string>> = {
  legs: '22-sentadilla-goblet',
  glutes: '10-hip-thrust',
  back: '28-remo-unilateral-banco',
  chest: '25-press-pecho-mancuernas',
  core: '44-crunch',
  arms: '36-curl-biceps-sentado',
};

/** The library zone whose label names the card (workout.zone.<key>). */
export const ZONE_LABEL_KEY: Readonly<Record<TrainingZone, OwnZone>> = {
  legs: 'legs',
  glutes: 'glutes',
  back: 'back',
  chest: 'chest',
  core: 'core',
  arms: 'arms',
};

/** The exercises of a card: those of its muscles (exercisesForMuscle), each once. */
export function exercisesForZone<T extends Pick<OwnExercise, 'muscles' | 'zone' | 'id'>>(all: readonly T[], zone: TrainingZone): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const muscle of ZONE_MUSCLES[zone]) {
    for (const e of exercisesForMuscle(all, muscle)) {
      if (!seen.has(e.id)) {
        seen.add(e.id);
        out.push(e);
      }
    }
  }
  return out;
}

/*
 * The zones that have an approved editorial detail screen (ChatGPT's designs 12 to 17, plus Deltoides, Bíceps, Tríceps, Antebrazos, Oblicuos, Lumbares and Cuádriceps from lote 40). Keyed by the muscle they are
 * about; a photo card or a picked muscle opens one. Zones without an approved design (Brazos, the whole Piernas / Espalda
 * cards) keep the current screen. Lumbares has no verified specific exercise: its screen shows the empty state.
 */
export const DETAIL_ZONES = ['pectorals', 'glutes', 'hamstrings', 'calves', 'lats', 'abs', 'deltoids', 'biceps', 'triceps', 'forearms', 'obliques', 'lowerBack', 'quads'] as const;
export type DetailZone = (typeof DETAIL_ZONES)[number];

/** The muscles whose exercises each detail screen lists (keys of MUSCLE_INFO). */
export const DETAIL_MUSCLES: Readonly<Record<DetailZone, readonly Muscle[]>> = {
  pectorals: ['pectorals'],
  glutes: ['glutes'],
  hamstrings: ['hamstrings'],
  calves: ['calves'],
  lats: ['lats'],
  abs: ['abs', 'obliques'],
  deltoids: ['deltoids'],
  biceps: ['biceps'],
  triceps: ['triceps'],
  forearms: ['forearms'],
  obliques: ['obliques'],
  lowerBack: ['lowerBack'],
  quads: ['quads'],
};

/** The detail screen a whole photo card opens (only where the card and the design are the same zone). */
export const DETAIL_FOR_CARD: Readonly<Partial<Record<TrainingZone, DetailZone>>> = {
  chest: 'pectorals',
  glutes: 'glutes',
  core: 'abs',
};

/** The detail screen a picked muscle opens (null: it keeps the plain list). */
export function detailForMuscle(muscle: Muscle | null): DetailZone | null {
  return muscle && (DETAIL_ZONES as readonly string[]).includes(muscle) ? (muscle as DetailZone) : null;
}

/** The exercises of a detail screen: those of its muscles, each once. */
export function exercisesForDetail<T extends Pick<OwnExercise, 'muscles' | 'zone' | 'id'>>(all: readonly T[], zone: DetailZone): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const muscle of DETAIL_MUSCLES[zone]) {
    for (const e of exercisesForMuscle(all, muscle)) {
      // Cuádriceps lists only exercises that name it (QA-PENDIENTES: seven), not those that say a generic «piernas» (a row machine).
      if (zone === 'quads' && !e.muscles.some((m) => normalizeText(m).includes('cuadriceps'))) continue;
      if (!seen.has(e.id)) {
        seen.add(e.id);
        out.push(e);
      }
    }
  }
  return out;
}
