import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { resizeTarget } from './photoCompress';

/**
 * Private photos kept in a folder of the app, each with a row in the database: progress photos
 * (improvement 5) and photos to log later (improvement 28). They never leave the phone: they are not
 * sent anywhere and don't travel in backups (a backup is a text file; the photos would make it huge
 * and would expose them wherever the backup is kept). The copy is re-encoded, which drops the
 * metadata (EXIF, location). Deleting the app deletes them.
 */
export const PRIVATE_PHOTO_MAX_SIDE = 1600;

export type PhotoSource = { uri: string; width: number; height: number };

export function createPhotoStore<Row extends { id: number; file: string }>(options: {
  dirName: string;
  listRows: () => Promise<Row[]>;
  deleteRow: (id: number) => Promise<void>;
}) {
  /** Photos being saved right now: their file exists before their row, so the clean-up waits. */
  let saving = 0;

  const dir = () => {
    const d = new Directory(Paths.document, options.dirName);
    if (!d.exists) d.create({ intermediates: true });
    return d;
  };

  /**
   * Saves a copy (resized, without metadata) under a name that starts with `prefix`, then its row
   * with `insertRow(fileName)`.
   */
  async function add(source: PhotoSource, prefix: string, insertRow: (file: string) => Promise<number>): Promise<void> {
    saving++;
    try {
      let context = ImageManipulator.manipulate(source.uri);
      const size = resizeTarget(source.width, source.height, PRIVATE_PHOTO_MAX_SIDE);
      if (size) context = context.resize(size);
      const image = await context.renderAsync();
      const saved = await image.saveAsync({ compress: 0.8, format: SaveFormat.JPEG });
      const name = `${prefix}-${Date.now()}.jpg`;
      const target = new File(dir(), name);
      new File(saved.uri).move(target);
      try {
        await insertRow(name);
      } catch (error) {
        // No row, no file: nothing is left behind.
        if (target.exists) target.delete();
        throw error;
      }
    } finally {
      saving--;
    }
  }

  /**
   * The rows with their file's uri. Rows whose file is gone are removed, and files without a row are
   * deleted, so the list and the folder always match.
   */
  async function list(): Promise<(Row & { uri: string })[]> {
    const folder = dir();
    const rows = await options.listRows();
    const out: (Row & { uri: string })[] = [];
    const known = new Set<string>();
    for (const row of rows) {
      const file = new File(folder, row.file);
      if (!file.exists) {
        await options.deleteRow(row.id);
        continue;
      }
      known.add(row.file);
      out.push({ ...row, uri: file.uri });
    }
    if (saving === 0) {
      for (const entry of folder.list()) {
        if (entry instanceof File && !known.has(entry.name)) entry.delete();
      }
    }
    return out;
  }

  async function remove(photo: { id: number; uri: string }): Promise<void> {
    await options.deleteRow(photo.id);
    const file = new File(photo.uri);
    if (file.exists) file.delete();
  }

  return { add, list, remove };
}
