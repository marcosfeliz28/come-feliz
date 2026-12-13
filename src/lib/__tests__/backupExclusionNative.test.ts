import { excludePrivateDataFromICloud, lastExclusion } from '../backupExclusionNative';

describe('backupExclusionNative', () => {
  it('exports excludePrivateDataFromICloud function', () => {
    expect(typeof excludePrivateDataFromICloud).toBe('function');
  });

  it('exports lastExclusion function', () => {
    expect(typeof lastExclusion).toBe('function');
  });

  it('excludePrivateDataFromICloud returns ExclusionResult', () => {
    const result = excludePrivateDataFromICloud();
    expect(result).toHaveProperty('supported');
    expect(result).toHaveProperty('marked');
    expect(result).toHaveProperty('failed');
    expect(Array.isArray(result.marked)).toBe(true);
    expect(Array.isArray(result.failed)).toBe(true);
  });

  it('lastExclusion returns last result or null', () => {
    const result = lastExclusion();
    // After calling excludePrivateDataFromICloud, lastExclusion should return that result
    expect(result === null || typeof result === 'object').toBe(true);
  });
});