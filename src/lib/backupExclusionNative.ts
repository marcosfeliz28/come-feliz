import { requireOptionalNativeModule } from 'expo';
import { Directory, Paths } from 'expo-file-system';
import { defaultDatabaseDirectory } from 'expo-sqlite';
import { Platform } from 'react-native';

import { markExcluded, PRIVATE_FOLDERS, privateDataPaths, type BackupExclusionNative, type ExclusionResult } from './backupExclusion';

let last: ExclusionResult | null = null;

/**
 * On iPhone, marks the database folder and the private folders (creating them if needed, so what is saved
 * there later is covered) as not to be copied to iCloud. Safe to call on every launch. Never throws.
 */
export function excludePrivateDataFromICloud(): ExclusionResult {
  if (Platform.OS !== 'ios') return (last = { supported: false, marked: [], failed: [] });
  const native = requireOptionalNativeModule<BackupExclusionNative>('BackupExclusion');
  try {
    for (const name of PRIVATE_FOLDERS) {
      const dir = new Directory(Paths.document, name);
      if (!dir.exists) dir.create({ intermediates: true });
    }
    last = markExcluded(native, Platform.OS, privateDataPaths(Paths.document.uri, String(defaultDatabaseDirectory ?? '')));
  } catch {
    last = { supported: !!native, marked: [], failed: ['setup'] };
  }
  return last;
}

/** What the last call did, for the diagnostics screen. */
export function lastExclusion(): ExclusionResult | null {
  return last;
}
