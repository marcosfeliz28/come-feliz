/**
 * Tab bar spacing rules (audit A, 28 Nov 2026): at 320 «Progreso» and «Registrar» nearly touched. The bar now sizes each item
 * to its own label and keeps a real gap between item boxes. When large text would not fit, the label size comes down toward
 * a floor (never below 16) and, only as a last resort, the gap narrows to a minimum. Pure helpers so the rules can be tested.
 */

/** Smallest label size (dp): the approved size, never shrunk below it. */
export const TAB_LABEL_MIN_SIZE = 16;
/** Real space reserved between two item boxes. */
export const TAB_ITEM_GAP = 8;
/** Narrowest gap used when even the smallest label size leaves no room for the full gap. */
export const TAB_ITEM_MIN_GAP = 2;
/** Least space kept between the first and last item and the screen edge. */
export const TAB_BAR_EDGE = 6;
/** Touch target: an item is never narrower than this. */
export const TAB_ITEM_MIN_WIDTH = 48;

/** Largest system font scale the tab labels follow (`maxFontSizeMultiplier` of the label in EdTabBar). */
export const TAB_MAX_FONT_MULTIPLIER = 1.5;

/**
 * Smallest label size to set. The floor of 16 is on the size as drawn (size × the system's font scale, up to the cap): at font
 * scale 2.0 labels are drawn at 1.5 ×, so the size may come down to 11 (drawn 16.5) to keep the gap between items.
 */
export function tabLabelFloor(fontScale: number, floor: number = TAB_LABEL_MIN_SIZE): number {
  const m = Number.isFinite(fontScale) ? Math.min(Math.max(fontScale, 1), TAB_MAX_FONT_MULTIPLIER) : 1;
  return Math.ceil(floor / m);
}

/** Width of a letter of a tab label in em, with margin (measured: «Registrar» 3.9 em for 9 letters = 0.43). */
export const TAB_LETTER_EM = 0.5;

/** Width in em of a label that has not been measured yet, so the bar never starts (or stays) wider than the screen. */
export function estimateLabelEm(title: string): number {
  return Math.max(1, Array.from(title).length * TAB_LETTER_EM);
}

export type TabLayout = { size: number; gap: number; fits: boolean };

/** Width of each item at a label size: the label plus nothing, but never below the touch target. */
export function tabItemWidths(em: number[], size: number, minWidth = TAB_ITEM_MIN_WIDTH): number[] {
  return em.map((e) => Math.max(minWidth, Math.ceil(e * size) + 1));
}

/**
 * The label size and the gap for a bar. `em` is each label's width in em (measured width / the size it was drawn at);
 * `available` is the bar width minus its side padding. Largest size not above `requested` for which the items and the full
 * gap fit (`em` as drawn, i.e. including the system font scale; `fontScale` only lowers the floor, see `tabLabelFloor`); below `minSize` the gap narrows instead. With nothing measured yet it keeps the requested size.
 */
export function fitTabLayout(opts: { em: number[]; available: number; requested: number; minSize?: number; fontScale?: number; gap?: number; minGap?: number; minWidth?: number }): TabLayout {
  const { em, available, requested } = opts;
  const minSize = Math.min(opts.minSize ?? tabLabelFloor(opts.fontScale ?? 1), requested);
  const gap = opts.gap ?? TAB_ITEM_GAP;
  const minGap = opts.minGap ?? TAB_ITEM_MIN_GAP;
  const minWidth = opts.minWidth ?? TAB_ITEM_MIN_WIDTH;
  if (em.length === 0 || em.some((e) => !Number.isFinite(e) || e <= 0) || !Number.isFinite(available) || available <= 0) {
    return { size: requested, gap, fits: true };
  }
  const gaps = em.length - 1;
  const total = (size: number) => tabItemWidths(em, size, minWidth).reduce((a, b) => a + b, 0);
  for (let size = Math.floor(requested); size >= minSize; size--) {
    if (total(size) + gaps * gap <= available) return { size, gap, fits: true };
  }
  const room = gaps > 0 ? Math.floor((available - total(minSize)) / gaps) : gap;
  const tight = Math.max(minGap, Math.min(gap, room));
  return { size: minSize, gap: tight, fits: total(minSize) + gaps * tight <= available };
}
