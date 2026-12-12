import { EXERCISES } from './guideExample';
import { normalizeText } from './search';
import type { Locale } from './types';

/*
 * Come Feliz's own exercise library: the one that can go in the store builds (RepDB's drawings and data never do,
 * by its licence). It starts with the challenge's 8 exercises and grows with the original library written for the
 * app (docs/INSTRUCTIVO_CHATGPT_2026-11-24.md, package C), checked here before use. Every text is reviewed by Marcos.
 */

export const OWN_ZONES = ['glutes', 'legs', 'calves', 'back', 'chest', 'shoulders', 'arms', 'core', 'full_body', 'stretch'] as const;
export type OwnZone = (typeof OWN_ZONES)[number];
export const OWN_GEAR = ['ninguno', 'mancuerna', 'barra', 'maquina', 'banda', 'banco', 'polea', 'kettlebell'] as const;
export type OwnGear = (typeof OWN_GEAR)[number];
export const OWN_LEVELS = ['principiante', 'intermedio', 'avanzado'] as const;
export type OwnLevel = (typeof OWN_LEVELS)[number];

export type OwnExercise = {
  id: string;
  name: { es: string; en: string };
  zone: OwnZone;
  muscles: string[];
  gear: OwnGear;
  level: OwnLevel;
  steps: string[];
  mistakes: string[];
  easier?: string;
  harder?: string;
  suggested?: string;
  /** The same texts in English (same number of steps and mistakes; muscles in the same order). */
  en: OwnExerciseEn;
};

export type OwnExerciseEn = { steps: string[]; mistakes: string[]; muscles: string[]; easier?: string; harder?: string; suggested?: string };

/** The exercise's texts in the app's language: Spanish are the fields themselves, English are in `en`. */
export function ownTexts(e: OwnExercise, locale: Locale): OwnExerciseEn {
  if (locale === 'en') return e.en;
  return { steps: e.steps, mistakes: e.mistakes, muscles: e.muscles, easier: e.easier, harder: e.harder, suggested: e.suggested };
}

const ID = /^[a-z0-9][a-z0-9_-]{1,59}$/;
const text = (v: unknown, max: number) => (typeof v === 'string' && v.trim() && v.length <= max ? v.trim() : null);
const list = (v: unknown, min: number, max: number, chars: number) => {
  if (!Array.isArray(v) || v.length < min || v.length > max) return null;
  const out = v.map((x) => text(x, chars));
  return out.every((x): x is string => x !== null) ? out : null;
};

/**
 * Exercises in the library's JSON format (Spanish keys, as delivered), checked one by one. Invalid entries are left
 * out and reported, never half-used; repeated ids keep the first.
 */
export function parseOwnExercises(raw: unknown): { exercises: OwnExercise[]; rejected: string[] } {
  const exercises: OwnExercise[] = [];
  const rejected: string[] = [];
  const seen = new Set<string>();
  if (!Array.isArray(raw)) return { exercises, rejected: ['not_a_list'] };
  raw.forEach((r, i) => {
    const o = (r ?? {}) as Record<string, unknown>;
    const id = typeof o.id === 'string' && ID.test(o.id) ? o.id : null;
    const es = text(o.nombre, 80);
    const en = text(o.nombre_en, 80);
    const zone = (OWN_ZONES as readonly unknown[]).includes(o.zona) ? (o.zona as OwnZone) : null;
    const gear = (OWN_GEAR as readonly unknown[]).includes(o.equipo) ? (o.equipo as OwnGear) : null;
    const level = (OWN_LEVELS as readonly unknown[]).includes(o.nivel) ? (o.nivel as OwnLevel) : null;
    const muscles = list(o.musculos, 1, 6, 40);
    const steps = list(o.pasos, 2, 6, 300);
    const mistakes = list(o.errores, 1, 4, 300);
    const stepsEn = list(o.pasos_en, 2, 6, 300);
    const mistakesEn = list(o.errores_en, 1, 4, 300);
    const musclesEn = list(o.musculos_en, 1, 6, 40);
    const sameShape = !!(steps && mistakes && muscles && stepsEn && mistakesEn && musclesEn) && stepsEn.length === steps.length && mistakesEn.length === mistakes.length && musclesEn.length === muscles.length;
    if (!sameShape || !stepsEn || !mistakesEn || !musclesEn || !id || seen.has(id) || !es || !en || !zone || !gear || !level || !muscles || !steps || !mistakes) {
      rejected.push(typeof o.id === 'string' ? o.id : `#${i + 1}`);
      return;
    }
    seen.add(id);
    const easier = text(o.facil, 300);
    const harder = text(o.dificil, 300);
    const suggested = text(o.series_sugeridas, 40);
    const easierEn = text(o.facil_en, 300);
    const harderEn = text(o.dificil_en, 300);
    const suggestedEn = text(o.series_sugeridas_en, 40);
    if ((easier && !easierEn) || (harder && !harderEn) || (suggested && !suggestedEn)) {
      seen.delete(id);
      rejected.push(id);
      return;
    }
    exercises.push({
      id,
      name: { es, en },
      zone,
      muscles,
      gear,
      level,
      steps,
      mistakes,
      ...(easier ? { easier } : {}),
      ...(harder ? { harder } : {}),
      ...(suggested ? { suggested } : {}),
      en: { steps: stepsEn, mistakes: mistakesEn, muscles: musclesEn, ...(easierEn ? { easier: easierEn } : {}), ...(harderEn ? { harder: harderEn } : {}), ...(suggestedEn ? { suggested: suggestedEn } : {}) },
    });
  });
  return { exercises, rejected };
}

