import type { WorkoutSet } from '../../db/repo';
import type { Routine } from '../routines';
import { commonRoutineExerciseLevel, historyMuscles, historyYears, routineCategories, workoutDays } from '../sw15RoutineHistory';

const routine = (...exercises: string[]): Routine => ({
  id: 'test', name: 'Test', createdAt: 0, updatedAt: 0,
  items: exercises.map((exercise) => ({ exercise, sets: 1, reps: 10 })),
});
const set = (id: number, date: string, exercise: string): WorkoutSet => ({
  id, ownerAppUserId: null, date, exercise, setNo: 1, source: 'free', createdAt: 0, kg: null, seconds: null, reps: 10,
});

describe('SW-15 routines and workout history', () => {
  it('filters actual known movements and does not invent a category for missing entries', () => {
    expect(routineCategories(routine('walk', 'squat', 'jumping_jack', 'not-present'))).toEqual(['strength', 'cardio']);
    expect(routineCategories(routine('not-present'))).toEqual([]);
    expect(commonRoutineExerciseLevel(routine('walk', 'not-present'))).toBeNull();
    expect(commonRoutineExerciseLevel(routine('walk'))).toBe('principiante');
  });
  it('groups existing set IDs by date and year without changing source data', () => {
    const previous = set(1, '2025-12-31', 'squat');
    const later = set(2, '2026-01-01', 'walk');
    const input = [previous, later];
    expect(historyYears(input)).toEqual(['2026', '2025']);
    expect(workoutDays(input, '2025')).toEqual([['2025-12-31', [previous]]]);
    expect(workoutDays(input, null).map(([date]) => date)).toEqual(['2026-01-01', '2025-12-31']);
    expect(input.map(({ id }) => id)).toEqual([1, 2]);
  });
  it('does not infer muscle history from an unknown exercise or a broad zone', () => {
    expect(historyMuscles([set(1, '2026-01-01', 'walk'), set(2, '2026-01-01', 'unknown')], null)).toEqual([]);
  });
});
