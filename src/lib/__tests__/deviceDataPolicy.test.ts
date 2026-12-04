import { deviceDataToolAvailable, deviceDataToolsPolicy, type DeviceDataTool } from '../deviceDataPolicy';

describe('data-operation scope', () => {
  it('keeps every device-wide tool closed without a verified device owner', () => {
    expect(deviceDataToolsPolicy()).toEqual({
      available: false,
      reason: 'device_owner_unverified',
      scope: 'device',
      blockedTools: [
        'export_backup',
        'restore_backup',
        'undo_restore',
        'export_csv',
        'diagnostics_device_integrity',
        'diagnostics_backup_check',
      ],
    });
    for (const tool of deviceDataToolsPolicy().blockedTools as readonly DeviceDataTool[]) {
      expect(deviceDataToolAvailable(tool)).toBe(false);
    }
  });
});
