import library from '../../data/own-exercises.json';
import { CHALLENGE_EQUIVALENTS, canonicalOwnId, challengeExercises, mergeInto, ownExercise, ownExercises, ownTexts, parseOwnExercises } from '../ownExercises';
import { EXERCISES } from '../guideExample';
import extra from '../../data/own-exercises-extra.json';

/** The extra sheets of Dot's photo set (src/data/own-exercises-extra.json) come on top of the 88 of the base library. */
const ADDED = parseOwnExercises(extra).exercises.length;

describe('own exercises: challenge and library without duplicates', () => {
  const all = ownExercises();
  const ids = all.map((e) => e.id);
  const { exercises: parsed } = parseOwnExercises(library);

  it('lists each movement once: 8 challenge + 88 library + extra sheets - 4 merged', () => {
    expect(new Set(ids).size).toBe(ids.length);
    expect(all).toHaveLength(8 + parsed.length + ADDED - Object.keys(CHALLENGE_EQUIVALENTS).length);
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

describe('own exercises: Spanish and English texts', () => {
  const { exercises: parsed, rejected } = parseOwnExercises(library);
  const all = ownExercises();

  it('accepts all 88 library entries (each has its English texts)', () => {
    expect(rejected).toEqual([]);
    expect(parsed).toHaveLength(88);
  });

  it('every exercise has non-empty names and steps in Spanish and English, with the same number of steps', () => {
    expect(all).toHaveLength(92 + ADDED);
    for (const e of all) {
      const es = ownTexts(e, 'es');
      const en = ownTexts(e, 'en');
      expect(e.name.es.trim()).not.toBe('');
      expect(e.name.en.trim()).not.toBe('');
      expect(es.steps.length).toBeGreaterThan(0);
      expect(en.steps).toHaveLength(es.steps.length);
      expect(en.mistakes).toHaveLength(es.mistakes.length);
      expect(en.muscles).toHaveLength(es.muscles.length);
      for (const t of [...es.steps, ...en.steps, ...es.mistakes, ...en.mistakes, ...es.muscles, ...en.muscles]) expect(t.trim()).not.toBe('');
      expect(Boolean(en.easier)).toBe(Boolean(es.easier));
      expect(Boolean(en.harder)).toBe(Boolean(es.harder));
      expect(Boolean(en.suggested)).toBe(Boolean(es.suggested));
    }
  });

  it('English texts differ from the Spanish ones (nothing was left untranslated)', () => {
    for (const e of parsed) {
      expect(e.en.steps).not.toEqual(e.steps);
      expect(e.en.mistakes).not.toEqual(e.mistakes);
    }
  });

  it('leaves out a library entry whose English steps do not match the Spanish ones', () => {
    const broken: Record<string, unknown> = { ...(library as unknown as Record<string, unknown>[])[0]!, pasos_en: ['only one'] };
    expect(parseOwnExercises([broken]).rejected).toEqual([broken.id]);
  });

  it('picks the language: Spanish fields for es, the en block for en', () => {
    const plank = ownExercise('plank')!;
    expect(ownTexts(plank, 'es').steps).toBe(plank.steps);
    expect(ownTexts(plank, 'en').steps).toBe(plank.en.steps);
    expect(ownTexts(plank, 'en').steps[0]).toMatch(/forearms/i);
  });
});
