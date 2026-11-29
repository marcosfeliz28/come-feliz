/// <reference types="jest" />
import {
  APPEARANCES,
  MOTION_SETTINGS,
  resolveReducedMotion,
  resolveScheme,
  sanitizeAppearance,
  sanitizeMotionSetting,
  type AppearanceSetting,
} from '../appearance';

describe('resolveScheme (Apariencia)', () => {
  const cases: [AppearanceSetting, string | null | undefined, 'light' | 'dark'][] = [
    ['system', 'light', 'light'],
    ['system', 'dark', 'dark'],
    ['system', null, 'light'],
    ['system', undefined, 'light'],
    ['light', 'light', 'light'],
    ['light', 'dark', 'light'],
    ['light', null, 'light'],
    ['dark', 'light', 'dark'],
    ['dark', 'dark', 'dark'],
    ['dark', null, 'dark'],
  ];
  it.each(cases)('%s with the phone on %s draws %s', (setting, system, expected) => {
    expect(resolveScheme(setting, system)).toBe(expected);
  });
});

describe('resolveReducedMotion («Reducir movimiento»)', () => {
  it.each([
    ['system', false, false],
    ['system', true, true],
    ['on', false, true],
    ['on', true, true],
    ['off', false, false],
    ['off', true, false],
  ] as const)('%s with the phone at %s gives %s', (setting, system, expected) => {
    expect(resolveReducedMotion(setting, system)).toBe(expected);
  });
});

describe('stored values', () => {
  it('read back as they were saved, and anything else as system', () => {
    for (const v of APPEARANCES) expect(sanitizeAppearance(v)).toBe(v);
    for (const v of MOTION_SETTINGS) expect(sanitizeMotionSetting(v)).toBe(v);
    for (const bad of [undefined, null, 1, true, 'DARK', 'auto', {}, []]) {
      expect(sanitizeAppearance(bad)).toBe('system');
      expect(sanitizeMotionSetting(bad)).toBe('system');
    }
  });
});
