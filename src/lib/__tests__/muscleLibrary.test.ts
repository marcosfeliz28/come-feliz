import library from '../../data/own-exercises.json';
import { parseOwnExercises } from '../ownExercises';
import { MUSCLE_INFO, MUSCLES, worksMuscle, type Muscle } from '../muscles';

/*
 * Checks the muscle words against the real library (src/data/own-exercises.json, read only). Every exercise whose
 * `muscles` names a muscle of the 13 must be linked to one of them; zones with a muscle of their own must match.
 */

const { exercises, rejected } = parseOwnExercises(library);
const linked = (muscles: string[]): Muscle[] => MUSCLES.filter((m) => worksMuscle({ muscles }, m));

// Named muscles that are not among the 13 of the atlas (iliopsoas / hip flexors). Left unlinked on purpose, not invented.
const NOT_IN_ATLAS = ['flexores de cadera'];

describe('muscle words against the own library', () => {
  it('reads the whole library (no entry rejected)', () => {
    expect(rejected).toEqual([]);
    expect(exercises).toHaveLength(60);
  });

  it('links every exercise to at least one muscle when its list names one of the 13', () => {
    const unlinked = exercises
      .filter((e) => e.muscles.some((m) => !NOT_IN_ATLAS.includes(m.toLowerCase())))
      .filter((e) => linked(e.muscles).length === 0)
      .map((e) => e.id);
    expect(unlinked).toEqual([]);
  });

  it('keeps the exceptions explicit: only the hip stretch has no muscle of the 13', () => {
    const withHipFlexors = exercises.filter((e) => e.muscles.some((m) => NOT_IN_ATLAS.includes(m))).map((e) => e.id);
    expect(withHipFlexors).toEqual(['elevacion-de-rodillas-en-estacion', 'estiramiento-de-cadera-arrodillado']);
    const onlyOutside = exercises.filter((e) => e.muscles.every((m) => NOT_IN_ATLAS.includes(m))).map((e) => e.id);
    expect(onlyOutside).toEqual(['estiramiento-de-cadera-arrodillado']);
  });

  it('links each zone exercise to a muscle of its own zone (zones with muscles only)', () => {
    const zonal = ['glutes', 'legs', 'calves', 'back', 'chest', 'shoulders', 'arms', 'core'];
    const misses = exercises
      .filter((e) => zonal.includes(e.zone) && e.muscles.length > 0)
      .filter((e) => !linked(e.muscles).some((m) => MUSCLE_INFO[m].zone === e.zone))
      .map((e) => `${e.id} (${e.zone})`);
    expect(misses).toEqual([]);
  });

  it('leaves lower back empty, not invented', () => {
    expect(exercises.filter((e) => worksMuscle(e, 'lowerBack'))).toEqual([]);
  });

  it('gives the words the review asked for', () => {
    expect(worksMuscle({ muscles: ['gastrocnemios'] }, 'calves')).toBe(true);
    expect(worksMuscle({ muscles: ['braquial'] }, 'biceps')).toBe(true);
    expect(worksMuscle({ muscles: ['core'] }, 'abs')).toBe(false);
  });
});
