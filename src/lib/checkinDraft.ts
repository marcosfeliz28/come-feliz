import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { kvDelete, kvGet, kvSet } from '../db/repo';
import { CHECKIN_LIMITS } from './checkin';
import { CHECKIN_PHOTO_LIMITS, isCheckInPhotoAngle, type CheckInPhotoAngle } from './checkinPhotos';
import type { IntakeDraftStore } from './intakeDraft';
import { createSecureDraftStore } from './intakeDraftSecure';

/*
 * L2-04: the weekly check-in in progress, kept so closing the app half way does not lose it (like the health form,
 * src/lib/intakeDraft.ts). Its answers can be personal (how the week went, measurements, a question for the coach): on
 * the phone it lives in the secure storage (Keychain / Keystore, this device only), on the web in the browser's storage
 * under a DEVICE_ONLY_KV key (src/lib/backup.ts). Never exported, never sent anywhere. The photos chosen are copies in the
 * app's cache (src/lib/checkinDraftPhotos.ts), never in a backup.
 *
 * A draft belongs to one profile owner and one week: another owner's, or an older week's, is ignored (and replaced by the
 * next save). It is deleted once the check-in is sent; the screen's send lock keeps a second send from starting.
 */

export const CHECKIN_DRAFT_KV = 'checkinDraft';
const POINTER = 'come-feliz.checkin-draft.v1';

/** `angle`: the optional tag of L3-11 (front, side or back). */
export type CheckInDraftPhoto = { uri: string; width: number; height: number; angle?: CheckInPhotoAngle };

export type CheckInDraft = {
  feeling: 1 | 2 | 3 | 4 | 5;
  shareWeight: boolean;
  hardest: string;
  proud: string;
  question: string;
  waist: string;
  hip: string;
  photos: CheckInDraftPhoto[];
  sendPhotos: boolean;
};

type Stored = CheckInDraft & { v: 1; owner: string | null; week: string };

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
const photo = (v: unknown): CheckInDraftPhoto | null => {
  if (!v || typeof v !== 'object') return null;
  const p = v as Record<string, unknown>;
  if (typeof p.uri !== 'string' || !p.uri || typeof p.width !== 'number' || typeof p.height !== 'number') return null;
  if (!Number.isFinite(p.width) || !Number.isFinite(p.height) || p.width <= 0 || p.height <= 0) return null;
  return { uri: p.uri, width: p.width, height: p.height, ...(isCheckInPhotoAngle(p.angle) ? { angle: p.angle } : {}) };
};

/** What a draft may hold, in the shape the screen edits; anything else is dropped. */
export function sanitizeCheckInDraft(raw: unknown): CheckInDraft | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const feeling = r.feeling === 1 || r.feeling === 2 || r.feeling === 3 || r.feeling === 4 || r.feeling === 5 ? r.feeling : 3;
  const photos = (Array.isArray(r.photos) ? r.photos : []).map(photo).filter((p): p is CheckInDraftPhoto => p !== null).slice(0, CHECKIN_PHOTO_LIMITS.photos);
  return {
    feeling,
    shareWeight: r.shareWeight === true,
    hardest: text(r.hardest, CHECKIN_LIMITS.textChars),
    proud: text(r.proud, CHECKIN_LIMITS.textChars),
    question: text(r.question, CHECKIN_LIMITS.textChars),
    waist: text(r.waist, 6),
    hip: text(r.hip, 6),
    photos,
    sendPhotos: r.sendPhotos === true,
  };
}

/** True when nothing was answered yet (the defaults): no draft is kept for an untouched form. */
export function isEmptyCheckInDraft(d: CheckInDraft): boolean {
  return d.feeling === 3 && !d.shareWeight && !d.hardest && !d.proud && !d.question && !d.waist && !d.hip && d.photos.length === 0 && !d.sendPhotos;
}

/** Saves the draft of this owner and week (an untouched form removes it). Resolves false when the storage failed; never throws. */
export async function saveCheckInDraft(store: IntakeDraftStore, owner: string | null, week: string, draft: CheckInDraft): Promise<boolean> {
  try {
    const clean = sanitizeCheckInDraft(draft);
    if (!clean || isEmptyCheckInDraft(clean)) {
      await store.remove(CHECKIN_DRAFT_KV);
      return true;
    }
    const stored: Stored = { v: 1, owner, week, ...clean };
    await store.set(CHECKIN_DRAFT_KV, stored);
    return true;
  } catch {
    return false;
  }
}

/** The draft of this owner and week, or null (none, another owner's, an older week's, unreadable). Never throws. */
export async function loadCheckInDraft(store: IntakeDraftStore, owner: string | null, week: string): Promise<CheckInDraft | null> {
  try {
    const raw = (await store.get(CHECKIN_DRAFT_KV)) as Partial<Stored> | null;
    if (!raw || typeof raw !== 'object' || raw.v !== 1 || raw.owner !== owner || raw.week !== week) return null;
    const draft = sanitizeCheckInDraft(raw);
    return draft && !isEmptyCheckInDraft(draft) ? draft : null;
  } catch {
    return null;
  }
}

/** Deletes the draft (after sending, or when the data of this phone is deleted). Never throws. */
export async function clearCheckInDraft(store: IntakeDraftStore): Promise<void> {
  try {
    await store.remove(CHECKIN_DRAFT_KV);
  } catch {
    // The next save replaces it; a draft of another week is ignored anyway.
  }
}

const options = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
const kvStore: IntakeDraftStore = { get: kvGet, set: kvSet, remove: kvDelete };
/** No older copy to move: the check-in never had a draft before. */
const noLegacy: IntakeDraftStore = { get: async () => null, set: async () => undefined, remove: async () => undefined };

/** The store the check-in uses: secure storage on the phone, the browser's storage on the web. */
export const checkInDraftStore: IntakeDraftStore =
  Platform.OS === 'web'
    ? kvStore
    : createSecureDraftStore(
        {
          getItemAsync: (key) => SecureStore.getItemAsync(key, options),
          setItemAsync: (key, value) => SecureStore.setItemAsync(key, value, options),
          deleteItemAsync: (key) => SecureStore.deleteItemAsync(key, options),
        },
        noLegacy,
        { key: CHECKIN_DRAFT_KV, pointer: POINTER },
      );
