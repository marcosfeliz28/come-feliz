/**
 * Logic of Hoy «Tu día, de un vistazo» (ChatGPT's module `assets/ui/editorial-premium-v1/hoy-dia/`, approved by Marcos,
 * sala entry 948d89c). Pure helpers so the states and layout rules can be tested without rendering. The calculations are the
 * ones `DaySummaryCard` already had (remaining = goal - eaten, percent = value / goal, «Sin números» ring = meals / 4).
 */
import { HOY_STACK_FONT_SCALE, HOY_STACK_WIDTH } from './hoyLayout';

/** data: calories and macros · empty: nothing logged (not a zero record) · words: «Sin números» · wordsEmpty: «Sin números», nothing logged. */
export type TuDiaState = 'data' | 'empty' | 'words' | 'wordsEmpty';

export function tuDiaState(opts: { empty: boolean; hideNumbers: boolean }): TuDiaState {
  if (opts.hideNumbers) return opts.empty ? 'wordsEmpty' : 'words';
  return opts.empty ? 'empty' : 'data';
}

/** Meals that fill the «Sin números» ring. */
export const MEALS_FOR_FULL_RING = 4;

const finite = (n: number) => (Number.isFinite(n) ? n : 0);
const clamp01 = (n: number) => Math.min(1, Math.max(0, finite(n)));

/** Share of the ring that is drawn, 0 to 1: calories / goal (capped at 100 %), meals / 4 in «Sin números», nothing when empty. */
export function ringProgress(state: TuDiaState, input: { kcal: number; goalKcal: number; mealsLogged: number }): number {
  switch (state) {
    case 'data':
      return input.goalKcal > 0 ? clamp01(input.kcal / input.goalKcal) : 0;
    case 'words':
      return clamp01(input.mealsLogged / MEALS_FOR_FULL_RING);
    default:
      return 0;
  }
}

/** What is left of the goal, or how far above it (neutral words, never red). Zero left counts as «left». */
export function remainingOf(goalKcal: number, kcal: number): { kind: 'left' | 'above'; amount: number } {
  // From the rounded numbers on screen, so consumed + remaining = goal as shown (1234.5 eaten of 2000: 1235 + 765,
  // not 1235 + 766).
  const remaining = Math.round(finite(goalKcal)) - Math.round(finite(kcal));
  return remaining >= 0 ? { kind: 'left', amount: remaining } : { kind: 'above', amount: -remaining };
}

/** Percent of a goal reached (not capped: the text says when it is over). */
export function percentOf(value: number, goal: number): number {
  return goal > 0 ? Math.round((finite(value) / goal) * 100) : 0;
}

/** Share of a macro bar or ring to draw, 0 to 1. */
export function shareOf(value: number, goal: number): number {
  return goal > 0 ? clamp01(value / goal) : 0;
}

export type TuDiaLayout = {
  /** 320 wide phones: ring on its own row, goal and what is left side by side under it. */
  compact: boolean;
  /** Enlarged text: ring, goal and what is left one under the other. */
  large: boolean;
  /** Ring under the title and the copy under the ring (either of the two above). */
  stacked: boolean;
};

/**
 * Layout rule. The design's CSS only has a `compact` and a `large` switch (URL parameters), so the thresholds are those of the
 * rest of Hoy (`hoyLayout.ts`): narrower than 375 dp is compact, a text scale above 1.15 is large.
 */
export function tuDiaLayout(width: number, textScale: number): TuDiaLayout {
  const w = Number.isFinite(width) ? width : Infinity;
  const s = Number.isFinite(textScale) ? textScale : 1;
  const compact = w < HOY_STACK_WIDTH;
  const large = s > HOY_STACK_FONT_SCALE;
  return { compact, large, stacked: compact || large };
}

/** Size of the ring: 148 at normal text, growing with the text up to 1.3 so the number and its words still fit inside. */
export const TUDIA_RING = 148;
export function ringSizeFor(textScale: number): number {
  const s = Number.isFinite(textScale) ? textScale : 1;
  return Math.round(TUDIA_RING * Math.min(Math.max(s, 1), 1.3));
}
