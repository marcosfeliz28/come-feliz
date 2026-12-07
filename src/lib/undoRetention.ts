import { kvDelete, kvGet } from '../db/repo';

/*
 * The copy of the data kept right before a restore («Deshacer la restauración», Documents/respaldos/antes-de-restaurar.json)
 * holds the person's whole diary. It was kept forever (security audit of 7 December 2026); now it goes by itself after
 * 30 days, or at once when the person says they no longer need to undo (Ajustes › Tus datos). The kv `lastAutoBackup`
 * holds the ISO time the copy was made and is also what shows «Deshacer la restauración».
 */

export const UNDO_COPY_KV = 'lastAutoBackup';
export const UNDO_COPY_RETENTION_DAYS = 30;
export const UNDO_COPY_RETENTION_MS = UNDO_COPY_RETENTION_DAYS * 24 * 60 * 60 * 1000;

/** A marker that is not a readable date counts as expired: nothing could ever say how old the copy is. A future date too. */
export function undoCopyExpired(marker: unknown, now: number): boolean {
  if (typeof marker !== 'string') return true;
  const madeAt = Date.parse(marker);
  if (!Number.isFinite(madeAt) || madeAt > now) return true;
  return now - madeAt >= UNDO_COPY_RETENTION_MS;
}

export type UndoRetentionDeps = {
  readMarker: () => Promise<unknown>;
  clearMarker: () => Promise<void>;
  deleteCopy: () => void | Promise<void>;
};

const realDeps = (): UndoRetentionDeps => ({
  readMarker: () => kvGet<unknown>(UNDO_COPY_KV),
  clearMarker: () => kvDelete(UNDO_COPY_KV),
  // Loaded when used: this module is also imported where the file system is not needed.
  deleteCopy: () => (require('./files') as typeof import('./files')).deleteAutoBackup(),
});

/**
 * Deletes the undo copy and its marker. The file goes first: if it cannot be deleted the marker stays, so the copy is
 * still offered and the next start tries again. Throws in that case.
 */
export async function discardUndoCopy(deps: UndoRetentionDeps = realDeps()): Promise<void> {
  await deps.deleteCopy();
  await deps.clearMarker();
}

/**
 * At app start: deletes the undo copy once it is 30 days old (or its marker is missing or unreadable, so it can no
 * longer be offered). Returns what happened. Never throws.
 */
export async function expireUndoCopy(now = Date.now(), deps: UndoRetentionDeps = realDeps()): Promise<'kept' | 'deleted' | 'failed'> {
  try {
    if (!undoCopyExpired(await deps.readMarker(), now)) return 'kept';
    await discardUndoCopy(deps);
    return 'deleted';
  } catch (error) {
    console.warn('Undo copy could not be cleaned up', error);
    return 'failed';
  }
}
