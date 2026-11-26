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
