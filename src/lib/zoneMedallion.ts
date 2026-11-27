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
  /**
   * Layout-only crop of the image inside the circle (the circle clips it): the image is `scale` times the circle, placed at
   * `left`/`top` as fractions of the circle's side. Never touches the image file.
   */
  crop?: MedallionCrop;
};

export type MedallionCrop = { scale: number; left: number; top: number };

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
  // Bíceps: ChatGPT's second framing (QA-MEDALLONES-320-390-2026-11-27.md, «Segundo encuadre de Bíceps»): right 18 / 14, top 17,
  // 96 / 78, the image at 150% x 150%, left -70% and top -28% inside the circle.
  biceps: { side: 'right', edge: [18, 14], top: 17, size: [96, 78], crop: { scale: 1.5, left: -0.7, top: -0.28 } },
  triceps: spot('right', 17, 106),
  forearms: spot('right', 17, 106),
  // preview.html: Oblicuos and Lumbares keep the default (right 18, top 17, 106; Oblicuos is on the right because on the left it covered the face,
  // REVISION-CUERPO-26-VISTAS.md); Cuádriceps sits on the left (left 18, top 8, 106).
  obliques: spot('right', 17, 106),
  lowerBack: spot('right', 17, 106),
  quads: spot('left', 8, 106),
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
