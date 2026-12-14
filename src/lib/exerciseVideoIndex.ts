/*
 * Which exercises of the app's library show a video, as plain ids (decision of 8 Dec 2026, L2-24). The Central (coach-app)
 * reads this to warn Marcos about a plan line without video; it cannot import src/lib/exerciseVideos.ts, whose registries
 * `require` the .mp4 files. No imports, so it compiles under the app's, the server's and the Central's tsconfig.
 *
 * Generated from the real registries and pinned by src/lib/__tests__/exerciseVideoIndex.test.ts: for every id of
 * exerciseNameIndex() (src/lib/ownExercises.ts), WITH_VIDEO holds those for which ownExerciseVideo() gives a video (for
 * either presenter), HELD those whose linked video is held back under review (src/data/videosUnderReview.ts). After a
 * change to the video tables, the test prints the new lists. Every own video ships in every build (metro.store-stubs.js).
 */

/** Library exercises whose video the app shows (60). */
export const EXERCISE_IDS_WITH_VIDEO: readonly string[] = [
  'abdominal-en-maquina',
  'abduccion-en-maquina',
  'apertura-en-maquina',
  'apertura-posterior-con-mancuernas',
  'apertura-posterior-en-maquina',
  'buenos-dias-barra-libre',
  'caminata-con-mancuernas',
  'cf-sw15-banded-lateral-walk',
  'cf-sw15-front-squat',
  'cf-sw15-hack-squat',
  'cf-sw15-one-arm-lat-pulldown',
  'cf-sw15-step-ups',
  'curl-con-barra',
  'curl-con-mancuernas',
  'curl-en-maquina',
  'curl-martillo',
  'curl-predicador-barra',
  'dominada-asistida',
  'elevacion-de-rodillas-en-estacion',
  'elevacion-de-talones-de-pie',
  'elevacion-lateral-con-mancuernas',
  'empuje-de-cadera-con-barra',
  'estiramiento-de-cadera-arrodillado',
  'estiramiento-de-pantorrilla-en-pared',
  'extension-de-cadera-en-maquina',
  'extension-de-rodilla',
  'extension-de-triceps-con-mancuerna',
  'flexion-inclinada',
  'flexiones-rodillas-apoyadas',
  'fondos-paralelas-no-asistidos',
  'glute_bridge',
  'jalon-al-pecho-en-maquina',
  'jumping_jack',
  'levantamiento-en-w',
  'lunge',
  'peso-muerto-con-barra',
  'plancha-lateral-corta',
  'plank',
  'prensa-de-piernas',
  'press-cerrado-con-barra',
  'press-de-hombros-con-mancuernas',
  'press-de-hombros-en-maquina',
  'press-de-pecho-en-el-piso',
  'press-de-pecho-en-maquina',
  'press-plano-con-barra',
  'press-plano-mancuernas',
  'puente-con-mancuerna',
  'pushup',
  'remo-a-una-mano',
  'remo-con-barra',
  'remo-en-maquina-con-apoyo',
  'remo-en-maquina-de-aire',
  'remo-sentado-polea-baja',
  'sentadilla-con-barra',
  'sentadilla-goblet',
  'squat',
  'superman',
  'toques-de-talon',
  'walk',
  'zancada-hacia-atras',
];

/** Library exercises with a linked video held back under review: the app shows their photos, not the video (15). */
export const EXERCISE_IDS_VIDEO_HELD: readonly string[] = [
  'bicho-muerto',
  'curl-femoral-sentado',
  'estiramiento-de-pecho-en-marco',
  'extension-de-triceps-en-maquina',
  'levantarse-del-piso-sin-salto',
  'pantorrilla-en-maquina-de-pie',
  'pantorrilla-en-maquina-sentado',
  'paso-lateral-en-semisentadilla',
  'patada-de-gluteo-en-cuatro',
  'peso-muerto-rumano-con-mancuernas',
  'peso-muerto-rumano-en-smith',
  'press-vertical-con-barra',
  'remo-inclinado-con-mancuernas',
  'rodar-barra-desde-rodillas',
  'rotacion-de-torso-en-maquina',
];
