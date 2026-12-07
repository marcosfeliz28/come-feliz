/// <reference types="jest" />
/*
 * The exercise videos (packages of 4 October 2026, the last one with 61 exercises and 122 videos): each
 * exercise of the guide points to its own video, written out (knee push-ups never stand in for
 * push-ups), both characters exist, the package's files are the ones delivered (same checksums), every
 * one is required with a literal path, and only the videos a screen uses travel in the app (owner's
 * choice B): the rest of the package stays in the project, unlinked and unreviewed.
 */
import { exerciseMedia } from '../../../assets/come-feliz/exercises';
import { SELECTION_VIDEO_IDS } from '../../data/higgsfieldSelection';
import { bundledExerciseMedia } from '../../data/exerciseMediaBundled';
import { CHARACTERS, DEFAULT_CHARACTER, EASIER_VIDEOS, GLUTE_PLAN_VIDEOS, GUIDE_VIDEOS, OWN_EXERCISE_VIDEOS, guideVideo, isCharacter, isOnScreen, VIDEO_NAMES } from '../exerciseVideos';
import { libraryExercise } from '../exerciseLibrary';
import { exercise, EXERCISES } from '../guideExample';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const fs = require('node:fs') as { readFileSync(p: string): unknown; readFileSync(p: string, enc: string): string; existsSync(p: string): boolean };
const path = require('node:path') as { join(...parts: string[]): string };
const crypto = require('node:crypto') as { createHash(algorithm: string): { update(data: unknown): { digest(encoding: string): string } } };
/* eslint-enable @typescript-eslint/no-require-imports */

// Jest runs from the project root.
const ROOT = process.cwd();
const REGISTRY = path.join(ROOT, 'assets/come-feliz/exercises/index.ts');

describe('exercise videos: which exercise shows which video', () => {
  it('the guide maps each of its exercises to its own video, one by one', () => {
    expect(GUIDE_VIDEOS).toEqual({
      squat: 'sentadilla',
      glute_bridge: 'puente-gluteos',
      lunge: 'zancada',
      pushup: 'flexiones',
      superman: 'superman',
      plank: 'plancha',
      walk: 'caminata',
    });
    for (const id of Object.keys(GUIDE_VIDEOS)) expect([id, exercise(id) !== undefined]).toEqual([id, true]);
    // jumping_jack plays its approved selection clip in the guide instead (guideVideo), so it is not linked to a package one.
    for (const e of EXERCISES) expect([e.id, GUIDE_VIDEOS[e.id] !== undefined || SELECTION_VIDEO_IDS.includes(e.id)]).toEqual([e.id, true]);
  });

  it('knee push-ups are only the easier version of push-ups, with their own page', () => {
    expect(EASIER_VIDEOS).toEqual({ pushup: 'flexiones-rodillas' });
    expect(guideVideo('pushup', 'marcos')).toEqual(exerciseMedia.flexiones.marcos);
    expect(guideVideo('pushup', 'marcos', true)).toEqual(exerciseMedia['flexiones-rodillas'].marcos);
    for (const id of Object.keys(EASIER_VIDEOS)) {
      const easierPage = exercise(id)?.easierLibrary;
      expect(easierPage && libraryExercise(easierPage)).toBeTruthy();
    }
    // An exercise without an easier version shows its normal video.
    expect(guideVideo('squat', 'mujer', true)).toBeNull();
  });

  it('each character gets its own files, and an unknown exercise keeps its drawing', () => {
    for (const id of Object.keys(GUIDE_VIDEOS)) {
      const marcos = guideVideo(id, 'marcos');
      const mujer = guideVideo(id, 'mujer');
      expect(marcos && mujer).toBeTruthy();
      expect(marcos).not.toBe(mujer);
    }
    expect(guideVideo('burpee', 'marcos')).toBeNull();
    expect(guideVideo('Flexiones', 'marcos')).toBeNull();
  });

  it('only the 25 linked exercises travel in the app; the rest of the package stays out', () => {
    const used = new Set([...Object.values(GUIDE_VIDEOS), ...Object.values(OWN_EXERCISE_VIDEOS), ...Object.values(EASIER_VIDEOS)]);
    expect(used.size).toBe(25);
    expect(Object.keys(bundledExerciseMedia).sort()).toEqual([...used].sort());
    for (const key of used) expect(bundledExerciseMedia[key]).toEqual(exerciseMedia[key]);
    expect(Object.keys(exerciseMedia)).toHaveLength(61);
    expect(GLUTE_PLAN_VIDEOS).toHaveLength(12);
    for (const key of GLUTE_PLAN_VIDEOS) {
      expect([key, key in exerciseMedia]).toEqual([key, true]);
      // Linked only through the audited own-exercise table (never by name): 5 of the 12 are.
      expect([key, used.has(key)]).toEqual([key, (Object.values(OWN_EXERCISE_VIDEOS) as string[]).includes(key)]);
    }
  });

  it('every exercise of the package has its name in Spanish and English, written as in Spanish', () => {
    expect(Object.keys(VIDEO_NAMES).sort()).toEqual(Object.keys(exerciseMedia).sort());
    const names = Object.values(VIDEO_NAMES);
    for (const n of names) {
      expect(n.es.length > 0 && n.en.length > 0).toBe(true);
      const capitals = n.es.split(' ').slice(1).filter((w) => /^[A-ZÁÉÍÓÚÑ]/.test(w));
      expect([n.es, capitals]).toEqual([n.es, []]);
      expect([n.es, n.es.includes(':')]).toEqual([n.es, false]);
    }
    expect(new Set(names.map((n) => n.es)).size).toBe(names.length);
    // The guide's exercises keep the names of the plan.
    expect(VIDEO_NAMES[GUIDE_VIDEOS.pushup].es).toBe(exercise('pushup')?.name.es);
    expect(VIDEO_NAMES.caminata.es).toBe('Caminata');
  });

  it('the character is a known one; the default is Marcos', () => {
    expect(CHARACTERS).toEqual(['marcos', 'mujer']);
    expect(DEFAULT_CHARACTER).toBe('marcos');
    expect(isCharacter('mujer')).toBe(true);
    expect(isCharacter('hombre')).toBe(false);
    expect(isCharacter(undefined)).toBe(false);
  });
});

