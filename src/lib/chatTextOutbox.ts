import * as SecureStore from 'expo-secure-store';

import { APP_USER_ID_RE } from './accountState';
import type { PendingChatText } from './chatClient';
import type { SealedBox } from './e2e';

type OwnedText = PendingChatText & { owner: string };
type Pointer = { id: string; count: number };

// SecureStore has small per-value limits on some iOS versions. The sealed JSON is ASCII.
const CHUNK_SIZE = 1500;
const MAX_CHUNKS = 16; // Holds even 4,000 four-byte Unicode code points plus the sealed header.
const ID = /^[A-Za-z0-9_-]{24}$/;
const KEY = /^[A-Za-z0-9_-]{43}$/;
const NONCE = /^[A-Za-z0-9_-]{32}$/;
const URL_BYTES = /^[A-Za-z0-9_-]+$/;
const options = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
let tail = Promise.resolve();

function serial<T>(run: () => Promise<T>): Promise<T> {
  const current = tail.then(run);
  tail = current.then(() => {}, () => {});
  return current;
}

const invalid = () => new Error('chat_pending_unavailable');

function ownerSlot(owner: string): string {
  if (!APP_USER_ID_RE.test(owner)) throw invalid();
  return 'come-feliz.chat-text-outbox.v1.' + owner;
}

const partKey = (slot: string, id: string, index: number) => slot + '.' + id + '.' + index;

async function pointer(slot: string): Promise<Pointer | null> {
  const value = await SecureStore.getItemAsync(slot, options);
  if (value === null) return null;
  const p = JSON.parse(value) as Partial<Pointer> | null;
  if (!p || typeof p.id !== 'string' || !ID.test(p.id) || !Number.isInteger(p.count) || p.count! < 1 || p.count! > MAX_CHUNKS) throw invalid();
  return { id: p.id, count: p.count! };
}

function validBox(box: SealedBox | undefined, ownPublicKey: string): boolean {
  return !!box && box.v === 1 && box.from === ownPublicKey && KEY.test(box.from)
    && KEY.test(box.eph) && NONCE.test(box.nonce) && typeof box.ct === 'string' && URL_BYTES.test(box.ct)
    && Array.isArray(box.keys) && box.keys.length >= 1 && box.keys.length <= 2
    && box.keys.some((item) => item?.to === ownPublicKey)
    && box.keys.every((item) => item && KEY.test(item.to) && NONCE.test(item.nonce) && URL_BYTES.test(item.key));
}

async function load(slot: string, owner: string, ownPublicKey: string): Promise<OwnedText | null> {
  const p = await pointer(slot);
  if (!p) return null;
  let value = '';
  for (let i = 0; i < p.count; i++) {
    const part = await SecureStore.getItemAsync(partKey(slot, p.id, i), options);
    if (!part || part.length > CHUNK_SIZE) throw invalid();
    value += part;
  }
  const saved = JSON.parse(value) as Partial<OwnedText> | null;
  if (!saved || saved.id !== p.id || saved.owner !== owner || !validBox(saved.box, ownPublicKey)) throw invalid();
  return { id: p.id, owner, box: saved.box! };
}

export function readChatOutbox(owner: string, ownPublicKey: string): Promise<OwnedText | null> {
  return serial(() => load(ownerSlot(owner), owner, ownPublicKey));
}

/** One unresolved text per owner. Chunks precede the pointer; without the committed pointer nothing may be sent. */
export function reserveChatOutbox(
  owner: string,
  ownPublicKey: string,
  prepare: () => OwnedText | null,
  isCurrent: () => boolean,
): Promise<{ pending: OwnedText; created: boolean } | null> {
  return serial(async () => {
    if (!isCurrent()) throw invalid();
    const slot = ownerSlot(owner);
    const existing = await load(slot, owner, ownPublicKey);
    if (!isCurrent()) throw invalid();
    if (existing) return { pending: existing, created: false };

    const pending = prepare();
    if (!pending) return null;
    if (pending.owner !== owner || !ID.test(pending.id) || !validBox(pending.box, ownPublicKey)) throw invalid();
    const value = JSON.stringify({ id: pending.id, owner, box: pending.box });
    const count = Math.ceil(value.length / CHUNK_SIZE);
    if (count < 1 || count > MAX_CHUNKS) throw invalid();
    let pointerMayExist = false;
    try {
      for (let i = 0; i < count; i++) {
        if (!isCurrent()) throw invalid();
        await SecureStore.setItemAsync(partKey(slot, pending.id, i), value.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE), options);
      }
      if (!isCurrent()) throw invalid();
      pointerMayExist = true;
      await SecureStore.setItemAsync(slot, JSON.stringify({ id: pending.id, count }), options);
      return { pending, created: true };
    } catch (error) {
      // If the native store reports an uncertain pointer write, keep its chunks for a future exact retry.
      if (!pointerMayExist) {
        await Promise.allSettled(Array.from({ length: count }, (_, i) => SecureStore.deleteItemAsync(partKey(slot, pending.id, i), options)));
      }
      throw error;
    }
  });
}

/** A stale acknowledgement may never delete a different envelope. No drafts are written to this store. */
export function confirmChatOutbox(owner: string, id: string): Promise<void> {
  return serial(async () => {
    const slot = ownerSlot(owner);
    const p = await pointer(slot);
    if (!p || p.id !== id) return;
    await SecureStore.deleteItemAsync(slot, options);
    // The ciphertext is unreachable once the tiny pointer is gone, even if cleanup is interrupted.
    await Promise.allSettled(Array.from({ length: p.count }, (_, i) => SecureStore.deleteItemAsync(partKey(slot, id, i), options)));
  });
}

/**
 * «Borrar todos mis datos de este teléfono»: removes the unsent sealed text of each owner this phone has had, whatever
 * state it is in (an unreadable pointer is deleted too: the chunks are unreachable without it). Owners that are not
 * valid ids are skipped. Reports a failure only after trying every owner.
 */
export function forgetChatOutbox(owners: readonly string[]): Promise<void> {
  return serial(async () => {
    let failure: unknown = null;
    for (const owner of new Set(owners)) {
      if (!APP_USER_ID_RE.test(owner)) continue;
      const slot = ownerSlot(owner);
      try {
        const p = await pointer(slot).catch(() => null);
        await SecureStore.deleteItemAsync(slot, options);
        if (p) await Promise.allSettled(Array.from({ length: p.count }, (_, i) => SecureStore.deleteItemAsync(partKey(slot, p.id, i), options)));
      } catch (error) {
        failure = error;
      }
    }
    if (failure) throw failure;
  });
}
