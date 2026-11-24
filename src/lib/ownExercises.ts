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
};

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
    if (!id || seen.has(id) || !es || !en || !zone || !gear || !level || !muscles || !steps || !mistakes) {
      rejected.push(typeof o.id === 'string' ? o.id : `#${i + 1}`);
      return;
    }
    seen.add(id);
    const easier = text(o.facil, 300);
    const harder = text(o.dificil, 300);
    const suggested = text(o.series_sugeridas, 40);
    exercises.push({ id, name: { es, en }, zone, muscles, gear, level, steps, mistakes, ...(easier ? { easier } : {}), ...(harder ? { harder } : {}), ...(suggested ? { suggested } : {}) });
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
  }));
}

let extra: OwnExercise[] = [];

/** Adds the reviewed library (src/data/own-exercises.json once it exists). */
export function setOwnLibrary(list: OwnExercise[]): void {
  const base = new Set(challengeExercises().map((e) => e.id));
  extra = list.filter((e) => !base.has(e.id));
}

export function ownExercises(): OwnExercise[] {
  return [...challengeExercises(), ...extra];
}

export function ownExercise(id: string): OwnExercise | undefined {
  return ownExercises().find((e) => e.id === id);
}

/** Search by name (Spanish or English, without accents) and filter by zone and gear. */
export function searchOwn(query: string, { zone, gear, locale }: { zone?: OwnZone | null; gear?: OwnGear | null; locale: Locale }): OwnExercise[] {
  const words = normalizeText(query).split(' ').filter(Boolean);
  return ownExercises()
    .filter((e) => (!zone || e.zone === zone) && (!gear || e.gear === gear))
    .filter((e) => {
      if (!words.length) return true;
      const key = normalizeText(`${e.name.es} ${e.name.en} ${e.muscles.join(' ')}`);
      return words.every((w) => key.includes(w));
    })
    .sort((a, b) => a.name[locale].localeCompare(b.name[locale], locale));
}
