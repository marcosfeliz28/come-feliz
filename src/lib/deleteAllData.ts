import { Directory, Paths } from 'expo-file-system';
import * as Notifications from 'expo-notifications';

import { API_URL } from '../config';
import { getDb, runInTransaction } from '../db';
import { deviceDeleteData } from './api';
import { kvListByPrefix } from '../db/repo';
import { getLinkedAccount, getStandaloneAppUserId, resetAccountStateCache } from './accountState';
import { sweepChatAudioLeftovers } from './chatAudioSweep';
import { forgetChatKeys } from './chatKeys';
import { forgetChatOutbox } from './chatTextOutbox';
import { getIdentity } from './identity';
import { INTAKE_DRAFT_KV } from './intakeDraft';
import { intakeDraftStore } from './intakeDraftSecure';
import { CHECKIN_DRAFT_KV, checkInDraftStore } from './checkinDraft';
import { clearServerDeletePending, isFinalRefusal, markServerDeletePending } from './pendingServerDelete';
import { SUPPLEMENTS_TAKING_KEY_PREFIX } from './supplementsTaking';

/*
 * «Borrar todos mis datos de este teléfono» (Ajustes, security point 66 of the audit of 7 December 2026).
 *
 * Deletes everything this app keeps on THIS phone: the database (every table, the settings in kv, the favourites, the
 * photos' rows, and «Mis suplementos» with its reminder: health data kept only here), the secure storage (chat keys, unsent chat text, the health-form draft, the coach key this install
 * first saw), the files the app wrote (exports, decrypted chat PDFs and voice notes, library PDF copies, the private
 * photos and the copy kept for «Deshacer la restauración») and the reminders scheduled on the phone.
 *
 * On a phone WITHOUT a linked account (a free user: no purchase or receipt needed) it first asks the server to delete what
 * it holds for this device id (POST /v1/device/delete-data: AI photo reports, notifications token, photo counters, the
 * cached store answer; plans and chat need a linked account, so there are none). What has no content (the AI request
 * ledger, 2 days; session timestamps, 1 day; hourly attempt counters, 48 h) expires on its own.
 * With a linked account it does NOT delete what the server holds (the account, its devices, purchases, plans, chat
 * messages the coach already received): that is «Eliminar cuenta vinculada». It does not remove the device's identity key (cf_identity_seed_v1): it is a random key with no
 * personal data, and the store ties purchases to it, so a person who wipes the phone and starts again keeps what they
 * bought. The account is deleted from Ajustes › Cuenta, or without the app at /delete-account.
 *
 * Every step runs even if an earlier one failed (a person who asked to delete everything gets as much as can be
 * deleted); the result names the steps that failed so the screen can say so and the person can try again.
 */

export type WipeStep = 'server' | 'database' | 'secure_storage' | 'files' | 'notifications';

export type WipeDeps = {
  /** App user ids this phone has had (to find the unsent chat text of each). Read before the database is emptied. */
  collectOwners: () => Promise<string[]>;
  /** Deletes every row of every table and gives the space back. */
  wipeDatabase: () => Promise<void>;
  forgetChatKeys: () => Promise<void>;
  forgetChatOutbox: (owners: string[]) => Promise<void>;
  forgetIntakeDraft: () => Promise<void>;
  /** Deletes the cache and document folders the app writes to, and the decrypted voice notes. */
  wipeFiles: () => Promise<void>;
  cancelNotifications: () => Promise<void>;
  /** Forgets what modules kept in memory about the deleted data (account state, caches). */
  resetMemory: () => void;
  /** Deletes this device's data on the server when no account is linked (no server configured: nothing to do). */
  deleteServerData?: () => Promise<void>;
};

/**
 * The server side of the wipe for a phone without a linked account; a linked account is deleted apart (Ajustes › Cuenta).
 * The step is remembered before the request and forgotten once the server confirms (or refuses for good), so a failure (no
 * network, no answer) is tried again on the next launch even though the local wipe goes on (src/lib/pendingServerDelete.ts).
 */
export async function deleteServerDeviceData(): Promise<void> {
  if (!API_URL) return;
  if (await getLinkedAccount()) return;
  await markServerDeletePending();
  try {
    await deviceDeleteData();
  } catch (error) {
    if (isFinalRefusal(error)) await clearServerDeletePending();
    throw error;
  }
  await clearServerDeletePending();
}

/** Cache folders (decrypted or exported copies) and document folders (private photos, the undo copy) the app writes. */
export const WIPE_CACHE_FOLDERS = ['exports', 'chat-pdf', 'library-pdf'] as const;
export const WIPE_DOCUMENT_FOLDERS = ['respaldos', 'progreso', 'por-anotar'] as const;

