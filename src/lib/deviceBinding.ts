import { kvDelete, kvGet, kvSet } from '../db/repo';
import { resetAccountStateCache } from './accountState';
import { DEVICE_ONLY_KV } from './backup';
import { getIdentity } from './identity';

/**
 * The diary can reach another phone through the phone's own backup (iCloud, or Google on Android:
 * plugins/withBackupRules.js). What only made sense on the old phone must not come with it: its linked
 * account, cached purchases and Coach dates, the AI consent, planned reminders, the undo copy… On the
 * new phone, purchases are proved again and consent is asked again.
 *
 * The device key never travels (secure storage, this device only), so the diary remembers which key
 * wrote it. Another key means another phone (or a lost key): the device-only values are dropped.
 * Without a key (web, or secure storage unavailable) nothing is touched.
 */
export const DEVICE_BINDING_KV = 'deviceBinding';

export type DeviceBinding = 'same' | 'first' | 'moved' | 'unknown';

export async function checkDeviceBinding(): Promise<DeviceBinding> {
  const identity = await getIdentity();
  if (!identity) return 'unknown';
  const stored = await kvGet<unknown>(DEVICE_BINDING_KV);
  if (stored === identity.appUserId) return 'same';
  const moved = typeof stored === 'string';
  if (moved) {
    for (const key of DEVICE_ONLY_KV) if (key !== DEVICE_BINDING_KV) await kvDelete(key);
    resetAccountStateCache();
  }
  await kvSet(DEVICE_BINDING_KV, identity.appUserId);
  return moved ? 'moved' : 'first';
}
