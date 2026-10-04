/// <reference types="jest" />
/*
 * The exercise library (RepDB free tier, owner's request of 4 October 2026): every exercise is complete
 * in both languages and has its drawings on disk, every label has a translation, the guide's exercises
 * are in it, search ignores accents and language, and only the free 512 px drawings were imported (the
 * paid previews are evaluation-only under RepDB's licence).
 */
import { EXERCISE_IMAGES, MUSCLE_IMAGES } from '../../data/exerciseImages';
import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { GEAR, gearOf, inZone, libraryExercise, libraryExercises, REPDB_CREDIT, searchLibrary, ZONES } from '../exerciseLibrary';
import { EXERCISES } from '../guideExample';
import { normalizeText } from '../search';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
type Bytes = { toString(enc: string, start: number, end: number): string; readUIntLE(at: number, n: number): number; readUInt16LE(at: number): number; readUInt32LE(at: number): number };
const fs = require('node:fs') as {
  readFileSync(p: string): Bytes;
  readFileSync(p: string, enc: string): string;
  readdirSync(p: string): string[];
  existsSync(p: string): boolean;
};
const path = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

// Jest runs from the project root.
const ROOT = process.cwd();
const all = libraryExercises();

/** Width and height of a WebP from its header (lossy, lossless or extended). */
function webpSize(file: string): [number, number] {
  const b = fs.readFileSync(file);
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === 'VP8L') {
    const bits = b.readUInt32LE(21);
    return [1 + (bits & 0x3fff), 1 + ((bits >> 14) & 0x3fff)];
  }
  throw new Error(`${file}: not a WebP`);
}

