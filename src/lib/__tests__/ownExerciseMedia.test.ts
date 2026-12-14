/// <reference types="jest" />
/*
 * H4: the media of the app's own exercise library. Videos come only from the delivered package through
 * the existing registry (GUIDE_VIDEOS, one by one), stills only from assets/own-exercises (never RepDB),
 * every path exists, every id is an own exercise, and the lower-back empty state is real.
 */
import library from '../../data/own-exercises.json';
import { SW15_APPROVED_CATALOG_POSES } from '../../data/sw15ApprovedCatalogPoses';
import { OWN_EXERCISE_STILLS } from '../../data/ownExerciseStills';
import { ownStills } from '../../components/OwnExerciseMedia';
import { bundledExerciseMedia } from '../../data/exerciseMediaBundled';
import { ownVideoMedia } from '../../data/ownVideoMedia';
import { SELECTION_VIDEO_IDS } from '../../data/higgsfieldSelection';
import { GUIDE_VIDEOS, OWN_EXERCISE_VIDEOS, guideVideo, linkedExerciseVideo, ownExerciseVideo, DEFAULT_CHARACTER, EASIER_VIDEOS } from '../exerciseVideos';
import { VIDEOS_UNDER_REVIEW } from '../../data/videosUnderReview';
import { CHALLENGE_EQUIVALENTS, canonicalOwnId, ownExercise, ownExercises } from '../ownExercises';
import { initialSelection, selectionResults, selectMuscle } from '../workoutSelection';

jest.mock('../../components/ExerciseDemo', () => ({
  ExerciseDemo: () => null,
  useDemoSlot: () => ({ active: null, play: jest.fn(), stop: jest.fn() }),
}));

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const fs = require('node:fs') as { readFileSync(p: string, enc: string): string; existsSync(p: string): boolean };
const path = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */
const ROOT = process.cwd();
const library_ids = (library as { id: string }[]).map((e) => e.id);

