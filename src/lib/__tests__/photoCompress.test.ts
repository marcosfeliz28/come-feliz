/// <reference types="jest" />
import { base64Bytes, compressForAnalysis, PHOTO_STEPS, PHOTO_TARGET_BYTES, resizeTarget } from '../photoCompress';

const b64OfBytes = (n: number) => 'A'.repeat(Math.ceil(n / 3) * 4);

describe('photo compression', () => {
  it('measures base64 payload bytes', () => {
    expect(base64Bytes('QUJD')).toBe(3);
    expect(base64Bytes('QUI=')).toBe(2);
    expect(base64Bytes('QQ==')).toBe(1);
  });

  it('never enlarges, and keeps the aspect ratio by limiting the longest side', () => {
    expect(resizeTarget(800, 600, 1024)).toBeNull();
    expect(resizeTarget(4032, 3024, 1024)).toEqual({ width: 1024 });
    expect(resizeTarget(3024, 4032, 1024)).toEqual({ height: 1024 });
  });

  it('starts at JPEG 80 % / 1024 px and stops at the first step within 300 KB', async () => {
    const calls: [number, number][] = [];
    const photo = await compressForAnalysis(async (side, quality) => {
      calls.push([side, quality]);
      return b64OfBytes(quality >= 0.65 ? 400 * 1024 : 250 * 1024);
    });
    expect(calls[0]).toEqual([1024, 0.8]);
    expect(calls).toHaveLength(3);
    expect(photo).toMatchObject({ side: 1024, quality: 0.5, fitsTarget: true });
    expect(photo.bytes).toBeLessThanOrEqual(PHOTO_TARGET_BYTES);
  });

  it('returns the smallest result when nothing reaches the target (the caller checks the server limit)', async () => {
    let i = 0;
    const sizes = [900, 800, 700, 650, 660].map((k) => k * 1024);
    const photo = await compressForAnalysis(async () => b64OfBytes(sizes[i++]!));
    expect(i).toBe(PHOTO_STEPS.length);
    expect(photo).toMatchObject({ side: 800, quality: 0.6, fitsTarget: false });
  });
});
