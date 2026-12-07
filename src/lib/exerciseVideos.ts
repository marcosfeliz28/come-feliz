import type { ExerciseCharacter, ExerciseMedia, ExerciseMediaKey } from '../../assets/come-feliz/exercises';
import { exerciseNames } from '../../assets/come-feliz/exercises/names';
import { bundledExerciseMedia } from '../data/exerciseMediaBundled';
import { SELECTION_VIDEO_IDS } from '../data/higgsfieldSelection';
import { ownVideoMedia } from '../data/ownVideoMedia';
import { PASSING_VARIANTS, VIDEOS_UNDER_REVIEW } from '../data/videosUnderReview';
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
  walk: 'caminata',
};

/**
 * The videos of the app's own exercise library (src/data/own-exercises.json), one by one: the id of the
 * own exercise on the left, the video of the package on the right. Audited by movement (frames of the
 * video against the exercise's steps and stills; docs/MAPA_VIDEOS_EJERCICIOS.md, 25 November 2026, the
 * owner delegated the mapping to Claude), never matched by name at runtime. An exercise not listed here
 * (and not in GUIDE_VIDEOS) keeps its two own stills. The coach's technique review (coach_approved in
 * the inventory) is still pending. After changing it, run `node scripts/bundle-exercise-media.js`.
 */
export const OWN_EXERCISE_VIDEOS: Readonly<Record<string, ExerciseMediaKey>> = {
  'empuje-de-cadera-con-barra': 'hip-thrust',
  'patada-de-gluteo-en-cuatro': 'patada-cuadrupedia',
  'paso-lateral-en-semisentadilla': 'caminata-lateral-banda',
  'zancada-hacia-atras': 'zancada-atras',
  'peso-muerto-rumano-con-mancuernas': 'peso-muerto-rumano',
  'sentadilla-goblet': 'sentadilla-goblet',
  'press-de-pecho-en-el-piso': 'press-pecho-mancuernas',
  'curl-martillo': 'curl-martillo',
  'remo-a-una-mano': 'remo-unilateral-banco',
  'extension-de-triceps-con-mancuerna': 'extension-triceps-sobre-cabeza',
  'apertura-posterior-con-mancuernas': 'apertura-inversa-banco',
  'curl-con-mancuernas': 'curl-biceps-sentado',
  'elevacion-lateral-con-mancuernas': 'elevacion-lateral',
  'flexion-inclinada': 'flexiones-pared',
  'plancha-lateral-corta': 'plancha-lateral-rodillas',
  'elevacion-de-talones-de-pie': 'elevacion-talones-pared',
  'estiramiento-de-pantorrilla-en-pared': 'estiramiento-pantorrilla',
};

/**
 * An easier version a card can offer on request. Knee push-ups are their own exercise with their own
 * video: the guide's «if it is hard, rest on your knees» points to them; they never replace push-ups.
 */
export const EASIER_VIDEOS: Readonly<Record<string, ExerciseMediaKey>> = {
  pushup: 'flexiones-rodillas',
};

/**
 * The twelve videos of the glute plan's proposed list (second package, 4 October 2026). The glute plan
 * has no routine of its own yet. Those whose movement matches an own exercise (audit of 25 November
 * 2026) are linked in OWN_EXERCISE_VIDEOS; the others (single-leg bridge, fire hydrant, clamshell, sumo
 * squat, Bulgarian split squat, step-up, frog pump) stay unlinked. Never all twelve at once, never by
 * name. The 40 of the third package (catalog.ts) follow the same table.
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

const SELECTION_VIDEOS: ReadonlySet<string> = new Set(SELECTION_VIDEO_IDS);

/**
 * The video and still for an exercise of the guide, or null if it has none (it keeps its drawing). Not gated by
 * src/data/videosUnderReview.ts: the guide's fallback is the Library drawing/poster, which a QA build may not carry.
 * An exercise of the owner-approved Higgsfield selection (jumping_jack) plays its selection clip here too, the same
 * one as the detail and the routine (linkedExerciseVideo); its old package clip is no longer linked nor bundled.
 */
export function guideVideo(exerciseId: string, character: ExerciseCharacter, easier = false): ExerciseMedia | null {
  if (!easier && SELECTION_VIDEOS.has(exerciseId)) return ownVideoMedia[exerciseId] ?? null;
  const key = easier ? EASIER_VIDEOS[exerciseId] : GUIDE_VIDEOS[exerciseId];
  return (key && bundledExerciseMedia[key]?.[character]) ?? null;
}

/**
 * The linked video and still of an own exercise (canonical id: a challenge exercise or a library one), or null.
 * Explicit tables only (GUIDE_VIDEOS for the challenge, OWN_EXERCISE_VIDEOS for the library): no name
 * matching. Without a package video, the library's own one (ownVideoMedia, by id; same for both characters).
 * A video of the owner-approved Higgsfield selection (SELECTION_VIDEO_IDS, registered in ownVideoMedia) comes first:
 * it replaces the package clip (estiramiento-de-pantorrilla-en-pared) in the detail and the routine, and jumping_jack's in the guide too.
 * Nothing is loaded here; a video file is only read when a person plays it.
 */
export function linkedExerciseVideo(exerciseId: string, character: ExerciseCharacter): ExerciseMedia | null {
  if (SELECTION_VIDEOS.has(exerciseId)) return ownVideoMedia[exerciseId] ?? null;
  const key = GUIDE_VIDEOS[exerciseId] ?? OWN_EXERCISE_VIDEOS[exerciseId];
  return (key ? bundledExerciseMedia[key]?.[character] : ownVideoMedia[exerciseId]) ?? null;
}

/**
 * The video an own exercise shows (canonical id), on every screen: its linked one, except a clip under review
 * (src/data/videosUnderReview.ts), which is held back (null) unless the other presenter's clip passed and is bundled.
 */
export function ownExerciseVideo(exerciseId: string, character: ExerciseCharacter): ExerciseMedia | null {
  if (!VIDEOS_UNDER_REVIEW.has(exerciseId)) return linkedExerciseVideo(exerciseId, character);
  const variant = PASSING_VARIANTS[exerciseId];
  return variant ? linkedExerciseVideo(exerciseId, variant) : null;
}

/** Whether an own exercise (canonical id) has a linked video that is held back under review (the screens say so). */
export function videoUnderReview(exerciseId: string, character: ExerciseCharacter): boolean {
  return VIDEOS_UNDER_REVIEW.has(exerciseId) && ownExerciseVideo(exerciseId, character) === null && linkedExerciseVideo(exerciseId, character) !== null;
}

/** Whether a box (its top and height, in the scroll content) still shows on screen. */
export function isOnScreen(top: number, height: number, scrollY: number, viewport: number): boolean {
  return top + height > scrollY && top < scrollY + viewport;
}
