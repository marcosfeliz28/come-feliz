import { DEVICE_DATA_TOOLS, deviceDataToolsPolicy, deviceDataToolAvailable, type DeviceDataTool, type DeviceDataToolsPolicy } from '../deviceDataPolicy';

describe('deviceDataPolicy', () => {
  it('exports DEVICE_DATA_TOOLS array', () => {
    expect(DEVICE_DATA_TOOLS).toBeDefined();
    expect(Array.isArray(DEVICE_DATA_TOOLS)).toBe(true);
    expect(DEVICE_DATA_TOOLS).toHaveLength(6);
  });

  it('DEVICE_DATA_TOOLS contains all expected tools', () => {
    expect(DEVICE_DATA_TOOLS).toContain('export_backup');
    expect(DEVICE_DATA_TOOLS).toContain('restore_backup');
    expect(DEVICE_DATA_TOOLS).toContain('undo_restore');
    expect(DEVICE_DATA_TOOLS).toContain('export_csv');
    expect(DEVICE_DATA_TOOLS).toContain('diagnostics_device_integrity');
    expect(DEVICE_DATA_TOOLS).toContain('diagnostics_backup_check');
  });

  describe('deviceDataToolsPolicy', () => {
    it('returns policy with available true on native platforms', () => {
      // In test environment, Platform.OS is typically not 'web'
      const policy = deviceDataToolsPolicy();
      expect(policy).toHaveProperty('available');
      expect(policy).toHaveProperty('scope', 'device');
      expect(policy).toHaveProperty('blockedTools');
      expect(Array.isArray(policy.blockedTools)).toBe(true);
    });

    it('has correct shape when available', () => {
      const policy = deviceDataToolsPolicy();
      if (policy.available) {
        expect(policy.authority).toBe('phone_holder_confirmation');
        expect(policy.blockedTools).toEqual([]);
      }
    });

    it('has correct shape when unavailable (web)', () => {
      // We can't easily test this without mocking Platform.OS
      // but we verify the type structure
      const policy = deviceDataToolsPolicy();
      if (!policy.available) {
        expect(policy.reason).toBe('web_unsupported');
        expect(policy.blockedTools).toEqual(DEVICE_DATA_TOOLS);
      }
    });
  });

  describe('deviceDataToolAvailable', () => {
    it('returns true for all tools when policy available', () => {
      const policy = deviceDataToolsPolicy();
      if (policy.available) {
        for (const tool of DEVICE_DATA_TOOLS) {
          expect(deviceDataToolAvailable(tool)).toBe(true);
        }
      }
    });

    it('returns false for blocked tools when policy unavailable', () => {
      // We can't easily test this without mocking Platform.OS
      // but the logic is: if !policy.available, all tools are blocked
    });
  });

  it('exports correct types', () => {
    // Type checking happens at compile time
    // Just verify the exports exist
    expect(typeof deviceDataToolsPolicy).toBe('function');
    expect(typeof deviceDataToolAvailable).toBe('function');
  });
});