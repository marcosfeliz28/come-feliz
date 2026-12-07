import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { fromBase64 } from './base64';
import { CHECKIN_PHOTO_MAX_BYTES } from './checkinPhotos';
import { compressForAnalysis, resizeTarget } from './photoCompress';

/**
 * A progress photo for the check-in (point 60), ready to seal: re-encoded as JPEG, at most 1024 px, aiming at 300 KB,
 * which also drops its metadata (EXIF, location). Throws 'too_big' when even the smallest step is over the limit.
 */
export async function prepareCheckInPhoto(asset: { uri: string; width: number; height: number }): Promise<Uint8Array> {
  const photo = await compressForAnalysis(async (maxSide, quality) => {
    let context = ImageManipulator.manipulate(asset.uri);
    const size = resizeTarget(asset.width, asset.height, maxSide);
    if (size) context = context.resize(size);
    const image = await context.renderAsync();
    const saved = await image.saveAsync({ compress: quality, format: SaveFormat.JPEG, base64: true });
    if (!saved.base64) throw new Error('no base64');
    return saved.base64;
  });
  const bytes = fromBase64(photo.base64);
  if (!bytes || bytes.length === 0) throw new Error('bad_photo');
  if (bytes.length > CHECKIN_PHOTO_MAX_BYTES) throw new Error('too_big');
  return bytes;
}
