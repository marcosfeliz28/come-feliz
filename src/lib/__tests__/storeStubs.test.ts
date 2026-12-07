/// <reference types="jest" />
/*
 * A store build does not carry «Retos y planes»' media (the challenge videos, the RepDB drawings and the
 * RepDB data): metro.config.js swaps them for empty stand-ins when building for production without
 * EXPO_PUBLIC_INCLUDE_REPDB=1 (only the preview profile sets it; RepDB never ships in a store build). The stand-ins must keep the real modules' exports, empty, and the swap
 * must happen only then.
 */
import * as realImages from '../../data/exerciseImages';
import * as realPosters from '../../data/libraryPosters';
import * as realMedia from '../../data/exerciseMediaBundled';
import { ownVideoMedia } from '../../data/ownVideoMedia';
import { videoThumbs } from '../../data/videoThumbs';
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
  it('own videos (own library + Higgsfield selection) are never stubbed and have no stand-in', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { FILES, OWN_MEDIA_FILES } = require('../../../metro.store-stubs.js') as { FILES: string[]; OWN_MEDIA_FILES: string[] };
    expect(OWN_MEDIA_FILES).toEqual(['ownVideoMedia.ts', 'videoThumbs.ts']);
    for (const file of OWN_MEDIA_FILES) expect(FILES).not.toContain(file);
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fs = require('node:fs') as { existsSync(p: string): boolean };
    for (const file of OWN_MEDIA_FILES) expect(fs.existsSync(path.join(STUBS, file))).toBe(false);
    expect(Object.keys(ownVideoMedia).length).toBeGreaterThan(40);
    expect(Object.keys(videoThumbs).length).toBeGreaterThan(40);
  });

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

  it('a production build without INCLUDE_REPDB gets the stand-ins, even with PLANS_PREVIEW=1; other files resolve as usual', () => {
    for (const preview of [undefined, '1', '0']) {
      const resolve = storeResolver({ NODE_ENV: 'production', EXPO_PUBLIC_PLANS_PREVIEW: preview, EXPO_PUBLIC_INCLUDE_REPDB: undefined });
      expect(resolve).toBeDefined();
      for (const file of ['exerciseImages.ts', 'exerciseMediaBundled.ts', 'exercises.json', 'libraryPosters.ts']) {
        expect(resolve!(found(path.join(DATA, file)), 'x', 'android')).toEqual({ type: 'sourceFile', filePath: path.join(STUBS, file) });
      }
      // Owner decision (QA 41): the app's own videos and their thumbnails are not RepDB and ship in store builds too.
      for (const file of ['ownVideoMedia.ts', 'videoThumbs.ts']) {
        const own = path.join(DATA, file);
        expect(resolve!(found(own), 'x', 'android')).toEqual({ type: 'sourceFile', filePath: own });
      }
      const other = path.join(DATA, 'coachTips.ts');
      expect(resolve!(found(other), 'x', 'ios')).toEqual({ type: 'sourceFile', filePath: other });
    }
  });

  it('the QA build (APP_VARIANT=qa) keeps the presenters’ clips but still stubs RepDB; a store build stubs both', () => {
    const eas = require('../../../eas.json') as { build: Record<string, { env?: Record<string, string> }> };
    const qa = storeResolver({ NODE_ENV: 'production', ...eas.build.qa.env });
    expect(qa).toBeDefined();
    const media = path.join(DATA, 'exerciseMediaBundled.ts');
    expect(qa!(found(media), 'x', 'android')).toEqual({ type: 'sourceFile', filePath: media });
    for (const file of ['exerciseImages.ts', 'exercises.json', 'libraryPosters.ts']) {
      expect(qa!(found(path.join(DATA, file)), 'x', 'android')).toEqual({ type: 'sourceFile', filePath: path.join(STUBS, file) });
    }
    const store = storeResolver({ NODE_ENV: 'production', ...eas.build.production.env });
    expect(store!(found(media), 'x', 'android')).toEqual({ type: 'sourceFile', filePath: path.join(STUBS, 'exerciseMediaBundled.ts') });
  });

  it('development and builds with INCLUDE_REPDB=1 keep everything', () => {
    expect(storeResolver({ NODE_ENV: 'development', EXPO_PUBLIC_INCLUDE_REPDB: undefined })).toBeUndefined();
    expect(storeResolver({ NODE_ENV: 'production', EXPO_PUBLIC_INCLUDE_REPDB: '1' })).toBeUndefined();
  });

  it('eas.json: production sets neither INCLUDE_REPDB nor PLANS_PREVIEW; preview sets both to 1', () => {
    const eas = require('../../../eas.json') as { build: Record<string, { env?: Record<string, string> }> };
    expect(eas.build.production.env).not.toHaveProperty('EXPO_PUBLIC_INCLUDE_REPDB');
    expect(eas.build.production.env).not.toHaveProperty('EXPO_PUBLIC_PLANS_PREVIEW');
    expect(eas.build.preview.env?.EXPO_PUBLIC_PLANS_PREVIEW).toBe('1');
    expect(eas.build.preview.env?.EXPO_PUBLIC_INCLUDE_REPDB).toBe('1');
    expect(storeResolver({ NODE_ENV: 'production', ...eas.build.preview.env })).toBeUndefined();
    const resolve = storeResolver({ NODE_ENV: 'production', ...eas.build.production.env });
    expect(resolve).toBeDefined();
    expect(resolve!(found(path.join(DATA, 'exercises.json')), 'x', 'android')).toEqual({ type: 'sourceFile', filePath: path.join(STUBS, 'exercises.json') });
  });

  describe('the feature flags per build', () => {
    const features = (env: Record<string, string | undefined>) => {
      const saved = { ...process.env };
      for (const k of ['EXPO_PUBLIC_PLANS_PREVIEW', 'EXPO_PUBLIC_INCLUDE_REPDB']) delete process.env[k];
      Object.assign(process.env, Object.fromEntries(Object.entries(env).filter(([, v]) => v !== undefined)));
      const devBefore = (globalThis as { __DEV__?: boolean }).__DEV__;
      (globalThis as { __DEV__?: boolean }).__DEV__ = false;
      try {
        let f!: { plansPreview: boolean; chat: boolean; atlas3d: boolean };
        jest.isolateModules(() => {
          // eslint-disable-next-line @typescript-eslint/no-require-imports -- a fresh copy of the module per environment
          f = (require('../../config') as { FEATURES: typeof f }).FEATURES;
        });
        return f;
      } finally {
        process.env = saved;
        (globalThis as { __DEV__?: boolean }).__DEV__ = devBefore;
      }
    };
    it('production: plans preview ON, chat OFF, atlas3d OFF, stand-ins ON', () => {
      const eas = require('../../../eas.json') as { build: Record<string, { env?: Record<string, string> }> };
      const env = { NODE_ENV: 'production', ...eas.build.production.env };
      expect(features(env)).toMatchObject({ plansPreview: true, chat: false, atlas3d: false });
      expect(storeResolver(env)).toBeDefined();
    });
    it('preview: chat ON, atlas3d ON, stand-ins OFF', () => {
      const eas = require('../../../eas.json') as { build: Record<string, { env?: Record<string, string> }> };
      const env = { NODE_ENV: 'production', ...eas.build.preview.env };
      expect(features(env)).toMatchObject({ plansPreview: true, chat: true, atlas3d: true });
      expect(storeResolver(env)).toBeUndefined();
    });
  });
});
