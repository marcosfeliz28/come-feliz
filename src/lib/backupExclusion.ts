/*
 * Keeps the diary and the private photos out of the iPhone's iCloud backup (owner's decision,
 * 5 October 2026: Apple's rule 5.1.3 does not let an app keep personal health information in iCloud, and
 * whatever Apple may not accept goes). Come Feliz's own backup file is the way to move them to another
 * phone. Android's Google backup is not affected (it has no such rule). Pure functions here; the native
 * call is in backupExclusionNative.ts, the iOS module in modules/backup-exclusion.
 */

/** Folders under the app's documents that hold personal data: progress photos, photos to log later, the copy kept before a restore. */
export const PRIVATE_FOLDERS = ['progreso', 'por-anotar', 'respaldos'] as const;

export type BackupExclusionNative = {
  excludeFromBackup(path: string): boolean;
  isExcludedFromBackup(path: string): boolean | null;
};

export type ExclusionResult = {
  /** False where nothing needs doing or the native module is missing (Android, web, an older build). */
  supported: boolean;
  marked: string[];
  failed: string[];
};

/** The database folder and the private folders, as URIs or paths. */
export function privateDataPaths(documentUri: string, databaseDirectory: string): string[] {
  const base = documentUri.endsWith('/') ? documentUri : `${documentUri}/`;
  return [databaseDirectory, ...PRIVATE_FOLDERS.map((name) => `${base}${name}`)].filter((p) => p.trim().length > 0);
}

/** Marks each path; on anything but iOS with the module, does nothing. A folder marked covers what is put in it later. */
export function markExcluded(native: BackupExclusionNative | null, os: string, paths: readonly string[]): ExclusionResult {
  if (os !== 'ios' || !native) return { supported: false, marked: [], failed: [] };
  const marked: string[] = [];
  const failed: string[] = [];
  for (const path of paths) {
    let ok = false;
    try {
      ok = native.excludeFromBackup(path) === true;
    } catch {
      ok = false;
    }
    (ok ? marked : failed).push(path);
  }
  return { supported: true, marked, failed };
}
