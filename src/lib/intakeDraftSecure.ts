import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { kvDelete, kvGet, kvSet } from '../db/repo';
import { INTAKE_DRAFT_KV, type IntakeDraftStore } from './intakeDraft';

/*
 * Where the in-progress health form (src/lib/intakeDraft.ts) is kept on the phone: the system's secure storage
 * (Keychain / Android Keystore, this device only), never the SQLite file, which Android's own backup may copy
 * (security audit of 7 December 2026, F1). SecureStore holds small values only, so the draft is cut into chunks behind
 * a tiny pointer, like the chat outbox (src/lib/chatTextOutbox.ts): the chunks are written first, then the pointer,
 * then the chunks of the previous version are deleted. Without a committed pointer there is no draft.
 *
 * Older versions kept the draft in the kv table (key `intakeDraft`). It is moved once: the first read (at app start,
 * or when the form opens) copies it here, reads the copy back and only then deletes the kv row; if the secure write
 * fails, the kv copy is kept and still used. On the web there is no secure storage: the browser's own storage (kv,
 * device-only in backups) keeps it, as before.
 */

export type SecureBackend = {
  getItemAsync: (key: string) => Promise<string | null>;
  setItemAsync: (key: string, value: string) => Promise<void>;
  deleteItemAsync: (key: string) => Promise<void>;
};

const INTAKE_POINTER = 'come-feliz.intake-draft.v1';
// Some iOS versions limit the size of one value; the chunks are ASCII (see `encode`), so 1,800 characters are 1,800 bytes.
export const DRAFT_CHUNK_SIZE = 1800;
// 30 questions × 1,000 characters, every one escaped as \uXXXX, still fits (about 100 chunks).
export const DRAFT_MAX_CHUNKS = 128;
const ID = /^[a-z0-9]{12}$/;

type Pointer = { id: string; count: number };