const CHALLENGE_ZONES: Record<string, OwnZone> = {
  squat: 'legs',
  glute_bridge: 'glutes',
  lunge: 'legs',
  pushup: 'chest',
  superman: 'back',
  plank: 'core',
  jumping_jack: 'full_body',
  walk: 'full_body',
};

/** The challenge's own 8 exercises, in the library format (their text is already reviewed by Marcos). */
export function challengeExercises(): OwnExercise[] {
  return EXERCISES.map((e) => ({
    id: e.id,
    name: { es: e.name.es, en: e.name.en },
    zone: CHALLENGE_ZONES[e.id] ?? 'full_body',
    muscles: [],
    gear: 'ninguno',
    level: 'principiante',
    steps: [e.how.es],
    mistakes: [],
    en: { steps: [e.how.en], mistakes: [], muscles: [] },
  }));
}

/*
 * The same movement under two ids: the challenge's exercise (its own id, reviewed text) and the library's entry. One
 * entry in the list, never two. The challenge keeps its name and zone; the library's details (muscles, steps,
 * mistakes, easier, harder, gear, level, suggested) are copied into it. The library id still resolves to the challenge
 * one (ownExercise), so routines saved with it keep working. Lunge («zancada hacia atrás») and walk («caminata con
 * mancuernas») are NOT the same movement as the challenge's, so they stay as separate entries.
 */
export const CHALLENGE_EQUIVALENTS: Readonly<Record<string, string>> = {
  squat: 'sentadilla-al-aire',
  glute_bridge: 'puente-de-gluteos',
  pushup: 'flexion-en-el-piso',
  plank: 'plancha-en-antebrazos',
};

const LIBRARY_TO_CHALLENGE = new Map(Object.entries(CHALLENGE_EQUIVALENTS).map(([challenge, library]) => [library, challenge]));

/** The id an exercise is known by now: a library id that was merged into a challenge one gives the challenge id. */
export const canonicalOwnId = (id: string): string => LIBRARY_TO_CHALLENGE.get(id) ?? id;

/** The challenge exercise with the library's details copied in (see CHALLENGE_EQUIVALENTS). */
export function mergeInto(challenge: OwnExercise, library: OwnExercise): OwnExercise {
  return {
    ...challenge,
    muscles: library.muscles,
    steps: library.steps.length > 0 ? library.steps : challenge.steps,
    mistakes: library.mistakes,
    ...(library.easier ? { easier: library.easier } : {}),
    ...(library.harder ? { harder: library.harder } : {}),
    gear: library.gear,
    level: library.level,
    ...(library.suggested ? { suggested: library.suggested } : {}),
    en: library.steps.length > 0 ? library.en : { ...library.en, steps: challenge.en.steps },
  };
}

let catalog: OwnExercise[] = challengeExercises();
/** The names of the library entries merged into a challenge one, with the challenge id (see exerciseNameIndex). */
let absorbedNames: { id: string; name: { es: string; en: string } }[] = [];

/** Adds the reviewed library (src/data/own-exercises.json): merged with the challenge where CHALLENGE_EQUIVALENTS says so. */
export function setOwnLibrary(list: OwnExercise[]): void {
  const byId = new Map(list.map((e) => [e.id, e]));
  const challengeIds = new Set(challengeExercises().map((e) => e.id));
  const merged = challengeExercises().map((c) => {
    const libraryId = CHALLENGE_EQUIVALENTS[c.id];
    const library = libraryId ? byId.get(libraryId) : undefined;
    return library ? mergeInto(c, library) : c;
  });
  const absorbed = new Set(Object.values(CHALLENGE_EQUIVALENTS));
  const extra = list.filter((e) => !challengeIds.has(e.id) && !absorbed.has(e.id));
  catalog = [...merged, ...extra];
  absorbedNames = list.filter((e) => absorbed.has(e.id)).map((e) => ({ id: canonicalOwnId(e.id), name: e.name }));
}

