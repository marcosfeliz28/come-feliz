import type { ExerciseCharacter, ExerciseMedia, ExerciseMediaKey } from '../../../assets/come-feliz/exercises';

/*
 * Stands in for src/data/exerciseMediaBundled.ts in store builds (metro.config.js): the exercise videos
 * belong to «Retos y planes», which store builds never carry (EXPO_PUBLIC_INCLUDE_REPDB), so a store build
 * does not carry them (among them the female character, still waiting for written consent). Same
 * export, empty. The private QA build (APP_VARIANT=qa) keeps the real module (metro.store-stubs.js QA_INCLUDED_FILES).
 */
export const bundledExerciseMedia: Partial<Record<ExerciseMediaKey, Record<ExerciseCharacter, ExerciseMedia>>> = {};
