/// <reference types="jest" />
/*
 * Entrenar V2.1 (Espalda): the eight approved photos map by id, the files exist, and Superman (exercises.json, lumbar emphasis)
 * is never listed as a Dorsales (lats) exercise.
 */
import { ESPALDA_V21_IDS, ESPALDA_V21_THUMBS } from '../../data/espaldaV21Thumbs';
import { SW15_APPROVED_CATALOG_POSES } from '../../data/sw15ApprovedCatalogPoses';
import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { ownExercises } from '../ownExercises';
import { exercisesForDetail, exercisesForZone } from '../trainingZones';
import dotSheetIds from './fixtures/dotSheetIds.json';
import dotSheetIdsLotes from './fixtures/dotSheetIdsLotes.json';
import dotSheetIdsDot1212 from './fixtures/dotSheetIdsDot1212.json';

const DOT_SHEET_SET = new Set<string>([...dotSheetIds, ...dotSheetIdsLotes, ...dotSheetIdsDot1212]);

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const fs = require('node:fs') as { existsSync(p: string): boolean; readFileSync(p: string): unknown };
const crypto = require('node:crypto') as { createHash(a: string): { update(b: unknown): { digest(f: string): string } } };
/* eslint-enable @typescript-eslint/no-require-imports */

const EXPECTED = ['superman', 'remo-a-una-mano', 'remo-inclinado-con-mancuernas', 'levantamiento-en-w', 'jalon-al-pecho-en-maquina', 'remo-en-maquina-con-apoyo', 'remo-con-barra', 'dominada-asistida', 'apertura-posterior-con-mancuernas', 'apertura-posterior-en-maquina', 'rodar-barra-desde-rodillas'];
const SHA: Record<string, string> = {
  'superman': 'e6f138714018',
  'remo-a-una-mano': '8a5252f43f7c',
  'remo-inclinado-con-mancuernas': '9f5366279d17',
  'levantamiento-en-w': '6f795e7392e9',
  'jalon-al-pecho-en-maquina': '68d725f42dda',
  'remo-en-maquina-con-apoyo': '7a345ec1df1e',
  'remo-con-barra': '057d2a20bce0',
  'dominada-asistida': '46edd13c0eaa',
  'apertura-posterior-con-mancuernas': 'e1205f875444',
  'apertura-posterior-en-maquina': '048d27ac4ed2',
  'rodar-barra-desde-rodillas': 'f883933a1f86',
};

describe('Espalda V2.1 photos', () => {
  it('maps exactly the eleven approved ids', () => {
    expect([...ESPALDA_V21_IDS].sort()).toEqual([...EXPECTED].sort());
    for (const id of ESPALDA_V21_IDS) expect(ESPALDA_V21_THUMBS[id]).toBeDefined();
  });

  it('every mapped file exists with the manifest bytes (SHA-256 prefix) and no PNG is bundled', () => {
    for (const id of EXPECTED) {
      const file = `assets/own-exercises/thumbs/${id}-v2_1.webp`;
      expect(fs.existsSync(file)).toBe(true);
      expect(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').startsWith(SHA[id]!)).toBe(true);
      expect(fs.existsSync(`assets/own-exercises/thumbs/${id}-v2_1.png`)).toBe(false);
    }
  });

  it('every mapped id except superman is an own Dorsales exercise; superman is never listed under lats', () => {
    const lats = exercisesForDetail(ownExercises(), 'lats').map((e) => e.id);
    expect(lats).not.toContain('superman');
    for (const id of EXPECTED.filter((x) => x !== 'superman')) expect(lats).toContain(id);
  });

  it('the direct Espalda list (exercisesForZone back) has ten V2.1-photo ids plus the two approved SW-15 pairs, every row with an approved photo, and never lists superman', () => {
    const ids = exercisesForZone(ownExercises(), 'back').map((e) => e.id).filter((id) => !DOT_SHEET_SET.has(id));
    expect(ids).toHaveLength(12);
    expect(ids).not.toContain('superman');
    const v21 = ids.filter((id) => ESPALDA_V21_THUMBS[id]);
    expect(v21).toHaveLength(10);
    // The rest are only SW-15 pairs approved in docs/REVISION-PARES-SW15-2026-12-06.md, shown with their own dedicated thumbnail.
    expect(ids.filter((id) => !ESPALDA_V21_THUMBS[id]).sort()).toEqual(['cf-sw15-chest-supported-db-row', 'cf-sw15-one-arm-lat-pulldown']);
    for (const id of ids) expect(ESPALDA_V21_THUMBS[id] ?? SW15_APPROVED_CATALOG_POSES[id]?.thumb).toBeDefined();
  });

  it('has an accessible pose description in both languages for each id', () => {
    for (const id of EXPECTED) {
      expect((es.editorial.backPose as Record<string, string>)[id]).toBeTruthy();
      expect((en.editorial.backPose as Record<string, string>)[id]).toBeTruthy();
    }
  });
});
