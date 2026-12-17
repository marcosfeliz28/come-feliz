/**
 * The starting weight («Inicio» on Peso) (QA encargo 51, punto 3). There is one weigh-in per day (weights.date is the key),
 * so saving another weight on the day of the first one replaced it, and «Inicio» moved with it (175 → 174.2 lb). The first
 * weigh-in is now kept apart (kv `weightStart`) the moment a same-day save would replace it, and «Inicio» and «Cambio» read
 * it. Deleting that day's weigh-in, or moving it to another day, is the person fixing the start, so it is dropped then.
 */

/** kv key of the kept starting weigh-in ({ date, kg }). Travels in backups (src/lib/validate.ts BACKUP_KV_KEYS). */
export const WEIGHT_START_KV = 'weightStart';

export type WeighIn = { date: string; kg: number };

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

/** A kept start as stored, or null when it is missing or not a weigh-in (a damaged or foreign value is never shown). */
export function readWeightStart(value: unknown): WeighIn | null {
  if (!value || typeof value !== 'object') return null;
  const { date, kg } = value as { date?: unknown; kg?: unknown };
  if (typeof date !== 'string' || !DATE_KEY.test(date)) return null;
  // A day that exists: 2026-02-30 matches the shape but is not a date.
  const [y, m, d] = date.split('-').map(Number);
  const day = new Date(Date.UTC(y, m - 1, d));
  if (day.getUTCFullYear() !== y || day.getUTCMonth() !== m - 1 || day.getUTCDate() !== d) return null;
  if (typeof kg !== 'number' || !Number.isFinite(kg) || kg < 30 || kg > 300) return null;
  return { date, kg };
}

/**
 * «Inicio»: the kept start while it is still the first day of the history, else the first weigh-in (an earlier day added
 * later, or a kept start whose day no longer has a weigh-in, gives way to what the list shows). `rows` go oldest first.
 */
export function startWeighIn(rows: readonly WeighIn[], kept: WeighIn | null): WeighIn | undefined {
  const first = rows[0];
  if (!first) return undefined;
  return kept && kept.date === first.date ? kept : first;
}

/**
 * What to keep before saving `kg` on `date`: the weigh-in it would replace, when that is the first of the history (the
 * start) and none is kept yet. Null when nothing has to be kept (another day, the same value, or a start already kept).
 */
export function startToKeep(rows: readonly WeighIn[], date: string, kg: number, kept: WeighIn | null): WeighIn | null {
  const first = rows[0];
  if (!first || first.date !== date || first.kg === kg) return null;
  if (kept && kept.date === first.date) return null;
  return { date: first.date, kg: first.kg };
}

/** Whether deleting (or moving away) the weigh-in of `date` corrects the kept start (then it is dropped). */
export function correctsStart(date: string, kept: WeighIn | null): boolean {
  return kept !== null && kept.date === date;
}
