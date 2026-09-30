/** Validation and clean-up of the model's JSON output before it is sent to the app. */

export type Confidence = "low" | "medium" | "high";

export interface FoodItem {
  name: string;
  portion: string;
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: Confidence;
}

export interface AnalysisResult {
  items: FoodItem[];
  notes: string;
}

export const MAX_ITEMS = 15;
const MAX_NAME = 80;
const MAX_PORTION = 60;
const MAX_NOTES = 300;

const LIMITS = {
  grams: 5000,
  calories: 10000,
  protein: 1000,
  carbs: 1000,
  fat: 1000,
} as const;

/** Trims, collapses whitespace and truncates by code points (never splits an emoji). */
export function cleanString(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  const collapsed = value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  const chars = Array.from(collapsed);
  return chars.length > maxLength ? chars.slice(0, maxLength - 1).join("").trimEnd() + "…" : collapsed;
}

/** Converts to a finite number, clamps to [0, max] and rounds to one decimal. */
export function cleanNumber(value: unknown, max: number): number {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number.parseFloat(value) : NaN;
  if (!Number.isFinite(n) || n <= 0) return 0;
  const clamped = Math.min(n, max);
  return Math.round(clamped * 10) / 10;
}

function cleanConfidence(value: unknown): Confidence {
  return value === "low" || value === "medium" || value === "high" ? value : "low";
}

function cleanItem(value: unknown): FoodItem | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const v = value as Record<string, unknown>;
  const name = cleanString(v.name, MAX_NAME);
  if (!name) return null;
  // An item without a real portion weight is useless to the diary: drop it.
  const grams = cleanNumber(v.grams, LIMITS.grams);
  if (!(grams > 0)) return null;
  return {
    name,
    portion: cleanString(v.portion, MAX_PORTION),
    grams,
    calories: cleanNumber(v.calories, LIMITS.calories),
    protein: cleanNumber(v.protein, LIMITS.protein),
    carbs: cleanNumber(v.carbs, LIMITS.carbs),
    fat: cleanNumber(v.fat, LIMITS.fat),
    confidence: cleanConfidence(v.confidence),
  };
}

/**
 * Turns whatever the model returned into a safe `AnalysisResult`. Items without a name or with
 * grams <= 0 / non-numeric grams are dropped; at most 15 items are kept.
 * Returns null if the value is not an object with an `items` array.
 */
export function sanitizeAnalysis(raw: unknown): AnalysisResult | null {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r.items)) return null;
  const items: FoodItem[] = [];
  for (const entry of r.items) {
    const item = cleanItem(entry);
    if (item) items.push(item);
    if (items.length >= MAX_ITEMS) break;
  }
  return { items, notes: cleanString(r.notes, MAX_NOTES) };
}
