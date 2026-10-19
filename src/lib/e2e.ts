import { xchacha20poly1305 } from '@noble/ciphers/chacha';
import { x25519 } from '@noble/curves/ed25519';
import { hkdf } from '@noble/hashes/hkdf';
import { scrypt } from '@noble/hashes/scrypt';
import { sha256 } from '@noble/hashes/sha256';

import { toBase64Url } from './identity';
import { fromBase64Url } from './planSync';

/*
 * End-to-end encryption shared by the app, the server (which only stores what it cannot read) and the coach's
 * desktop program (docs/CENTRAL_COACH.md, batch C1). Audited libraries only (@noble), no home-made primitives.
 *
 * «cf-box-v1»: the content is encrypted once with a random key (XChaCha20-Poly1305) and that key is wrapped for
 * each recipient with X25519 (an ephemeral key and the sender's static key, both against the recipient's key)
 * and HKDF-SHA256. So a message to the coach can also be read by its sender on a new phone, and the recipient
 * knows which static key sent it: a server that swaps keys or edits a byte makes the box fail to open.
 * Randomness is passed in (the app uses expo-crypto; tests and Node use crypto.getRandomValues).
 */

export type Random = (length: number) => Uint8Array;

export type BoxKeys = { publicKey: string; secretKey: string };

export type SealedBox = {
  v: 1;
  /** Sender's static public key (base64url). */
  from: string;
  /** Ephemeral public key of this box. */
  eph: string;
  nonce: string;
  ct: string;
  keys: { to: string; nonce: string; key: string }[];
};

const INFO_KEY = new TextEncoder().encode('come-feliz/cf-box-v1/key');
const HEADER = 'come-feliz/cf-box-v1';
const MAX_RECIPIENTS = 8;

const defaultRandom: Random = (n) => {
  const out = new Uint8Array(n);
  globalThis.crypto.getRandomValues(out);
  return out;
};

function bytes(text: string, length?: number): Uint8Array {
  const b = fromBase64Url(text);
  if (!b || (length !== undefined && b.length !== length)) throw new Error('bad_box');
  return b;
}

