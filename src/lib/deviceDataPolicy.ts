/**
 * Device-wide exports and restores contain rows that do not have a trustworthy profile owner.
 *
 * Come Feliz currently has no verified device-owner role. Keep the historical backup/restore
 * implementation intact, but do not turn an active profile (or a warning) into authorization to
 * operate on every profile's local data. A future owner flow must supply real authority rather than
 * inferring it from the active account, the device identity, or the data already stored here.
 */
export type DeviceDataToolsPolicy = {
  available: false;
  reason: 'device_owner_unverified';
  scope: 'device';
  blockedTools: readonly DeviceDataTool[];
};

export type DeviceDataTool =
  | 'export_backup'
  | 'restore_backup'
  | 'undo_restore'
  | 'export_csv'
  | 'diagnostics_device_integrity'
  | 'diagnostics_backup_check';

const BLOCKED_TOOLS: readonly DeviceDataTool[] = [
  'export_backup',
  'restore_backup',
  'undo_restore',
  'export_csv',
  'diagnostics_device_integrity',
  'diagnostics_backup_check',
];

export function deviceDataToolsPolicy(): DeviceDataToolsPolicy {
  return {
    available: false,
    reason: 'device_owner_unverified',
    scope: 'device',
    blockedTools: BLOCKED_TOOLS,
  };
}

/** Boundary used by app-initiated operations. A warning or active profile is never authority. */
export function deviceDataToolAvailable(tool: DeviceDataTool): boolean {
  const policy = deviceDataToolsPolicy();
  return policy.available && !policy.blockedTools.includes(tool);
}
