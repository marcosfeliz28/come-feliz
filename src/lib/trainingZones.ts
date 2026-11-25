import { exercisesForMuscle, type Muscle } from './muscles';
import type { OwnExercise, OwnZone } from './ownExercises';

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
