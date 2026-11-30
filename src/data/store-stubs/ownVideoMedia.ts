import type { ExerciseMedia } from '../../../assets/come-feliz/exercises';

/*
 * Stands in for src/data/ownVideoMedia.ts in store builds (metro.config.js): like the other exercise videos,
 * these (technique not yet reviewed by a coach) stay out of store builds. Same export, empty.
 */
export const ownVideoMedia: Readonly<Record<string, ExerciseMedia>> = {};
