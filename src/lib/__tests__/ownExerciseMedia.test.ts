/// <reference types="jest" />
/*
 * H4: the media of the app's own exercise library. Videos come only from the delivered package through
 * the existing registry (GUIDE_VIDEOS, one by one), stills only from assets/own-exercises (never RepDB),
 * every path exists, every id is an own exercise, and the lower-back empty state is real.
 */
import library from '../../data/own-exercises.json';
import { OWN_EXERCISE_STILLS } from '../../data/ownExerciseStills';
import { bundledExerciseMedia } from '../../data/exerciseMediaBundled';
import { GUIDE_VIDEOS, guideVideo, DEFAULT_CHARACTER } from '../exerciseVideos';
import { canonicalOwnId, ownExercise, ownExercises } from '../ownExercises';
import { initialSelection, selectionResults, selectMuscle } from '../workoutSelection';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const fs = require('node:fs') as { readFileSync(p: string, enc: string): string; existsSync(p: string): boolean };
const path = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */
const ROOT = process.cwd();

describe('own exercise media', () => {
  it('every video maps to an own exercise id, through its canonical id', () => {
    for (const id of Object.keys(GUIDE_VIDEOS)) {
      expect(ownExercise(id)).toBeDefined();
      expect(guideVideo(canonicalOwnId(id), DEFAULT_CHARACTER)).not.toBeNull();
    }
    // A library id merged into a challenge exercise gets that exercise's video.
    expect(guideVideo(canonicalOwnId('sentadilla-al-aire'), 'marcos')).toEqual(guideVideo('squat', 'marcos'));
    // An exercise without a delivered video keeps none: nothing is matched by name.
    expect(guideVideo(canonicalOwnId('curl-martillo'), 'marcos')).toBeNull();
    expect(Object.keys(bundledExerciseMedia).length).toBeGreaterThan(0);
  });

  it('every video and poster file of the bundled registry exists, for both characters', () => {
    const src = fs.readFileSync(path.join(ROOT, 'src/data/exerciseMediaBundled.ts'), 'utf8');
    const files = [...src.matchAll(/require\('\.\.\/\.\.\/([^']+)'\)/g)].map((m) => m[1]);
    expect(files.length).toBe(Object.keys(bundledExerciseMedia).length * 2 * 2);
    for (const f of files) expect([f, fs.existsSync(path.join(ROOT, f))]).toEqual([f, true]);
    expect(files.some((f) => f.includes('repdb') || f.startsWith('assets/exercises/'))).toBe(false);
  });

  it('the stills cover the whole own library, each id and file exists, and none is a RepDB drawing', () => {
    const ids = (library as { id: string }[]).map((e) => e.id).sort();
    expect(Object.keys(OWN_EXERCISE_STILLS).sort()).toEqual(ids);
    const src = fs.readFileSync(path.join(ROOT, 'src/data/ownExerciseStills.ts'), 'utf8');
    const files = [...src.matchAll(/require\('\.\.\/\.\.\/([^']+)'\)/g)].map((m) => m[1]);
    expect(files).toHaveLength(ids.length * 2);
    for (const f of files) {
      expect(f.startsWith('assets/own-exercises/thumbs/')).toBe(true);
      expect([f, fs.existsSync(path.join(ROOT, f))]).toEqual([f, true]);
    }
    for (const id of ids) expect(ownExercises().some((e) => e.id === canonicalOwnId(id))).toBe(true);
  });

  it('lower back shows the empty state with the real library, not an invented list', () => {
    const s = selectMuscle(initialSelection('muscles'), 'lowerBack');
    const result = selectionResults(ownExercises(), s, { query: '', gear: null, locale: 'es' });
    expect(result).toEqual({ exercises: [], muscleEmpty: true });
  });
});