describe('exercise videos: the files', () => {
  it('the registry requires each file with a literal path, and every file is there', () => {
    const source = fs.readFileSync(REGISTRY, 'utf8');
    const requires = [...source.matchAll(/require\(([^)]*)\)/g)].map((m) => m[1]);
    expect(requires).toHaveLength(244);
    for (const arg of requires) {
      expect([arg, /^(["'])\.\/(videos\/[a-z0-9-]+\.mp4|posters\/[a-z0-9-]+\.jpg)\1$/.test(arg)]).toEqual([arg, true]);
      expect([arg, fs.existsSync(path.join(ROOT, 'assets/come-feliz/exercises', arg.slice(3, -1)))]).toEqual([arg, true]);
    }
    expect(requires.filter((r) => r.endsWith('.mp4"') || r.endsWith(".mp4'"))).toHaveLength(122);
    expect(requires.filter((r) => r.endsWith('.jpg"') || r.endsWith(".jpg'"))).toHaveLength(122);
  });

  it('the registry inside the app requires only the linked files, each with a literal path that exists', () => {
    const source = fs.readFileSync(path.join(ROOT, 'src/data/exerciseMediaBundled.ts'), 'utf8');
    const requires = [...source.matchAll(/require\(([^)]*)\)/g)].map((m) => m[1]);
    expect(requires).toHaveLength(100);
    for (const arg of requires) {
      expect([arg, /^'\.\.\/\.\.\/assets\/come-feliz\/exercises\/(videos\/[a-z0-9-]+\.mp4|posters\/[a-z0-9-]+\.jpg)'$/.test(arg)]).toEqual([arg, true]);
      expect([arg, fs.existsSync(path.join(ROOT, arg.slice(7, -1)))]).toEqual([arg, true]);
    }
  });

  it('the videos are the ones delivered (same checksums as the inventory)', () => {
    const inventory = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/videos-ejercicios/inventario-122.json'), 'utf8')) as {
      files: { exercise: string; character: string; video: string; sha256: string }[];
    };
    expect(inventory.files).toHaveLength(122);
    for (const f of inventory.files) {
      const sum = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, f.video))).digest('hex');
      expect([f.video, sum]).toEqual([f.video, f.sha256]);
    }
  });
});

describe('exercise videos: pausing what scrolls away', () => {
  it('a card is on screen while any part of it shows', () => {
    // Card from 1000 to 1400 in the scroll; screen 800 tall.
    expect(isOnScreen(1000, 400, 300, 800)).toBe(true); // its top shows at the bottom
    expect(isOnScreen(1000, 400, 1300, 800)).toBe(true); // its bottom shows at the top
    expect(isOnScreen(1000, 400, 150, 800)).toBe(false); // still below the screen
    expect(isOnScreen(1000, 400, 1450, 800)).toBe(false); // scrolled past
  });
});
