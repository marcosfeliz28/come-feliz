import { challengeExercises, type OwnExercise } from '../ownExercises';
import {
  changeNames,
  changeSide,
  initialSelection,
  muscleChoices,
  sanitizeMuscleNames,
  selectionResults,
  selectMuscle,
  selectZone,
} from '../workoutSelection';

const ex = (id: string, zone: OwnExercise['zone'], muscles: string[] = []): OwnExercise => ({
  id,
  name: { es: id, en: id },
  zone,
  muscles,
  gear: 'ninguno',
  level: 'principiante',
  steps: ['a', 'b'],
  mistakes: [],
  en: { steps: ['a', 'b'], mistakes: [], muscles },
});

const filters = { query: '', gear: null, locale: 'es' as const };

describe('workout selection (zones or muscles)', () => {
  it('defaults to simple zones for anything but the word muscles', () => {
    expect(sanitizeMuscleNames(undefined)).toBe('zones');
    expect(sanitizeMuscleNames('zones')).toBe('zones');
    expect(sanitizeMuscleNames('muscles')).toBe('muscles');
    expect(sanitizeMuscleNames(['muscles'])).toBe('zones');
  });

  it('lists the muscles of each side, with those that work both sides on each', () => {
    const front = muscleChoices('front', null);
    expect(front).toEqual(['deltoids', 'pectorals', 'biceps', 'forearms', 'abs', 'obliques', 'quads', 'calves']);
    const back = muscleChoices('back', null);
    expect(back).toEqual(['deltoids', 'triceps', 'forearms', 'lats', 'lowerBack', 'glutes', 'hamstrings', 'calves']);
    expect(muscleChoices('back', 'legs')).toEqual(['hamstrings']);
  });

  it('toggles the zone like the map does, and drops a muscle that is not in the new zone', () => {
    let s = initialSelection('muscles');
    s = selectZone(s, 'arms');
    s = selectMuscle(s, 'biceps');
    expect(s).toEqual({ names: 'muscles', zone: 'arms', muscle: 'biceps' });
    expect(selectZone(s, 'legs').muscle).toBeNull();
    // Taking the zone off keeps the muscle: it is still in the side's list.
    expect(selectZone(s, null)).toEqual({ names: 'muscles', zone: null, muscle: 'biceps' });
  });

  it('a tapped muscle is cleared when tapped again', () => {
    const s = selectMuscle(initialSelection('muscles'), 'quads');
    expect(s.muscle).toBe('quads');
    expect(selectMuscle(s, 'quads').muscle).toBeNull();
    expect(selectMuscle(s, 'calves').muscle).toBe('calves');
  });

  it('switching mode keeps the zone and clears the muscle', () => {
    const s = selectMuscle(selectZone(initialSelection('zones'), 'legs'), 'quads');
    expect(changeNames(s, 'muscles')).toEqual({ names: 'muscles', zone: 'legs', muscle: null });
  });

  it('switching side clears a zone or muscle the other side does not show', () => {
    const s = selectMuscle(selectZone(initialSelection('muscles'), 'chest'), 'pectorals');
    expect(changeSide(s, 'back')).toEqual({ names: 'muscles', zone: null, muscle: null });
    const legs = selectMuscle(selectZone(initialSelection('muscles'), 'legs'), 'quads');
    expect(changeSide(legs, 'back')).toEqual({ names: 'muscles', zone: 'legs', muscle: null });
    expect(changeSide(legs, 'front')).toEqual(legs);
  });

  it('in zones mode the list is the zone, with the search and gear as before', () => {
    const all = [ex('squat', 'legs'), ex('row', 'back'), ex('lunge', 'legs')];
    const s = selectZone(initialSelection('zones'), 'legs');
    // Sorted by name: «lunge» before «squat».
    expect(selectionResults(all, s, filters)).toEqual({ exercises: [all[2], all[0]], muscleEmpty: false });
    expect(selectionResults(all, s, { ...filters, query: 'lun' }).exercises.map((e) => e.id)).toEqual(['lunge']);
    expect(selectionResults(all, initialSelection('zones'), filters).exercises).toHaveLength(3);
  });

  it('with a muscle picked, lists the exercises that work it, falling back to the zone when none names it', () => {
    const all = [ex('a', 'legs', ['cuádriceps']), ex('b', 'legs', ['isquiotibiales']), ex('c', 'arms', ['bíceps'])];
    const s = selectMuscle(selectZone(initialSelection('muscles'), 'legs'), 'hamstrings');
    expect(selectionResults(all, s, filters)).toEqual({ exercises: [all[1]], muscleEmpty: false });
  });

  it('says the muscle is empty when no exercise works it, and never invents one', () => {
    const s = selectMuscle(selectZone(initialSelection('muscles'), 'arms'), 'biceps');
    const result = selectionResults(challengeExercises(), s, filters);
    expect(result.exercises).toEqual([]);
    expect(result.muscleEmpty).toBe(true);
  });

  it('a muscle with exercises that the search leaves out is not «empty»', () => {
    const all = [ex('squat', 'legs')];
    const s = selectMuscle(initialSelection('muscles'), 'quads');
    const result = selectionResults(all, s, { ...filters, query: 'zzz' });
    expect(result).toEqual({ exercises: [], muscleEmpty: false });
  });
});
