import type { Sex } from './types';

/*
 * Estimated body fat from tape measurements (improvement 6 of the 20), with the U.S. Navy formula (Hodgdon and
 * Beckett, 1984), in centimetres. An ESTIMATE with an error of several points: the screen says so, never shows
 * decimals, and doesn't judge the result. Men: waist and neck. Women: waist, hip and neck.
 */

export type BodyFatInput = { sex: Sex; heightCm: number; waistCm: number; neckCm: number; hipCm?: number | null };

const ok = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;

/** Whole percentage, or null when a measure is missing or the numbers can't be right. */
export function navyBodyFat(i: BodyFatInput): number | null {
  if (!ok(i.heightCm, 120, 230) || !ok(i.waistCm, 40, 200) || !ok(i.neckCm, 20, 70)) return null;
  let pct: number;
  if (i.sex === 'male') {
    if (i.waistCm - i.neckCm <= 0) return null;
    pct = 495 / (1.0324 - 0.19077 * Math.log10(i.waistCm - i.neckCm) + 0.15456 * Math.log10(i.heightCm)) - 450;
  } else {
    if (!ok(i.hipCm, 50, 200) || i.waistCm + i.hipCm - i.neckCm <= 0) return null;
    pct = 495 / (1.29579 - 0.35004 * Math.log10(i.waistCm + i.hipCm - i.neckCm) + 0.221 * Math.log10(i.heightCm)) - 450;
  }
  if (!Number.isFinite(pct) || pct < 3 || pct > 60) return null;
  return Math.round(pct);
}

/**
 * The estimate from the person's latest tape measures (rows of the measurements table: one per kind and day).
 * `pct` is null when a measure is missing or the numbers can't be right; `missing` says what to add.
 */
export function bodyFatFromRows(
  sex: Sex,
  heightCm: number,
  rows: readonly { date: string; kind: string; cm: number }[],
): { pct: number | null; missing: ('waist' | 'neck' | 'hip')[] } {
  const latest: Partial<Record<'waist' | 'neck' | 'hip', { date: string; cm: number }>> = {};
  for (const r of rows) {
    if (r.kind !== 'waist' && r.kind !== 'neck' && r.kind !== 'hip') continue;
    const kept = latest[r.kind];
    if (!kept || r.date > kept.date) latest[r.kind] = { date: r.date, cm: r.cm };
  }
  const waistCm = latest.waist?.cm ?? null;
  const neckCm = latest.neck?.cm ?? null;
  const hipCm = latest.hip?.cm ?? null;
  const missing = missingForBodyFat(sex, { waist: waistCm, neck: neckCm, hip: hipCm });
  const pct = waistCm === null || neckCm === null ? null : navyBodyFat({ sex, heightCm, waistCm, neckCm, hipCm });
  return { pct, missing };
}

/** Which measures are still missing for the estimate (to tell the person what to add). */
export function missingForBodyFat(sex: Sex, have: { waist?: number | null; neck?: number | null; hip?: number | null }): ('waist' | 'neck' | 'hip')[] {
  const out: ('waist' | 'neck' | 'hip')[] = [];
  if (!have.waist) out.push('waist');
  if (!have.neck) out.push('neck');
  if (sex === 'female' && !have.hip) out.push('hip');
  return out;
}
