import type { NewEntry } from '../db/repo';
import { plateOf, type FoodGroup, type Plate } from './foodQuality';
import { sumTotals } from './nutrition';
import type { MacroTotals, MealType } from './types';

/*
 * «Arma tu plato» (improvement 4 of the 20 for calories and macros): several foods are put together
 * first, with the plate's total and the Plato Come Feliz card, and saved to the diary all at once.
 * Nothing is logged until the user taps «Guardar»; leaving the screen keeps the plate in memory only.
 */

export const PLATE_DRAFT_MAX = 20;

/** One food on the plate: the entry it will become, plus its group for the plate card (null = unknown). */
export type PlateDraftItem = NewEntry & { group: FoodGroup | null; liquid?: boolean };

export type PlateDraftView = { totals: MacroTotals; plate: Plate | null; count: number };

export function plateDraftView(items: readonly PlateDraftItem[]): PlateDraftView {
  return {
    totals: sumTotals([...items]),
    plate: plateOf(items.map((i) => ({ grams: i.grams, group: i.group, liquid: i.liquid }))),
    count: items.length,
  };
}

/** Adds a food, unless the plate is full (then the same list comes back). */
export function addToPlate(items: readonly PlateDraftItem[], item: PlateDraftItem): PlateDraftItem[] {
  return items.length >= PLATE_DRAFT_MAX ? [...items] : [...items, item];
}

/** The entries to save: every food in the chosen meal and day, without the plate-only fields. */
export function plateEntries(items: readonly PlateDraftItem[], meal: MealType, date: string): NewEntry[] {
  return items.map(({ group: _group, liquid: _liquid, ...entry }) => ({ ...entry, meal, date }));
}
