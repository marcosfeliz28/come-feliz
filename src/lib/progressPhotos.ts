import { deleteProgressPhotoRow, insertProgressPhoto, listProgressPhotoRows } from '../db/repo';
import { createPhotoStore, type PhotoSource } from './photoStore';

/** Progress photos (improvement 5, Avanzado): private, only on this phone (src/lib/photoStore.ts). */
export type ProgressPhoto = { id: number; date: string; uri: string };

const store = createPhotoStore({
  dirName: 'progreso',
  listRows: listProgressPhotoRows,
  deleteRow: deleteProgressPhotoRow,
});

/** Saves a copy of the picked photo (resized, without metadata) for `date`. */
export async function addProgressPhoto(source: PhotoSource, date: string): Promise<void> {
  await store.add(source, date, (file) => insertProgressPhoto(date, file));
}

/** The photos, oldest first; the list repairs itself (rows without files, files without rows). */
export async function listProgressPhotos(): Promise<ProgressPhoto[]> {
  return (await store.list()).map((p) => ({ id: p.id, date: p.date, uri: p.uri }));
}

export function deleteProgressPhoto(photo: ProgressPhoto): Promise<void> {
  return store.remove(photo);
}
