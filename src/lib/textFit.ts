/**
 * A label that must never break inside a word (audit of 28 Nov 2026: «Carbohidrat/os» at 390). When the longest word of the
 * label is wider than its box, the font shrinks just enough for that word to fit; otherwise it stays as designed.
 * Pure so it can be tested without rendering.
 */
import { longestWord } from './headerLayout';

/**
 * Width of a lowercase letter of the body face in em, with margin. Measured on the web at 16 px (28 Nov 2026):
 * «Carbohidrato» regular 93 dp for 12 letters (0.48 em), «Carbohidrat» semibold 88 dp for 11 (0.50 em).
 */
export const BODY_LOWER_EM = 0.52;

/**
 * Font size so that the longest word of `text` fits `width` dp. `scale` is the phone's font scale, which multiplies the size
 * when it is drawn. Never bigger than `size`; with no measured width yet (0) it is `size`.
 */
export function fitWordSize(text: string, size: number, width: number, scale = 1, em = BODY_LOWER_EM): number {
  const letters = longestWord(text);
  const s = Number.isFinite(scale) && scale > 0 ? scale : 1;
  if (!(width > 0) || letters === 0) return size;
  return Math.min(size, width / (letters * em * s));
}
