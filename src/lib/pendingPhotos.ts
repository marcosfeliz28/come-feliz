import { deletePendingPhotoRow, insertPendingPhoto, listPendingPhotoRows } from '../db/repo';
import { createPhotoStore, type PhotoSource } from './photoStore';
import type { MealType } from './types';

/**
 * Improvement 28, «Foto ahora, anotar después»: a photo of a plate taken when there is no time to
 * log it. It stays private on the phone (src/lib/photoStore.ts) until the user logs that meal and
 * says so; nothing is estimated from it unless the user chooses to analyze it with AI later.
 */
export type PendingPhoto = { id: number; date: string; meal: MealType; uri: string };

const store = createPhotoStore({
  dirName: 'por-anotar',
  listRows: listPendingPhotoRows,
  deleteRow: deletePendingPhotoRow,
});

export async function addPendingPhoto(source: PhotoSource, date: string, meal: MealType): Promise<void> {
  await store.add(source, `${date}-${meal}`, (file) => insertPendingPhoto(date, meal, file));
}

/** Photos waiting to be logged, oldest first (the list repairs itself like progress photos). */
export async function listPendingPhotos(): Promise<PendingPhoto[]> {
  return (await store.list()).map((p) => ({ id: p.id, date: p.date, meal: p.meal, uri: p.uri }));
}

export function deletePendingPhoto(photo: PendingPhoto): Promise<void> {
  return store.remove(photo);
}
