/**
 * Hoy layout rules from ChatGPT's spec `assets/ui/revision-editorial-2026-11-26/HOY-320-390-AGUA-MOVIMIENTO.md`.
 * Pure helpers so the rules can be tested without rendering.
 */

/** Below this window width (dp) «Agua» and «Movimiento» no longer fit side by side. */
export const HOY_STACK_WIDTH = 375;
/** Above this font scale the two cards go one under the other. */
export const HOY_STACK_FONT_SCALE = 1.15;

/** True when «Agua» and «Movimiento» must stack in one column: window narrower than 375, or font scale above 1.15. */
export function shouldStackHoyCards(width: number, fontScale: number): boolean {
  const w = Number.isFinite(width) ? width : Infinity;
  const f = Number.isFinite(fontScale) ? fontScale : 1;
  return w < HOY_STACK_WIDTH || f > HOY_STACK_FONT_SCALE;
}

/** The three labelled marks of the water scale: 0, half of the real goal, and the goal. */
export function waterScaleMarks(goalMl: number): [number, number, number] {
  const goal = Number.isFinite(goalMl) ? Math.max(0, goalMl) : 0;
  return [0, Math.round(goal / 2), goal];
}

/** Smallest size (dp) a «Balance nutricional» label may shrink to so a long word like «Carbohidratos» stays whole. */
export const BALANCE_LABEL_MIN_SIZE = 14;
/** Smallest space (dp) kept between two labels of the water scale. */
export const WATER_SCALE_GAP = 8;

/**
 * Size of a label that must not break inside a word: the requested size when its natural one-line width fits the column,
 * otherwise the size scaled down to fit (whole dp), never below `min`. Unmeasured or bad numbers keep the requested size.
 */
export function fitLabelSize(opts: { natural: number; available: number; size: number; min?: number }): number {
  const { natural, available, size } = opts;
  const min = Math.min(opts.min ?? BALANCE_LABEL_MIN_SIZE, size);
  if (!(natural > 0) || !(available > 0) || natural <= available) return size;
  return Math.max(min, Math.floor((size * available) / natural));
}

/** True when the balance card's 2 × 2 grid must become one column: enlarged text leaves no room for the longest word. */
export function shouldStackBalance(fontScale: number, textScale: number): boolean {
  const f = Number.isFinite(fontScale) ? fontScale : 1;
  const k = Number.isFinite(textScale) ? textScale : 1;
  return f * k > HOY_STACK_FONT_SCALE;
}

/**
 * Plan for the labels of the water scale (0, half, goal) inside a `box`-wide track, from their measured widths `w`.
 * The half label stays centered under its stroke and is shown only when it keeps `gap` from both end labels; otherwise only
 * 0 and the goal are labelled (the strokes stay). Nothing is shown before the sizes are known.
 */
export function waterScalePlan(box: number, w: [number, number, number], gap: number = WATER_SCALE_GAP): { ready: boolean; showHalf: boolean; halfLeft: number } {
  const ready = box > 0 && w.every((x) => x > 0);
  if (!ready) return { ready: false, showHalf: false, halfLeft: 0 };
  const halfLeft = box / 2 - w[1] / 2;
  const showHalf = halfLeft >= w[0] + gap && halfLeft + w[1] + gap <= box - w[2];
  return { ready, showHalf, halfLeft };
}

/**
 * Height (dp) of the row that holds the water scale numbers. The numbers are absolutely positioned, so the row does not grow
 * with them: it must be as tall as one line of the enlarged text (system font scale, which multiplies the line height), or the
 * «+250 ml» button below lands on top of them (Android, font scale 2.0, 29 Nov 2026). A scale below 1 never shrinks it.
 */
export function waterScaleRowHeight(lineHeight: number, fontScale: number): number {
  const l = Number.isFinite(lineHeight) && lineHeight > 0 ? lineHeight : 22;
  const f = Number.isFinite(fontScale) && fontScale > 1 ? fontScale : 1;
  return Math.ceil(l * f);
}

/** True when the three quick tiles of «Añadir comida» (scan, photo, voice) must go one under the other: enlarged system text. */
export function shouldStackQuickTiles(fontScale: number): boolean {
  const f = Number.isFinite(fontScale) ? fontScale : 1;
  return f > HOY_STACK_FONT_SCALE;
}

/**
 * True when the «Nutrición» meal tiles must go one under the other, each as a row with its whole label: the three side-by-side
 * tiles are too narrow for «Desayuno» / «Almuerzo» below 375 dp or with enlarged text (same rule as the Agua / Movimiento cards).
 */
export function shouldStackMeals(width: number, fontScale: number, textScale: number): boolean {
  return shouldStackHoyCards(width, fontScale) || shouldStackBalance(fontScale, textScale);
}

/**
 * True when the light «Hoy» header must stop laying its text over the photo: with enlarged system text (font scale above 1.15) the
 * title and «Tu día, a tu ritmo.» no longer fit in the photo's fixed height (Android, font scale 2.0, 29 Nov 2026). The text then
 * goes first in normal flow and the photo is a block under it, so the photo is pushed down and nothing overlaps.
 */
export function shouldStackHoyHero(fontScale: number): boolean {
  const f = Number.isFinite(fontScale) ? fontScale : 1;
  return f > HOY_STACK_FONT_SCALE;
}

/** Height (dp) of the photo block when the Hoy header is stacked: the photo keeps its look, the text takes what it needs. */
export const HOY_HERO_STACKED_PHOTO_HEIGHT = 220;

/** Key of the day micronutrients title: «de hoy» only on today; any other day uses the chosen day's own label. */
export function microsTitleKey(age: number): 'micros.dayTitle' | 'micros.dayTitleOn' {
  return age === 0 ? 'micros.dayTitle' : 'micros.dayTitleOn';
}
