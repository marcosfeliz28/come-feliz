/// <reference types="jest" />
/*
 * Dot (ChatGPT) exercise photos of December 2026 (scripts/exercise-photos/apply.mjs; docs/INTEGRACION-FOTOS-EJERCICIOS.md):
 * the manifest of assets/exercises/dot-2026-12 matches the files byte for byte, obeys the size rule of scripts/exercise-photos/rules.json
 * (configurable; new images target <= 300 KB at <= 1280 px, the Higgsfield selection keeps <= ~250 KB at <= 1600 px), has no duplicate
 * outputs, takes over one of the 31 earlier approved pairs only with decision=reemplazar (a Dot pair wins by id, Marcos 10 Dec 2026),
 * and every exercise with a photo pair is in the library list, except the new ones still waiting for their ficha (decision=agregar).
 */
import dotManifest from '../../../assets/exercises/dot-2026-12/manifest.json';
import higgsManifest from '../../../assets/exercises/higgsfield-selection/manifest.json';
import rules from '../../../scripts/exercise-photos/rules.json';
import { SELECTION_POSES } from '../../data/higgsfieldSelection';
import { SW15_APPROVED_CATALOG_POSES } from '../../data/sw15ApprovedCatalogPoses';
import { canonicalOwnId, ownExercise, ownExercises } from '../ownExercises';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const fs = require('node:fs') as { readFileSync(p: string, enc?: string): string & Uint8Array; existsSync(p: string): boolean; statSync(p: string): { size: number } };
const path = require('node:path') as { join(...parts: string[]): string };
const crypto = require('node:crypto') as { createHash(a: string): { update(d: Uint8Array): { digest(e: string): string } } };
const cp = require('node:child_process') as { spawnSync(c: string, a: string[], o?: { encoding: 'utf8' }): { status: number | null; stdout: string } };
/* eslint-enable @typescript-eslint/no-require-imports */

const ROOT = process.cwd();
const sha256 = (file: string) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, file))).digest('hex');

type Out = { output: string; output_sha256: string; bytes: number; width: number; height: number };
type DotPhotos = { provisional: boolean; source: string; decision: string; decision_date: string; replaces: string | null; order: string; start: Out & { source_file: string; source_sha256: string }; end: Out & { source_file: string; source_sha256: string }; thumb: Out };
const dot = dotManifest.exercises as unknown as Record<string, { photos: DotPhotos }>;
const dotIds = Object.keys(dot);
const higgs = higgsManifest.exercises as Record<string, { photos?: { start: Out; end: Out; thumb: Out } }>;

/** The 31 pairs approved before the selection: the detail screen shows them first, so a Dot pair for them would change nothing. */
const EARLIER = ['squat', 'peso-muerto-con-barra', 'peso-muerto-rumano-con-mancuernas', ...Object.keys(SW15_APPROVED_CATALOG_POSES)];

describe('Dot photos: the size rule is configurable and the new images are stricter than the current ones', () => {
  it('rules.json: Dot <= 300 KB at <= 1280 px, 256 px thumbnails, ~25 MB budget; current selection rule untouched', () => {
    expect(rules.current).toEqual({ maxLongSide: 1600, maxBytes: 270000, thumbLongSide: 384 });
    expect(rules.dot).toEqual({ maxLongSide: 1280, maxBytes: 300000, thumbSize: 256, thumbQuality: 82 });
    expect(rules.dot.maxLongSide).toBeLessThanOrEqual(rules.current.maxLongSide);
    expect(rules.budgetBytes).toBe(25 * 1024 * 1024);
  });
});

