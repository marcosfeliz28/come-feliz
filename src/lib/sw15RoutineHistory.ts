import type { WorkoutSet } from '../db/repo';
import { MUSCLES, worksMuscle, type Muscle } from './muscles';
import { ownExercise, type OwnLevel } from './ownExercises';
import type { Routine } from './routines';

export const ROUTINE_TYPES = ['strength', 'cardio', 'stretch', 'plyometric'] as const;
export type RoutineType = (typeof ROUTINE_TYPES)[number];

/** Group by known movements only; a routine has no persisted location, difficulty or custom type. */
export function routineCategories(routine: Routine): RoutineType[] {
  const types = new Set<RoutineType>();
  for (const item of routine.items) {
    const exercise = ownExercise(item.exercise);
    if (!exercise) continue;
    if (exercise.id === 'walk' || exercise.id === 'jumping_jack') types.add('cardio');
    else if (exercise.zone === 'stretch') types.add('stretch');
    else types.add('strength');
  }
  return ROUTINE_TYPES.filter((type) => types.has(type));
}

export function commonRoutineExerciseLevel(routine: Routine): OwnLevel | null {
  const levels = routine.items.map((item) => ownExercise(item.exercise)?.level);
  return levels[0] && levels.every((level) => level === levels[0]) ? levels[0] : null;
}

export function historyYears(sets: readonly WorkoutSet[]): string[] {
  return [...new Set(sets.map(({ date }) => date.slice(0, 4)))].sort().reverse();
}

export function workoutDays(sets: readonly WorkoutSet[], year: string | null): [string, WorkoutSet[]][] {
  const days = new Map<string, WorkoutSet[]>();
  for (const set of sets) {
    if (year !== null && set.date.slice(0, 4) !== year) continue;
    const day = days.get(set.date) ?? [];
    day.push(set);
    days.set(set.date, day);
  }
  return [...days.entries()].sort(([a], [b]) => b.localeCompare(a));
}

/** No broad-zone fallback: only tag a set with muscles the catalog actually names. */
export function historyMuscles(sets: readonly WorkoutSet[], year: string | null): [Muscle, WorkoutSet[]][] {
  const out = new Map<Muscle, WorkoutSet[]>();
  const memberships = new Map<string, Muscle[]>();
  for (const [, onDay] of workoutDays(sets, year)) {
    for (const set of onDay) {
      let muscles = memberships.get(set.exercise);
      if (!muscles) {
        const exercise = ownExercise(set.exercise);
        muscles = exercise ? MUSCLES.filter((muscle) => worksMuscle(exercise, muscle)) : [];
        memberships.set(set.exercise, muscles);
      }
      for (const muscle of muscles) {
        const members = out.get(muscle) ?? [];
        members.push(set);
        out.set(muscle, members);
      }
    }
  }
  return [...out.entries()];
}
