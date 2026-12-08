import { csvCell } from './backup';
import type { MeasurementKind } from './types';

/*
 * L3-12 (GEM-034 · DS-085 · CL-066 · CL-067): more of the person's data in files they keep. Besides the diary, the weight,
 * the body measurements and the workout sets as CSV, and all the progress photos at once. Weight, measurements and progress
 * photos are free (owner's fixed decision): none of this is behind a purchase. Everything is read from this phone and only
 * leaves it through the system's share sheet or a folder the person picks.
 */

const r1 = (n: number) => Math.round(n * 10) / 10;
const LB_PER_KG = 2.20462;
const CM_PER_IN = 2.54;

function csv(headers: readonly string[], rows: readonly (string | number | null | undefined)[][]): string {
  return [headers.map(csvCell).join(','), ...rows.map((r) => r.map(csvCell).join(','))].join('\n');
}

/** Date, kg and lb of every weigh-in, oldest first. */
export function weightsToCsv(rows: readonly { date: string; kg: number }[], headers: readonly string[]): string {
  return csv(headers, [...rows].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)).map((w) => [w.date, r1(w.kg), r1(w.kg * LB_PER_KG)]));
}

/** Date, measure (in the app's language), cm and in. */
export function measurementsToCsv(rows: readonly { date: string; kind: MeasurementKind; cm: number }[], headers: readonly string[], kindLabel: (k: MeasurementKind) => string): string {
  return csv(headers, rows.map((m) => [m.date, kindLabel(m.kind), r1(m.cm), r1(m.cm / CM_PER_IN)]));
}

export type ExportSet = { date: string; exercise: string; setNo: number; kg: number | null; reps: number | null; seconds: number | null };

/** Date, exercise (its name, or its id when it left the catalog), set, kg, reps, seconds and «per side». Empty cells for what a set does not have. */
export function setsToCsv(rows: readonly ExportSet[], headers: readonly string[], exerciseName: (id: string) => string, perSide: (id: string) => string): string {
  return csv(headers, rows.map((s) => [s.date, exerciseName(s.exercise), s.setNo, s.kg === null ? '' : r1(s.kg), s.reps ?? '', s.seconds ?? '', perSide(s.exercise)]));
}

/** File name of the n-th progress photo when all are saved together: date first, so a folder lists them in order. */
export function progressPhotoFileName(photo: { date: string; id: number }): string {
  return `comefeliz-progreso-${photo.date}-${photo.id}`;
}
