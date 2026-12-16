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
import { exerciseThumb, libraryRowThumb } from '../exerciseThumb';
import { canonicalOwnId, ownExercise, ownExercises } from '../ownExercises';
import { sw15ApprovedPoses, sw15ExercisePoses } from '../sw15ExerciseDetail';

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
/** Dot pairs in force: one marked `restored_previous` was withdrawn (its files stay in the manifest and on disk) and the earlier pair shows again. */
const activeIds = dotIds.filter((id) => !(dot[id]!.photos as unknown as { restored_previous?: unknown }).restored_previous);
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
      if (p.decision === 'reemplazar') expect(['previa', 'higgsfield', 'muneco', 'dot']).toContain(p.replaces);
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
    for (const id of activeIds) if (EARLIER.includes(id)) expect([id, dot[id]!.photos.decision, dot[id]!.photos.replaces]).toEqual([id, 'reemplazar', 'previa']);
    const ts = fs.readFileSync(path.join(ROOT, 'src/data/higgsfieldSelection.ts'), 'utf8');
    for (const id of activeIds) {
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
  /** New exercises (decision=agregar) whose ficha another change is writing: their photos are in the manifest and wait. */
  const waiting = activeIds.filter((id) => !ownExercises().some((e) => e.id === id));

  it('every exercise with a photo pair (Higgsfield selection or Dot) is in the library list, with its name; only new Dot exercises (agregar) may still wait for their ficha', () => {
    const listed = new Set(ownExercises().map((e) => e.id));
    const withPair = [...new Set([...Object.keys(higgs).filter((id) => higgs[id]!.photos), ...activeIds])];
    expect(withPair.length).toBeGreaterThanOrEqual(53);
    for (const id of withPair) {
      expect(SELECTION_POSES[id]).toBeDefined();
      if (waiting.includes(id)) { expect([id, dot[id]!.photos.decision]).toEqual([id, 'agregar']); continue; }
      expect([id, listed.has(id)]).toEqual([id, true]);
      expect(ownExercise(id)?.name.es).toBeTruthy();
    }
  });

  it('an id waiting for its ficha breaks nothing: no detail pair, no crash in the thumbnail functions, and it is not in the library list', () => {
    for (const id of waiting) {
      expect(() => [sw15ApprovedPoses(id), sw15ExercisePoses(id), exerciseThumb(id), libraryRowThumb(id)]).not.toThrow();
      expect([id, sw15ApprovedPoses(id)]).toEqual([id, null]);
      expect(ownExercises().some((e) => e.id === id)).toBe(false);
    }
  });

  it('once an exercise has its ficha, the detail shows its Dot pair (start and end, full photo with its own aspect ratio) and the lists show the Dot thumbnail', () => {
    for (const id of activeIds.filter((x) => !waiting.includes(x))) {
      const p = dot[id]!.photos;
      const pair = sw15ExercisePoses(id)!;
      expect([id, pair.start.source, pair.end.source]).toEqual([id, SELECTION_POSES[id]!.start.source, SELECTION_POSES[id]!.end.source]);
      expect([pair.start.aspectRatio, pair.end.aspectRatio]).toEqual([p.start.width / p.start.height, p.end.width / p.end.height]);
      expect([id, exerciseThumb(id)]).toEqual([id, SELECTION_POSES[id]!.thumb]);
      expect([id, libraryRowThumb(id)]).toEqual([id, SELECTION_POSES[id]!.thumb]);
    }
  });
});

