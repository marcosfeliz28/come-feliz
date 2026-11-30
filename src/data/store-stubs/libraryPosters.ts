import type { ImageSourcePropType } from 'react-native';

/*
 * Stands in for src/data/libraryPosters.ts in store builds (metro.config.js): the Library only shows in
 * builds with EXPO_PUBLIC_INCLUDE_REPDB=1, so a store build does not carry its posters. Same export, empty.
 */
export const LIBRARY_POSTERS: Record<string, ImageSourcePropType> = {};
