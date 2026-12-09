/**
 * QA encargo 51 (clics muertos): a form whose «Guardar» fails must not look dead. The first field in error is brought into
 * view, gets the focus when it can, and its message is announced. This file holds the pure part; the hook that scrolls and
 * focuses is src/components/formErrorFocus.ts.
 */

/** Room left above the field when it is scrolled into view (its label stays visible). */
export const ERROR_SCROLL_MARGIN = 24;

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
