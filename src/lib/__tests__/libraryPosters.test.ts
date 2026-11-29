/// <reference types="jest" />
/*
 * The Library shows the owner's own poster, instead of the RepDB drawing, only for the 21 entries whose poster
 * the QA notes of 28 November 2026 marked CUBIERTO (same exercise, equipment and posture): never a CONDICIONAL
 * or EXCLUIR one. Every file must exist and be byte-identical to the one QA inspected (git blob).
 */
import { LIBRARY_POSTERS } from '../../data/libraryPosters';
import { libraryExercise } from '../exerciseLibrary';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const fs = require('node:fs') as { readFileSync(p: string): { length: number }; existsSync(p: string): boolean };
const path = require('node:path') as { join(...parts: string[]): string };
const crypto = require('node:crypto') as { createHash(a: string): { update(d: unknown): { update(d: unknown): { digest(enc: string): string } } } };
/* eslint-enable @typescript-eslint/no-require-imports */

const POSTERS = path.join(process.cwd(), 'assets/come-feliz/exercises/posters');

/** [library id, poster file, git blob that QA inspected] */
const CUBIERTO: readonly (readonly [string, string, string])[] = [
  ['bodyweight-squat', '01-sentadilla-marcos.jpg', '1d6f5e213bd833773ec73c784e863444e8ab7da0'],
  ['butterfly-stretch', '54-estiramiento-mariposa-marcos.jpg', '4afbc0ae743289bf4d2c39a9ac72d4e02aa9b7c9'],
  ['childs-pose', '42-postura-nino-marcos.jpg', 'b17fa660f2828d6d261ded13557434a8dbc178c5'],
  ['crunches', '44-crunch-marcos.jpg', '982fb0b032f34e74e16d7396bf58cb2cf2557c4e'],
  ['db-bench-press', '25-press-pecho-mancuernas-marcos.jpg', '5709f76a4476bd7f95b1f3c1acdb2ba946d26088'],
  ['db-reverse-wrist-curl', '39-extension-munecas-marcos.jpg', '4cf769718120b7bf90df17de38714969cdf03773'],
  ['dumbbell-hip-thrust', '10-hip-thrust-marcos.jpg', '48b5807ab27bae9c9cc18a51886c079ae8da81e6'],
  ['dumbbell-wrist-curl', '38-flexion-munecas-marcos.jpg', 'b3a5ab2958a2fee64181d8ab1dc47ad9e3c62df0'],
  ['glute-bridge', '02-puente-gluteos-marcos.jpg', 'bd24c1a71b5eefe0c867dcf8a4b605d68f3d638a'],
  ['incline-db-press', '26-press-inclinado-mancuernas-marcos.jpg', 'd85d11e5dd6c4fb08b1882686ab12f79ae296105'],
  ['jumping-jacks', '08-saltos-tijera-marcos.jpg', 'd6d0a246e92a1e2f530204b7f4b164bed59a5cda'],
  ['knee-push-ups', '05-flexiones-rodillas-marcos.jpg', 'adcde576f7aecd8bdde1e5a7a2d1e10ceb880c2c'],
  ['lunge', '03-zancada-marcos.jpg', 'bcd5805fbfde1dd57c633a0accd5248ea1f3acd7'],
  ['overhead-triceps-stretch', '53-estiramiento-triceps-marcos.jpg', '9002d9849303af82e348b366491c8dd09400f836'],
  ['plank', '07-plancha-marcos.jpg', '8a844a0d700180d89f0df1f51644a427e1ae2e7d'],
  ['push-up', '04-flexiones-marcos.jpg', 'b33178833a36a3f4c0d2285f650a9c9c2baf5919'],
  ['side-plank', '47-plancha-lateral-piernas-marcos.jpg', '8e5bd7265461a04358c7f46bfdaa036f609f73e3'],
  ['single-arm-db-row', '28-remo-unilateral-banco-marcos.jpg', 'f906c3f00ee2c33a70ed12e1211351339788ee11'],
  ['standing-calf-stretch', '49-estiramiento-pantorrilla-marcos.jpg', '0e121bdc91c79e780328a482bf2a6d95bbcfdf17'],
  ['superman', '06-superman-marcos.jpg', 'b0e6c5f4e0a8d1e0fa62382af832265d526203de'],
  ['walking', '09-caminata-marcos.jpg', 'a6927d24cf7510327eb011f46b6eec45cde17b7f'],
];

/** The 21 other candidates of the QA notes: conditional (start phase only) or excluded (wrong movement or equipment). */
const NOT_COVERED = [
  'banded-clamshell', 'banded-lateral-walk', 'bird-dog', 'bulgarian-split-squat', 'db-shrug', 'db-sumo-squat', 'downward-dog',
  'dumbbell-front-raise', 'dumbbell-front-squat', 'dumbbell-romanian-deadlift', 'glute-kickback', 'hammer-curl', 'lateral-raise',
  'one-arm-single-leg-dumbbell-romanian-deadlift', 'reverse-crunches', 'reverse-lunge', 'seated-dumbbell-curl', 'single-leg-glute-bridge',
  'step-ups', 'tricep-kickback', 'wall-push-ups',
];

const blobOf = (file: string) => {
  const data = fs.readFileSync(path.join(POSTERS, file)) as unknown as { length: number };
  return crypto.createHash('sha1').update(`blob ${data.length}\0`).update(data).digest('hex');
};

describe('Library posters', () => {
  it('maps exactly the 21 CUBIERTO ids', () => {
    expect(Object.keys(LIBRARY_POSTERS).sort()).toEqual(CUBIERTO.map(([id]) => id).sort());
    expect(CUBIERTO).toHaveLength(21);
  });

  it('maps no CONDICIONAL or EXCLUIR id', () => {
    for (const id of NOT_COVERED) expect(LIBRARY_POSTERS[id]).toBeUndefined();
  });

  it('every id is a Library entry, and its poster file exists with the blob QA inspected', () => {
    for (const [id, file, blob] of CUBIERTO) {
      expect(libraryExercise(id)).toBeDefined();
      expect(fs.existsSync(path.join(POSTERS, file))).toBe(true);
      expect(file).toMatch(/-marcos\.jpg$/);
      expect(blobOf(file)).toBe(blob);
    }
  });
});

describe('db-reverse-wrist-curl', () => {
  const e = libraryExercise('db-reverse-wrist-curl')!;
  it('describes the same movement in Spanish and English: a dumbbell in each hand, both wrists together', () => {
    expect(e.unilateral).toBe(false);
    const es = [e.about.es, ...e.steps.es].join(' ');
    const en = [e.about.en, ...e.steps.en].join(' ');
    expect(en).toMatch(/in each hand/);
    expect(en).toMatch(/both wrists/);
    expect(es).toMatch(/una mancuerna en cada mano/);
    expect(es).toMatch(/ambas muñecas/);
    expect(es).not.toMatch(/por lado|una mancuerna con|Sujeta una mancuerna/);
    expect(e.steps.es).toHaveLength(e.steps.en.length);
  });
});
