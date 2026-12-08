import { Directory, File, Paths } from 'expo-file-system';

import type { CheckInDraftPhoto } from './checkinDraft';

/*
 * L2-04: the photos chosen for a check-in in progress. The picker's own file may be cleaned up by the picker, so a copy is
 * kept in this app's cache (never in a backup: neither iCloud nor Android's backup copy the cache), and the draft keeps
 * that copy's address. If the system clears the cache, a photo is simply gone from the draft, never an error. The folder
 * is emptied once the check-in is sent or its photos are kept with the progress photos.
 */

const FOLDER = 'chequeo-borrador';

const folder = () => {
  const dir = new Directory(Paths.cache, FOLDER);
  if (!dir.exists) dir.create({ intermediates: true });
  return dir;
};

/** A copy of a picked photo for the draft; the original address when the copy cannot be made. */
export function keepDraftPhoto(photo: CheckInDraftPhoto): CheckInDraftPhoto {
  try {
    const source = new File(photo.uri);
    const target = new File(folder(), `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`);
    source.copySync(target);
    return { ...photo, uri: target.uri };
  } catch {
    return photo;
  }
}

/** The draft's photos whose file is still there. */
export function existingDraftPhotos(photos: readonly CheckInDraftPhoto[]): CheckInDraftPhoto[] {
  return photos.filter((p) => {
    try {
      return new File(p.uri).exists;
    } catch {
      return false;
    }
  });
}

/** Deletes the draft's copies (after sending). Never throws. */
export function clearDraftPhotos(): void {
  try {
    const dir = new Directory(Paths.cache, FOLDER);
    if (dir.exists) dir.delete();
  } catch {
    // The system clears the cache anyway.
  }
}