/** JSON with every non-ASCII character escaped, so each chunk is plain ASCII and its size in bytes is known. */
function encode(value: unknown): string {
  return JSON.stringify(value).replace(/[\u007f-￿]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
}

function newId(): string {
  let id = '';
  while (id.length < 12) id += Math.random().toString(36).slice(2);
  return id.slice(0, 12);
}

/**
 * The draft store over a secure backend, moving the old kv copy (`legacy`) once. Every operation runs in call order.
 * `opts` lets another draft (the weekly check-in, src/lib/checkinDraft.ts) use the same chunked storage under its own key
 * and pointer; by default it is the health form's.
 */
export function createSecureDraftStore(secure: SecureBackend, legacy: IntakeDraftStore, opts: { key?: string; pointer?: string } = {}): IntakeDraftStore {
  const KEY = opts.key ?? INTAKE_DRAFT_KV;
  const POINTER = opts.pointer ?? INTAKE_POINTER;
  const partKey = (id: string, index: number) => `${POINTER}.${id}.${index}`;
  let tail: Promise<unknown> = Promise.resolve();
  let legacyGone = false;
  const serial = <T>(run: () => Promise<T>): Promise<T> => {
    const current = tail.then(run);
    tail = current.then(() => {}, () => {});
    return current;
  };
  const only = (key: string) => {
    if (key !== KEY) throw new Error('intake_draft_key');
  };

  /** The committed pointer, or null when there is none or it is not one of ours. A failed read throws. */
  const pointer = async (): Promise<Pointer | null> => {
    const raw = await secure.getItemAsync(POINTER);
    if (raw === null) return null;
    try {
      const p = JSON.parse(raw) as Partial<Pointer> | null;
      if (p && typeof p.id === 'string' && ID.test(p.id) && Number.isInteger(p.count) && p.count! >= 1 && p.count! <= DRAFT_MAX_CHUNKS) return { id: p.id, count: p.count! };
    } catch {
      // Not ours: no draft.
    }
    return null;
  };

  /** The stored text, or null when a chunk is missing or too long (an interrupted clean-up): no draft. */
  const readText = async (p: Pointer): Promise<string | null> => {
    let text = '';
    for (let i = 0; i < p.count; i++) {
      const part = await secure.getItemAsync(partKey(p.id, i));
      if (part === null || part.length > DRAFT_CHUNK_SIZE) return null;
      text += part;
    }
    return text;
  };

  const deleteParts = (p: Pointer | null) =>
    p ? Promise.allSettled(Array.from({ length: p.count }, (_, i) => secure.deleteItemAsync(partKey(p.id, i)))) : Promise.resolve([]);

  /** Writes a new version and returns its text; throws (leaving the previous version committed) when it could not. */
  const write = async (value: unknown): Promise<string> => {
    const text = encode(value);
    const count = Math.ceil(text.length / DRAFT_CHUNK_SIZE);
    if (count < 1 || count > DRAFT_MAX_CHUNKS) throw new Error('intake_draft_too_large');
    const previous = await pointer();
    const next: Pointer = { id: newId(), count };
    let pointerTried = false;
    try {
      for (let i = 0; i < count; i++) await secure.setItemAsync(partKey(next.id, i), text.slice(i * DRAFT_CHUNK_SIZE, (i + 1) * DRAFT_CHUNK_SIZE));
      pointerTried = true;
      await secure.setItemAsync(POINTER, JSON.stringify(next));
    } catch (error) {
      // A failed pointer write may still have landed: then both versions' chunks are kept, never a pointer to nothing.
      if (!pointerTried) await deleteParts(next);
      throw error;
    }
    if (previous && previous.id !== next.id) await deleteParts(previous);
    return text;
  };

  const forgetLegacy = async () => {
    if (legacyGone) return;
    await legacy.remove(KEY);
    legacyGone = true;
  };

  return {
    get: (key) =>
      serial(async () => {
        only(key);
        const p = await pointer();
        if (p) {
          const text = await readText(p);
          if (text === null) return null;
          try {
            return JSON.parse(text) as unknown;
          } catch {
            return null;
          }
        }
        if (legacyGone) return null;
        const old = await legacy.get(KEY);
        if (old === null || old === undefined) {
          legacyGone = true;
          return null;
        }
        try {
          const text = await write(old);
          const back = await pointer();
          // The kv row goes only once the secure copy reads back exactly.
          if (back && (await readText(back)) === text) await forgetLegacy();
        } catch {
          // The secure storage failed: the kv copy stays and is still the draft; the next read tries again.
        }
        return old;
      }),
    set: (key, value) =>
      serial(async () => {
        only(key);
        await write(value);
        // A copy left in kv by an earlier failed move must not outlive the new version.
        await forgetLegacy().catch(() => {});
      }),
    remove: (key) =>
      serial(async () => {
        only(key);
        const p = await pointer();
        if (p) {
          await secure.deleteItemAsync(POINTER);
          await deleteParts(p);
        }
        legacyGone = false;
        await forgetLegacy();
      }),
  };
}

const options = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
const legacyKv: IntakeDraftStore = { get: kvGet, set: kvSet, remove: kvDelete };

/** The store the form uses: secure storage on the phone, the browser's storage on the web. */
export const intakeDraftStore: IntakeDraftStore =
  Platform.OS === 'web'
    ? legacyKv
    : createSecureDraftStore(
        {
          getItemAsync: (key) => SecureStore.getItemAsync(key, options),
          setItemAsync: (key, value) => SecureStore.setItemAsync(key, value, options),
          deleteItemAsync: (key) => SecureStore.deleteItemAsync(key, options),
        },
        legacyKv,
      );

/** At app start: moves a draft an older version left in the kv table. Never throws. */
export async function migrateIntakeDraft(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await intakeDraftStore.get(INTAKE_DRAFT_KV);
  } catch {
    // Tried again when the form opens or at the next start.
  }
}
