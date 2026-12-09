/*
 * QA 52 (c20): the reto guide's «Ver cómo se hace» opened «Este ejercicio no está en la lista» and needed another tap to
 * reach the exercise. It now goes straight to a page that really shows the movement.
 */
import { EXERCISES } from '../guideExample';
import { guideExerciseHref } from '../guideExerciseRoute';
import { ownExercise } from '../ownExercises';

const noRepdb = { plansPreview: true, hasLibraryExercise: () => false, ownId: (id: string) => ownExercise(id)?.id };
const plansOff = { ...noRepdb, plansPreview: false, hasLibraryExercise: () => true };
const withRepdb = { ...noRepdb, hasLibraryExercise: () => true };

describe('guideExerciseHref', () => {
  it('without RepDB (the QA build), every exercise of the example guide opens its own page directly', () => {
    const ids = EXERCISES.map((exercise) => exercise.id);
    expect(ids.length).toBeGreaterThan(3);
    for (const id of ids) {
      const href = guideExerciseHref({ guide: id, rx: '3 × 10', character: 'woman' }, noRepdb);
      expect(href.pathname).toBe('/workout-exercise');
      expect(ownExercise(href.params.id)).toBeDefined();
    }
    expect(guideExerciseHref({ guide: 'squat' }, noRepdb)).toEqual({ pathname: '/workout-exercise', params: { id: 'squat' } });
    expect(guideExerciseHref({ guide: 'glute_bridge' }, plansOff)).toEqual({ pathname: '/workout-exercise', params: { id: 'glute_bridge' } });
  });

  it('with plans on and the movement in RepDB, keeps the RepDB page with what the card showed', () => {
    expect(guideExerciseHref({ guide: 'squat', rx: '3 × 10', character: 'woman', easier: false }, withRepdb)).toEqual({
      pathname: '/exercise',
      params: { guide: 'squat', rx: '3 × 10', character: 'woman', easier: '0' },
    });
  });

  it('asks RepDB for the movement actually shown (the easier one only where the guide names one)', () => {
    const asked: string[] = [];
    const deps = { ...withRepdb, hasLibraryExercise: (id: string) => { asked.push(id); return true; } };
    guideExerciseHref({ guide: 'squat' }, deps);
    guideExerciseHref({ guide: 'pushup', easier: true }, deps);
    guideExerciseHref({ guide: 'plank', easier: true }, deps);
    expect(asked).toEqual(['bodyweight-squat', 'knee-push-ups', 'plank']);
  });

  it('an exercise neither catalog knows still reaches the page that says so', () => {
    expect(guideExerciseHref({ id: 'nothing-like-this' }, noRepdb)).toEqual({ pathname: '/exercise', params: { id: 'nothing-like-this' } });
  });
});
