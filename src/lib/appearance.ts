/*
 * «Apariencia» and «Reducir movimiento» (Ajustes). Both default to `system`, so the app keeps following
 * the phone until the person chooses otherwise. Kept on the phone in kv (`appearance`, `reduceMotion`),
 * so a backup carries them like the other settings; anything unknown reads back as `system`.
 */

export const APPEARANCES = ['system', 'light', 'dark'] as const;
export type AppearanceSetting = (typeof APPEARANCES)[number];
export const APPEARANCE_KV = 'appearance';

export const MOTION_SETTINGS = ['system', 'on', 'off'] as const;
export type MotionSetting = (typeof MOTION_SETTINGS)[number];
export const MOTION_KV = 'reduceMotion';

export type Scheme = 'light' | 'dark';

export const sanitizeAppearance = (raw: unknown): AppearanceSetting =>
  (APPEARANCES as readonly unknown[]).includes(raw) ? (raw as AppearanceSetting) : 'system';

export const sanitizeMotionSetting = (raw: unknown): MotionSetting =>
  (MOTION_SETTINGS as readonly unknown[]).includes(raw) ? (raw as MotionSetting) : 'system';

/** The scheme to draw: the chosen one, or the phone's (light when the phone does not say). */
export function resolveScheme(setting: AppearanceSetting, system: string | null | undefined): Scheme {
  if (setting === 'light' || setting === 'dark') return setting;
  return system === 'dark' ? 'dark' : 'light';
}

/** Whether motion is reduced: `on`/`off` win over the phone's setting, `system` follows it. */
export function resolveReducedMotion(setting: MotionSetting, system: boolean): boolean {
  if (setting === 'on') return true;
  if (setting === 'off') return false;
  return system;
}
