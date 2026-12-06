import type { NewEntry } from '../db/repo';
import { isFoodGroup, plateOf, type FoodGroup, type Plate } from './foodQuality';
import { sumTotals } from './nutrition';
import { MEAL_TYPES, type MacroTotals, type MealType } from './types';

/*
 * «Arma tu plato» (improvement 4 of the 20 for calories and macros): several foods are put together
 * first, with the plate's total and the Plato Come Feliz card, and saved to the diary all at once.
 * Nothing is logged until the user taps «Guardar». The plate is also kept on the device (kv, below) until it is
 * saved or discarded, so closing the app doesn't lose it.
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

/* ---------- the plate kept on the device ---------- */

/** kv key of the unsaved plate. Never exported in backups; a restore keeps it unless it names a custom food or recipe by id (see backup.ts). */
export const PLATE_DRAFT_KV_KEY = 'plateDraft:current';

/** Format of the kept plate; a different number (a future or an unknown format) is ignored. */
const PLATE_DRAFT_FORMAT = 1;

export type SavedPlateDraft = { version: 1; meal: MealType; date: string; items: PlateDraftItem[]; updatedAt: number };

export const savedPlateDraft = (meal: MealType, date: string, items: readonly PlateDraftItem[], updatedAt: number): SavedPlateDraft => ({
  version: PLATE_DRAFT_FORMAT,
  meal,
  date,
  items: [...items],
  updatedAt,
});

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const inRange = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
const text = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max;
/** A date that exists, 'YYYY-MM-DD'. */
const isRealDate = (v: unknown): v is string => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};
const MAX_AMOUNT = 1e7;

/** A kept plate, or null if it is missing, damaged, empty or of another format (then it is simply not restored). */
export function sanitizePlateDraft(v: unknown): SavedPlateDraft | null {
  if (!isObj(v) || v.version !== PLATE_DRAFT_FORMAT || !Array.isArray(v.items)) return null;
  if (v.items.length === 0 || v.items.length > PLATE_DRAFT_MAX) return null;
  if (!(MEAL_TYPES as readonly unknown[]).includes(v.meal) || !isRealDate(v.date) || !inRange(v.updatedAt, 0, Number.MAX_SAFE_INTEGER)) return null;
  const items: PlateDraftItem[] = [];
  for (const i of v.items) {
    if (!isObj(i) || !text(i.foodKey, 200) || !i.foodKey || !text(i.name, 200) || !text(i.servingLabel, 200)) return null;
    if (!(MEAL_TYPES as readonly unknown[]).includes(i.meal) || !isRealDate(i.date)) return null;
    if (!inRange(i.grams, 0.01, 100_000) || !inRange(i.quantity, 0.0001, 100_000)) return null;
    if (![i.kcal, i.protein, i.carbs, i.fat].every((n) => inRange(n, 0, MAX_AMOUNT))) return null;
    for (const optional of [i.fiber, i.sugar, i.sodium]) {
      if (optional !== undefined && optional !== null && !inRange(optional, 0, MAX_AMOUNT)) return null;
    }
    if (i.brand !== undefined && i.brand !== null && !text(i.brand, 1000)) return null;
    if (i.group !== null && !isFoodGroup(i.group)) return null;
    if (i.liquid !== undefined && typeof i.liquid !== 'boolean') return null;
    items.push({
      date: i.date,
      meal: i.meal as MealType,
      foodKey: i.foodKey,
      name: i.name,
      ...(i.brand !== undefined ? { brand: i.brand as string | null } : {}),
      grams: i.grams,
      servingLabel: i.servingLabel,
      quantity: i.quantity,
      kcal: i.kcal as number,
      protein: i.protein as number,
      carbs: i.carbs as number,
      fat: i.fat as number,
      ...(i.fiber !== undefined ? { fiber: i.fiber as number | null } : {}),
      ...(i.sugar !== undefined ? { sugar: i.sugar as number | null } : {}),
      ...(i.sodium !== undefined ? { sodium: i.sodium as number | null } : {}),
      group: i.group,
      ...(i.liquid !== undefined ? { liquid: i.liquid } : {}),
    });
  }
  return { version: PLATE_DRAFT_FORMAT, meal: v.meal as MealType, date: v.date, items, updatedAt: v.updatedAt };
}
