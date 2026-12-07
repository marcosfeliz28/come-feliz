import { getRandomBytes } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

import { COACH_BOX_PUBLIC_KEY } from '../config';
import type { CoachKeyPin } from './coachKeyPin';
import { generateBoxKeys, publicKeyOf, type BoxKeys } from './e2e';

/*
 * This phone's chat key (X25519, docs/CENTRAL_COACH.md), created on first use and kept in the secure storage, never
 * in backups (like the device key, identity.ts). A new phone gets a new key: the history it can read starts there.
 */

const KEY = 'come-feliz.chat-box-key.v1';
let cached: BoxKeys | null = null;

export const chatRandom = (n: number) => getRandomBytes(n);

export async function chatKeys(): Promise<BoxKeys> {
  if (cached) return cached;
  const stored = await SecureStore.getItemAsync(KEY);
  if (stored) {
    try {
      cached = { secretKey: stored, publicKey: publicKeyOf(stored) };
      return cached;
    } catch {
      // Unreadable: a new key below.
    }
  }
  const fresh = generateBoxKeys(chatRandom);
  await SecureStore.setItemAsync(KEY, fresh.secretKey, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
  cached = fresh;
  return fresh;
}

/*
 * The coach's key as this install first saw it (src/lib/coachKeyPin.ts), in the secure storage like the phone's own key:
 * never in a backup, so a restored copy on another phone starts its own first use. Ignored when the build pins the key.
 */
const COACH_SEEN = 'come-feliz.coach-box-key-seen.v1';
const seenOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

export const coachKeyPin: CoachKeyPin = {
  pinned: COACH_BOX_PUBLIC_KEY,
  get: () => SecureStore.getItemAsync(COACH_SEEN, seenOptions),
  set: (key) => SecureStore.setItemAsync(COACH_SEEN, key, seenOptions),
};

/**
 * «Borrar todos mis datos de este teléfono» (src/lib/deleteAllData.ts): this phone's chat key and the coach key it
 * first saw are removed from the secure storage and from memory. A new key is made on the next use of the chat.
 */
export async function forgetChatKeys(): Promise<void> {
  cached = null;
  const results = await Promise.allSettled([SecureStore.deleteItemAsync(KEY), SecureStore.deleteItemAsync(COACH_SEEN, seenOptions)]);
  const failed = results.find((r) => r.status === 'rejected');
  if (failed) throw (failed as PromiseRejectedResult).reason;
}
