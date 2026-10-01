/**
 * Validation and clean-up of the model's JSON output before it is sent to the app.
 *
 * Two different things (audit V10):
 *   - FORMAT: types, ranges, lengths, at most 15 items, no extra fields. Always enforced here.
 *   - COHERENCE: each item must be physically possible (no more nutrients than food, no food denser in
 *     energy than pure fat, no far less energy than its macros hold). An item that fails is kept but
 *     marked `check: "inconsistent"` with low confidence, so the app makes the user review it.
 * Neither proves the CONTENT is right: a wrong but plausible answer (a food that isn't there, a portion
 * that is too small, "0 kcal" for a plate, or values an instruction written in the photo asked for)
 * passes both. The safeguard for that is the user, who sees and confirms every item before saving.
 */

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
  /** Present when the item's numbers are physically impossible (see `isInconsistent`). */
  check?: "inconsistent";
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

/** No food holds more energy per gram than pure fat (about 9 kcal/g). */
export const MAX_KCAL_PER_GRAM = 9.1;

/**
 * Physically impossible numbers (with room for rounding): more protein + carbs + fat than the food
 * weighs, more energy per gram than pure fat, or far less energy than the macros hold (the margin
 * leaves room for fiber and polyols, which count as carbs but give less energy; alcohol only adds).
 */
export function isInconsistent(item: Pick<FoodItem, "grams" | "calories" | "protein" | "carbs" | "fat">): boolean {
  const { grams, calories, protein, carbs, fat } = item;
  if (protein + carbs + fat > grams * 1.02 + 1) return true;
  if (calories > grams * MAX_KCAL_PER_GRAM + 5) return true;
  const fromMacros = 4 * protein + 4 * carbs + 9 * fat;
  return calories < fromMacros * 0.55 - 10;
}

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
  const item: FoodItem = {
    name,
    portion: cleanString(v.portion, MAX_PORTION),
    grams,
    calories: cleanNumber(v.calories, LIMITS.calories),
    protein: cleanNumber(v.protein, LIMITS.protein),
    carbs: cleanNumber(v.carbs, LIMITS.carbs),
    fat: cleanNumber(v.fat, LIMITS.fat),
    confidence: cleanConfidence(v.confidence),
  };
  return isInconsistent(item) ? { ...item, confidence: "low", check: "inconsistent" } : item;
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
