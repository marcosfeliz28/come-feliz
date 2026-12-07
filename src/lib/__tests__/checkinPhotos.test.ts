/// <reference types="jest" />
/* Check-in photos (audit point 60): references, parts and the checks after opening; sealed like chat attachments. */
import { CHECKIN_PHOTO_LIMITS, checkInPhotoRef, fetchCheckInPhoto, isJpeg, joinCheckInPhoto, sanitizeCheckInPhotoRef, splitCheckInPhoto, uploadCheckInPhoto } from '../checkinPhotos';
import { generateBoxKeys, type SealedBox } from '../e2e';

const random = (n: number) => {
  const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) out[i] = Math.floor(Math.random() * 256);
  return out;
};
const jpeg = (size: number) => {
  const out = random(size);
  out.set([0xff, 0xd8, 0xff, 0xe1], 0);
  return out;
};

describe('check-in photos', () => {
  it('a reference says size, parts and hash; a broken one is dropped', () => {
    const bytes = jpeg(CHECKIN_PHOTO_LIMITS.partBytes + 10);
    const ref = checkInPhotoRef('photo_id_000000000001', bytes);
    expect(ref).toMatchObject({ size: bytes.length, parts: 2 });
    expect(sanitizeCheckInPhotoRef(ref)).toEqual(ref);
    expect(sanitizeCheckInPhotoRef({ ...ref, parts: 3 })).toBeNull();
    expect(sanitizeCheckInPhotoRef({ ...ref, id: '../x' })).toBeNull();
    expect(isJpeg(new TextEncoder().encode('%PDF-'))).toBe(false);
  });

  it('joins only the same bytes back', () => {
    const bytes = jpeg(CHECKIN_PHOTO_LIMITS.partBytes * 2 + 1);
    const ref = checkInPhotoRef('photo_id_000000000002', bytes);
    const parts = splitCheckInPhoto(bytes);
    expect(parts).toHaveLength(3);
    expect(joinCheckInPhoto(parts, ref)).toEqual(bytes);
    expect(() => joinCheckInPhoto([parts[1]!, parts[0]!, parts[2]!], ref)).toThrow('bad_photo');
    expect(() => joinCheckInPhoto(parts.slice(0, 2), ref)).toThrow('bad_photo');
  });

  it('sealed for the coach and the phone; only the client key opens it in the Central', async () => {
    const phone = generateBoxKeys(random);
    const coach = generateBoxKeys(random);
    const stored = new Map<string, { box: SealedBox; total: number }>();
    const bytes = jpeg(5000);
    const ref = await uploadCheckInPhoto({ random, part: async (id, idx, total, box) => void stored.set(`${id}:${idx}`, { box, total }) }, { me: phone, coachKey: coach.publicKey }, bytes);
    expect(stored.get(`${ref.id}:0`)!.box.keys.map((k) => k.to).sort()).toEqual([coach.publicKey, phone.publicKey].sort());
    const fetchPart = async (id: string, idx: number) => stored.get(`${id}:${idx}`)!;
    expect(await fetchCheckInPhoto(fetchPart, coach, phone.publicKey, ref)).toEqual(bytes);
    await expect(fetchCheckInPhoto(fetchPart, coach, generateBoxKeys(random).publicKey, ref)).rejects.toThrow();
  });
});
