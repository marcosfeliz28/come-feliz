import { canonicalOwnId, ownExercises, type OwnExercise, type OwnGear, type OwnLevel } from './ownExercises';
import { normalizeText } from './search';
import type { Locale } from './types';

export type Sw15LibraryMode = 'search' | 'favorites';
export type Sw15LibraryFilters = { gear: OwnGear | null; level: OwnLevel | null };
export const SW15_EMPTY_LIBRARY_FILTERS: Sw15LibraryFilters = { gear: null, level: null };

type Selection = {
  query: string;
  locale: Locale;
  mode: Sw15LibraryMode;
  favorites: readonly string[];
  filters: Sw15LibraryFilters;
  advanced: boolean;
};

/** The first-party catalog only. Preview routes have a separate ID namespace. */
export function searchSw15Library({ query, locale, mode, favorites, filters, advanced }: Selection): OwnExercise[] {
  const words = normalizeText(query).split(/\s+/).filter(Boolean);
  const knownFavorites = new Set(favorites.map(canonicalOwnId));
  return ownExercises().filter((exercise) => {
    if (mode === 'favorites' && !knownFavorites.has(exercise.id)) return false;
    if (advanced && filters.gear !== null && exercise.gear !== filters.gear) return false;
    if (advanced && filters.level !== null && exercise.level !== filters.level) return false;
    if (!words.length) return true;
    const searchable = normalizeText([
      exercise.name.es,
      exercise.name.en,
      ...exercise.muscles,
      ...exercise.en.muscles,
    ].join(' '));
    return words.every((word) => searchable.includes(word));
  }).sort((left, right) => left.name[locale].localeCompare(right.name[locale], locale) || left.id.localeCompare(right.id));
}

type Group = { letter: string; entries: OwnExercise[] };

export function groupSw15Library(sorted: readonly OwnExercise[], locale: Locale): Group[] {
  const sections = new Map<string, OwnExercise[]>();
  for (const entry of sorted) {
    const first = entry.name[locale].trim().charAt(0).toLocaleUpperCase(locale);
    const folded = first === 'Ñ' && locale === 'es' ? first : normalizeText(first).toUpperCase();
    const key = /^[A-ZÑ]$/.test(folded) ? folded : '#';
    const group = sections.get(key);
    if (group) group.push(entry);
    else sections.set(key, [entry]);
  }
  return [...sections].map(([letter, entries]) => ({ letter, entries }));
}

/** Keep the originating visible order for previous/next, including the selected row on long lists. */
export function sw15LibraryDetailParams(available: readonly Pick<OwnExercise, 'id'>[], selected: string) {
  const id = canonicalOwnId(selected);
  const ids = [...new Set(available.map((exercise) => canonicalOwnId(exercise.id)))];
  const index = ids.indexOf(id);
  if (index < 0) return { id };
  const start = Math.max(0, Math.min(index - 49, ids.length - 100));
  return { id, exerciseIds: ids.slice(start, start + 100).join(',') };
}
