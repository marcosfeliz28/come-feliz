import { SELECTION_POSES } from '../../data/higgsfieldSelection';
import { SW15_APPROVED_CATALOG_POSES } from '../../data/sw15ApprovedCatalogPoses';
import { exerciseThumb } from '../exerciseThumb';
import { ownExercise } from '../ownExercises';
import { sw15ApprovedPoses, sw15ExerciseId, sw15ExercisePoses } from '../sw15ExerciseDetail';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins in the test only */
const fs = require('node:fs') as {
  readFileSync(path: string, encoding: 'utf8'): string;
  readFileSync(path: string): { length: number; subarray(start: number, end: number): { toString(encoding: 'ascii'): string } };
  statSync(path: string): { size: number };
};
const path = require('node:path') as { join(...parts: string[]): string };
/* eslint-enable @typescript-eslint/no-require-imports */

const approved = [
  "cf-sw15-band-pull-apart",
  "cf-sw15-banded-fire-hydrant",
  "cf-sw15-banded-lateral-walk",
  "cf-sw15-banded-standing-curl",
  "cf-sw15-banded-standing-hip-abduction",
  "cf-sw15-barbell-rear-delt-row",
  "cf-sw15-bench-dips",
  "cf-sw15-cable-curl",
  "cf-sw15-cable-lateral-raise",
  "cf-sw15-cable-pallof-press",
  "cf-sw15-cable-tricep-kickback",
  "cf-sw15-chest-supported-db-row",
  "cf-sw15-concentration-curl",
  "cf-sw15-dumbbell-calf-raise",
  "cf-sw15-front-squat",
  "cf-sw15-hack-squat",
  "cf-sw15-leg-curl",
  "cf-sw15-machine-calf-raise",
  "cf-sw15-one-arm-lat-pulldown",
  "cf-sw15-plate-loaded-lateral-raise",
  "cf-sw15-reverse-nordic-curl",
  "cf-sw15-seated-dumbbell-lateral-raise",
  "cf-sw15-seated-single-leg-dumbbell-calf-raise",
  "cf-sw15-side-lying-hip-abduction",
  "cf-sw15-side-lying-lateral-raise",
  "cf-sw15-single-leg-calf-raise",
  "cf-sw15-smith-machine-calf-raise",
  "cf-sw15-step-ups"
] as const;

const held = ['dumbbell-side-bend', 'face-pull', 'reverse-crunches', 'straight-arm-pulldown', 'hack-squat-calf-raise'];

describe('the exact editorially approved SW-15 catalog pairs', () => {
  it('keeps the allowlist exact and preserves the three pre-existing editorial pairs', () => {
    expect(Object.keys(SW15_APPROVED_CATALOG_POSES).sort()).toEqual([...approved].sort());
    for (const id of ['squat', 'peso-muerto-rumano-con-mancuernas', 'peso-muerto-con-barra']) {
      expect(sw15ApprovedPoses(id)).not.toBeNull();
    }
    for (const suffix of held) {
      const id = `cf-sw15-${suffix}`;
      expect(sw15ApprovedPoses(id)).toBeNull();
      expect(exerciseThumb(id)).toBeUndefined();
      expect(ownExercise(id)).toBeUndefined();
    }
  });

  it.each(approved)('%s resolves exact detail and a separate thumbnail with bilingual phase alternatives', (id) => {
    expect(sw15ExerciseId(id)).toBe(id);
    const pair = SW15_APPROVED_CATALOG_POSES[id]!;
    expect(pair).toEqual(expect.objectContaining({
      start: expect.objectContaining({ source: expect.anything(), aspectRatio: 1.5 }),
      end: expect.objectContaining({ source: expect.anything(), aspectRatio: 1.5 }),
      thumb: expect.anything(),
    }));
    const dot = SELECTION_POSES[id]; // a Dot pair of Dec 2026 wins by id; this pair stays as the fallback
    if (dot) {
      expect([sw15ExercisePoses(id)!.start.source, sw15ExercisePoses(id)!.end.source]).toEqual([dot.start.source, dot.end.source]);
      expect(exerciseThumb(id)).toBe(dot.thumb);
    } else {
      expect(sw15ExercisePoses(id)).toBe(pair);
      expect(exerciseThumb(id)).toBe(pair.thumb);
    }
    for (const lang of ['es', 'en'] as const) {
      expect(pair.start.alt[lang].length).toBeGreaterThan(20);
      expect(pair.end.alt[lang].length).toBeGreaterThan(20);
      expect(pair.start.alt[lang]).not.toBe(pair.end.alt[lang]);
    }
  });

  it('declares static React Native requires, one exact start/end and thumbnail per ID, and uses smaller catalogue assets', () => {
    const root = process.cwd();
    const registry = fs.readFileSync(path.join(root, 'src/data/sw15ApprovedCatalogPoses.ts'), 'utf8');
    expect(registry.match(/require\(/g)).toHaveLength(84);
    for (const id of approved) {
      for (const phase of ['start', 'end', 'thumb']) {
        const relative = `assets/exercises/sw15-approved/${id}-${phase}.webp`;
        expect(registry).toContain(`require('../../${relative}')`);
        const asset = fs.readFileSync(path.join(root, relative));
        expect(asset.subarray(8, 12).toString('ascii')).toBe('WEBP');
        if (phase === 'thumb') {
          const full = fs.statSync(path.join(root, `assets/exercises/sw15-approved/${id}-start.webp`));
          expect(asset.length).toBeLessThan(full.size / 2);
        }
      }
    }
  });
});
