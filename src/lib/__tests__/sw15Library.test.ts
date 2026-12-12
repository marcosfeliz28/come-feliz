import { ownExercises, type OwnExercise } from '../ownExercises';
import { groupSw15Library, searchSw15Library, SW15_EMPTY_LIBRARY_FILTERS, sw15LibraryDetailParams } from '../sw15Library';
import dotSheetIds from './fixtures/dotSheetIds.json';
import dotSheetIdsLotes from './fixtures/dotSheetIdsLotes.json';
import dotSheetIdsDot1212 from './fixtures/dotSheetIdsDot1212.json';

const DOT_SHEET_SET = new Set<string>([...dotSheetIds, ...dotSheetIdsLotes, ...dotSheetIdsDot1212]);

const baseline = {
  query: '',
  locale: 'es' as const,
  mode: 'search' as const,
  favorites: [] as string[],
  filters: SW15_EMPTY_LIBRARY_FILTERS,
  advanced: false,
};

test('uses every first-party exercise and no extra preview IDs', () => {
  const entries = searchSw15Library(baseline);
  // The earlier 92 first-party entries plus the sheets of Dot's photo set that are in the library.
  expect(entries).toHaveLength(92 + ownExercises().filter((entry) => DOT_SHEET_SET.has(entry.id)).length);
  expect(new Set(entries.map((entry) => entry.id))).toEqual(new Set(ownExercises().map((entry) => entry.id)));
  expect(entries.some((entry) => entry.id === 'ab-wheel-rollout')).toBe(false);
});

test('matches an English name and an unaccented Spanish muscle from either locale', () => {
  expect(searchSw15Library({ ...baseline, query: 'farmer carry' }).map((e) => e.id)).toContain('caminata-con-mancuernas');
  expect(searchSw15Library({ ...baseline, locale: 'en', query: 'cuadriceps' }).some((e) => e.id === 'squat')).toBe(true);
});

test('reads canonical favorites, never falls back to the full library', () => {
  expect(searchSw15Library({ ...baseline, mode: 'favorites' })).toEqual([]);
  expect(searchSw15Library({ ...baseline, mode: 'favorites', favorites: ['sentadilla-al-aire', 'ab-wheel-rollout', 'squat'] }).map((e) => e.id)).toEqual(['squat']);
});

test('equipment and difficulty are only applied in advanced mode', () => {
  const filters = { gear: 'barra' as const, level: 'intermedio' as const };
  const advanced = searchSw15Library({ ...baseline, advanced: true, filters });
  expect(advanced.length).toBeGreaterThan(0);
  expect(advanced.every((entry) => entry.gear === filters.gear && entry.level === filters.level)).toBe(true);
  expect(searchSw15Library({ ...baseline, filters })).toEqual(searchSw15Library(baseline));
});

test('groups the displayed language alphabetically and emits the same visible order to detail', () => {
  const results = searchSw15Library({ ...baseline, locale: 'en', query: 'squat' });
  const listed = groupSw15Library(results, 'en').flatMap((group) => group.entries);
  expect(listed).toEqual(results);
  expect(sw15LibraryDetailParams(listed, 'sentadilla-al-aire')).toEqual({
    id: 'squat',
    exerciseIds: results.map((entry) => entry.id).join(','),
  });
});

test('keeps the selected ID inside the optional bounded list for previous and next', () => {
  const available = Array.from({ length: 140 }, (_, i) => ({ id: 'x-' + i }));
  const params = sw15LibraryDetailParams(available, 'x-125');
  expect(params.exerciseIds?.split(',')).toHaveLength(100);
  expect(params.exerciseIds?.split(',')).toContain(params.id);
  expect(sw15LibraryDetailParams(available, 'unknown')).toEqual({ id: 'unknown' });
});

test('headings use Ñ separately in Spanish', () => {
  const example = ownExercises()[0]!;
  const withName = (name: string): OwnExercise => ({ ...example, name: { es: name, en: name } });
  expect(groupSw15Library([withName('Águila'), withName('Ñandú')], 'es').map(({ letter }) => letter)).toEqual(['A', 'Ñ']);
});
