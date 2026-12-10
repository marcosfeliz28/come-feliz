/**
 * QA encargo 51 (clics muertos): a form whose «Guardar» fails must not look dead. The first field in error is brought into
 * view, gets the focus when it can, and its message is announced. This file holds the pure part; the hook that scrolls and
 * focuses is src/components/formErrorFocus.ts.
 */

/** Height of the sub-screens' back bar (EdBackBar: minHeight 56), which covers the top of the page while the status bar cover sits over it. */
export const ERROR_BACK_BAR_HEIGHT = 56;

/**
 * Room left above the field when it is scrolled into view, so its label stays visible (QA 59 N4: «Peso actual» was half hidden
 * under the status bar): the back bar's height + 16, plus 40 for the label line and the status bar cover.
 */
export const ERROR_SCROLL_MARGIN = ERROR_BACK_BAR_HEIGHT + 16 + 40;

/** The first key, in the screen's top-to-bottom order, whose field is in error; null when none is. */
export function firstInvalid<K extends string>(order: readonly K[], invalid: Partial<Record<K, unknown>>): K | null {
  for (const key of order) if (invalid[key]) return key;
  return null;
}

/** Where to scroll so a field `y` points from the top of the content shows with its label: never above the start. */
export function errorScrollY(y: number, margin: number = ERROR_SCROLL_MARGIN): number {
  return Number.isFinite(y) ? Math.max(0, Math.round(y - margin)) : 0;
}

/** What a screen reader says: «Nombre: Obligatorio», or the message alone when it already names the field. */
export function errorAnnouncement(label: string | undefined, message: string): string {
  const name = label?.trim();
  return name && !message.toLowerCase().includes(name.toLowerCase()) ? `${name}: ${message}` : message;
}
