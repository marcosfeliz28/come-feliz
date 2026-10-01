import type { AiItem } from './api';

/** One AI item on the photo screen: whether it will be saved and the grams the user typed. */
export type AiRow = AiItem & { selected: boolean; gramsText: string };

/**
 * Rows for the items of an analysis. Items the server marked as physically impossible (V10) start
 * unselected, so nothing whose numbers don't add up is saved without the user choosing it.
 */
export function initialRows(items: AiItem[]): AiRow[] {
  return items.map((i) => ({ ...i, selected: i.check !== 'inconsistent', gramsText: String(Math.round(i.grams)) }));
}
