import { exercisesForMuscle, MUSCLE_INFO, MUSCLES, type Muscle } from './muscles';
import { filterOwnList, type OwnExercise, type OwnGear, type OwnZone } from './ownExercises';
import type { Locale } from './types';

/*
 * Selection logic of «Entrenar»: the body map shows simple zones, or the same zones with the 13 muscles listed
 * underneath (technical names). Owner's decision: both options, the person chooses (kv `muscleNames`, default
 * zones). Pure: no native imports, so it is tested without the phone.
 */

export type MuscleNames = 'zones' | 'muscles';
export type BodySideName = 'front' | 'back';

export const MUSCLE_NAMES_KV = 'muscleNames';

/** Anything but 'muscles' reads as the default, zones. */
export function sanitizeMuscleNames(raw: unknown): MuscleNames {
  return raw === 'muscles' ? 'muscles' : 'zones';
}

export type Selection = {
  names: MuscleNames;
  /** The zone picked on the map (null = none). */
  zone: OwnZone | null;
  /** A muscle picked from the list; only used in the «muscles» mode. */
  muscle: Muscle | null;
};

export const initialSelection = (names: MuscleNames): Selection => ({ names, zone: null, muscle: null });

/**
 * The muscles listed for a side: those of the view (a muscle that works on both sides is on each), narrowed to
 * the picked zone when there is one.
 */
export function muscleChoices(side: BodySideName, zone: OwnZone | null): Muscle[] {
  return MUSCLES.filter((m) => {
    const info = MUSCLE_INFO[m];
    return (info.side === side || info.side === 'both') && (!zone || info.zone === zone);
  });
}

/** The map's zone (null when the same zone is tapped again, as the map sends it). A muscle outside the zone is dropped. */
export function selectZone(s: Selection, zone: OwnZone | null): Selection {
  const muscle = s.muscle && (!zone || MUSCLE_INFO[s.muscle].zone === zone) ? s.muscle : null;
  return { ...s, zone, muscle };
}

/** A muscle from the list; tapped again, it is cleared. */
export function selectMuscle(s: Selection, muscle: Muscle): Selection {
  return { ...s, muscle: s.muscle === muscle ? null : muscle };
}

/** Switching the mode keeps the zone on the map and clears the muscle (zones have no muscle). */
export function changeNames(s: Selection, names: MuscleNames): Selection {
  return { ...s, names, muscle: null };
}

/** Switching front and back: a zone or muscle that the other view does not show is cleared. */
export function changeSide(s: Selection, side: BodySideName): Selection {
  const zone = !s.zone || muscleChoices(side, s.zone).length > 0 ? s.zone : null;
  const muscle = !s.muscle || muscleChoices(side, zone).includes(s.muscle) ? s.muscle : null;
  return { ...s, zone, muscle };
}

/** «Volver a zonas» on a zone detail: leaves the muscle, keeps the zone (and, in the screen, the gear). */
export function backToZones(s: Selection): Selection {
  return { ...s, muscle: null };
}

/**
 * «Explorar catálogo general»: no zone, no muscle. The names mode is a saved preference, so it stays; the screen also
 * clears the gear filter and the search.
 */
export function exploreCatalog(s: Selection): Selection {
  return initialSelection(s.names);
}

export type ExerciseFilters = { query: string; gear: OwnGear | null; locale: Locale };

export type SelectionResults = {
  exercises: OwnExercise[];
  /** A muscle is picked and no exercise works it: the screen says so, instead of an invented list. */
  muscleEmpty: boolean;
};

/**
 * The exercises for the selection. With a muscle picked: those that work it (exercisesForMuscle). Otherwise the
 * picked zone, or all of them. Then the search words and the gear, as in the library.
 */
export function selectionResults(all: readonly OwnExercise[], s: Selection, filters: ExerciseFilters): SelectionResults {
  const byMuscle = s.names === 'muscles' && s.muscle !== null;
  const base = byMuscle ? exercisesForMuscle(all, s.muscle as Muscle) : all.filter((e) => !s.zone || e.zone === s.zone);
  return { exercises: filterOwnList(base, filters), muscleEmpty: byMuscle && base.length === 0 };
}
