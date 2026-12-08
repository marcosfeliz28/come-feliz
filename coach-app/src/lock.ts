/*
 * L3-31 (decision of 8 Dec 2026): the Central locks itself after a while without use, with a time the coaches choose.
 * It opens again with a local PIN; a forgotten PIN is replaced with the key copy and its phrase (they must open THIS
 * PC's key). The lock is enforced in the main process: while locked, every channel but the lock's own is refused, so
 * the window cannot read a client or a draft even if its screen were tampered with. The PIN only opens the lock; it
 * encrypts nothing (the key stays protected by Windows, as always). Reviewed when Marcos decides DM-01.
 */
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

import { fromBase64, toBase64 } from '../../src/lib/base64';

/** The times the coaches can pick, in minutes; 0 turns the lock off. */
export const LOCK_MINUTES = [0, 5, 10, 15, 30, 60] as const;
export const DEFAULT_LOCK_MINUTES = 10;
export const PIN_MIN = 4;
export const PIN_MAX = 32;
const PIN_N = 2 ** 15;

export type PinHash = { salt: string; hash: string; N: number };
export type LockSettings = { minutes: number; pin: PinHash | null };

/** The channels the window may use while the Central is locked. */
export const LOCK_OPEN_CHANNELS: readonly string[] = ['lock:status', 'lock:unlock', 'lock:recover', 'lock:activity'];

export function isPin(v: unknown): v is string {
  return typeof v === 'string' && [...v].length >= PIN_MIN && [...v].length <= PIN_MAX && v.trim() === v;
}

export function hashPin(pin: string, salt: Uint8Array = new Uint8Array(randomBytes(16)), N = PIN_N): PinHash {
  const hash = scryptSync(pin.normalize('NFC'), salt, 32, { N, r: 8, p: 1, maxmem: 256 * N * 8 });
  return { salt: toBase64(salt), hash: toBase64(new Uint8Array(hash)), N };
}

export function verifyPin(pin: string, stored: PinHash): boolean {
  try {
    const salt = fromBase64(stored.salt);
    const want = fromBase64(stored.hash);
    if (!salt || !want || salt.length !== 16 || want.length !== 32) return false;
    const got = scryptSync(pin.normalize('NFC'), salt, 32, { N: stored.N, r: 8, p: 1, maxmem: 256 * stored.N * 8 });
    return timingSafeEqual(got, want);
  } catch {
    return false;
  }
}

/** The lock settings read from settings.bin; anything odd means «off, no PIN». A time with no PIN is off. */
export function cleanLock(raw: unknown): LockSettings {
  const r = (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;
  const p = (r.pin && typeof r.pin === 'object' ? r.pin : null) as Record<string, unknown> | null;
  const pin =
    p && typeof p.salt === 'string' && typeof p.hash === 'string' && Number.isInteger(p.N) && (p.N as number) >= 2 ** 14 && (p.N as number) <= 2 ** 17
      ? { salt: p.salt, hash: p.hash, N: p.N as number }
      : null;
  const minutes = (LOCK_MINUTES as readonly number[]).includes(r.minutes as number) ? (r.minutes as number) : 0;
  return { minutes: pin ? minutes : 0, pin };
}

/** Whether the Central should lock now: on, and no use for `minutes`. */
export function idleTooLong(lock: LockSettings, lastActivity: number, now: number): boolean {
  return lock.minutes > 0 && lock.pin !== null && now - lastActivity >= lock.minutes * 60_000;
}

/** After 5 wrong PINs, each new try waits: 30 s, then doubling up to 15 minutes. */
export function pinWaitMs(failures: number): number {
  if (failures < 5) return 0;
  return Math.min(15 * 60_000, 30_000 * 2 ** (failures - 5));
}