describe('exercise library: data', () => {
  it('has the 609 exercises of the free tier, each once', () => {
    expect(all).toHaveLength(609);
    expect(new Set(all.map((e) => e.id)).size).toBe(609);
  });

  it('every exercise is complete in Spanish and English', () => {
    for (const e of all) {
      for (const locale of ['es', 'en'] as const) {
        expect([e.id, locale, e.name[locale].length > 0, e.about[locale].length > 0, e.steps[locale].length > 0]).toEqual([e.id, locale, true, true, true]);
      }
      expect([e.id, e.primary.length > 0]).toEqual([e.id, true]);
    }
  });

  it('every exercise has one or two drawings, and every drawing is on disk at 512 px', () => {
    expect(Object.keys(EXERCISE_IMAGES).sort()).toEqual(all.map((e) => e.id).sort());
    const generated = fs.readFileSync(path.join(ROOT, 'src/data/exerciseImages.ts'), 'utf8');
    const files = [...generated.matchAll(/require\('\.\.\/\.\.\/(assets\/exercises\/[^']+)'\)/g)].map((m) => m[1]);
    expect(files.length).toBe(Object.values(EXERCISE_IMAGES).reduce((n, f) => n + f.length, 0) + Object.keys(MUSCLE_IMAGES).length);
    for (const frames of Object.values(EXERCISE_IMAGES)) expect([1, 2]).toContain(frames.length);
    for (const file of files) {
      const size = webpSize(path.join(ROOT, file));
      expect([file, size[0] <= 512 && size[1] <= 512]).toEqual([file, true]);
    }
  });

  it('nothing from the paid previews was copied (they are for evaluation only)', () => {
    const names = fs.readdirSync(path.join(ROOT, 'assets/exercises'));
    expect(names.filter((n) => /female|^bent-over-db-row\.webp$/.test(n))).toEqual([]);
  });

  it('the credit is the one RepDB asks for, word for word', () => {
    const attribution = fs.readFileSync(path.join(ROOT, 'docs/licencias/repdb/ATTRIBUTION.md'), 'utf8');
    expect(attribution).toContain(REPDB_CREDIT);
    expect(fs.existsSync(path.join(ROOT, 'docs/licencias/repdb/LICENSE-DATA.md'))).toBe(true);
  });
});

describe('exercise library: names (Claude names them; owner, 4 October 2026)', () => {
  const KEEP = new Set(['Smith', 'Z', 'V', 'T', 'Y', 'I', 'II', 'III', 'Arnold', 'Pallof', 'Zottman', 'Pendlay', 'Spoto', 'Svend', 'Scott', 'Jefferson', 'Pilates']);

  it('Spanish names are written as in Spanish: only the first word and proper names in capitals', () => {
    for (const e of all) {
      const words = e.name.es.split(' ');
      const wrong = words.slice(1).filter((w) => /^[A-ZÁÉÍÓÚÑ]/.test(w) && !KEEP.has(w));
      expect([e.id, wrong]).toEqual([e.id, []]);
      expect([e.id, /^[A-ZÁÉÍÓÚÑ]/.test(e.name.es)]).toEqual([e.id, true]);
    }
  });

  it('push-ups are «flexiones», and no name carries a brand', () => {
    for (const e of all) {
      expect([e.id, /push-?ups?/i.test(e.name.es)]).toEqual([e.id, false]);
      expect([e.id, /\b(TRX|SkiErg)\b/i.test(`${e.name.es} ${e.name.en}`)]).toEqual([e.id, false]);
      expect([e.id, /kettlebell/i.test(e.name.es)]).toEqual([e.id, false]);
    }
    expect(libraryExercise('push-up')?.name.es).toBe('Flexiones');
    expect(libraryExercise('leg-press')?.name.es).toBe('Prensa de piernas');
  });

  it('searching still finds a renamed exercise by its old words', () => {
    expect(searchLibrary('trx row', { locale: 'es' }).map((e) => e.id)).toContain('trx-row');
    expect(searchLibrary('flexiones', { locale: 'es' }).map((e) => e.id)).toContain('push-up');
  });
});

describe('exercise library: labels', () => {
  it('every equipment, muscle, level, zone and gear has its name in both languages', () => {
    const muscles = new Set(all.flatMap((e) => [...e.primary, ...e.secondary]));
    for (const t of [es, en]) {
      const lib = t.plans.library;
      for (const e of all) {
        expect([e.equipment, e.equipment in lib.equipment]).toEqual([e.equipment, true]);
        expect([e.level, e.level in lib.levels]).toEqual([e.level, true]);
      }
      for (const m of muscles) expect([m, m in lib.muscles]).toEqual([m, true]);
      for (const z of ZONES) expect(lib.zones[z].length).toBeGreaterThan(0);
      for (const g of GEAR) expect(lib.gear[g].length).toBeGreaterThan(0);
    }
  });

  it('every muscle map belongs to a muscle that exercises use', () => {
    const muscles = new Set(all.flatMap((e) => [...e.primary, ...e.secondary]));
    for (const m of Object.keys(MUSCLE_IMAGES)) expect([m, muscles.has(m)]).toEqual([m, true]);
  });
});

describe('exercise library: the guide', () => {
  it('each exercise of the guide is in the library, and needs no equipment', () => {
    for (const g of EXERCISES) {
      const item = libraryExercise(g.library);
      expect([g.id, item?.equipment]).toEqual([g.id, 'none']);
      expect(EXERCISE_IMAGES[g.library]?.length).toBeGreaterThan(0);
    }
  });
});

describe('exercise library: search and filters', () => {
  const ids = (list: { id: string }[]) => list.map((e) => e.id);

  it('finds by Spanish or English name, ignoring accents and capitals', () => {
    expect(ids(searchLibrary('puente de gluteos', { locale: 'es' }))).toContain('glute-bridge');
    expect(ids(searchLibrary('PUENTE DE GLÚTEOS', { locale: 'es' }))).toContain('glute-bridge');
    expect(ids(searchLibrary('glute bridge', { locale: 'es' }))).toContain('glute-bridge');
    expect(ids(searchLibrary('sentadilla', { locale: 'es' }))).toContain('bodyweight-squat');
  });

  it('every word typed must match', () => {
    const found = searchLibrary('sentadilla barra', { locale: 'es' });
    expect(found.length).toBeGreaterThan(0);
    expect(ids(found)).not.toContain('bodyweight-squat');
  });

  it('zone and equipment narrow the list', () => {
    const glutes = searchLibrary('', { zone: 'glutes', locale: 'es' });
    expect(ids(glutes)).toEqual(expect.arrayContaining(['glute-bridge', 'hip-thrust']));
    expect(glutes.length).toBeGreaterThanOrEqual(100);
    expect(glutes.every((e) => inZone(e, 'glutes'))).toBe(true);
    const home = searchLibrary('', { zone: 'glutes', gear: 'none', locale: 'es' });
    expect(home.length).toBeGreaterThan(0);
    expect(home.every((e) => e.equipment === 'none' && gearOf(e) === 'none')).toBe(true);
    expect(ids(home)).not.toContain('hip-thrust');
  });

  it('with nothing chosen, all 609, in alphabetical order of the language shown', () => {
    for (const locale of ['es', 'en'] as const) {
      const list = searchLibrary('', { locale });
      expect(list).toHaveLength(609);
      const names = list.map((e) => normalizeText(e.name[locale]));
      expect(names).toEqual([...names].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)));
    }
  });

  it('a search with no match gives an empty list, not an error', () => {
    expect(searchLibrary('zzzz', { locale: 'es' })).toEqual([]);
  });
});
