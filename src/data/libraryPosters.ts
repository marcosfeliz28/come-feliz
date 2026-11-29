import type { ImageSourcePropType } from 'react-native';

/*
 * The owner's own approved posters (Marcos, 16:9 frames) for the Library entries that one of them shows
 * exactly: same exercise, equipment and posture (the QA notes of 28 November 2026, verdict CUBIERTO only;
 * never CONDICIONAL or EXCLUIR). An explicit map, library id to poster: a name match is not enough.
 * They replace the RepDB drawing in the Library list and detail; every other entry keeps its drawing.
 * Own media, never RepDB. Store builds get an empty stand-in (src/data/store-stubs, metro.store-stubs.js),
 * like the other posters, because the Library only shows in preview builds.
 */
export const LIBRARY_POSTERS: Record<string, ImageSourcePropType> = {
  'bodyweight-squat': require('../../assets/come-feliz/exercises/posters/01-sentadilla-marcos.jpg'),
  'butterfly-stretch': require('../../assets/come-feliz/exercises/posters/54-estiramiento-mariposa-marcos.jpg'),
  'childs-pose': require('../../assets/come-feliz/exercises/posters/42-postura-nino-marcos.jpg'),
  'crunches': require('../../assets/come-feliz/exercises/posters/44-crunch-marcos.jpg'),
  'db-bench-press': require('../../assets/come-feliz/exercises/posters/25-press-pecho-mancuernas-marcos.jpg'),
  'db-reverse-wrist-curl': require('../../assets/come-feliz/exercises/posters/39-extension-munecas-marcos.jpg'),
  'dumbbell-hip-thrust': require('../../assets/come-feliz/exercises/posters/10-hip-thrust-marcos.jpg'),
  'dumbbell-wrist-curl': require('../../assets/come-feliz/exercises/posters/38-flexion-munecas-marcos.jpg'),
  'glute-bridge': require('../../assets/come-feliz/exercises/posters/02-puente-gluteos-marcos.jpg'),
  'incline-db-press': require('../../assets/come-feliz/exercises/posters/26-press-inclinado-mancuernas-marcos.jpg'),
  'jumping-jacks': require('../../assets/come-feliz/exercises/posters/08-saltos-tijera-marcos.jpg'),
  'knee-push-ups': require('../../assets/come-feliz/exercises/posters/05-flexiones-rodillas-marcos.jpg'),
  'lunge': require('../../assets/come-feliz/exercises/posters/03-zancada-marcos.jpg'),
  'overhead-triceps-stretch': require('../../assets/come-feliz/exercises/posters/53-estiramiento-triceps-marcos.jpg'),
  'plank': require('../../assets/come-feliz/exercises/posters/07-plancha-marcos.jpg'),
  'push-up': require('../../assets/come-feliz/exercises/posters/04-flexiones-marcos.jpg'),
  'side-plank': require('../../assets/come-feliz/exercises/posters/47-plancha-lateral-piernas-marcos.jpg'),
  'single-arm-db-row': require('../../assets/come-feliz/exercises/posters/28-remo-unilateral-banco-marcos.jpg'),
  'standing-calf-stretch': require('../../assets/come-feliz/exercises/posters/49-estiramiento-pantorrilla-marcos.jpg'),
  'superman': require('../../assets/come-feliz/exercises/posters/06-superman-marcos.jpg'),
  'walking': require('../../assets/come-feliz/exercises/posters/09-caminata-marcos.jpg'),
};
