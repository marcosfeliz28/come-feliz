import { exercisesForMuscle, muscleFromLabel, MUSCLES, MUSCLE_INFO, musclesOfZone, worksMuscle } from '../muscles';

const ex = (id: string, zone: 'legs' | 'arms' | 'back' | 'core', muscles: string[]) => ({ id, zone, muscles });

describe('muscles (technical names and simple zones)', () => {
  it('has the 13 groups of the atlas, each in a zone', () => {
    expect(MUSCLES).toHaveLength(13);
    expect(musclesOfZone('arms')).toEqual(['biceps', 'triceps', 'forearms']);
    expect(MUSCLE_INFO.quads.technical.es).toBe('Cuádriceps');
  });

  it('finds exercises by the muscles they name, accents ignored', () => {
    expect(worksMuscle({ muscles: ['Cuádriceps', 'glúteos'] }, 'quads')).toBe(true);
    expect(worksMuscle({ muscles: ['cuadriceps'] }, 'hamstrings')).toBe(false);
    const all = [ex('a', 'legs', ['cuádriceps']), ex('b', 'legs', ['isquiotibiales']), ex('c', 'arms', ['bíceps'])];
    expect(exercisesForMuscle(all, 'hamstrings').map((e) => e.id)).toEqual(['b']);
  });

  it('falls back to the zone only when no exercise of that zone lists muscles, and never invents', () => {
    expect(exercisesForMuscle([ex('squat', 'legs', [])], 'quads').map((e) => e.id)).toEqual(['squat']);
    expect(exercisesForMuscle([ex('row', 'back', ['dorsales'])], 'lowerBack')).toEqual([]);
  });

  it('names the calves by gastrocnemius and the biceps by brachialis, and no longer takes the bare word core for abs', () => {
    expect(worksMuscle({ muscles: ['gastrocnemios'] }, 'calves')).toBe(true);
    expect(worksMuscle({ muscles: ['braquial'] }, 'biceps')).toBe(true);
    expect(worksMuscle({ muscles: ['core'] }, 'abs')).toBe(false);
    expect(worksMuscle({ muscles: ['abdomen'] }, 'abs')).toBe(true);
  });

  it('reads the atlas labels in Spanish or English', () => {
    expect(muscleFromLabel('Pectorales')).toBe('pectorals');
    expect(muscleFromLabel('Lower back')).toBe('lowerBack');
    expect(muscleFromLabel('Abdomen')).toBe('abs');
    expect(muscleFromLabel('Pantorrillas')).toBe('calves');
    expect(muscleFromLabel('Nariz')).toBeNull();
  });

  it('audit L09: broad words are not matched — «piernas» is neither quads nor hamstrings, trapezius/rhomboids are not lats', () => {
    expect(worksMuscle({ muscles: ['piernas'] }, 'quads')).toBe(false);
    expect(worksMuscle({ muscles: ['piernas'] }, 'hamstrings')).toBe(false);
    expect(worksMuscle({ muscles: ['trapecio'] }, 'lats')).toBe(false);
    expect(worksMuscle({ muscles: ['romboides'] }, 'lats')).toBe(false);
    // Spanish and English names of the lower back do match when an exercise names them.
    expect(worksMuscle({ muscles: ['espalda baja'] }, 'lowerBack')).toBe(true);
    expect(worksMuscle({ muscles: ['Lumbares'] }, 'lowerBack')).toBe(true);
    expect(worksMuscle({ muscles: ['erectores de la columna'] }, 'lowerBack')).toBe(true);
  });
});
