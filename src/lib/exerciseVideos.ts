import { exerciseMedia, type ExerciseCharacter, type ExerciseMedia, type ExerciseMediaKey } from '../../assets/come-feliz/exercises';
import type { LocalizedText } from './types';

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

/**
 * The name of each video's exercise, as the app writes it (Claude names them; owner's request of
 * 4 October 2026). A plan that links a video keeps its own name for the exercise; these are for the
 * exercises that have no other name yet, like the glute plan's.
 */
export const VIDEO_NAMES: Readonly<Record<ExerciseMediaKey, LocalizedText>> = {
  sentadilla: { es: 'Sentadilla', en: 'Squat' },
  'puente-gluteos': { es: 'Puente de glúteos', en: 'Glute bridge' },
  zancada: { es: 'Zancada al frente', en: 'Forward lunge' },
  flexiones: { es: 'Flexiones', en: 'Push-ups' },
  'flexiones-rodillas': { es: 'Flexiones con rodillas apoyadas', en: 'Knee push-ups' },
  superman: { es: 'Superman', en: 'Superman' },
  plancha: { es: 'Plancha', en: 'Forearm plank' },
  'saltos-tijera': { es: 'Saltos de tijera', en: 'Jumping jacks' },
  caminata: { es: 'Caminata', en: 'Walking' },
  'hip-thrust': { es: 'Hip thrust en banco con mancuerna', en: 'Dumbbell bench hip thrust' },
  'puente-una-pierna': { es: 'Puente de glúteos a una pierna', en: 'Single-leg glute bridge' },
  'patada-cuadrupedia': { es: 'Patada de glúteo en cuadrupedia', en: 'Quadruped glute kickback' },
  'abduccion-cuadrupedia': { es: 'Abducción de cadera en cuadrupedia', en: 'Quadruped hip abduction' },
  'almeja-banda': { es: 'Almeja con mini banda', en: 'Banded clamshell' },
  'caminata-lateral-banda': { es: 'Caminata lateral con mini banda', en: 'Banded lateral walk' },
  'sentadilla-sumo-mancuerna': { es: 'Sentadilla sumo con mancuerna', en: 'Dumbbell sumo squat' },
  'sentadilla-bulgara': { es: 'Sentadilla búlgara', en: 'Bulgarian split squat' },
  'zancada-atras': { es: 'Zancada hacia atrás', en: 'Reverse lunge' },
  'peso-muerto-rumano': { es: 'Peso muerto rumano con mancuernas', en: 'Dumbbell Romanian deadlift' },
  'subida-banco': { es: 'Subida al banco', en: 'Step-up' },
  'frog-pump': { es: 'Puente de rana (frog pump)', en: 'Frog pump' },
};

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
