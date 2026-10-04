import type { ExerciseCharacter, ExerciseMedia, ExerciseMediaKey } from '../../assets/come-feliz/exercises';
import { exerciseNames } from '../../assets/come-feliz/exercises/names';
import { bundledExerciseMedia } from '../data/exerciseMediaBundled';
import type { LocalizedText } from './types';

export type { ExerciseCharacter, ExerciseMedia, ExerciseMediaKey };

/**
 * The exercise videos (Marcos and the female character; package of 4 October 2026, reviewed by Marcos):
 * which video each exercise of the guide shows. Written out one by one, never matched by name: an
 * exercise not listed here keeps its RepDB drawing.
 *
 * Only the videos linked here and in EASIER_VIDEOS travel inside the app: after changing either, run
 * `node scripts/bundle-exercise-media.js` (owner's choice B: the whole package of 122 videos stays in
 * assets/come-feliz/exercises without going into the app).
 */
export const GUIDE_VIDEOS: Readonly<Record<string, ExerciseMediaKey>> = {
  squat: 'sentadilla',
  glute_bridge: 'puente-gluteos',
  lunge: 'zancada',
  pushup: 'flexiones',
  superman: 'superman',
  plank: 'plancha',
  jumping_jack: 'saltos-tijera',
  walk: 'caminata',
};

/**
 * An easier version a card can offer on request. Knee push-ups are their own exercise with their own
 * video: the guide's «if it is hard, rest on your knees» points to them; they never replace push-ups.
 */
export const EASIER_VIDEOS: Readonly<Record<string, ExerciseMediaKey>> = {
  pushup: 'flexiones-rodillas',
};

/**
 * The twelve videos of the glute plan's proposed list (second package, 4 October 2026). They are in the
 * project but no screen shows them yet, so they are not in the app: the glute plan has no routine of
 * its own, and Marcos has not reviewed these clips. When the plan exists, each of its exercises is
 * linked one by one, only where the exercise and its version match; never all twelve at once, never by
 * name. The same goes for the 40 of the third package (catalog.ts), also unreviewed.
 */
export const GLUTE_PLAN_VIDEOS: readonly ExerciseMediaKey[] = [
  'hip-thrust',
  'puente-una-pierna',
  'patada-cuadrupedia',
  'abduccion-cuadrupedia',
  'almeja-banda',
  'caminata-lateral-banda',
  'sentadilla-sumo-mancuerna',
  'sentadilla-bulgara',
  'zancada-atras',
  'peso-muerto-rumano',
  'subida-banco',
  'frog-pump',
];

/**
 * Claude's corrections to the package's names (names.ts), so they match the app: the guide's own
 * names and the plural used in English, «Caminata» as in the guide, no colon in a title.
 */
const NAME_FIXES: Partial<Record<ExerciseMediaKey, LocalizedText>> = {
  flexiones: { es: 'Flexiones', en: 'Push-ups' },
  'flexiones-rodillas': { es: 'Flexiones con rodillas apoyadas', en: 'Knee push-ups' },
  caminata: { es: 'Caminata', en: 'Walking' },
  'patada-cuadrupedia': { es: 'Patada de glúteo en cuadrupedia', en: 'Quadruped glute kickback' },
  'abduccion-cuadrupedia': { es: 'Abducción de cadera en cuadrupedia', en: 'Quadruped hip abduction' },
  'caminata-lateral-banda': { es: 'Caminata lateral con mini banda', en: 'Banded lateral walk' },
  'frog-pump': { es: 'Puente de rana (frog pump)', en: 'Frog pump' },
  'bird-dog': { es: 'Bird dog (brazo y pierna contrarios)', en: 'Bird dog (opposite arm and leg)' },
};

/**
 * The name of each video's exercise in Spanish and English (Claude names them; owner's request of
 * 4 October 2026): the package's names with Claude's corrections. A plan that links a video keeps
 * its own name for the exercise; these are for the exercises with no other name yet.
 */
export const VIDEO_NAMES: Readonly<Record<ExerciseMediaKey, LocalizedText>> = { ...exerciseNames, ...NAME_FIXES };

export const CHARACTERS: readonly ExerciseCharacter[] = ['marcos', 'mujer'];

/**
 * Who shows the exercises until the app has a setting for it. There is no such preference yet: the
 * guide screen keeps the choice for the visit (src/app/guide.tsx, `character`); a saved setting would
 * be read there and passed down the same way. It is never deduced from the person's sex or profile.
 */
export const DEFAULT_CHARACTER: ExerciseCharacter = 'marcos';

export function isCharacter(value: unknown): value is ExerciseCharacter {
  return typeof value === 'string' && (CHARACTERS as readonly string[]).includes(value);
}

/** The video and still for an exercise of the guide, or null if it has none (it keeps its drawing). */
export function guideVideo(exerciseId: string, character: ExerciseCharacter, easier = false): ExerciseMedia | null {
  const key = easier ? EASIER_VIDEOS[exerciseId] : GUIDE_VIDEOS[exerciseId];
  return (key && bundledExerciseMedia[key]?.[character]) ?? null;
}

/** Whether a box (its top and height, in the scroll content) still shows on screen. */
export function isOnScreen(top: number, height: number, scrollY: number, viewport: number): boolean {
  return top + height > scrollY && top < scrollY + viewport;
}