describe('Dot photos: manifest and files', () => {
  it('every output exists, matches its SHA-256 and byte size, and obeys the size rule', () => {
    for (const id of dotIds) {
      const p = dot[id]!.photos;
      for (const k of ['start', 'end'] as const) {
        expect([p[k].output, fs.existsSync(path.join(ROOT, p[k].output))]).toEqual([p[k].output, true]);
        expect([p[k].output, sha256(p[k].output), fs.statSync(path.join(ROOT, p[k].output)).size]).toEqual([p[k].output, p[k].output_sha256, p[k].bytes]);
        expect(p[k].output.endsWith('.webp')).toBe(true);
        expect(Math.max(p[k].width, p[k].height)).toBeLessThanOrEqual(rules.dot.maxLongSide);
        expect(p[k].bytes).toBeLessThanOrEqual(rules.dot.maxBytes);
        expect(p[k].source_sha256).toMatch(/^[0-9a-f]{64}$/);
      }
      expect([p.thumb.output, sha256(p.thumb.output), fs.statSync(path.join(ROOT, p.thumb.output)).size]).toEqual([p.thumb.output, p.thumb.output_sha256, p.thumb.bytes]);
      expect([p.thumb.width, p.thumb.height]).toEqual([rules.dot.thumbSize, rules.dot.thumbSize]);
    }
  });

  it('records the source, the decision and its date; a replacement names what it replaced; no provisional photos', () => {
    for (const id of dotIds) {
      const p = dot[id]!.photos;
      expect(p.source).toBe('Dot (ChatGPT) 2026-12');
      expect(p.decision_date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(['reemplazar', 'agregar']).toContain(p.decision);
      expect(p.replaces === null).toBe(p.decision === 'agregar');
      if (p.decision === 'reemplazar') expect(['previa', 'higgsfield', 'muneco']).toContain(p.replaces);
      expect(['baja>alta', 'inicio>final']).toContain(p.order);
      expect(p.provisional).toBe(false);
    }
  });

  it('no duplicate ids or output files, in this manifest or against the Higgsfield selection; files sit in the Dot folder', () => {
    expect(new Set(dotIds).size).toBe(dotIds.length);
    const outputs = dotIds.flatMap((id) => ['start', 'end', 'thumb'].map((k) => (dot[id]!.photos as unknown as Record<string, Out>)[k]!.output));
    expect(new Set(outputs).size).toBe(outputs.length);
    const higgsOutputs = new Set(Object.values(higgs).flatMap((e) => (e.photos ? [e.photos.start.output, e.photos.end.output, e.photos.thumb.output] : [])));
    for (const o of outputs) {
      expect(o.startsWith('assets/exercises/dot-2026-12/')).toBe(true);
      expect(higgsOutputs.has(o)).toBe(false);
    }
    expect(new Set(dotIds.map((id) => canonicalOwnId(id))).size).toBe(dotIds.length);
    for (const id of dotIds) expect(canonicalOwnId(id)).toBe(id);
  });

  it('stays within the app-size budget (~25 MB)', () => {
    const total = dotIds.reduce((sum, id) => sum + dot[id]!.photos.start.bytes + dot[id]!.photos.end.bytes + dot[id]!.photos.thumb.bytes, 0);
    expect(total).toBeLessThanOrEqual(rules.budgetBytes);
  });

  it('takes over an earlier approved pair only with decision=reemplazar (it then wins by id), and the generated TS is current and registers every Dot pair', () => {
    expect(EARLIER).toHaveLength(31);
    for (const id of dotIds) if (EARLIER.includes(id)) expect([id, dot[id]!.photos.decision, dot[id]!.photos.replaces]).toEqual([id, 'reemplazar', 'previa']);
    const ts = fs.readFileSync(path.join(ROOT, 'src/data/higgsfieldSelection.ts'), 'utf8');
    for (const id of dotIds) {
      const p = dot[id]!.photos;
      expect(ts).toContain(`start: { source: require('../../${p.start.output}'), aspectRatio: ${p.start.width} / ${p.start.height} }`);
      expect(ts).toContain(`thumb: require('../../${p.thumb.output}')`);
      expect(SELECTION_POSES[id]).toBeDefined();
    }
    const check = cp.spawnSync('node', [path.join(ROOT, 'scripts/exercise-photos/apply.mjs'), '--check'], { encoding: 'utf8' });
    expect([check.status, check.stdout]).toEqual([0, expect.stringContaining('al dia')]);
  });
});

describe('Photo pairs and the library list', () => {
  it('every exercise with a photo pair (Higgsfield selection or Dot) is in the library list, with its name', () => {
    const listed = new Set(ownExercises().map((e) => e.id));
    const withPair = [...new Set([...Object.keys(higgs).filter((id) => higgs[id]!.photos), ...dotIds])];
    expect(withPair.length).toBeGreaterThanOrEqual(53);
    for (const id of withPair) {
      expect([id, listed.has(id)]).toEqual([id, true]);
      expect(ownExercise(id)?.name.es).toBeTruthy();
      expect(SELECTION_POSES[id]).toBeDefined();
    }
  });
});
