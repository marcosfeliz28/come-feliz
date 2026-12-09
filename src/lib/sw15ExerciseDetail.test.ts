import { kvGet, kvSet } from '../db/repo';
import { getActiveAppUserId } from './accountState';
import { SELECTION_POSES } from '../data/higgsfieldSelection';
import { OWN_EXERCISE_STILLS } from '../data/ownExerciseStills';
import { resolveSw15ExerciseNeighbors, sw15ApprovedPoses, sw15ExerciseEditorial, sw15ExercisePoses } from './sw15ExerciseDetail';
import { readSw15ExerciseFavorites, setSw15ExerciseFavorite } from './sw15ExerciseDetailFavorites';

jest.mock('../db/repo', () => ({ kvGet: jest.fn(), kvSet: jest.fn() }));
jest.mock('./accountState', () => ({ getActiveAppUserId: jest.fn() }));

const identity = jest.mocked(getActiveAppUserId);
const get = jest.mocked(kvGet);
const set = jest.mocked(kvSet);

describe('SW-15 detail boundaries', () => {
  test('uses canonical unique IDs in the originating order without exposing unknown ids', () => {
    expect(resolveSw15ExerciseNeighbors('sentadilla-al-aire', 'bad,sentadilla-al-aire;squat,sentadilla-al-aire,squat,peso-muerto-con-barra')).toEqual({
      ids: ['squat', 'peso-muerto-con-barra'], previous: 'peso-muerto-con-barra', next: 'peso-muerto-con-barra', // QA encargo 51: the list wraps around
    });
    expect(resolveSw15ExerciseNeighbors('squat', 'peso-muerto-con-barra')).toEqual({ ids: [], previous: null, next: null });
    expect(resolveSw15ExerciseNeighbors('squat', new Array(101).fill('squat').join(','))).toEqual({ ids: [], previous: null, next: null });
  });

  test('uses precisely the approved own squat alias and barbell deadlift pairs', () => {
    const squat = sw15ApprovedPoses('squat');
    expect(squat).toBeTruthy();
    expect(sw15ApprovedPoses('sentadilla-al-aire')).toBe(squat);
    expect(squat?.start).toMatchObject({ source: expect.anything(), alt: expect.objectContaining({ en: expect.stringMatching(/standing with both feet/i) }) });
    expect(squat?.end).toMatchObject({ source: expect.anything(), alt: expect.objectContaining({ en: expect.stringMatching(/hips and knees bent/i) }) });

    const barbell = sw15ApprovedPoses('peso-muerto-con-barra');
    expect(barbell?.start).toMatchObject({ source: expect.anything(), alt: expect.objectContaining({ en: expect.stringMatching(/bar rests on the floor/i) }) });
    expect(barbell?.end).toMatchObject({ source: expect.anything(), alt: expect.objectContaining({ en: expect.stringMatching(/bar close to the thighs/i) }) });
    expect(barbell).not.toBe(squat);
  });

  test('registers the two shots for the exact dumbbell Romanian deadlift, with bilingual pose descriptions', () => {
    const pair = sw15ApprovedPoses('peso-muerto-rumano-con-mancuernas');
    expect(pair?.start).toEqual({
      source: require('../../assets/exercises/sw15-approved/romanian-deadlift-dumbbells-start.webp'),
      alt: { es: expect.stringMatching(/de pie/), en: expect.stringMatching(/standing/) },
      aspectRatio: 760 / 1016,
    });
    expect(pair?.end).toEqual({
      source: require('../../assets/exercises/sw15-approved/romanian-deadlift-dumbbells-end.webp'),
      alt: { es: expect.stringMatching(/cadera atrás/), en: expect.stringMatching(/hips back/) },
      aspectRatio: 760 / 1016,
    });
    expect(sw15ApprovedPoses('peso-muerto-con-barra')).not.toBe(pair);
    // The Smith variant has its own (Higgsfield selection) pair, never the dumbbell one.
    expect(sw15ApprovedPoses('peso-muerto-rumano-en-smith')?.start.source).toBe(SELECTION_POSES['peso-muerto-rumano-en-smith']!.start.source);
  });

  test('does not substitute for lunge or unknown media', () => {
    // lunge has its own approved pair (Higgsfield selection), never zancada-hacia-atras' one.
    expect(sw15ApprovedPoses('lunge')?.start.source).toBe(SELECTION_POSES.lunge!.start.source);
    expect(sw15ApprovedPoses('lunge')?.start.source).not.toBe(SELECTION_POSES['zancada-hacia-atras']!.start.source);
    expect(sw15ApprovedPoses('conventional-deadlift')).toBeNull();
    expect(sw15ApprovedPoses('unknown')).toBeNull();
  });

  // QA 35: the detail screen showed «Imagen no disponible» for these although their own stills ship. Since the Higgsfield
  // selection (7 December 2026) they show their owner-approved photos, never the mannequin stills.
  test.each([
    ['glute_bridge', 'glute_bridge', 'puente-de-gluteos'],
    ['puente-de-gluteos', 'glute_bridge', 'puente-de-gluteos'],
    ['pushup', 'pushup', 'flexion-en-el-piso'],
    ['flexion-en-el-piso', 'pushup', 'flexion-en-el-piso'],
    ['plank', 'plank', 'plancha-en-antebrazos'],
    ['plancha-en-antebrazos', 'plank', 'plancha-en-antebrazos'],
  ])('detail poses for %s are the approved photos of %s, not the stills of %s', (id, pairId, stillsId) => {
    const pair = sw15ExercisePoses(id);
    expect(pair?.start.source).toBe(SELECTION_POSES[pairId]!.start.source);
    expect(pair?.end.source).toBe(SELECTION_POSES[pairId]!.end.source);
    expect(pair?.start.source).not.toBe(OWN_EXERCISE_STILLS[stillsId]![0]);
    expect(pair?.start.alt.es).toMatch(/^Inicio: /);
    expect(pair?.end.alt.en).toMatch(/^End: /);
  });

  test.each(['paso-lateral-en-semisentadilla', 'remo-en-maquina-con-apoyo'])('detail poses for %s (no approved photos) fall back to its own stills', (id) => {
    const pair = sw15ExercisePoses(id);
    expect(pair?.start.source).toBe(OWN_EXERCISE_STILLS[id]![0]);
    expect(pair?.end.source).toBe(OWN_EXERCISE_STILLS[id]![1]);
    expect(pair?.start.alt.es).toMatch(/inicio del movimiento/);
    expect(pair?.end.alt.en).toMatch(/end of the movement/);
    expect(pair?.start.aspectRatio).toBe(1);
  });

  test.each(['squat', 'sentadilla-al-aire', 'peso-muerto-con-barra', 'peso-muerto-rumano-con-mancuernas'])('detail poses for %s keep the approved photos first', (id) => {
    expect(sw15ExercisePoses(id)).toBe(sw15ApprovedPoses(id));
  });

  test('detail poses invent nothing for unknown ids, and lunge keeps its own pair (not zancada-hacia-atras)', () => {
    expect(sw15ExercisePoses('lunge')?.end.source).toBe(SELECTION_POSES.lunge!.end.source);
    expect(sw15ExercisePoses('unknown')).toBeNull();
    expect(sw15ExercisePoses('../squat')).toBeNull();
  });

  test('does not invent a breathing cue or classification outside the explicit editorial rows', () => {
    expect(sw15ExerciseEditorial('lunge')).toMatchObject({ tags: [], breathing: { en: expect.stringMatching(/no exercise-specific/i) } });
    expect(sw15ExerciseEditorial('sentadilla-al-aire').tags).toContainEqual({ es: 'Compuesto', en: 'Compound' });
  });
});

