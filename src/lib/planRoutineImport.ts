import { kvGet } from '../db/repo';
import type { PlanContent } from './planContent';
import { addPlanRoutines, planRoutineImportKey, planToRoutineDrafts } from './planRoutines';
import { capturePersonalRoutinePermit, mutatePersonalRoutines, type PersonalRoutineOwnerSource } from './personalRoutineStore';
import { newRoutineId } from './routineStore';

/*
 * «Agregar a Mis rutinas» (audit point 52): the plan's days go into the active owner's «Mis rutinas» as editable
 * copies, in one transaction with the record of which plan version was added (so a second tap adds nothing). The
 * owner checks are personalRoutineStore's: an account change while it runs refuses and writes nothing.
 */

export type PlanImportOutcome =
  | { status: 'added'; added: number; noRoom: number; skipped: number }
  | { status: 'already' }
  | { status: 'full'; noRoom: number; skipped: number }
  | { status: 'none'; skipped: number };

type ImportRecord = { updatedAt: number; at: number };

const UPSERT = 'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value';

function recordOf(raw: unknown): ImportRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<ImportRecord>;
  return typeof r.updatedAt === 'number' && typeof r.at === 'number' ? { updatedAt: r.updatedAt, at: r.at } : null;
}

/** Whether this version of the plan (its updatedAt) is already in the owner's «Mis rutinas». */
export async function planVersionImported(ownerAppUserId: string, planId: string, updatedAt: number): Promise<boolean> {
  return recordOf(await kvGet<unknown>(planRoutineImportKey(ownerAppUserId, planId)))?.updatedAt === updatedAt;
}

export async function importPlanRoutines(
  ownerSource: PersonalRoutineOwnerSource,
  planId: string,
  updatedAt: number,
  plan: PlanContent,
  { newId = newRoutineId, now = Date.now() }: { newId?: () => string; now?: number } = {},
): Promise<PlanImportOutcome> {
  const { drafts, skipped } = planToRoutineDrafts(plan);
  if (drafts.length === 0) return { status: 'none', skipped };
  const permit = await capturePersonalRoutinePermit(ownerSource);
  const key = planRoutineImportKey(permit.ownerAppUserId, planId);
  return mutatePersonalRoutines<PlanImportOutcome>(ownerSource, permit, async (current, tx) => {
    const row = await tx.getFirstAsync<{ value: string }>('SELECT value FROM kv WHERE key = ?', key);
    let stored: ImportRecord | null = null;
    try {
      stored = row ? recordOf(JSON.parse(row.value)) : null;
    } catch {
      stored = null;
    }
    if (stored?.updatedAt === updatedAt) return { next: null, result: { status: 'already' } };
    const result = addPlanRoutines(current, drafts, newId, now);
    if (result.added === 0) return { next: null, result: { status: 'full', noRoom: result.noRoom, skipped } };
    await tx.runAsync(UPSERT, key, JSON.stringify({ updatedAt, at: now } satisfies ImportRecord));
    return { next: result.next, result: { status: 'added', added: result.added, noRoom: result.noRoom, skipped } };
  });
}