const APP_USER_ID = /^cf_[A-Za-z0-9_-]{43}$/;
/** Where each profile's own rows live in kv: the owner id follows the prefix (the unsent chat text is keyed the same way). */
const OWNER_KEY_PREFIXES = ['personalRoutines:v1:', 'sw15.exerciseFavorites.v1:', 'sw15.workoutSchedule.v1.', SUPPLEMENTS_TAKING_KEY_PREFIX] as const;

export async function collectOwners(): Promise<string[]> {
  const owners = new Set<string>();
  const add = (value: unknown) => {
    if (typeof value === 'string' && APP_USER_ID.test(value)) owners.add(value);
  };
  const tasks: Promise<unknown>[] = [
    (async () => {
      add((await getLinkedAccount())?.appUserId);
      add(await getStandaloneAppUserId());
    })(),
    (async () => {
      add((await getIdentity())?.appUserId);
    })(),
    ...OWNER_KEY_PREFIXES.map(async (prefix) => {
      for (const row of await kvListByPrefix(prefix)) add(row.key.slice(prefix.length));
    }),
  ];
  await Promise.allSettled(tasks);
  return [...owners];
}

/** Every table in the database, newest first (children before their parents), however a later version names them. */
export async function wipeDatabase(): Promise<void> {
  await runInTransaction(async (tx) => {
    const tables = await tx.getAllAsync<{ name: string }>(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid DESC",
    );
    for (const { name } of tables) {
      // Names come from the database itself, never from a file or the user; quoted anyway.
      await tx.runAsync(`DELETE FROM "${name.replace(/"/g, '""')}"`);
    }
  });
  // Deleted rows stay in the file's free pages and in the write-ahead log until these run.
  const db = await getDb();
  try {
    await db.execAsync('PRAGMA wal_checkpoint(TRUNCATE)');
  } catch (error) {
    console.warn('Checkpoint after wiping failed', error);
  }
  try {
    await db.execAsync('VACUUM');
  } catch (error) {
    console.warn('VACUUM after wiping failed', error);
  }
}

export async function wipeFiles(): Promise<void> {
  const problems: unknown[] = [];
  const remove = (parent: InstanceType<typeof Directory>, name: string) => {
    try {
      const dir = new Directory(parent, name);
      if (dir.exists) dir.delete();
    } catch (error) {
      problems.push(error);
    }
  };
  for (const name of WIPE_CACHE_FOLDERS) remove(Paths.cache, name);
  for (const name of WIPE_DOCUMENT_FOLDERS) remove(Paths.document, name);
  // Every leftover voice note, whatever its age.
  try {
    sweepChatAudioLeftovers(Number.MAX_SAFE_INTEGER);
  } catch (error) {
    problems.push(error);
  }
  if (problems.length > 0) throw problems[0];
}

export async function cancelNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.dismissAllNotificationsAsync().catch(() => undefined);
}

const realDeps = (): WipeDeps => ({
  collectOwners,
  wipeDatabase,
  forgetChatKeys,
  forgetChatOutbox,
  // The weekly check-in draft (L2-04) lives in the same secure storage: it goes with the health form's.
  forgetIntakeDraft: async () => {
    await Promise.all([intakeDraftStore.remove(INTAKE_DRAFT_KV), checkInDraftStore.remove(CHECKIN_DRAFT_KV)]);
  },
  wipeFiles,
  cancelNotifications,
  resetMemory: resetAccountStateCache,
  deleteServerData: deleteServerDeviceData,
});

export type WipeResult = { ok: boolean; failed: WipeStep[] };

/** Runs every step; never throws. */
export async function deleteAllLocalData(deps: WipeDeps = realDeps()): Promise<WipeResult> {
  const failed: WipeStep[] = [];
  const attempt = async (step: WipeStep, task: () => Promise<void>) => {
    try {
      await task();
    } catch (error) {
      console.warn(`Wipe step failed: ${step}`, error);
      if (!failed.includes(step)) failed.push(step);
    }
  };

  // The owners are read first: once the database is empty nothing says which unsent texts to look for.
  let owners: string[] = [];
  try {
    owners = await deps.collectOwners();
  } catch (error) {
    console.warn('Could not list the profiles of this phone', error);
  }
  // The server first: it needs the linked-account state, which lives in the database about to be emptied.
  if (deps.deleteServerData) await attempt('server', deps.deleteServerData);
  await attempt('database', deps.wipeDatabase);
  await attempt('secure_storage', async () => {
    const results = await Promise.allSettled([deps.forgetChatKeys(), deps.forgetChatOutbox(owners), deps.forgetIntakeDraft()]);
    const rejected = results.find((r): r is PromiseRejectedResult => r.status === 'rejected');
    if (rejected) throw rejected.reason;
  });
  await attempt('files', deps.wipeFiles);
  await attempt('notifications', deps.cancelNotifications);
  try {
    deps.resetMemory();
  } catch (error) {
    console.warn('Could not reset the in-memory state', error);
  }
  return { ok: failed.length === 0, failed };
}
