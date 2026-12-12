/// <reference types="jest" />
/*
 * The exercise sheets added for Dot's photo set (the 50 AGREGAR rows of docs/REVISION-FASE1-FOTOS-2026-12-10.md, plus the 20 sheets of the A-graded night batches of 2026-12-11; RETENER, REEMPLAZAR and
 * REHACER rows have no new sheet). They live in src/data/own-exercises-extra.json (the 88 of own-exercises.json stay untouched), with the
 * same schema and the same checks (parseOwnExercises), and use as id the `id_destino` of the `agregar` rows of the approved photo plan (docs/medios/plan-fotos-dot-2026-12-10.csv on the photo-integration
 * branch, written by scripts/exercise-photos/plan.mjs; list in fixtures/dotSheetIds.json): the slug of Dot's photo name without the catalog number. Besides the
 * schema fields they carry `tambien_participa` / `tambien_participa_en` (helper muscles, stored for the later body map; not part of
 * `musculos`, so no zone lists a sheet for a muscle it only helps) and, where a lift is risky, `seguridad` (also the last step).
 * Marcos still reviews the technique.
 */
import library from '../../data/own-exercises.json';
import extra from '../../data/own-exercises-extra.json';
import { CHALLENGE_EQUIVALENTS, ownExercise, parseOwnExercises, PER_SIDE_EXERCISES } from '../ownExercises';
import { EXERCISES } from '../guideExample';
import { worksMuscle } from '../muscles';
import dotSheetIds from './fixtures/dotSheetIds.json';
import dotSheetIdsLotes from './fixtures/dotSheetIdsLotes.json';
import dotSheetIdsDot1212 from './fixtures/dotSheetIdsDot1212.json';

// 50 sheets of the first photo plan (2026-12-10) + 20 of the A-graded night batches (docs/medios/plan-fotos-dot-lotes-2026-12-11.csv)
const DOT_SHEET_IDS: readonly string[] = [...dotSheetIds, ...dotSheetIdsLotes, ...dotSheetIdsDot1212];
const DOT_SHEET_SET: ReadonlySet<string> = new Set(DOT_SHEET_IDS);

type Sheet = Record<string, unknown> & { id: string; tambien_participa?: string[]; tambien_participa_en?: string[]; seguridad?: string; seguridad_en?: string };
const earlier = library as unknown as Sheet[];
const sheets = extra as unknown as Sheet[];
const { exercises, rejected } = parseOwnExercises(sheets);

/** The promises and medical words the rest of the app avoids (noMedicalClaims.test.ts), plus injury and doctor words. */
const FORBIDDEN = /garantiz|guarantee|(?<![\p{L}])cur(?:a|as|an|ar|ación)(?![\p{L}])|(?<![\p{L}])cure[sd]?(?![\p{L}])|diagn[oó]stic|diagnos|tratamiento|treatment|terapia|therapy|rehabilit|lesi[oó]n|injur|m[eé]dic|doctor|physician|medical|sin riesgo|risk[- ]free|100\s?%/iu;

