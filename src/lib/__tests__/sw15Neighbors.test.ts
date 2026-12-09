/*
 * QA encargo 51: Ficha de ejercicio › «Ejercicio anterior» on the first exercise of the list did nothing and did not look
 * disabled. The neighbors wrap around, so both buttons always open another exercise of the same list.
 */
import { ownExercises } from '../ownExercises';
import { resolveSw15ExerciseNeighbors } from '../sw15ExerciseDetail';

const [a, b, c] = ownExercises().slice(0, 3).map((e) => e.id);
const list = [a, b, c].join(',');

describe('resolveSw15ExerciseNeighbors', () => {
  it('the first one goes back to the last, the last one on to the first', () => {
    expect(resolveSw15ExerciseNeighbors(a, list)).toEqual({ ids: [a, b, c], previous: c, next: b });
    expect(resolveSw15ExerciseNeighbors(c, list)).toEqual({ ids: [a, b, c], previous: b, next: a });
    expect(resolveSw15ExerciseNeighbors(b, list)).toEqual({ ids: [a, b, c], previous: a, next: c });
  });

  it('two exercises: both buttons open the other one', () => {
    expect(resolveSw15ExerciseNeighbors(a, `${a},${b}`)).toMatchObject({ previous: b, next: b });
  });

  it('alone, or outside the list, there is no neighbor (the buttons are not shown)', () => {
    expect(resolveSw15ExerciseNeighbors(a, a)).toEqual({ ids: [a], previous: null, next: null });
    expect(resolveSw15ExerciseNeighbors(a, `${b},${c}`)).toEqual({ ids: [], previous: null, next: null });
    expect(resolveSw15ExerciseNeighbors(a, undefined)).toEqual({ ids: [], previous: null, next: null });
  });
});
