import { kvGet, kvSet } from '../db/repo';
import { ROUTINES_KV, sanitizeRoutines, type Routine } from './routines';

/** The person's routines as stored (kv `routines`), read through the sanitizer. */
export async function readRoutines(): Promise<Routine[]> {
  return sanitizeRoutines(await kvGet<unknown>(ROUTINES_KV));
}

export function writeRoutines(list: Routine[]): Promise<void> {
  return kvSet(ROUTINES_KV, list);
}

export const newRoutineId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
