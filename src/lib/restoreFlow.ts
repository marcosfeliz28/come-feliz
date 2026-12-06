import { restoreBackupKeepingCopy } from './backup';

/** A step that came after the diary was already replaced and did not finish. */
export type RestoreWarning = 'copy' | 'marker' | 'refresh';

export type RestoreSteps = {
  /** Stages the copy of the current data (not yet the real undo copy). */
  keepCopy: (json: string) => void | Promise<void>;
  /** Makes the staged copy the undo copy (true) or drops it (false). */
  finishCopy: (committed: boolean) => void | Promise<void>;
  /** Remembers (true) or forgets (false) that an undo copy exists. */
  setUndoMarker: (available: boolean) => Promise<void>;
  /** Reloads the app's session from the restored data. */
  refresh: () => Promise<void> | void;
  /** Refuse (nothing written) when the current data cannot be kept as the safety copy first. */
  requireCopy?: boolean;
};

/**
 * The restore in three phases (audit E01). Phase 1 replaces the diary: if it fails it throws and nothing changed.
 * Once it has succeeded the data IS restored, so a failure in a later phase (finalising the undo copy, writing the
 * undo marker, refreshing the session) never throws: it is returned as a warning to show next to «restored».
 */
export async function runRestore(
  backup: unknown,
  steps: RestoreSteps,
): Promise<{ undoAvailable: boolean; warnings: RestoreWarning[] }> {
  const { undoAvailable, copyError } = await restoreBackupKeepingCopy(backup, steps.keepCopy, steps.finishCopy, { requireCopy: steps.requireCopy });
  const warnings: RestoreWarning[] = [];
  if (copyError) warnings.push('copy');
  // An older copy must never be offered for a newer restore.
  try {
    await steps.setUndoMarker(undoAvailable);
  } catch (e) {
    console.warn('Undo marker failed', e);
    warnings.push('marker');
  }
  try {
    await steps.refresh();
  } catch (e) {
    console.warn('Refresh after restore failed', e);
    warnings.push('refresh');
  }
  return { undoAvailable: undoAvailable && !warnings.includes('marker'), warnings };
}