describe('exercise sheets for Dot photos', () => {
  it('leaves the base library at its 88 sheets, with none of these', () => {
    expect(earlier).toHaveLength(88);
    expect(earlier.filter((s) => DOT_SHEET_SET.has(s.id))).toEqual([]);
  });

  it('every sheet passes the library checks (schema, limits, zones, equipment, levels)', () => {
    expect(rejected).toEqual([]);
    expect(exercises).toHaveLength(sheets.length);
  });

  it('uses only ids of the photo plan, once each, and repeats none of the earlier library or the challenge', () => {
    const ids = sheets.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(DOT_SHEET_IDS).toContain(id);
    const taken = new Set<string>([...earlier.map((s) => s.id), ...EXERCISES.map((e) => e.id), ...Object.keys(CHALLENGE_EQUIVALENTS)]);
    for (const id of ids) expect([id, taken.has(id)]).toEqual([id, false]);
  });

  it('reaches the app catalog', () => {
    for (const s of sheets) expect(ownExercise(s.id)?.id).toBe(s.id);
  });

  it('has Spanish and English in step: same counts, 3 to 5 steps, 2 to 3 mistakes, names and texts that differ', () => {
    for (const e of exercises) {
      expect(e.name.en).not.toBe(e.name.es);
      expect(e.en.steps).toHaveLength(e.steps.length);
      expect(e.en.mistakes).toHaveLength(e.mistakes.length);
      expect(e.en.muscles).toHaveLength(e.muscles.length);
      expect(e.steps.length).toBeGreaterThanOrEqual(3);
      expect(e.steps.length).toBeLessThanOrEqual(5);
      expect(e.mistakes.length).toBeGreaterThanOrEqual(2);
      expect(e.mistakes.length).toBeLessThanOrEqual(3);
      expect(e.en.steps).not.toEqual(e.steps);
      expect(e.en.mistakes).not.toEqual(e.mistakes);
      expect(e.suggested).toBeTruthy();
      expect(Boolean(e.en.suggested)).toBe(Boolean(e.suggested));
    }
    for (const s of sheets) {
      expect(Array.isArray(s.tambien_participa)).toBe(true); // may be empty (leg extension: the map assigns no helper muscle)
      expect(s.tambien_participa_en).toHaveLength(s.tambien_participa!.length);
      expect(Boolean(s.seguridad_en)).toBe(Boolean(s.seguridad));
      for (const t of [...s.tambien_participa!, ...s.tambien_participa_en!]) expect(t.trim()).not.toBe('');
    }
  });

  it('keeps helper muscles out of `musculos`: no zone lists a sheet for a muscle it only helps', () => {
    for (const e of exercises) {
      expect(e.muscles.join(' ')).not.toMatch(/participa|estabiliz|agarre/i);
      expect(e.en.muscles.join(' ')).not.toMatch(/involved|stabiliz|grip/i);
    }
  });

  it("follows Dot's map for the two muscle calls it makes: reverse curls count for the forearms, the cross-bench dumbbell pullover for neither chest nor lats by default", () => {
    for (const id of ['curl-inverso-barra', 'curl-inverso-polea', 'curl-predicador-inverso-barra', 'curl-predicador-inverso-polea']) {
      expect([id, worksMuscle({ muscles: exercises.find((e) => e.id === id)!.muscles }, 'forearms')]).toEqual([id, true]);
    }
    const pullover = exercises.find((e) => e.id === 'pullover-transversal-mancuerna')!;
    expect(worksMuscle(pullover, 'pectorals')).toBe(false);
    expect(worksMuscle(pullover, 'lats')).toBe(false);
  });

  it('counts the sets per side wherever the suggestion says «por lado» (in English «per side»)', () => {
    for (const e of exercises) {
      expect(/por lado/i.test(e.suggested ?? '')).toBe(/per side/i.test(e.en.suggested ?? ''));
      if (/por lado/i.test(e.suggested ?? '')) expect(PER_SIDE_EXERCISES.has(e.id)).toBe(true);
    }
  });

  it('says no medical word and promises nothing, in either language', () => {
    for (const s of sheets) expect([s.id, FORBIDDEN.test(JSON.stringify(Object.values(s)))]).toEqual([s.id, false]);
  });

  it('words every safety cue as «ve con calma / usa un peso que controles», and shows it as the last step', () => {
    for (const s of sheets.filter((x) => x.seguridad)) {
      expect(s.seguridad!.length).toBeLessThanOrEqual(300);
      expect(s.seguridad_en!.length).toBeLessThanOrEqual(300);
      expect(s.seguridad).toMatch(/calma|controle|cómod|recto|seguros|vacía|sin peso/i);
      const e = exercises.find((x) => x.id === s.id)!;
      expect(e.steps[e.steps.length - 1]).toBe(s.seguridad);
      expect(e.en.steps[e.en.steps.length - 1]).toBe(s.seguridad_en);
    }
  });
});

describe('exercise sheets for Dot photos: the whole plan', () => {
  it('has one sheet for each of the 50 AGREGAR ids of the first photo plan and the 20 of the night batches, and a safety cue on at least ten', () => {
    expect(dotSheetIds).toHaveLength(50);
    expect(dotSheetIdsLotes).toHaveLength(20);
    expect(dotSheetIdsDot1212).toHaveLength(2);
    expect(DOT_SHEET_IDS).toHaveLength(72);
    expect(sheets.map((s) => s.id).sort()).toEqual([...DOT_SHEET_IDS].sort());
    expect(sheets.filter((s) => s.seguridad).length).toBeGreaterThanOrEqual(10);
  });

  it('registers the per-side sheets of the night batches in PER_SIDE_EXERCISES', () => {
    for (const id of ['patada-gluteo-polea', 'aduccion-polea', 'abduccion-polea', 'apertura-posterior-unilateral-polea', 'elevacion-frontal-polea-unilateral', 'curl-predicador-unilateral-mancuerna']) expect([id, PER_SIDE_EXERCISES.has(id)]).toEqual([id, true]);
  });
});
