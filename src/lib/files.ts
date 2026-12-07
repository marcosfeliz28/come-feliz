import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { withHeavyMediaReleased } from './heavyMedia';

/** Folder in the cache that holds the exports (JSON/CSV with the person's diary) while the share sheet is open. */
const EXPORT_FOLDER = 'exports';

function removeQuietly(file: File): void {
  try {
    if (file.exists) file.delete();
  } catch {
    // The system clears the cache anyway.
  }
}

/**
 * Writes `content` to a temporary file and opens the system share sheet. The temporary copy is deleted when the
 * sheet closes, whatever the outcome (shared, cancelled or failed); the copy the person saves from the sheet is theirs.
 */
export async function shareTextFile(fileName: string, content: string, mimeType: string, dialogTitle?: string): Promise<void> {
  const dir = new Directory(Paths.cache, EXPORT_FOLDER);
  if (!dir.exists) dir.create({ intermediates: true });
  const file = new File(dir, fileName);
  try {
    file.create({ overwrite: true });
    file.write(content);
    if (!(await Sharing.isAvailableAsync())) throw new Error('sharing_unavailable');
    await withHeavyMediaReleased(() => Sharing.shareAsync(file.uri, { mimeType, dialogTitle }));
  } finally {
    removeQuietly(file);
  }
}

/** At app start: exports left in the cache by an app closed while the share sheet was open. */
export function clearStaleExports(): void {
  try {
    const dir = new Directory(Paths.cache, EXPORT_FOLDER);
    if (dir.exists) dir.delete();
  } catch {
    // The system clears the cache anyway.
  }
}

/** Largest backup file accepted. A backup of years of daily use is a few MB at most. */
export const MAX_BACKUP_BYTES = 20 * 1024 * 1024;

/**
 * Lets the user pick a JSON file and returns its text, or null if cancelled. Checks the size before
 * reading it into memory → Error('file_too_large').
 */
export async function pickJsonFile(): Promise<string | null> {
  // The app's images are let go while the system picker covers it (src/lib/heavyMedia.ts; QA encargo 44, step 3).
  const result = await withHeavyMediaReleased(() =>
    DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true }));
  const asset = result.canceled ? undefined : result.assets?.[0];
  if (!asset) return null;
  const file = new File(asset.uri);
  try {
    const size = asset.size ?? file.size ?? null;
    if (size !== null && size > MAX_BACKUP_BYTES) throw new Error('file_too_large');
    const text = await file.text();
    // The size isn't always known beforehand; then the text itself is measured.
    if (size === null && text.length > MAX_BACKUP_BYTES) throw new Error('file_too_large');
    return text;
  } finally {
    // The picker copied the chosen file into the cache (copyToCacheDirectory): that copy goes once read. The
    // original the person chose is never touched.
    removeQuietly(file);
  }
}

/**
 * Copy of the data taken automatically right before a restore, so it can be undone. It is written to a staging
 * file first (saveAutoBackup) and only moved over the previous copy (commitAutoBackup) once the restore succeeded,
 * so a failed or interrupted restore never costs the person the copy they already had.
 */
function autoBackupDir(): Directory {
  const dir = new Directory(Paths.document, 'respaldos');
  if (!dir.exists) dir.create({ intermediates: true });
  return dir;
}

const autoBackupFile = () => new File(autoBackupDir(), 'antes-de-restaurar.json');
const stagedBackupFile = () => new File(autoBackupDir(), 'antes-de-restaurar.json.tmp');

/** Writes the new copy to the staging file; the current undo copy is untouched. */
export function saveAutoBackup(content: string): void {
  const file = stagedBackupFile();
  file.create({ overwrite: true });
  file.write(content);
}

/** Makes the staged copy the undo copy (a rename: it is whole or it does not happen). */
export function commitAutoBackup(): void {
  stagedBackupFile().moveSync(autoBackupFile(), { overwrite: true });
}

/** Drops a staged copy whose restore did not happen. */
export function discardAutoBackup(): void {
  removeQuietly(stagedBackupFile());
}

/** Deletes the undo copy and any staged one (the folder stays). Throws if a file could not be deleted. */
export function deleteAutoBackup(): void {
  // Looked at without creating the folder: this also runs at every start.
  if (!new Directory(Paths.document, 'respaldos').exists) return;
  for (const file of [autoBackupFile(), stagedBackupFile()]) {
    if (file.exists) file.delete();
  }
}

export async function readAutoBackup(): Promise<string | null> {
  const file = autoBackupFile();
  return file.exists ? file.text() : null;
}
