import type { ExerciseCharacter } from '../../assets/come-feliz/exercises';

/**
 * The exercise videos the app does not play while they are under review: the single list, read by ownExerciseVideo, so it
 * holds them back in the exercise detail and the routine in progress. Not applied (yet) to the guide (guideVideo), the
 * list thumbnails (videoThumbs) or the Library posters (08, 49), which still show frames of these clips. By own exercise id (canonical),
 * never by name. The files stay in the repository and in the bundle; only their display is held back. Media audit of
 * 7 December 2026 (docs/medios/MATRIZ-MEDIOS.csv in the main checkout): Dot's verdict RETENIDO (audits 48 and 159) for 21 clips, plus the
 * dumbbell Romanian deadlift, whose historical clip does not match the approved dumbbell demonstration. Where such an
 * exercise has photos (an approved pair or its own stills), those show instead.
 */
export const VIDEOS_UNDER_REVIEW: ReadonlySet<string> = new Set([
  // On the SW-15 map (14).
  'patada-de-gluteo-en-cuatro',
  'extension-de-cadera-en-maquina',
  'peso-muerto-rumano-en-smith',
  'curl-femoral-sentado',
  'pantorrilla-en-maquina-sentado',
  'pantorrilla-en-maquina-de-pie',
  'extension-de-triceps-en-maquina',
  'bicho-muerto',
  'plancha-lateral-corta',
  'toques-de-talon',
  'abdominal-en-maquina',
  'rotacion-de-torso-en-maquina',
  'rodar-barra-desde-rodillas',
  'estiramiento-de-pantorrilla-en-pared',
  // Off the map (7).
  'paso-lateral-en-semisentadilla',
  'remo-inclinado-con-mancuernas',
  'press-vertical-con-barra',
  'estiramiento-de-pecho-en-marco',
  'levantarse-del-piso-sin-salto',
  'caminata-con-mancuernas',
  'jumping_jack',
  // Suppressed earlier in the detail only (now everywhere).
  'peso-muerto-rumano-con-mancuernas',
]);

/**
 * A retained exercise whose other presenter's clip of the same package video passed review: that clip plays instead of
 * hiding the video (lead's decision, 7 December 2026). 46 plancha lateral con rodillas: marcos HOLD, mujer PASS (audit 48).
 * Only used when that clip is bundled; otherwise the video stays hidden.
 */
export const PASSING_VARIANTS: Readonly<Partial<Record<string, ExerciseCharacter>>> = {
  'plancha-lateral-corta': 'mujer',
};
