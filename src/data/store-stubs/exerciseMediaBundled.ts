import type { ExerciseCharacter, ExerciseMedia, ExerciseMediaKey } from '../../../assets/come-feliz/exercises';

/*
 * Stands in for src/data/exerciseMediaBundled.ts in store builds (metro.config.js): the exercise videos
 * belong to «Retos y planes», which only preview builds show (FEATURES.plansPreview), so a store build
 * does not carry them (among them the female character, still waiting for written consent). Same
 * export, empty.
 */
export const bundledExerciseMedia: Partial<Record<ExerciseMediaKey, Record<ExerciseCharacter, ExerciseMedia>>> = {};
