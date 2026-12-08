/// <reference types="jest" />
/*
 * L2-04: the copies of the photos chosen for a check-in draft, on expo-file-system's own in-memory mock: a picked photo is
 * copied synchronously into the app's cache (the draft keeps the copy's address), a photo that cannot be copied keeps its
 * own address with nothing thrown, the photos whose file is gone drop out, and the folder is emptied after sending.
 */
import { File, Paths } from 'expo-file-system';

import { clearDraftPhotos, existingDraftPhotos, keepDraftPhoto } from '../checkinDraftPhotos';

const picked = () => {
  const f = new File(Paths.cache, 'ImagePicker', `p-${Math.random().toString(36).slice(2)}.jpg`);
  f.create({ intermediates: true });
  f.write('jpeg');
  return f;
};

describe('check-in draft photos', () => {
  it('copies a picked photo into the draft folder right away, and keeps only the photos still there', () => {
    const source = picked();
    const kept = keepDraftPhoto({ uri: source.uri, width: 30, height: 40 });
    expect(kept.uri).toContain('/chequeo-borrador/');
    expect(new File(kept.uri).exists).toBe(true);
    expect(kept).toMatchObject({ width: 30, height: 40 });
    const gone = { uri: `${Paths.cache.uri}nada.jpg`, width: 1, height: 1 };
    expect(existingDraftPhotos([kept, gone])).toEqual([kept]);
    clearDraftPhotos();
    expect(new File(kept.uri).exists).toBe(false);
    expect(source.exists).toBe(true);
  });

  it('a photo that cannot be copied keeps its own address, with nothing thrown', () => {
    const missing = { uri: `${Paths.cache.uri}no-existe.jpg`, width: 1, height: 1 };
    expect(keepDraftPhoto(missing)).toEqual(missing);
  });
});
