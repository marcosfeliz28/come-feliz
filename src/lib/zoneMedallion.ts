import type { DetailZone } from './trainingZones';

/*
 * Where the anatomy medallion sits on a zone's hero photo (ChatGPT's QA, QA-MEDALLONES-CINCO-ZONAS.md, and the editable
 * positions of tipo-nav-v2/preview.html). Measured in design pixels at 390 px wide, `top` from the top of the photo; at
 * 320 px the diameter is capped at 92 and the side margin is 16, and in between both are interpolated. Pure.
 */
export type MedallionSpot = {
  side: 'left' | 'right';
  /** Distance to the side, at 390 and at 320 px of width. */
  edge: readonly [at390: number, at320: number];
  /** Distance from the top of the photo at 390 px; it scales with the photo below 390. */
  top: number;
  /** Diameter at 390 and at 320 px of width. */
  size: readonly [at390: number, at320: number];
};

const spot = (side: 'left' | 'right', top: number, size: number): MedallionSpot => ({ side, edge: [18, 16], top, size: [size, Math.min(size, 92)] });

export const MEDALLION_SPOTS: Readonly<Record<DetailZone, MedallionSpot>> = {
  // Pectorales and Isquiotibiales: ChatGPT's QA-MEDALLONES-320-390-2026-11-27.md (clear of the leg and of the nose at 320 px).
  pectorals: { side: 'left', edge: [18, 16], top: 8, size: [115, 96] },
  glutes: spot('left', 8, 106),
  hamstrings: { side: 'right', edge: [18, 14], top: 8, size: [92, 78] },
  calves: spot('right', 8, 106),
  lats: spot('right', 17, 106),
  abs: spot('left', 8, 106),
  // preview.html: the default (right 18, top 17, 106) for these three; Deltoides moved down to clear the dumbbell (top 145, 96).
  deltoids: spot('right', 145, 96),
  // Bíceps: ChatGPT paused the smaller size (the muscle reads too small); it keeps the preview.html default for now.
  biceps: spot('right', 17, 106),
  triceps: spot('right', 17, 106),
  forearms: spot('right', 17, 106),
};

export const MEDALLION_NARROW = 320;
export const MEDALLION_WIDE = 390;

/** The medallion's box for a column width: interpolated between the 320 and the 390 values, clamped outside. */
export function medallionBox(zone: DetailZone, column: number): { side: 'left' | 'right'; edge: number; top: number; size: number } {
  const s = MEDALLION_SPOTS[zone];
  const t = Math.min(1, Math.max(0, (column - MEDALLION_NARROW) / (MEDALLION_WIDE - MEDALLION_NARROW)));
  const mix = (v: readonly [number, number]) => Math.round(v[1] + (v[0] - v[1]) * t);
  // The photo grows with the column, so the top keeps its place on it up to 390 and stays put beyond.
  const scale = Math.min(column, MEDALLION_WIDE) / MEDALLION_WIDE;
  return { side: s.side, edge: mix(s.edge), top: Math.round(s.top * scale), size: mix(s.size) };
}
