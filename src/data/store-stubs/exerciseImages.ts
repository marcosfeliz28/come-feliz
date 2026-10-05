import type { ImageSourcePropType } from 'react-native';

/*
 * Stands in for src/data/exerciseImages.ts in store builds (metro.config.js): the RepDB drawings belong
 * to «Retos y planes», which only preview builds show (FEATURES.plansPreview), so a store build does not
 * carry them. Same exports, empty.
 */
export const EXERCISE_IMAGES: Record<string, readonly ImageSourcePropType[]> = {};
export const MUSCLE_IMAGES: Record<string, ImageSourcePropType> = {};
