import { listBoughtServices } from '../db/planRepo';
import { kvGet } from '../db/repo';
import { getLinkedAccount, type LinkedAccount } from './accountState';
import { daysBetween, isValidDateKey } from './dates';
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

/** L3-43: «No volver a recordarlo» for the backup reminder (this phone only, like the date it reads). */
export const BACKUP_REMINDER_OFF_KV = 'backupReminderOff';
/** L3-43: days after which Ajustes gently suggests a new backup. */
export const BACKUP_REMINDER_DAYS = 30;

export type BackupReminder = { kind: 'none' } | { kind: 'old'; date: string; days: number } | { kind: 'never'; days: number };

/**
 * L3-43 (CL-065): whether Ajustes shows the gentle backup note. «old»: the last backup was prepared 30 days ago or more.
 * «never»: no backup was ever prepared on this phone and the first logged day is 30 days ago or more (a new person is not
 * nagged). Turned off, or with dates that do not read as days, nothing is shown. The date is the day the share sheet opened
 * («preparado»), not proof the file was saved.
 */
export function backupReminder(input: { lastBackup: unknown; firstLoggedDay: string | null; today: string; off: unknown }): BackupReminder {
  if (input.off === true || !isValidDateKey(input.today)) return { kind: 'none' };
  if (typeof input.lastBackup === 'string' && isValidDateKey(input.lastBackup)) {
    const days = daysBetween(input.lastBackup, input.today);
    return days >= BACKUP_REMINDER_DAYS ? { kind: 'old', date: input.lastBackup, days } : { kind: 'none' };
  }
  if (input.firstLoggedDay && isValidDateKey(input.firstLoggedDay)) {
    const days = daysBetween(input.firstLoggedDay, input.today);
    if (days >= BACKUP_REMINDER_DAYS) return { kind: 'never', days };
  }
  return { kind: 'none' };
}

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
