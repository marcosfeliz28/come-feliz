import { Platform } from 'react-native';

/**
 * Device-wide data tools: export a backup of everything stored on this phone, restore one, undo a restore, export the
 * diary as CSV, and the two diagnostics that read the real database. They act on every profile's local data, and this
 * phone cannot know who used it before, so the authority is the person holding the phone, through an explicit
 * confirmation at each tool (src/app/(tabs)/settings.tsx says what the file contains or what a restore replaces and
 * merges). Rule «preservar respaldos»: a restore never runs without a safety copy of the current data staged first, in
 * the same transaction (src/lib/backup.ts restoreBackupKeepingCopy), for «Deshacer la restauración». If finalising that
 * copy fails after the restore committed, the person is told (warning `copy`) and no undo is offered.
 *
 * Web has no file storage for those copies (src/lib/files.ts is native-only), so there the tools stay unavailable.
 */
export type DeviceDataTool =
  | 'export_backup'
  | 'restore_backup'
  | 'undo_restore'
  | 'export_csv'
  | 'diagnostics_device_integrity'
  | 'diagnostics_backup_check';

export type DeviceDataToolsPolicy =
  | { available: true; authority: 'phone_holder_confirmation'; scope: 'device'; blockedTools: readonly DeviceDataTool[] }
  | { available: false; reason: 'web_unsupported'; scope: 'device'; blockedTools: readonly DeviceDataTool[] };

export const DEVICE_DATA_TOOLS: readonly DeviceDataTool[] = [
  'export_backup',
  'restore_backup',
  'undo_restore',
  'export_csv',
  'diagnostics_device_integrity',
  'diagnostics_backup_check',
];

export function deviceDataToolsPolicy(): DeviceDataToolsPolicy {
  if (Platform.OS === 'web') {
    return { available: false, reason: 'web_unsupported', scope: 'device', blockedTools: DEVICE_DATA_TOOLS };
  }
  return { available: true, authority: 'phone_holder_confirmation', scope: 'device', blockedTools: [] };
}

/** Boundary used by app-initiated operations: each tool still asks the person holding the phone to confirm. */
export function deviceDataToolAvailable(tool: DeviceDataTool): boolean {
  const policy = deviceDataToolsPolicy();
  return policy.available && !policy.blockedTools.includes(tool);
}
