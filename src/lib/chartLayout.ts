/**
 * Day labels under the weekly weight chart: seven three-letter names share the chart's width, and at 320 dp «Sáb» and «Dom»
 * touch (audit of 29 Nov 2026). The label shrinks a little so neighbours keep a gap, never below 14. Pure, for tests.
 */

/** Largest and smallest size (dp) of a day label. */
export const DAY_LABEL_MAX = 16;
export const DAY_LABEL_MIN = 14;
/** Width of a three-letter name in em, with room for an accent and a gap of about half an em. */
export const DAY_LABEL_SLOT_EM = 2.3;

/**
 * Size of the axis text of the SVG charts: the caption role (`typeSize('caption')`) times the phone's own text size, capped at
 * the 1.5 of components/typography.tsx. SVG text does not get the phone's multiplier by itself. Pure, for tests.
 */
export function axisFontSize(caption: number, fontScale: number): number {
  const os = Number.isFinite(fontScale) ? Math.min(1.5, Math.max(1, fontScale)) : 1;
  return Math.round(caption * os);
}

/**
 * Size of a day label for a slot `slot` dp wide, at most `max` (the chart's axis size; DAY_LABEL_MAX by default). Unmeasured or
 * bad widths keep the largest size; it never shrinks below DAY_LABEL_MIN, or below `max` when the axis is smaller than that.
 */
export function dayLabelSize(slot: number, max: number = DAY_LABEL_MAX): number {
  if (!Number.isFinite(slot) || slot <= 0) return max;
  return Math.max(Math.min(DAY_LABEL_MIN, max), Math.min(max, Math.floor(slot / DAY_LABEL_SLOT_EM)));
}