describe('The approved plans (docs/medios/plan-fotos-dot-2026-12-10.csv and ...-lotes-2026-12-11.csv) and the manifest say the same', () => {
  const read = (f: string) => {
    const rows = fs.readFileSync(path.join(ROOT, f), 'utf8').trim().split('\n').map((l) => l.split(','));
    const head = rows[0]!;
    return rows.slice(1).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
  };
  const plan1 = read('docs/medios/plan-fotos-dot-2026-12-10.csv');
  const plan2 = read('docs/medios/plan-fotos-dot-lotes-2026-12-11.csv');
  const plan3a = read('docs/medios/plan-fotos-dot-lote-2026-12-12.csv');
  const plan3b = read('docs/medios/plan-fotos-dot-lote-2026-12-12b.csv');
  const plan3 = [...plan3a, ...plan3b];
  const decidedOf = (plan: Record<string, string>[]) => plan.filter((r) => r.decision === 'agregar' || r.decision === 'reemplazar');
  const decided2 = decidedOf(plan2);
  const ids2 = new Set(decided2.map((r) => r.id_destino));
  // the night batches of 2026-12-11 win by id over the first plan (sentadilla-hack-smith's first photo was bad)
  // the pair plan of 2026-12-12 (#39 and #139, graded A after the review of the third batch) wins by id over the earlier plans
  const decided3 = decidedOf(plan3);
  const ids3 = new Set(decided3.map((r) => r.id_destino));
  const decided = [...decidedOf(plan1).filter((r) => !ids2.has(r.id_destino) && !ids3.has(r.id_destino)), ...decided2.filter((r) => !ids3.has(r.id_destino)), ...decided3];
  const plan = [...plan1, ...plan2, ...plan3a, ...plan3b];

  it('the night-batch plan holds the 23 A-graded pairs: 3 replacements (hack squat over the old Dot pair, front-kick, lateral raise) and 20 new', () => {
    expect(decided2).toHaveLength(46);
    expect(ids2.size).toBe(23);
    expect(decided2.filter((r) => r.decision === 'reemplazar').map((r) => r.id_destino).sort()).toEqual(['elevacion-lateral-con-mancuernas', 'patada-de-gluteo-en-cuatro', 'sentadilla-hack-smith', 'sentadilla-hack-smith', 'elevacion-lateral-con-mancuernas', 'patada-de-gluteo-en-cuatro'].sort());
    // the six B pairs (bearded model) and the C pair (#81) stay out
    // (#39 curl-predicador-unilateral-mancuerna and #139 jalon-triceps-cuerda came back as A in the plan of 2026-12-12, see below)
    // (#48 extension-muneca-barra came back as A in the retake plan 12b, see below)
    for (const out of ['extension-muneca-mancuerna', 'flexion-muneca-mancuerna', 'jalon-polea-unilateral', 'jalon-polea-cuerda', 'elevacion-sentada-disco']) {
      expect(plan2.filter((r) => r.archivo.startsWith(`${out}-`))).toEqual([]);
      expect(dotIds).not.toContain(out);
    }
    expect(dot['sentadilla-hack-smith']!.photos.replaces).toBe('dot');
    expect(dot['sentadilla-hack-smith']!.photos.start.output).toContain('-v2-');
    for (const id of ['patada-de-gluteo-en-cuatro', 'elevacion-lateral-con-mancuernas']) expect(dot[id]!.photos.replaces).toBe('higgsfield');
  });

  it('every decided photo of the plans is the source of exactly the pair the manifest holds (80 pairs: 75 new + 5 replacements over earlier pairs, plus the hack squat that replaced its first Dot pair)', () => {
    expect(decided).toHaveLength(160);
    expect(new Set(decided.map((r) => r.id_destino)).size).toBe(80);
    expect(dotIds.sort()).toEqual([...new Set(decided.map((r) => r.id_destino))].sort());
    for (const id of dotIds) {
      const rs = decided.filter((r) => r.id_destino === id);
      const p = dot[id]!.photos;
      expect(rs).toHaveLength(2);
      expect(new Set(rs.map((r) => r.decision))).toEqual(new Set([p.decision]));
      expect(new Set(rs.map((r) => r.orden))).toEqual(new Set([p.order]));
      const [startPhase] = p.order.split('>');
      expect([id, rs.find((r) => r.fase === startPhase)!.archivo]).toEqual([id, p.start.source_file]);
      expect([id, rs.find((r) => r.fase !== startPhase)!.archivo]).toEqual([id, p.end.source_file]);
      expect(rs.find((r) => r.fase === startPhase)!.sha256).toBe(p.start.source_sha256);
    }
    expect(dotIds.filter((id) => dot[id]!.photos.decision === 'reemplazar').sort()).toEqual(['cf-sw15-cable-curl', 'cf-sw15-concentration-curl', 'elevacion-lateral-con-mancuernas', 'extension-de-cadera-en-maquina', 'patada-de-gluteo-en-cuatro', 'sentadilla-hack-smith']);
  });

  it('the plan of 2026-12-12 holds the A-graded pairs (#39 one-arm preacher curl, #139 rope pushdown) and the retakes 12b (#5, #6, #48): new ids, 3:4, 960x1280, at most 170 KB, thumbnail focus at the top', () => {
    expect(decided3).toHaveLength(10);
    expect(decidedOf(plan3a)).toHaveLength(4);
    expect([...ids3].sort()).toEqual(['curl-predicador-unilateral-mancuerna', 'extension-muneca-barra', 'jalon-triceps-cuerda', 'press-declinado-mancuernas', 'press-inclinado-mancuernas']);
    for (const id of ids3) {
      const p = dot[id]!.photos;
      expect([id, p.decision]).toEqual([id, 'agregar']);
      for (const k of ['start', 'end'] as const) {
        expect([id, p[k].width, p[k].height]).toEqual([id, 960, 1280]);
        expect(p[k].bytes).toBeLessThanOrEqual(170 * 1024);
      }
      // #5 (decline press, lying down) is framed on the middle of the picture, the standing and seated ones on the head
      expect((p.thumb as unknown as { focus: { fy: number } }).focus.fy).toBeLessThanOrEqual(id === 'press-declinado-mancuernas' ? 0.5 : 0.2);
    }
  });

  it('the retakes of 2026-12-12 (#5 cropped to 966x1288 before converting, #6, #48) are the plan 12b pairs; the QA 74 v3 thumbnail (square crop of the approved -end photo, 256x256) replaced the lateral raise one (old v1 and v2 kept on disk)', () => {
    expect(plan3b.map((r) => r.id_destino).sort()).toEqual(['extension-muneca-barra', 'extension-muneca-barra', 'press-declinado-mancuernas', 'press-declinado-mancuernas', 'press-inclinado-mancuernas', 'press-inclinado-mancuernas']);
    for (const id of ['press-declinado-mancuernas', 'press-inclinado-mancuernas', 'extension-muneca-barra']) expect([id, dot[id]!.photos.decision, dot[id]!.photos.replaces]).toEqual([id, 'agregar', null]);
    const t = dot['elevacion-lateral-con-mancuernas']!.photos.thumb as unknown as Out & { replaces_file: string; source_sha256: string };
    expect(t.output).toBe('assets/exercises/dot-2026-12/elevacion-lateral-con-mancuernas-thumb-v3.webp');
    expect([t.width, t.height]).toEqual([256, 256]);
    // derived only from the approved -end photo (grey plain background), the v2 (gym with racks) stays on disk but is no longer used
    expect(t.output_sha256).toBe(sha256(t.output));
    expect(t.source_sha256).toBe(sha256('assets/exercises/dot-2026-12/elevacion-lateral-con-mancuernas-end.webp'));
    expect(t.replaces_file).toBe('assets/exercises/dot-2026-12/elevacion-lateral-con-mancuernas-thumb-v2.webp');
    expect(fs.existsSync(path.join(ROOT, 'assets/exercises/dot-2026-12/elevacion-lateral-con-mancuernas-thumb-v2.webp'))).toBe(true);
    expect(fs.readFileSync(path.join(ROOT, 'src/data/higgsfieldSelection.ts'), 'utf8')).toContain('elevacion-lateral-con-mancuernas-thumb-v3.webp');
    expect(t.source_sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(fs.existsSync(path.join(ROOT, t.replaces_file))).toBe(true);
    expect(SELECTION_POSES['elevacion-lateral-con-mancuernas']!.thumb).toBeDefined();
  });

  it('every photo of the night batches is 3:4, at most 1280 px and at most 170 KB, and its thumbnail keeps the head (focus at the top)', () => {
    for (const id of ids2) {
      const p = dot[id]!.photos;
      for (const k of ['start', 'end'] as const) {
        expect([id, p[k].width / p[k].height]).toEqual([id, 0.75]);
        expect(p[k].bytes).toBeLessThanOrEqual(170 * 1024);
      }
      // the lateral raise thumbnail is Dot's own 256x256 P-210 v2 (no crop, so no focus)
      if (id !== 'elevacion-lateral-con-mancuernas') expect((p.thumb as unknown as { focus: { fy: number } }).focus.fy).toBeLessThanOrEqual(0.2);
    }
  });

  it('the new ids are the normalised slug of the exercise without Dot\'s catalogue number (or the photo name for the night batches), and never one of the held-back (retener) photos', () => {
    for (const r of decided.filter((x) => x.decision === 'agregar')) expect(r.id_destino).toBe(r.id_nuevo);
    for (const id of dotIds) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    const kept = plan.filter((r) => r.decision === 'retener').map((r) => r.archivo);
    for (const id of dotIds) for (const k of ['start', 'end'] as const) expect(kept).not.toContain(dot[id]!.photos[k].source_file);
  });
});
