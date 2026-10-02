/// <reference types="jest" />
/*
 * The app's food photos (ChatGPT, 2 October 2026): which foods show one, and the files themselves.
 */
import { LOCAL_FOODS } from '../../data/foods-latam';
import { es } from '../../i18n/es';
import { mealArtFor } from '../foodArt';
import { FOOD_PHOTO_KEYS, foodPhotoFor, mealPhotoFor } from '../foodPhotoMatch';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const path = require('node:path') as { join(...parts: string[]): string };
const fs = require('node:fs') as {
  readFileSync: { (file: string): Uint8Array; (file: string, enc: 'utf8'): string };
  existsSync(file: string): boolean;
};
const { DatabaseSync } = require('node:sqlite') as {
  DatabaseSync: new (file: string, opts?: object) => { prepare: (sql: string) => { get: (...p: unknown[]) => unknown } };
};
/* eslint-enable @typescript-eslint/no-require-imports */

declare const __dirname: string; // set by Node; the app's tsconfig has no Node types

const root = path.join(__dirname, '..', '..', '..');
const generic = new DatabaseSync(path.join(root, 'assets', 'data', 'generic-foods.db'), { readOnly: true });

/** Width and height of a baseline or progressive JPEG, from its SOF marker. */
function jpegSize(bytes: Uint8Array): [number, number] {
  expect([bytes[0], bytes[1]]).toEqual([0xff, 0xd8]);
  let i = 2;
  while (i < bytes.length) {
    const marker = bytes[i + 1];
    const length = (bytes[i + 2] << 8) | bytes[i + 3];
    if (marker >= 0xc0 && marker <= 0xc3) return [(bytes[i + 7] << 8) | bytes[i + 8], (bytes[i + 5] << 8) | bytes[i + 6]];
    i += 2 + length;
  }
  throw new Error('no SOF marker');
}

describe('food photos', () => {
  it('every reviewed key is a food that exists', () => {
    for (const key of FOOD_PHOTO_KEYS) {
      const [source, id] = key.split(':');
      if (source === 'local') expect(LOCAL_FOODS.some((f) => f.id === id)).toBe(true);
      else if (source === 'gen') expect(generic.prepare('select id from foods where id = ?').get(id)).toBeTruthy();
      else throw new Error(`unexpected key ${key}`);
    }
  });

  it('shows a photo only for reviewed foods: a photo of its kind is not enough', () => {
    expect(foodPhotoFor('local:fr-mango')).toEqual({ kind: 'fruit' });
    expect(foodPhotoFor('local:do-habichuelas-rojas')).toEqual({ kind: 'beans' });
    // Same kind of drawing, but the photo would show another food.
    expect(foodPhotoFor('local:fr-manzana')).toBeNull();
    expect(foodPhotoFor('local:b-arroz-integral')).toBeNull();
    expect(foodPhotoFor('local:b-clara-huevo')).toBeNull();
    expect(foodPhotoFor('local:dr-jugo-naranja')).toBeNull();
    expect(foodPhotoFor('custom:12')).toBeNull();
    expect(foodPhotoFor(undefined)).toBeNull();
  });

  it('a photo of another food of the group names the group', () => {
    expect(foodPhotoFor('local:b-lentejas')).toEqual({ kind: 'beans', group: 'legumes' });
    expect(foodPhotoFor('local:do-chivo-guisado')).toEqual({ kind: 'meat', group: 'stewedMeat' });
    // Milk and cheese in one photo: always the group, also for milk.
    expect(foodPhotoFor('local:b-leche-entera')).toEqual({ kind: 'dairy', group: 'dairy' });
    for (const key of FOOD_PHOTO_KEYS) {
      const match = foodPhotoFor(key)!;
      expect(es.foodPhoto.shows[match.kind]).toBeTruthy();
      if (match.group) expect(es.foodPhoto.group[match.group]).toBeTruthy();
    }
  });

  it("a meal shows the photo of the same food as its drawing (the one with the most calories)", () => {
    const entries = [
      { name: 'Arroz blanco (con aceite)', foodKey: 'local:do-arroz-blanco', kcal: 300 },
      { name: 'Habichuelas rojas guisadas', foodKey: 'local:do-habichuelas-rojas', kcal: 180 },
    ];
    expect(mealArtFor(entries)).toBe('rice');
    expect(mealPhotoFor(entries)).toEqual({ kind: 'rice' });
    const apple = [{ name: 'Manzana', foodKey: 'local:fr-manzana', kcal: 80 }];
    expect(mealPhotoFor(apple)).toBeNull();
    expect(mealPhotoFor([])).toBeNull();
  });

  it('every registered photo exists in both sizes, square, as JPEG', () => {
    const source = fs.readFileSync(path.join(root, 'src', 'components', 'foodPhotos.ts'), 'utf8');
    // The object itself, not the example in its comment.
    const registry = source.slice(source.indexOf('export const FOOD_PHOTOS'));
    const files = [...registry.matchAll(/require\('\.\.\/\.\.\/(assets\/food-photos\/[a-z-]+(?:-384)?\.jpg)'\)/g)].map((m) => m[1]);
    expect(files.length).toBeGreaterThanOrEqual(24);
    for (const file of files) {
      const full = path.join(root, file);
      expect(fs.existsSync(full)).toBe(true);
      const size = file.endsWith('-384.jpg') ? 384 : 1024;
      expect(jpegSize(fs.readFileSync(full))).toEqual([size, size]);
    }
  });
});
