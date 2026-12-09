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

/** The same for the bold faces (600 and up), which are wider: «Carbohidratos» in Crear alimento broke with the regular figure (QA 55). */
export const BOLD_LOWER_EM = BODY_LOWER_EM * 1.08;

/** Average width of a character of running text (lowercase letters and spaces) in the body face, in em, with margin. */
export const TEXT_AVERAGE_EM = 0.48;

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

/**
 * Whether `text` fits on one line `width` dp wide at `size` (times the phone's `scale`): a placeholder cannot wrap, so a
 * long one is cut at «Muy grande» (QA encargo 54: «Nombre del ejercicio o músculo» in the exercise search). Counts every
 * character at TEXT_AVERAGE_EM (letters and the narrower spaces together).
 */
export function fitsOneLine(text: string, size: number, width: number, scale = 1, em = TEXT_AVERAGE_EM): boolean {
  const s = Number.isFinite(scale) && scale > 0 ? scale : 1;
  if (!(width > 0)) return true;
  return text.length * size * s * em <= width;
}