describe('own exercise media', () => {
  it('falls back only through the four exact challenge aliases when a video is absent', () => {
    for (const [canonicalId, libraryId] of Object.entries(CHALLENGE_EQUIVALENTS)) {
      const expected = OWN_EXERCISE_STILLS[libraryId];
      expect([canonicalId, expected]).toEqual([canonicalId, expect.any(Array)]);
      expect(ownStills(canonicalId)).toBe(expected);
      expect(ownStills(libraryId)).toBe(expected);
    }
  });

  it('prefers a canonical still, preserves ordinary ids, and invents no unknown alias', () => {
    const canonical = [101, 102] as unknown as (typeof OWN_EXERCISE_STILLS)[string];
    OWN_EXERCISE_STILLS.squat = canonical;
    try {
      expect(ownStills('squat')).toBe(canonical);
      expect(ownStills('sentadilla-al-aire')).toBe(canonical);
    } finally {
      delete OWN_EXERCISE_STILLS.squat;
    }

    expect(ownStills('curl-martillo')).toBe(OWN_EXERCISE_STILLS['curl-martillo']);
    expect(ownStills('id-desconocido')).toBeNull();
  });

  it('every video maps to an own exercise id, through its canonical id', () => {
    for (const id of Object.keys(GUIDE_VIDEOS)) {
      expect(ownExercise(id)).toBeDefined();
      expect(guideVideo(canonicalOwnId(id), DEFAULT_CHARACTER)).not.toBeNull();
      // The own lookup (detail, routine) holds back a clip under review (src/data/videosUnderReview.ts).
      expect([id, ownExerciseVideo(canonicalOwnId(id), DEFAULT_CHARACTER) === null]).toEqual([id, VIDEOS_UNDER_REVIEW.has(id)]);
    }
    // A library id merged into a challenge exercise gets that exercise's video.
    expect(guideVideo(canonicalOwnId('sentadilla-al-aire'), 'marcos')).toEqual(guideVideo('squat', 'marcos'));
    // An exercise without a delivered video keeps none: nothing is matched by name.
    expect(ownExerciseVideo(canonicalOwnId('cf-sw15-cable-curl'), 'marcos')).toBeNull();
    expect(ownExerciseVideo(canonicalOwnId('curl-martillo'), 'marcos')).not.toBeNull();
    expect(Object.keys(bundledExerciseMedia).length).toBeGreaterThan(0);
  });

  it('every video and poster file of the bundled registry exists, for both characters', () => {
    const src = fs.readFileSync(path.join(ROOT, 'src/data/exerciseMediaBundled.ts'), 'utf8');
    const files = [...src.matchAll(/require\('\.\.\/\.\.\/([^']+)'\)/g)].map((m) => m[1]);
    expect(files.length).toBe(Object.keys(bundledExerciseMedia).length * 2 * 2);
    for (const f of files) expect([f, fs.existsSync(path.join(ROOT, f))]).toEqual([f, true]);
    expect(files.some((f) => f.includes('repdb') || f.startsWith('assets/exercises/'))).toBe(false);
  });

  it('every audited library video is an explicit id → video link to an own exercise, with both characters and both files on disk', () => {
    const library = new Set((library_ids as string[]));
    const keys = Object.entries(OWN_EXERCISE_VIDEOS);
    expect(keys).toHaveLength(16);
    // A key is a library id that is not a challenge-merged one (those are reached through GUIDE_VIDEOS), and exists.
    for (const [id, key] of keys) {
      expect([id, library.has(id)]).toEqual([id, true]);
      expect([id, canonicalOwnId(id)]).toEqual([id, id]);
      expect([id, ownExercise(id)]).not.toEqual([id, undefined]);
      expect([id, key in bundledExerciseMedia]).toEqual([id, true]);
      for (const character of ['marcos', 'mujer'] as const) {
        const media = linkedExerciseVideo(id, character);
        expect([id, character, media]).not.toEqual([id, character, null]);
      }
    }
    // Never a name match: a challenge video is not reused for another exercise, and no video twice.
    const used = [...Object.values(OWN_EXERCISE_VIDEOS), ...Object.values(GUIDE_VIDEOS), ...Object.values(EASIER_VIDEOS)];
    expect(new Set(used).size).toBe(used.length);
    // The bundled registry holds exactly the linked videos (run scripts/bundle-exercise-media.js after a change).
    expect(Object.keys(bundledExerciseMedia).sort()).toEqual([...new Set(used)].sort());
    // The lower-back lock: the audited rows that were rejected never take a package video (they use their own one).
    for (const id of ['puente-con-mancuerna', 'extension-de-rodilla', 'estiramiento-de-pecho-en-marco', 'estiramiento-de-cadera-arrodillado']) {
      expect([id, OWN_EXERCISE_VIDEOS[id], GUIDE_VIDEOS[id]]).toEqual([id, undefined, undefined]);
    }
  });

  it('every file behind an own-exercise video exists on disk, for both characters', () => {
    const src = fs.readFileSync(path.join(ROOT, 'src/data/exerciseMediaBundled.ts'), 'utf8');
    for (const key of Object.values(OWN_EXERCISE_VIDEOS)) {
      for (const character of ['marcos', 'mujer']) {
        for (const kind of ['videos/\\d+-' + key + '-' + character + '\\.mp4', 'posters/\\d+-' + key + '-' + character + '\\.jpg']) {
          const m = src.match(new RegExp("require\\('\\.\\./\\.\\./(assets/come-feliz/exercises/" + kind + ")'\\)"));
          expect([key, character, kind, m !== null]).toEqual([key, character, kind, true]);
          expect([m![1], fs.existsSync(path.join(ROOT, m![1]))]).toEqual([m![1], true]);
        }
      }
    }
  });

  it('every own video is for an own exercise without a package video, has its files, and serves both characters', () => {
    const selection = new Set(SELECTION_VIDEO_IDS);
    const ids = Object.keys(ownVideoMedia).filter((id) => !selection.has(id));
    // The own library's 39 clips (37 + flexiones-rodillas-apoyadas and press-plano-mancuernas, 11 Dec 2026), minus the 4 the Higgsfield selection replaced (same id, new file; abdominal-en-maquina from Dot's tanda 2), plus the 8 of serie 77 (14 Dec 2026).
    expect(ids).toHaveLength(43);
    for (const id of ids) {
      expect([id, (library_ids.includes(id) || ownExercise(id) !== undefined), canonicalOwnId(id), OWN_EXERCISE_VIDEOS[id], GUIDE_VIDEOS[id]]).toEqual([id, true, id, undefined, undefined]);
      for (const f of [`assets/own-exercises/videos/${id}.mp4`, `assets/own-exercises/posters/${id}.jpg`]) expect([f, fs.existsSync(path.join(ROOT, f))]).toEqual([f, true]);
      for (const character of ['marcos', 'mujer'] as const) expect(linkedExerciseVideo(id, character)).toBe(ownVideoMedia[id]);
    }
  });

  it('every video of the Higgsfield selection is registered from its own folder, wins over the package clip, and serves both characters', () => {
    expect(SELECTION_VIDEO_IDS).toHaveLength(10);
    const src = fs.readFileSync(path.join(ROOT, 'src/data/ownVideoMedia.ts'), 'utf8');
    for (const id of SELECTION_VIDEO_IDS) {
      expect([id, ownExercise(id)?.id]).toEqual([id, id]);
      for (const f of [`assets/exercises/higgsfield-selection/videos/${id}.mp4`, `assets/exercises/higgsfield-selection/posters/${id}.webp`]) {
        expect([f, src.includes(`require('../../${f}')`), fs.existsSync(path.join(ROOT, f))]).toEqual([f, true, true]);
      }
      for (const character of ['marcos', 'mujer'] as const) {
        expect(linkedExerciseVideo(id, character)).toBe(ownVideoMedia[id]);
        // A new approved video is never held back as «under review».
        expect(ownExerciseVideo(id, character)).toBe(ownVideoMedia[id]);
      }
    }
    // jumping_jack's old package clip is no longer linked nor bundled; the calf stretch's stays linked but no longer plays in the detail.
    expect(bundledExerciseMedia['saltos-tijera']).toBeUndefined();
    expect(guideVideo('jumping_jack', 'marcos')).toBe(ownVideoMedia.jumping_jack);
    expect(linkedExerciseVideo('estiramiento-de-pantorrilla-en-pared', 'mujer')).not.toBe(bundledExerciseMedia['estiramiento-pantorrilla']?.mujer);
  });

  it('the stills cover the whole own library, each id and file exists, and none is a RepDB drawing', () => {
    const ids = (library as { id: string }[]).map((e) => e.id).sort();
    const legacy = Object.keys(OWN_EXERCISE_STILLS);
    const approved = Object.keys(SW15_APPROVED_CATALOG_POSES);
    expect(legacy.filter((id) => approved.includes(id))).toEqual([]);
    expect([...legacy, ...approved].sort()).toEqual(ids);
    const src = fs.readFileSync(path.join(ROOT, 'src/data/ownExerciseStills.ts'), 'utf8');
    const files = [...src.matchAll(/require\('\.\.\/\.\.\/([^']+)'\)/g)].map((m) => m[1]);
    expect(files).toHaveLength(legacy.length * 2);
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
