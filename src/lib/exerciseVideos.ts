import { exerciseMedia, type ExerciseCharacter, type ExerciseMedia, type ExerciseMediaKey } from '../../assets/come-feliz/exercises';

export type { ExerciseCharacter, ExerciseMedia, ExerciseMediaKey };

/**
 * The exercise videos (Marcos and the female character; package of 4 October 2026, reviewed by Marcos):
 * which video each exercise of the guide shows. Written out one by one, never matched by name: an
 * exercise not listed here keeps its RepDB drawing.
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
 * app but no screen shows them yet: the glute plan has no routine of its own, and Marcos has not
 * reviewed these clips. When the plan exists, each of its exercises is linked here one by one, only
 * where the exercise and its version match; never all twelve at once, never by name.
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
  return key ? exerciseMedia[key][character] : null;
}

/** Whether a box (its top and height, in the scroll content) still shows on screen. */
export function isOnScreen(top: number, height: number, scrollY: number, viewport: number): boolean {
  return top + height > scrollY && top < scrollY + viewport;
}
