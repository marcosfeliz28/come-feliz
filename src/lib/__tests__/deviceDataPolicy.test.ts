import { Platform } from 'react-native';

import { DEVICE_DATA_TOOLS, deviceDataToolAvailable, deviceDataToolsPolicy } from '../deviceDataPolicy';

describe('device data tools', () => {
  afterEach(() => jest.restoreAllMocks());

  it('are available on the phone, with the person holding it as the authority (each tool confirms)', () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    expect(deviceDataToolsPolicy()).toEqual({ available: true, authority: 'phone_holder_confirmation', scope: 'device', blockedTools: [] });
    expect(DEVICE_DATA_TOOLS).toEqual([
      'export_backup',
      'restore_backup',
      'undo_restore',
      'export_csv',
      'diagnostics_device_integrity',
      'diagnostics_backup_check',
    ]);
    for (const tool of DEVICE_DATA_TOOLS) expect(deviceDataToolAvailable(tool)).toBe(true);
    jest.replaceProperty(Platform, 'OS', 'ios');
    expect(deviceDataToolsPolicy().available).toBe(true);
  });

  it('stay closed on the web, which has no file storage for the safety copy', () => {
    jest.replaceProperty(Platform, 'OS', 'web');
    expect(deviceDataToolsPolicy()).toEqual({ available: false, reason: 'web_unsupported', scope: 'device', blockedTools: DEVICE_DATA_TOOLS });
    for (const tool of DEVICE_DATA_TOOLS) expect(deviceDataToolAvailable(tool)).toBe(false);
  });
});
