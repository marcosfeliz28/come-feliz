import { normalizeText } from './search';
import type { Locale, LocalizedText } from './types';

/**
 * The exercise library: 609 exercises of the RepDB free tier (scripts/import-exercises.js), with
 * Spanish and English names, steps, tips and muscles, and RepDB's drawings. Read only when a screen
 * asks for it, so the app does not load it at start.
 *
 * Licence: free inside the app with the visible credit RepDB asks for (REPDB_CREDIT); never as a
 * dataset; the drawings never go to an AI image tool (docs/licencias/repdb/LICENSE-DATA.md).
 */
export type LibraryExercise = {
  id: string;
  name: LocalizedText;
  about: LocalizedText;
  steps: { es: string[]; en: string[] };
  tips: { es: string[]; en: string[] };
  category: string;
  part: string;
  equipment: string;
  level: string;
  primary: string[];
  secondary: string[];
  unilateral: boolean;
};

/** The credit RepDB's licence asks for, word for word, and where it points. */
export const REPDB_CREDIT = 'Exercise data by RepDB (repdb.co)';
export const REPDB_URL = 'https://repdb.co';

let all: LibraryExercise[] | null = null;
let byId: Map<string, LibraryExercise> | null = null;
const searchKeys = new Map<string, string>();

export function libraryExercises(): LibraryExercise[] {
  if (!all) {
    all = (require('../data/exercises.json') as { exercises: LibraryExercise[] }).exercises;
    byId = new Map(all.map((e) => [e.id, e]));
  }
  return all;
}

/** Whether the Library has content. Derived from the data, not from env: a store build ships an empty list (RepDB never ships there). */
export function libraryAvailable(): boolean {
  return libraryExercises().length > 0;
}

export function libraryExercise(id: string): LibraryExercise | undefined {
  libraryExercises();
  return byId?.get(id);
}

/** Where on the body: the filter's first row. «Glutes» goes by the main muscles, the rest by RepDB's body part. */
export const ZONES = ['glutes', 'legs', 'back', 'chest', 'shoulders', 'arms', 'core', 'full_body', 'calves', 'stretch'] as const;
export type Zone = (typeof ZONES)[number];

const GLUTES = new Set(['gluteus_maximus', 'gluteus_medius']);

export function inZone(e: LibraryExercise, zone: Zone): boolean {
  switch (zone) {
    case 'glutes':
      return e.primary.some((m) => GLUTES.has(m));
    case 'legs':
      return e.part === 'upper_legs';
    case 'calves':
      return e.part === 'lower_legs';
    case 'arms':
      return e.part === 'upper_arms' || e.part === 'lower_arms';
    case 'stretch':
      return e.category === 'stretching';
    default:
      return e.part === zone;
  }
}

/** What you need: the filter's second row. Anything not named here is «machines and more». */
export const GEAR = ['none', 'dumbbell', 'bands', 'kettlebell', 'bars', 'machines'] as const;
export type Gear = (typeof GEAR)[number];

const GEAR_OF: Record<string, Gear> = {
  none: 'none',
  dumbbell: 'dumbbell',
  loop_band: 'bands',
  resistance_band: 'bands',
  kettlebell: 'kettlebell',
  barbell: 'bars',
  ez_bar: 'bars',
  trap_bar: 'bars',
  plates: 'bars',
};

export function gearOf(e: LibraryExercise): Gear {
  return GEAR_OF[e.equipment] ?? 'machines';
}

function searchKey(e: LibraryExercise): string {
  let key = searchKeys.get(e.id);
  if (key === undefined) {
    key = normalizeText(`${e.name.es} ${e.name.en} ${e.id.replace(/-/g, ' ')}`);
    searchKeys.set(e.id, key);
  }
  return key;
}

/**
 * The exercises that match every word typed (Spanish or English name, accents and capitals
 * ignored) and the chosen zone and gear, in alphabetical order of the name in `locale`.
 */
export function searchLibrary(query: string, { zone, gear, locale }: { zone?: Zone | null; gear?: Gear | null; locale: Locale }): LibraryExercise[] {
  const words = normalizeText(query).split(' ').filter(Boolean);
  const found = libraryExercises().filter((e) => {
    if (zone && !inZone(e, zone)) return false;
    if (gear && gearOf(e) !== gear) return false;
    if (words.length === 0) return true;
    const key = searchKey(e);
    return words.every((w) => key.includes(w));
  });
  const name = (e: LibraryExercise) => normalizeText(e.name[locale]);
  return found.sort((a, b) => (name(a) < name(b) ? -1 : name(a) > name(b) ? 1 : 0));
}
