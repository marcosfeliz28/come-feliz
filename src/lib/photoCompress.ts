/**
 * Prepares a meal photo for the AI analysis: JPEG, longest side at most 1024 px (never enlarged),
 * aiming at ≤ 300 KB. Re-encoding also drops the photo's metadata (EXIF, location).
 * 300 KB is a target, not a guarantee: quality and then size go down only within legible limits,
 * and the caller still checks the server's hard limit.
 */
export const PHOTO_MAX_SIDE = 1024;
export const PHOTO_TARGET_BYTES = 300 * 1024;
/** The server's limit on the base64 text of the image (server/src/lib/validation.ts). */
export const SERVER_MAX_BASE64_CHARS = 2_000_000;

/** Tried in order until one fits the target. */
export const PHOTO_STEPS: readonly { side: number; quality: number }[] = [
  { side: 1024, quality: 0.8 },
  { side: 1024, quality: 0.65 },
  { side: 1024, quality: 0.5 },
  { side: 800, quality: 0.6 },
  { side: 800, quality: 0.45 },
];

/** Bytes of the data behind a base64 string. */
export function base64Bytes(base64: string): number {
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}

export type CompressedPhoto = { base64: string; bytes: number; side: number; quality: number; fitsTarget: boolean };

/**
 * Runs the steps with `encode(maxSide, quality)` (which must never enlarge the image) and returns the
 * first result within the target, or the smallest one if none is.
 */
export async function compressForAnalysis(
  encode: (maxSide: number, quality: number) => Promise<string>,
): Promise<CompressedPhoto> {
  let smallest: CompressedPhoto | null = null;
  for (const step of PHOTO_STEPS) {
    const base64 = await encode(step.side, step.quality);
    const bytes = base64Bytes(base64);
    const result = { base64, bytes, side: step.side, quality: step.quality, fitsTarget: bytes <= PHOTO_TARGET_BYTES };
    if (result.fitsTarget) return result;
    if (!smallest || bytes < smallest.bytes) smallest = result;
  }
  return smallest!;
}

/** Size to resize to so the longest side is at most `maxSide`, or null to keep the original size. */
export function resizeTarget(width: number, height: number, maxSide: number): { width: number } | { height: number } | null {
  if (width <= maxSide && height <= maxSide) return null;
  return width >= height ? { width: maxSide } : { height: maxSide };
}
