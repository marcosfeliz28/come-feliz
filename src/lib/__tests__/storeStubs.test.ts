/// <reference types="jest" />
/*
 * A store build does not carry «Retos y planes»' media (the exercise videos, the RepDB drawings and the
 * RepDB data): metro.config.js swaps them for empty stand-ins when building for production without
 * EXPO_PUBLIC_PLANS_PREVIEW=1. The stand-ins must keep the real modules' exports, empty, and the swap
 * must happen only then.
 */
import * as realImages from '../../data/exerciseImages';
import * as realPosters from '../../data/libraryPosters';
import * as realMedia from '../../data/exerciseMediaBundled';
import * as stubImages from '../../data/store-stubs/exerciseImages';
import * as stubMedia from '../../data/store-stubs/exerciseMediaBundled';
import * as stubPosters from '../../data/store-stubs/libraryPosters';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const path = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

const ROOT = process.cwd();
const DATA = path.join(ROOT, 'src/data');
const STUBS = path.join(ROOT, 'src/data/store-stubs');

type Resolved = { type: string; filePath?: string };
type Resolver = (context: { resolveRequest: Resolver }, moduleName: string, platform: string | null) => Resolved;
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { storeStubResolver } = require('../../../metro.store-stubs.js') as {
  storeStubResolver(root: string, env: Record<string, string | undefined>, upstream?: Resolver): Resolver | undefined;
};
const storeResolver = (env: Record<string, string | undefined>) => storeStubResolver(ROOT, env);

/** Resolves as if Metro had found `filePath`. */
const found = (filePath: string) => ({ resolveRequest: (() => ({ type: 'sourceFile', filePath })) as Resolver });

describe('store builds: no «Retos y planes» media', () => {
  it('the stand-ins keep the real exports, empty', () => {
    expect(Object.keys(stubImages).sort()).toEqual(Object.keys(realImages).sort());
    expect(Object.keys(stubMedia).sort()).toEqual(Object.keys(realMedia).sort());
    expect(stubImages.EXERCISE_IMAGES).toEqual({});
    expect(stubImages.MUSCLE_IMAGES).toEqual({});
    expect(stubMedia.bundledExerciseMedia).toEqual({});
    expect(Object.keys(stubPosters).sort()).toEqual(Object.keys(realPosters).sort());
    expect(stubPosters.LIBRARY_POSTERS).toEqual({});
    expect(require('../../data/store-stubs/exercises.json')).toEqual({ exercises: [] });
  });

  it('a production build without the preview flag gets the stand-ins; other files resolve as usual', () => {
    const resolve = storeResolver({ NODE_ENV: 'production', EXPO_PUBLIC_PLANS_PREVIEW: undefined });
    expect(resolve).toBeDefined();
    for (const file of ['exerciseImages.ts', 'exerciseMediaBundled.ts', 'exercises.json', 'libraryPosters.ts']) {
      expect(resolve!(found(path.join(DATA, file)), 'x', 'android')).toEqual({ type: 'sourceFile', filePath: path.join(STUBS, file) });
    }
    const other = path.join(DATA, 'coachTips.ts');
    expect(resolve!(found(other), 'x', 'ios')).toEqual({ type: 'sourceFile', filePath: other });
  });

  it('development and preview builds keep everything', () => {
    expect(storeResolver({ NODE_ENV: 'development', EXPO_PUBLIC_PLANS_PREVIEW: undefined })).toBeUndefined();
    expect(storeResolver({ NODE_ENV: 'production', EXPO_PUBLIC_PLANS_PREVIEW: '1' })).toBeUndefined();
  });

  it('eas.json: the production profile never enables the preview and keeps the stand-ins', () => {
    const eas = require('../../../eas.json') as { build: Record<string, { env?: Record<string, string> }> };
    expect(eas.build.production.env?.EXPO_PUBLIC_PLANS_PREVIEW).toBe('0');
    expect(eas.build.preview.env?.EXPO_PUBLIC_PLANS_PREVIEW).toBe('1');
    const resolve = storeResolver({ NODE_ENV: 'production', ...eas.build.production.env });
    expect(resolve).toBeDefined();
    expect(resolve!(found(path.join(DATA, 'exercises.json')), 'x', 'android')).toEqual({ type: 'sourceFile', filePath: path.join(STUBS, 'exercises.json') });
  });
});