/**
 * Every name an exercise is known by, Spanish and English, with the id it resolves to: the catalog's names plus those of the
 * library entries merged into a challenge one («Sentadilla al aire» → squat). The Central matches typed lines with it.
 */
export function exerciseNameIndex(): { id: string; name: string }[] {
  return [...catalog, ...absorbedNames].flatMap((e) => [{ id: e.id, name: e.name.es }, { id: e.id, name: e.name.en }]);
}

/**
 * L3-03 (GPT-017): exercises done one side at a time, whose sets are counted per side (canonical ids). The library ones are
 * those whose suggested sets say «por lado» (a test checks none is missing); the challenge's lunge counts per side
 * (src/lib/guideExample.ts); the cf-sw15 ones are added by hand from their names (single-leg, one-arm, side-lying). Records say
 * «por lado» for them; no logged set is converted.
 */
export const PER_SIDE_EXERCISES: ReadonlySet<string> = new Set([
  'lunge',
  'patada-de-gluteo-en-cuatro',
  'paso-lateral-en-semisentadilla',
  'extension-de-cadera-en-maquina',
  'zancada-hacia-atras',
  'remo-a-una-mano',
  'curl-martillo',
  'bicho-muerto',
  'plancha-lateral-corta',
  'toques-de-talon',
  'rotacion-de-torso-en-maquina',
  'estiramiento-de-pantorrilla-en-pared',
  'estiramiento-de-cadera-arrodillado',
  'estiramiento-de-pecho-en-marco',
  'cf-sw15-seated-single-leg-dumbbell-calf-raise',
  'cf-sw15-cable-lateral-raise',
  'cf-sw15-side-lying-lateral-raise',
  'cf-sw15-one-arm-lat-pulldown',
  'cf-sw15-single-leg-calf-raise',
  'cf-sw15-banded-standing-curl',
  'cf-sw15-side-lying-hip-abduction',
  'elevacion-frontal-unilateral-mancuerna',
  'extension-unilateral-rodilla',
  'flexion-lateral-polea',
  'flexion-lateral-banco-45',
  'curl-femoral-arrodillado-maquina-unilateral',
  'remo-deltoides-posterior-mancuerna-banco',
  'patada-gluteo-polea',
  'aduccion-polea',
  'abduccion-polea',
  'apertura-posterior-unilateral-polea',
  'elevacion-frontal-polea-unilateral',
  'curl-predicador-unilateral-mancuerna',
]);

/** Whether an exercise (any of its ids) is counted per side. */
export const isPerSide = (id: string): boolean => PER_SIDE_EXERCISES.has(canonicalOwnId(id));

export function ownExercises(): OwnExercise[] {
  return [...catalog];
}

export function ownExercise(id: string): OwnExercise | undefined {
  const wanted = canonicalOwnId(id);
  return catalog.find((e) => e.id === wanted);
}

/** Filters a list by gear and by words (name in both languages, muscles; accents ignored), sorted by name. */
export function filterOwnList(list: readonly OwnExercise[], { query, gear, locale }: { query: string; gear?: OwnGear | null; locale: Locale }): OwnExercise[] {
  const words = normalizeText(query).split(' ').filter(Boolean);
  return list
    .filter((e) => !gear || e.gear === gear)
    .filter((e) => {
      if (!words.length) return true;
      const key = normalizeText(`${e.name.es} ${e.name.en} ${e.muscles.join(' ')}`);
      return words.every((w) => key.includes(w));
    })
    .sort((a, b) => a.name[locale].localeCompare(b.name[locale], locale));
}

/** Search by name (Spanish or English, without accents) and filter by zone and gear. */
export function searchOwn(query: string, { zone, gear, locale }: { zone?: OwnZone | null; gear?: OwnGear | null; locale: Locale }): OwnExercise[] {
  return filterOwnList(
    ownExercises().filter((e) => !zone || e.zone === zone),
    { query, gear, locale },
  );
}

/*
 * The original library of 60 exercises (package C of docs/INSTRUCTIVO_CHATGPT_2026-11-24.md), checked by
 * parseOwnExercises before use: an invalid entry is left out, never half-shown. Marcos still reviews the technique.
 */
/*
 * Extra sheets for the exercises of Dot's photo set (src/data/own-exercises-extra.json): same schema and same checks, a second file so
 * the base library above is not touched. A repeated id keeps the base sheet. Besides the schema fields the extra sheets carry
 * `tambien_participa` (helper muscles, for the later body map; not part of `musculos`) and `seguridad` (not parsed: the cue is also
 * the last step).
 */
setOwnLibrary(parseOwnExercises([...require('../data/own-exercises.json'), ...require('../data/own-exercises-extra.json')]).exercises);
