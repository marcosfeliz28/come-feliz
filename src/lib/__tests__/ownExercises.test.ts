import { challengeExercises, ownExercise, ownExercises, parseOwnExercises, searchOwn, setOwnLibrary } from '../ownExercises';

const good = {
  id: 'sentadilla-goblet',
  nombre: 'Sentadilla goblet',
  nombre_en: 'Goblet squat',
  zona: 'legs',
  musculos: ['cuádriceps', 'glúteos'],
  equipo: 'mancuerna',
  nivel: 'principiante',
  pasos: ['Sostén la mancuerna al pecho.', 'Baja como si te sentaras.', 'Sube empujando con los talones.'],
  errores: ['Doblar la espalda.'],
  facil: 'Sin peso.',
  series_sugeridas: '3 x 10-12',
};

describe('own exercise library', () => {
  afterEach(() => setOwnLibrary([]));

  it('starts with the 8 challenge exercises', () => {
    expect(challengeExercises()).toHaveLength(8);
    expect(ownExercise('glute_bridge')?.zone).toBe('glutes');
  });

  it('accepts valid entries and reports the rest', () => {
    const { exercises, rejected } = parseOwnExercises([good, { ...good }, { ...good, id: 'x y', }, { ...good, id: 'mala-zona', zona: 'cabeza' }, { ...good, id: 'sin-pasos', pasos: [] }, null]);
    expect(exercises.map((e) => e.id)).toEqual(['sentadilla-goblet']);
    expect(rejected).toEqual(['sentadilla-goblet', 'x y', 'mala-zona', 'sin-pasos', '#6']);
    expect(exercises[0]).toMatchObject({ name: { es: 'Sentadilla goblet', en: 'Goblet squat' }, gear: 'mancuerna', easier: 'Sin peso.', suggested: '3 x 10-12' });
    expect(parseOwnExercises('no').rejected).toEqual(['not_a_list']);
  });

  it('searches by name without accents and filters by zone and gear', () => {
    setOwnLibrary(parseOwnExercises([good]).exercises);
    expect(ownExercises()).toHaveLength(9);
    expect(searchOwn('goblet', { locale: 'es' }).map((e) => e.id)).toEqual(['sentadilla-goblet']);
    expect(searchOwn('cuadriceps', { locale: 'es' }).map((e) => e.id)).toEqual(['sentadilla-goblet']);
    expect(searchOwn('', { zone: 'legs', gear: 'ninguno', locale: 'es' }).map((e) => e.id)).toEqual(['squat', 'lunge']);
  });

  it('never lets the new library replace a challenge exercise', () => {
    setOwnLibrary(parseOwnExercises([{ ...good, id: 'squat' }]).exercises);
    expect(ownExercises().filter((e) => e.id === 'squat')).toHaveLength(1);
    expect(ownExercise('squat')?.name.es).toBe('Sentadilla');
  });
});
