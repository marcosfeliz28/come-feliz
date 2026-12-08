import { sha256 } from '@noble/hashes/sha256';

import { toBase64Url } from './base64';
import { open, seal, type BoxKeys, type Random, type SealedBox } from './e2e';

/*
 * Progress photos in the weekly check-in (docs/AUDITORIA-PLANES.md, point 60). Pure and shared by the app and the
 * Central. A photo is a JPEG the phone re-encoded (at most 1024 px, without metadata), cut into parts; each part is
 * its own cf-box-v1 sealed for Marcos and for the phone, the same sealing as every chat attachment, and uploaded with
 * POST /v1/chat/photo-part. The server can't open it and doesn't know which check-in it belongs to: the check-in text,
 * itself encrypted, carries each photo's id, size, parts and SHA-256, and the Central checks them after opening.
 */

export const CHECKIN_PHOTO_LIMITS = { photos: 3, partBytes: 384 * 1024, parts: 3 } as const;
export const CHECKIN_PHOTO_MAX_BYTES = CHECKIN_PHOTO_LIMITS.partBytes * CHECKIN_PHOTO_LIMITS.parts;

/** L3-11 (GEM-031): the angle the client may tag a photo with, never required. */
export const CHECKIN_PHOTO_ANGLES = ['front', 'side', 'back'] as const;
export type CheckInPhotoAngle = (typeof CHECKIN_PHOTO_ANGLES)[number];
export const isCheckInPhotoAngle = (v: unknown): v is CheckInPhotoAngle => typeof v === 'string' && (CHECKIN_PHOTO_ANGLES as readonly string[]).includes(v);

/** `angle` is optional (L3-11): older check-ins and older Centrals simply have none. */
export type CheckInPhotoRef = { id: string; size: number; parts: number; sha256: string; angle?: CheckInPhotoAngle };

const ID = /^[A-Za-z0-9_-]{16,64}$/;
const SHA = /^[0-9a-f]{64}$/;
const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');

/** Whether the bytes start like a JPEG. */
export function isJpeg(bytes: Uint8Array): boolean {
  return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

export const newCheckInPhotoId = (random: Random) => toBase64Url(random(18));

/** The reference that goes in the check-in text; throws 'not_jpeg', 'empty' or 'too_big'. */
export function checkInPhotoRef(id: string, bytes: Uint8Array, angle?: CheckInPhotoAngle): CheckInPhotoRef {
  if (!ID.test(id)) throw new Error('bad_photo');
  if (bytes.length === 0) throw new Error('empty');
  if (bytes.length > CHECKIN_PHOTO_MAX_BYTES) throw new Error('too_big');
  if (!isJpeg(bytes)) throw new Error('not_jpeg');
  return { id, size: bytes.length, parts: Math.ceil(bytes.length / CHECKIN_PHOTO_LIMITS.partBytes), sha256: hex(sha256(bytes)), ...(isCheckInPhotoAngle(angle) ? { angle } : {}) };
}

/** A reference as read from a check-in text, or null when anything is off. */
export function sanitizeCheckInPhotoRef(raw: unknown): CheckInPhotoRef | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== 'string' || !ID.test(r.id)) return null;
  if (typeof r.size !== 'number' || !Number.isInteger(r.size) || r.size < 1 || r.size > CHECKIN_PHOTO_MAX_BYTES) return null;
  if (r.parts !== Math.ceil(r.size / CHECKIN_PHOTO_LIMITS.partBytes)) return null;
  if (typeof r.sha256 !== 'string' || !SHA.test(r.sha256)) return null;
  // An unknown angle is dropped, never a reason to drop the photo.
  return { id: r.id, size: r.size, parts: r.parts as number, sha256: r.sha256, ...(isCheckInPhotoAngle(r.angle) ? { angle: r.angle } : {}) };
}

export function splitCheckInPhoto(bytes: Uint8Array): Uint8Array[] {
  const out: Uint8Array[] = [];
  for (let at = 0; at < bytes.length; at += CHECKIN_PHOTO_LIMITS.partBytes) out.push(bytes.subarray(at, at + CHECKIN_PHOTO_LIMITS.partBytes));
  return out;
}

/** Puts the opened parts together and checks size, hash and that it is a JPEG. Throws 'bad_photo' on any difference. */
export function joinCheckInPhoto(parts: readonly Uint8Array[], ref: CheckInPhotoRef): Uint8Array {
  if (parts.length !== ref.parts) throw new Error('bad_photo');
  const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
  if (out.length !== ref.size) throw new Error('bad_photo');
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  if (hex(sha256(out)) !== ref.sha256 || !isJpeg(out)) throw new Error('bad_photo');
  return out;
}

export type CheckInPhotoUpload = {
  random: Random;
  /** POST /v1/chat/photo-part */
  part: (id: string, idx: number, total: number, box: SealedBox) => Promise<unknown>;
};

/** Seals each part for the coach and for this phone and uploads it; returns the reference for the check-in text. */
export async function uploadCheckInPhoto(deps: CheckInPhotoUpload, session: { me: BoxKeys; coachKey: string }, bytes: Uint8Array, id = newCheckInPhotoId(deps.random)): Promise<CheckInPhotoRef> {
  const ref = checkInPhotoRef(id, bytes);
  const parts = splitCheckInPhoto(bytes);
  for (let idx = 0; idx < parts.length; idx++) {
    await deps.part(ref.id, idx, parts.length, seal(parts[idx]!, session.me, [session.coachKey, session.me.publicKey], deps.random));
  }
  return ref;
}

/** The Central: fetches, opens (only from the client's key) and checks one photo of a check-in. */
export async function fetchCheckInPhoto(
  fetchPart: (id: string, idx: number) => Promise<{ box: SealedBox; total: number }>,
  me: BoxKeys,
  clientKey: string,
  ref: CheckInPhotoRef,
): Promise<Uint8Array> {
  const parts: Uint8Array[] = [];
  for (let idx = 0; idx < ref.parts; idx++) {
    const { box, total } = await fetchPart(ref.id, idx);
    if (total !== ref.parts) throw new Error('bad_photo');
    parts.push(open(box, me, clientKey));
  }
  return joinCheckInPhoto(parts, ref);
}
