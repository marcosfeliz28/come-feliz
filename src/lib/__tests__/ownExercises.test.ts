import library from '../../data/own-exercises.json';
import { CHALLENGE_EQUIVALENTS, canonicalOwnId, challengeExercises, mergeInto, ownExercise, ownExercises, parseOwnExercises } from '../ownExercises';
import { EXERCISES } from '../guideExample';

describe('own exercises: challenge and library without duplicates', () => {
  const all = ownExercises();
  const ids = all.map((e) => e.id);
  const { exercises: parsed } = parseOwnExercises(library);

  it('lists each movement once: 8 challenge + 60 library - 4 merged', () => {
    expect(new Set(ids).size).toBe(ids.length);
    expect(all).toHaveLength(8 + parsed.length - Object.keys(CHALLENGE_EQUIVALENTS).length);
  });

  it('keeps the library id out of the list for every merged pair', () => {
    for (const libraryId of Object.values(CHALLENGE_EQUIVALENTS)) {
      expect(ids).not.toContain(libraryId);
    }
  });

  it('keeps the challenge name and zone, and copies the library details into the challenge exercise', () => {
    const bridge = ownExercise('glute_bridge')!;
    const source = parsed.find((e) => e.id === 'puente-de-gluteos')!;
    expect(bridge.name).toEqual({ es: 'Puente de glúteos', en: 'Glute bridge' });
    expect(bridge.zone).toBe('glutes');
    expect(bridge.muscles).toEqual(source.muscles);
    expect(bridge.steps).toEqual(source.steps);
    expect(bridge.mistakes).toEqual(source.mistakes);
    expect(bridge.easier).toBe(source.easier);
    expect(bridge.harder).toBe(source.harder);
    expect(bridge.gear).toBe(source.gear);
    expect(bridge.level).toBe(source.level);
  });

  it('keeps the challenge how as first step when the library entry has no steps', () => {
    const challenge = EXERCISES.find((e) => e.id === 'pushup')!;
    const base = challengeExercises().find((e) => e.id === 'pushup')!;
    const withoutSteps = { ...parsed.find((e) => e.id === 'flexion-en-el-piso')!, steps: [] };
    expect(mergeInto(base, withoutSteps).steps).toEqual(base.steps);
    expect(base.steps).toEqual([challenge.how.es]);
  });

  it('resolves the library ids to the challenge exercise (routines saved with them keep working)', () => {
    expect(canonicalOwnId('plancha-en-antebrazos')).toBe('plank');
    expect(ownExercise('plancha-en-antebrazos')?.id).toBe('plank');
    expect(ownExercise('sentadilla-al-aire')?.id).toBe('squat');
    expect(ownExercise('flexion-en-el-piso')?.id).toBe('pushup');
    expect(canonicalOwnId('curl-con-mancuernas')).toBe('curl-con-mancuernas');
  });

  it('keeps lunge and walk apart: they are not the same movement as the library entries', () => {
    expect(ids).toContain('lunge');
    expect(ids).toContain('zancada-hacia-atras');
    expect(ids).toContain('walk');
    expect(ids).toContain('caminata-con-mancuernas');
  });

  it('returns no exercise for an unknown id', () => {
    expect(ownExercise('no-existe')).toBeUndefined();
  });
});