describe('SW-15 local exercise favorites', () => {
  let active: string | null;
  let records: Map<string, unknown>;

  beforeEach(() => {
    active = 'profile-A';
    records = new Map();
    identity.mockReset().mockImplementation(async () => active);
    get.mockReset().mockImplementation(async <T>(key: string) => (records.get(key) as T | undefined) ?? null);
    set.mockReset().mockImplementation(async (key, data) => { records.set(key, data); });
  });

  test('serializes writes for one profile and never returns that profile’s favorites to a second', async () => {
    await Promise.all([setSw15ExerciseFavorite('sentadilla-al-aire', true), setSw15ExerciseFavorite('peso-muerto-con-barra', true)]);
    expect(await readSw15ExerciseFavorites()).toEqual(['squat', 'peso-muerto-con-barra']);
    active = 'profile-B';
    expect(await readSw15ExerciseFavorites()).toEqual([]);
    await setSw15ExerciseFavorite('peso-muerto-rumano-con-mancuernas', true);
    active = 'profile-A';
    await setSw15ExerciseFavorite('squat', false);
    expect(await readSw15ExerciseFavorites()).toEqual(['peso-muerto-con-barra']);
    active = 'profile-B';
    expect(await readSw15ExerciseFavorites()).toEqual(['peso-muerto-rumano-con-mancuernas']);
    expect([...records.keys()]).toEqual(['sw15.exerciseFavorites.v1:profile-A', 'sw15.exerciseFavorites.v1:profile-B']);
  });

  test('does not read or write favorites without identity, or retarget a write after a profile switch', async () => {
    active = 'profile-B';
    await expect(setSw15ExerciseFavorite('squat', true, 'profile-A')).rejects.toThrow();
    expect(set).not.toHaveBeenCalled();
    active = null;
    get.mockClear();
    expect(await readSw15ExerciseFavorites()).toEqual([]);
    expect(get).not.toHaveBeenCalled();
  });

  test('drops a list if identity changes while SQLite reads it', async () => {
    let release!: (result: unknown) => void;
    get.mockImplementationOnce(<T>() => new Promise<T>((resolve) => { release = resolve as (result: unknown) => void; }));
    const reading = readSw15ExerciseFavorites();
    await Promise.resolve();
    active = 'profile-B';
    release(['squat']);
    expect(await reading).toEqual([]);
  });
});
