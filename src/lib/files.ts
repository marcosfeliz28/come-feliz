import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/** Writes `content` to a temporary file and opens the system share sheet. */
export async function shareTextFile(fileName: string, content: string, mimeType: string, dialogTitle?: string): Promise<void> {
  const file = new File(Paths.cache, fileName);
  file.create({ overwrite: true });
  file.write(content);
  if (!(await Sharing.isAvailableAsync())) throw new Error('sharing_unavailable');
  await Sharing.shareAsync(file.uri, { mimeType, dialogTitle });
}

/** Largest backup file accepted. A backup of years of daily use is a few MB at most. */
export const MAX_BACKUP_BYTES = 20 * 1024 * 1024;

/**
 * Lets the user pick a JSON file and returns its text, or null if cancelled. Checks the size before
 * reading it into memory → Error('file_too_large').
 */
export async function pickJsonFile(): Promise<string | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true });
  const asset = result.canceled ? undefined : result.assets?.[0];
  if (!asset) return null;
  const file = new File(asset.uri);
  const size = asset.size ?? file.size ?? null;
  if (size !== null && size > MAX_BACKUP_BYTES) throw new Error('file_too_large');
  const text = await file.text();
  // The size isn't always known beforehand; then the text itself is measured.
  if (size === null && text.length > MAX_BACKUP_BYTES) throw new Error('file_too_large');
  return text;
}

/** Copy of the data taken automatically right before a restore, so it can be undone. */
function autoBackupFile(): File {
  const dir = new Directory(Paths.document, 'respaldos');
  if (!dir.exists) dir.create({ intermediates: true });
  return new File(dir, 'antes-de-restaurar.json');
}

export function saveAutoBackup(content: string): void {
  const file = autoBackupFile();
  file.create({ overwrite: true });
  file.write(content);
}

export async function readAutoBackup(): Promise<string | null> {
  const file = autoBackupFile();
  return file.exists ? file.text() : null;
}
