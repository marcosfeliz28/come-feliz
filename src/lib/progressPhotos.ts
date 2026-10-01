import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { deleteProgressPhotoRow, insertProgressPhoto, listProgressPhotoRows } from '../db/repo';
import { resizeTarget } from './photoCompress';

/**
 * Progress photos (improvement 5, Avanzado). They are private and never leave the phone: they are
 * not sent to any server and don't travel in backups (a backup is a text file; the photos would
 * make it huge and would expose them wherever the backup is kept). Re-encoding drops the metadata
 * (EXIF, location). Deleting the app deletes them.
 */
export const PROGRESS_PHOTO_MAX_SIDE = 1600;
const DIR_NAME = 'progreso';
/** Photos being saved right now: their file exists before their row, so the clean-up waits. */
let saving = 0;

export type ProgressPhoto = { id: number; date: string; uri: string };

function photoDir(): Directory {
  const dir = new Directory(Paths.document, DIR_NAME);
  if (!dir.exists) dir.create({ intermediates: true });
  return dir;
}

/** Saves a copy of the picked photo (resized, without metadata) for `date`. */
export async function addProgressPhoto(source: { uri: string; width: number; height: number }, date: string): Promise<void> {
  saving++;
  try {
    await saveCopy(source, date);
  } finally {
    saving--;
  }
}

async function saveCopy(source: { uri: string; width: number; height: number }, date: string): Promise<void> {
  let context = ImageManipulator.manipulate(source.uri);
  const size = resizeTarget(source.width, source.height, PROGRESS_PHOTO_MAX_SIDE);
  if (size) context = context.resize(size);
  const image = await context.renderAsync();
  const saved = await image.saveAsync({ compress: 0.8, format: SaveFormat.JPEG });
  const name = `${date}-${Date.now()}.jpg`;
  const target = new File(photoDir(), name);
  new File(saved.uri).move(target);
  try {
    await insertProgressPhoto(date, name);
  } catch (error) {
    // No row, no file: nothing is left behind.
    if (target.exists) target.delete();
    throw error;
  }
}

/**
 * The photos, oldest first. Rows whose file is gone are removed, and files without a row are deleted,
 * so the list and the folder always match.
 */
export async function listProgressPhotos(): Promise<ProgressPhoto[]> {
  const dir = photoDir();
  const rows = await listProgressPhotoRows();
  const out: ProgressPhoto[] = [];
  const known = new Set<string>();
  for (const row of rows) {
    const file = new File(dir, row.file);
    if (!file.exists) {
      await deleteProgressPhotoRow(row.id);
      continue;
    }
    known.add(row.file);
    out.push({ id: row.id, date: row.date, uri: file.uri });
  }
  if (saving === 0) {
    for (const entry of dir.list()) {
      if (entry instanceof File && !known.has(entry.name)) entry.delete();
    }
  }
  return out;
}

export async function deleteProgressPhoto(photo: ProgressPhoto): Promise<void> {
  await deleteProgressPhotoRow(photo.id);
  const file = new File(photo.uri);
  if (file.exists) file.delete();
}
