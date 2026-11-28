import type { ImageSourcePropType } from 'react-native';

/*
 * Entrenar V2.1: the eight approved photos of the Espalda list (assets/ui/editorial-premium-v1/v2.1 on the ChatGPT branch,
 * manifest-v2_1.json). Explicit id -> WebP map; the files are the manifest's mobile WebP byte for byte (SHA-256 checked).
 * Seven ids are own exercises (src/data/own-exercises.json). `superman` lives in src/data/exercises.json (back, lumbar emphasis)
 * and must never be listed under Dorsales: it shows only where the Lumbares list really includes it.
 */
export const ESPALDA_V21_THUMBS: Readonly<Record<string, ImageSourcePropType>> = {
  superman: require('../../assets/own-exercises/thumbs/superman-v2_1.webp'),
  'remo-a-una-mano': require('../../assets/own-exercises/thumbs/remo-a-una-mano-v2_1.webp'),
  'remo-inclinado-con-mancuernas': require('../../assets/own-exercises/thumbs/remo-inclinado-con-mancuernas-v2_1.webp'),
  'levantamiento-en-w': require('../../assets/own-exercises/thumbs/levantamiento-en-w-v2_1.webp'),
  'jalon-al-pecho-en-maquina': require('../../assets/own-exercises/thumbs/jalon-al-pecho-en-maquina-v2_1.webp'),
  'remo-en-maquina-con-apoyo': require('../../assets/own-exercises/thumbs/remo-en-maquina-con-apoyo-v2_1.webp'),
  'remo-con-barra': require('../../assets/own-exercises/thumbs/remo-con-barra-v2_1.webp'),
  'dominada-asistida': require('../../assets/own-exercises/thumbs/dominada-asistida-v2_1.webp'),
};

/** The zone detail screens that use the one-column photo rows. */
export const ESPALDA_V21_ZONES = ['lats', 'lowerBack'] as const;

/** Ids of the photo rows, in the catalog order of the manifest. */
export const ESPALDA_V21_IDS = Object.keys(ESPALDA_V21_THUMBS);
