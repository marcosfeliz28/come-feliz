import type { ImageSourcePropType } from 'react-native';

/*
 * Stands in for src/data/videoThumbs.ts in store builds (metro.config.js): these are cut from the video
 * posters, so they stay out with the videos; the lists show the own stills. Same export, empty.
 */
export const videoThumbs: Readonly<Record<string, ImageSourcePropType>> = {};
