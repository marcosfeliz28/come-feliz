import { listBoughtServices } from '../db/planRepo';
import { kvGet } from '../db/repo';
import { getLinkedAccount, type LinkedAccount } from './accountState';
import { isValidDateKey } from './dates';
import { productKind } from './plans';
import { listProgressPhotos } from './progressPhotos';

/*
 * L2-22: «Antes de cambiar de teléfono», four steps and where each one stands, from what this phone really knows. Nothing is
 * guessed: a step the app cannot check (a PDF already saved elsewhere) says what to do, not that it is done.
 *   1. the device backup: the day this phone last prepared one (Ajustes, «Guardar copia»), kv LAST_BACKUP_KV;
 *   2. the progress photos, which never go in the backup: how many there are (none: nothing to save);
 *   3. the plan's PDF: whether there is a plan with a coach on this account (none: nothing to download);
 *   4. the account, with which purchases, challenges and plans come back: linked or not.
 */

/** The day (YYYY-MM-DD) the device backup was last prepared and handed to the share sheet on this phone. */
export const LAST_BACKUP_KV = 'lastBackupShared';

export type StepState = 'done' | 'todo' | 'none';

export type NewPhoneStatus = {
  backup: { state: StepState; date: string | null };
  photos: { state: StepState; count: number };
  plan: { state: StepState };
  account: { state: StepState; provider: LinkedAccount['provider'] | null };
};

/** A plan with a coach that has (or had) content to keep: delivered, running, paused or finished. */
const PLAN_WITH_CONTENT = new Set(['delivered', 'active', 'paused', 'finished']);

/** Where the four steps stand. A read that fails leaves its step «todo» (never «done» by mistake). */
export async function newPhoneStatus(): Promise<NewPhoneStatus> {
  const [rawBackup, photos, account] = await Promise.all([
    kvGet<unknown>(LAST_BACKUP_KV).catch(() => null),
    listProgressPhotos().then((list) => list.length, () => null),
    getLinkedAccount().catch(() => null),
  ]);
  const backupDate = typeof rawBackup === 'string' && isValidDateKey(rawBackup) ? rawBackup : null;
  const services = account ? await listBoughtServices(account.appUserId).catch(() => null) : [];
  const hasPlan = services === null ? null : services.some((s) => productKind(s.product) === 'plan' && PLAN_WITH_CONTENT.has(s.state));
  return {
    backup: { state: backupDate ? 'done' : 'todo', date: backupDate },
    photos: { state: photos === 0 ? 'none' : 'todo', count: photos ?? 0 },
    plan: { state: hasPlan === false ? 'none' : 'todo' },
    account: { state: account ? 'done' : 'todo', provider: account?.provider ?? null },
  };
}
