/**
 * Narrow-width rules of the Coach tab (audit of 28 Nov 2026, `assets/ui/qa/auditoria-servicios-2026-11-28/`): a capitals
 * label may break between words but never inside one, so a card that puts its text beside an image stacks the image above
 * when the longest word no longer fits the text column. Same idea as `headerLayout.ts` (which sizes the eyebrow by its
 * longest word); pure so it can be tested without rendering.
 */
import { longestWord } from './headerLayout';

/** Width of a capital letter of the body face in em, with margin (measured «TRANSFORMACIÓN»: 14 letters). */
export const CAPS_EM = 0.72;

const finite = (n: number, fallback: number) => (Number.isFinite(n) ? n : fallback);

/** Width (dp) of the longest word of `text` set in capitals at `size` with `tracking` dp between letters, at text `scale`. */
export function capsWordWidth(text: string, size: number, tracking: number, scale = 1): number {
  const word = longestWord(text);
  const s = Math.max(1, finite(scale, 1));
  return word * (CAPS_EM * size + tracking) * s;
}

/** True when the longest word of every capitals label would not fit `column`: the image must go above the text. */
export function shouldStackCard(column: number, labels: { text: string; size: number; tracking: number }[], scale = 1): boolean {
  const room = finite(column, Infinity);
  return labels.some((l) => capsWordWidth(l.text, l.size, l.tracking, scale) > room);
}

/** Width left for the text of a row card `[padding | image | gap | text | padding]` inside a screen with side `margin`. */
export function cardTextColumn(width: number, margin: number, padding: number, imageWidth: number, gap: number, extra = 0): number {
  return finite(width, 320) - 2 * margin - 2 * padding - imageWidth - gap - extra;
}

/** «Ver servicios» block before it is measured: hairline 1 + vertical padding 2 × 12 + button min height 54. */
export const SERVICES_BUTTON_FALLBACK_HEIGHT = 79;
/** Clear space between the last row of Coach and the fixed «Ver servicios» block. */
export const SERVICES_BUTTON_GAP = 24;

/**
 * Bottom padding of the Coach scroll content (real-device QA, ZTE: «Enviar chequeo» sat glued to «Ver servicios»): at least
 * the measured height of the fixed block (it grows with large text) plus a gap, never less than the screen's usual `base`.
 */
export function coachScrollBottomInset(buttonHeight: number | null | undefined, base = 32, gap = SERVICES_BUTTON_GAP): number {
  const h = typeof buttonHeight === 'number' && Number.isFinite(buttonHeight) && buttonHeight > 0 ? buttonHeight : SERVICES_BUTTON_FALLBACK_HEIGHT;
  return Math.max(base, Math.ceil(Math.max(h, SERVICES_BUTTON_FALLBACK_HEIGHT)) + gap);
}
