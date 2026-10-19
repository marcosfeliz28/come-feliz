import { ed25519 } from '@noble/curves/ed25519';
import { sha256 } from '@noble/hashes/sha2';
import { getRandomBytes } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { fromBase64, toBase64, toBase64Url } from './base64';

/**
 * Device identity without accounts: a random Ed25519 key created on first use and kept in the
 * device's secure storage (Keychain / Android Keystore), never synced or backed up.
 * The app user id (also used as the RevenueCat app user id) is "cf_" + base64url(SHA-256(public key)).
 * The server only gives sessions to whoever can sign with the matching private key (docs/API.md).
 */
export type Identity = {
  appUserId: string;
  /** base64url (no padding) of the 32-byte public key. */
  publicKey: string;
  /** Ed25519 signature (64 bytes) of the UTF-8 message. */
  sign: (message: string) => Uint8Array;
};

export const SEED_STORE_KEY = 'cf_identity_seed_v1';
const STORE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

// Base64 helpers live in ./base64 (pure, shared with the coach's desktop program); re-exported here.
export { fromBase64, toBase64, toBase64Url };

export function appUserIdFor(publicKey: Uint8Array): string {
  return `cf_${toBase64Url(sha256(publicKey))}`;
}

export function identityFromSeed(seed: Uint8Array): Identity {
  const key = Uint8Array.from(seed);
  const publicKey = ed25519.getPublicKey(key);
  const encoder = new TextEncoder();
  return {
    appUserId: appUserIdFor(publicKey),
    publicKey: toBase64Url(publicKey),
    sign: (message) => ed25519.sign(encoder.encode(message), key),
  };
}

async function load(): Promise<Identity | null> {
  if (Platform.OS === 'web' || !(await SecureStore.isAvailableAsync())) return null;
  // A failed read must never lead to a new key: that would replace this device's identity.
  const stored = await SecureStore.getItemAsync(SEED_STORE_KEY, STORE_OPTIONS);
  const seed = stored ? fromBase64(stored) : null;
  if (seed?.length === 32) return identityFromSeed(seed);
  const fresh = getRandomBytes(32);
  await SecureStore.setItemAsync(SEED_STORE_KEY, toBase64(fresh), STORE_OPTIONS);
  return identityFromSeed(fresh);
}

let pending: Promise<Identity | null> | null = null;

/**
 * This device's identity, created on first use. Null on web or when secure storage can't be used.
 * Concurrent first calls share one promise, so only one key is ever created; errors are not cached.
 */
export function getIdentity(): Promise<Identity | null> {
  if (!pending) {
    pending = load().catch((error: unknown) => {
      console.warn('Device identity unavailable', error);
      pending = null;
      return null;
    });
  }
  return pending;
}
