/**
 * Keeping a form above the on-screen keyboard (QA encargo 46, Maestro flow 4: the reps field of «Anotar serie» stayed under
 * the keyboard).
 *
 * The Android app is drawn edge to edge (React Native 0.86 turns it on for targetSdk 35+, ReactActivityDelegate →
 * WindowUtil.updateEdgeToEdgeFeatureFlag), and edge to edge the window is no longer resized for the keyboard
 * (softwareKeyboardLayoutMode «resize» / adjustResize has no effect): the keyboard is drawn over the screen and a ScrollView
 * keeps its full height, so a focused field low on the page stays under it and nothing scrolls. A screen that opts in
 * (Screen `keyboardReveal`) measures how much of it the keyboard covers, pads its content by that much and scrolls the
 * focused form into the part that is left. Pure numbers here, so they can be tested without a device.
 *
 * All values are window coordinates in dp (measureInWindow and the keyboard event's screenY).
 */

/** Space kept between the form and the keyboard, and under the top of the scrolling area. */
export const KEYBOARD_REVEAL_MARGIN = 12;

/**
 * Top of the keyboard in window coordinates. React Native gives it as `screenY`; when that is missing or not above the
 * screen's bottom, it is worked out from the keyboard's height (which on Android leaves out the navigation bar, so this is
 * at most a navigation bar too low, inside the margin).
 */
export function keyboardTop(event: { screenY?: number; height?: number }, screenHeight: number): number {
  const fromHeight = event.height && event.height > 0 ? screenHeight - event.height : screenHeight;
  const screenY = event.screenY;
  if (typeof screenY === 'number' && screenY > 0 && screenY < screenHeight) return Math.min(screenY, fromHeight);
  return fromHeight;
}

/**
 * How far the keyboard reaches into the scrolling area (0 when the window was resized and the area already ends above it):
 * the padding the content needs so its last part can still be scrolled above the keyboard.
 */
export function keyboardOverlap(viewportBottom: number, kbTop: number): number {
  return Math.max(0, Math.round(viewportBottom - kbTop));
}

export type RevealGeometry = {
  /** The form to keep visible: from its first field to its button. */
  regionTop: number;
  regionBottom: number;
  /** The focused field (or its row): kept visible first when the whole form does not fit. */
  focusTop: number;
  focusBottom: number;
  /** The scrolling area on the screen. */
  viewportTop: number;
  viewportBottom: number;
  /** Top of the keyboard. */
  keyboardTop: number;
  margin?: number;
};

/**
 * How much to scroll (positive: the content moves up) so the whole form sits between the top of the scrolling area and the
 * keyboard. When it does not fit (very large text on a small phone), the focused field goes to the top of what is left, so
 * it is always the field being typed in that shows, followed by as much of the form as fits. 0 when it is already visible.
 */
export function revealScrollDelta(g: RevealGeometry): number {
  const margin = g.margin ?? KEYBOARD_REVEAL_MARGIN;
  const visibleTop = g.viewportTop + margin;
  const visibleBottom = Math.min(g.viewportBottom, g.keyboardTop) - margin;
  const room = visibleBottom - visibleTop;
  if (room <= 0) return 0;
  if (g.regionBottom - g.regionTop <= room) {
    if (g.regionBottom > visibleBottom) return Math.round(g.regionBottom - visibleBottom);
    if (g.regionTop < visibleTop) return Math.round(g.regionTop - visibleTop);
    return 0;
  }
  // Too tall for the room left: the focused field first.
  if (g.focusTop < visibleTop || g.focusBottom > visibleBottom) return Math.round(g.focusTop - visibleTop);
  // The field already shows: move the rest of the form up as far as the field allows.
  return Math.max(0, Math.round(Math.min(g.regionBottom - visibleBottom, g.focusTop - visibleTop)));
}

/** How far (dp) the scroll may drift from where the reveal left it and still count as «not scrolled by the person». */
export const KEYBOARD_RESTORE_TOLERANCE = 4;

/**
 * Where to put the scroll when the keyboard closes (QA encargo 51/52: «al cerrar el teclado, la página salta al final»).
 * While the keyboard is up the content has extra room under it; removing that room with the page scrolled into it lets the
 * scroll view clamp to the new end, which is the jump. When the reveal moved the page (`from` → `to`) and the person has not
 * scrolled since, the page goes back to where it was before the keyboard (`from`), set before the room is removed, so the
 * offset is never past the content. Null: leave the scroll where the person put it.
 */
export function scrollAfterKeyboardHide(reveal: { from: number; to: number } | null, currentY: number, tolerance = KEYBOARD_RESTORE_TOLERANCE): number | null {
  if (!reveal) return null;
  if (Math.abs(currentY - reveal.to) > tolerance) return null;
  return Math.max(0, reveal.from);
}

/**
 * Where the page «was before the keyboard» for the next reveal: kept from the first reveal while the page is still where the
 * last reveal left it; once the person has scrolled (to a field lower down, say), where they put it. So closing the keyboard
 * never sends the page back past what the person chose (to the top, for instance).
 */
export function revealStart(previous: { from: number; to: number } | null, currentY: number, tolerance = KEYBOARD_RESTORE_TOLERANCE): number {
  if (previous && Math.abs(currentY - previous.to) <= tolerance) return previous.from;
  return currentY;
}
