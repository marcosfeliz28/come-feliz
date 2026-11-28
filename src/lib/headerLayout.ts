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
 * Refitted on 28 Nov 2026 for the premium V1 brand (25/25): «Atrás» is 30 + 39.6 × scale dp wide, «COME FELIZ» 125 × scale + 5, 8 dp apart.
 */
const FIT: Record<HeaderBrandPlace, { base: number; perScale: number }> = {
  edge: { base: 85, perScale: 150 },
  centered: { base: 121, perScale: 204 },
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

/*
 * Large-text caps of the zone-detail header (ChatGPT's `assets/ui/editorial-premium-v1/cabecera-grande.html`, 320 wide at 2.6):
 * the header grows and the content flows below it, but no word may be wider than the column, so the eyebrow «MOVIMIENTO / ZONA
 * CORPORAL» wraps only between words. React Native multiplies a font by the phone's font scale (up to `maxFontSizeMultiplier`);
 * these pure rules give that multiplier. Widths are per-em estimates measured on Plex Sans 700 capitals and Source Serif 4.
 */

/** Width of a capital letter of IBM Plex Sans 700 (tracking -0.025em included), in em: «MOVIMIENTO» is 6.11 em for 10 letters, with margin. */
export const SANS_CAPS_EM = 0.63;
/** Width of a lowercase letter of Source Serif 4 700 at -0.045em, in em («Entrenar» is 3.53 em for 8 letters), with margin. */
export const SERIF_LOWER_EM = 0.47;
/** Width of «COME FELIZ» in Source Serif 4 700 capitals, in em (4.9 measured on the proposal, with margin). */
export const BRAND_EM = 5.0;
/** The brand takes this much of the column at 320 wide in the proposal (215 of 276 px at 44 px). */
export const BRAND_SHARE = 0.8;

const finite = (n: number, fallback: number) => (Number.isFinite(n) ? n : fallback);

/**
 * The most the phone's font scale may enlarge a text so that a run of `em` width at `size` stays within `avail` dp:
 * never below 1 (text is never shrunk below its normal size) and never above `ceiling`.
 */
export function fitMultiplier(size: number, em: number, avail: number, ceiling = Infinity): number {
  const s = finite(size, 16);
  const room = finite(avail, Infinity);
  if (!(s > 0) || !(em > 0)) return 1;
  const fit = room / (em * s);
  return Math.max(1, Math.min(fit, ceiling));
}

/** The longest word of a text, in characters (the unit that must never be split). */
export function longestWord(text: string): number {
  return text
    .split(/\s+/)
    .reduce((m, w) => Math.max(m, w.length), 0);
}

/** `maxFontSizeMultiplier` of the brand in the large-text header: «COME FELIZ» uses at most BRAND_SHARE of the column. */
export function brandMultiplier(width: number, size: number, side = 20): number {
  return fitMultiplier(size, BRAND_EM, (finite(width, 320) - 2 * side) * BRAND_SHARE);
}

/** `maxFontSizeMultiplier` of the eyebrow: its longest word fits the column, so the line breaks only between words. */
export function eyebrowMultiplier(width: number, size: number, text: string, side = 22): number {
  // «MOVIMIENTO / ZONA CORPORAL»: the slash stays on the line of the word before it, as in the proposal (« /» is about 0.9 em).
  const slash = /\s\/\s/.test(text) ? 0.9 : 0;
  return fitMultiplier(size, longestWord(text) * SANS_CAPS_EM + slash, finite(width, 320) - 2 * side);
}

/** `maxFontSizeMultiplier` of a screen title: the proposal's 51 at most, and its longest word fits the column. */
export function titleMultiplier(width: number, size: number, text: string, side = 22, cap = 51): number {
  const byCap = Math.max(1, cap / (finite(size, 16) || 16));
  return fitMultiplier(size, longestWord(text) * SERIF_LOWER_EM, finite(width, 320) - 2 * side, byCap);
}
