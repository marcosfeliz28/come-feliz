/*
 * QA 52 (c20): the body map's Estiramiento, Cardio and Pliometría filters gave 0 exercises in every zone, though the
 * library has stretches and cardio. Those disciplines are not by zone: the map lists them together.
 */
import { SW15_DISCIPLINES, sw15DisciplineByZone, sw15DisciplineExercises } from '../sw15Atlas';
import { ownExercises } from '../../lib/ownExercises';

describe('body map disciplines', () => {
  it('only «Todas» and «Pesas» go by zone', () => {
    expect(SW15_DISCIPLINES.filter(sw15DisciplineByZone)).toEqual(['all', 'strength']);
  });

  it('stretching lists every stretch of the library and cardio its cardio, sorted by name', () => {
    const stretches = ownExercises().filter((exercise) => exercise.zone === 'stretch').map((exercise) => exercise.id).sort();
    expect(stretches.length).toBeGreaterThan(0);
    expect(sw15DisciplineExercises('stretch', 'es').map((exercise) => exercise.id).sort()).toEqual(stretches);
    const cardio = sw15DisciplineExercises('cardio', 'es').map((exercise) => exercise.id);
    expect(cardio).toEqual(expect.arrayContaining(['walk', 'jumping_jack']));
    const names = sw15DisciplineExercises('stretch', 'es').map((exercise) => exercise.name.es);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'es')));
  });

  it('plyometrics stays empty until an exercise is evidenced as plyometric (the screen says so)', () => {
    expect(sw15DisciplineExercises('plyometric', 'es')).toEqual([]);
  });
});
