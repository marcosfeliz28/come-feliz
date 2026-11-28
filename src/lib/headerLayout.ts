/**
 * Top bar «Atrás» + «COME FELIZ» at large text. ChatGPT's proposal `assets/ui/qa/sesion2-15909ba/PROPUESTA-CABECERA-200.html`:
 * when the scaled text no longer fits on one line the bar becomes two rows, «Atrás» on top and the brand below.
 * Pure rule so it can be tested without rendering; QA in `assets/ui/qa/cabecera-escala-2026-11-28/`.
 */

/** Where the brand sits in the one-row bar: next to «Atrás» at the edge, or centered on the bar (zone detail). */
export type HeaderBrandPlace = 'edge' | 'centered';

/**
 * Width (dp) the one-row bar needs, as `base + perScale × scale`, fitted to the measured widths of the four headers
 * (back link, brand, side margins and the gap between them). Centered needs more: the brand has to clear «Atrás» on both sides.
 */
const FIT: Record<HeaderBrandPlace, { base: number; perScale: number }> = {
  edge: { base: 85, perScale: 150 },
  centered: { base: 110, perScale: 195 },
};

/**
 * True when the bar goes to two rows. `scale` is the effective text scale: the app's text size setting (up to 1.3) times the
 * phone's own font scale (about 2.0 on Android). At 1 or below it is never true, so the bar is exactly as it always was.
 */
export function shouldStackHeader(width: number, scale: number, brand: HeaderBrandPlace = 'edge'): boolean {
  const w = Number.isFinite(width) ? width : Infinity;
  const s = Number.isFinite(scale) ? scale : 1;
  if (!(s > 1)) return false;
  const fit = FIT[brand];
  return w < fit.base + fit.perScale * s;
}