function concat(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

const utf8 = (text: string) => new TextEncoder().encode(text);

export function generateBoxKeys(random: Random = defaultRandom): BoxKeys {
  const secret = random(32);
  return { secretKey: toBase64Url(secret), publicKey: toBase64Url(x25519.getPublicKey(secret)) };
}

export function publicKeyOf(secretKey: string): string {
  return toBase64Url(x25519.getPublicKey(bytes(secretKey, 32)));
}

/** The key that wraps the content key for `to`: the same on both sides (X25519 is symmetric). */
function wrapKey(eph: Uint8Array, from: Uint8Array, to: Uint8Array, ephShared: Uint8Array, staticShared: Uint8Array): Uint8Array {
  return hkdf(sha256, concat(ephShared, staticShared), concat(eph, from, to), INFO_KEY, 32);
}

const contentAad = (from: string, eph: string) => utf8(`${HEADER}\n${from}\n${eph}`);

/** Encrypts `plaintext` from `sender` for every key in `recipients` (include your own to read it later). */
export function seal(plaintext: Uint8Array, sender: BoxKeys, recipients: readonly string[], random: Random = defaultRandom): SealedBox {
  const unique = [...new Set(recipients)];
  if (unique.length === 0 || unique.length > MAX_RECIPIENTS) throw new Error('bad_recipients');
  const senderSecret = bytes(sender.secretKey, 32);
  const from = toBase64Url(x25519.getPublicKey(senderSecret));
  const ephSecret = random(32);
  const ephPub = x25519.getPublicKey(ephSecret);
  const eph = toBase64Url(ephPub);
  const contentKey = random(32);
  const nonce = random(24);
  const ct = xchacha20poly1305(contentKey, nonce, contentAad(from, eph)).encrypt(plaintext);
  const keys = unique.map((to) => {
    const toPub = bytes(to, 32);
    const kek = wrapKey(ephPub, bytes(from, 32), toPub, x25519.getSharedSecret(ephSecret, toPub), x25519.getSharedSecret(senderSecret, toPub));
    const n = random(24);
    return { to, nonce: toBase64Url(n), key: toBase64Url(xchacha20poly1305(kek, n, utf8(to)).encrypt(contentKey)) };
  });
  return { v: 1, from, eph, nonce: toBase64Url(nonce), ct: toBase64Url(ct), keys };
}

/**
 * Opens a box addressed to `me`. With `expectedSender`, also checks who sent it. Throws on anything wrong:
 * not for me, other sender, or any byte changed.
 */
export function open(box: SealedBox, me: BoxKeys, expectedSender?: string): Uint8Array {
  if (!box || box.v !== 1 || !Array.isArray(box.keys)) throw new Error('bad_box');
  if (expectedSender !== undefined && box.from !== expectedSender) throw new Error('wrong_sender');
  const mySecret = bytes(me.secretKey, 32);
  const myPub = toBase64Url(x25519.getPublicKey(mySecret));
  const entry = box.keys.find((k) => k.to === myPub);
  if (!entry) throw new Error('not_for_me');
  const ephPub = bytes(box.eph, 32);
  const fromPub = bytes(box.from, 32);
  const kek = wrapKey(ephPub, fromPub, bytes(myPub, 32), x25519.getSharedSecret(mySecret, ephPub), x25519.getSharedSecret(mySecret, fromPub));
  const contentKey = xchacha20poly1305(kek, bytes(entry.nonce, 24), utf8(myPub)).decrypt(bytes(entry.key));
  return xchacha20poly1305(contentKey, bytes(box.nonce, 24), contentAad(box.from, box.eph)).decrypt(bytes(box.ct));
}

export const sealText = (text: string, sender: BoxKeys, recipients: readonly string[], random?: Random) => seal(utf8(text), sender, recipients, random);
export const openText = (box: SealedBox, me: BoxKeys, expectedSender?: string) => new TextDecoder().decode(open(box, me, expectedSender));

/**
 * Safety code of a public key: 24 digits in 6 groups. Marcos and the client can compare it (by WhatsApp or in
 * person) to be sure nobody swapped a key in between.
 */
export function safetyCode(publicKey: string): string {
  const digest = sha256(concat(utf8('come-feliz/safety/v1\n'), bytes(publicKey, 32)));
  const groups: string[] = [];
  for (let i = 0; i < 6; i++) {
    const n = ((digest[i * 3] << 16) | (digest[i * 3 + 1] << 8) | digest[i * 3 + 2]) % 10000;
    groups.push(String(n).padStart(4, '0'));
  }
  return groups.join(' ');
}

/** Copy of a secret key protected with a passphrase (scrypt + XChaCha20-Poly1305), for the coach's backup. */
export type KeyBackup = { v: 1; kdf: 'scrypt'; N: number; r: 8; p: 1; salt: string; nonce: string; ct: string };

export const BACKUP_SCRYPT_N = 2 ** 17;
const MIN_PASSPHRASE = 12;

export function backupSecret(secret: string, passphrase: string, random: Random = defaultRandom, N = BACKUP_SCRYPT_N): KeyBackup {
  if ([...passphrase].length < MIN_PASSPHRASE) throw new Error('weak_passphrase');
  const salt = random(16);
  const nonce = random(24);
  const key = scrypt(utf8(passphrase.normalize('NFC')), salt, { N, r: 8, p: 1, dkLen: 32 });
  const ct = xchacha20poly1305(key, nonce, utf8('come-feliz/backup/v1')).encrypt(utf8(secret));
  return { v: 1, kdf: 'scrypt', N, r: 8, p: 1, salt: toBase64Url(salt), nonce: toBase64Url(nonce), ct: toBase64Url(ct) };
}

export function restoreSecret(backup: KeyBackup, passphrase: string): string {
  if (!backup || backup.v !== 1 || backup.kdf !== 'scrypt' || !(backup.N >= 2 ** 14 && backup.N <= 2 ** 20)) throw new Error('bad_backup');
  const key = scrypt(utf8(passphrase.normalize('NFC')), bytes(backup.salt, 16), { N: backup.N, r: 8, p: 1, dkLen: 32 });
  return new TextDecoder().decode(xchacha20poly1305(key, bytes(backup.nonce, 24), utf8('come-feliz/backup/v1')).decrypt(bytes(backup.ct)));
}
