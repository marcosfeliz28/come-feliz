import { getRandomBytes } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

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
