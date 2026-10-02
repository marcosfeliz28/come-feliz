/// <reference types="jest" />
/*
 * The app's 21 food photos (ChatGPT and Higgsfield, 2 October 2026): which foods show one, and the
 * files themselves against the delivery's manifest.
 */
import { LOCAL_FOODS } from '../../data/foods-latam';
import { es } from '../../i18n/es';
import { mealArtFor } from '../foodArt';
import { FOOD_PHOTO_KEYS, foodPhotoFor, mealPhotoFor } from '../foodPhotoMatch';
import { FOODS_WITH_OWN_PHOTO } from '../foodPhotoIds';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const path = require('node:path') as { join(...parts: string[]): string };
const fs = require('node:fs') as {
  readFileSync: { (file: string): Uint8Array; (file: string, enc: 'utf8'): string };
  existsSync(file: string): boolean;
};
const { createHash } = require('node:crypto') as { createHash(alg: string): { update(b: Uint8Array): { digest(enc: 'hex'): string } } };
const { DatabaseSync } = require('node:sqlite') as {
  DatabaseSync: new (file: string, opts?: object) => { prepare: (sql: string) => { get: (...p: unknown[]) => unknown } };
};
/* eslint-enable @typescript-eslint/no-require-imports */

declare const __dirname: string; // set by Node; the app's tsconfig has no Node types

const root = path.join(__dirname, '..', '..', '..');
/** No food with its own photo: to check the reviewed choice by kind, which the batches of own photos don't change. */
const NONE: ReadonlySet<string> = new Set();
const generic = new DatabaseSync(path.join(root, 'assets', 'data', 'generic-foods.db'), { readOnly: true });

/** Width and height of a WebP file (lossy, lossless or extended). */
function webpSize(b: Uint8Array): [number, number] {
  const tag = (i: number, n: number) => String.fromCharCode(...b.slice(i, i + n));
  expect(tag(0, 4) + tag(8, 4)).toBe('RIFFWEBP');
  const chunk = tag(12, 4);
  if (chunk === 'VP8 ') return [((b[27] << 8) | b[26]) & 0x3fff, ((b[29] << 8) | b[28]) & 0x3fff];
  if (chunk === 'VP8L') return [1 + (((b[22] & 0x3f) << 8) | b[21]), 1 + (((b[24] & 0x0f) << 10) | (b[23] << 2) | ((b[22] & 0xc0) >> 6))];
  if (chunk === 'VP8X') return [1 + (b[24] | (b[25] << 8) | (b[26] << 16)), 1 + (b[27] | (b[28] << 8) | (b[29] << 16))];
  throw new Error(`unknown WebP chunk ${chunk}`);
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
    expect(foodPhotoFor('local:fr-mango', NONE)).toEqual({ kind: 'fruit' });
    expect(foodPhotoFor('local:do-habichuelas-rojas', NONE)).toEqual({ kind: 'beans' });
    expect(foodPhotoFor('local:do-mangu', NONE)).toEqual({ kind: 'viveres' });
    // Same kind of drawing, but the photo would show another food.
    expect(foodPhotoFor('local:fr-manzana', NONE)).toBeNull(); // not the mango
    expect(foodPhotoFor('local:b-pavo-pechuga', NONE)).toBeNull(); // not the stewed chicken
    expect(foodPhotoFor('local:b-papa-hervida', NONE)).toBeNull(); // not the mangú
    expect(foodPhotoFor('local:b-arroz-integral', NONE)).toBeNull();
    expect(foodPhotoFor('local:b-clara-huevo', NONE)).toBeNull();
    expect(foodPhotoFor('local:dr-jugo-naranja', NONE)).toBeNull();
    expect(foodPhotoFor('custom:12', NONE)).toBeNull();
    expect(foodPhotoFor(undefined, NONE)).toBeNull();
  });

  it('each egg shows its own photo, and an omelet or an egg of unknown preparation keeps its drawing', () => {
    expect(foodPhotoFor('local:b-huevo-hervido', NONE)).toEqual({ kind: 'eggs' });
    expect(foodPhotoFor('local:do-huevo-frito', NONE)).toEqual({ kind: 'friedEgg' });
    expect(foodPhotoFor('gen:US173423', NONE)).toEqual({ kind: 'friedEgg' });
    expect(foodPhotoFor('local:b-huevos-revueltos', NONE)).toEqual({ kind: 'scrambledEgg' });
    expect(foodPhotoFor('gen:US172187', NONE)).toEqual({ kind: 'scrambledEgg' });
    expect(foodPhotoFor('gen:US172185', NONE)).toBeNull(); // Omelet / tortilla de huevo
    expect(foodPhotoFor('gen:US2707198', NONE)).toBeNull(); // Tortilla de huevo o huevos revueltos
    expect(foodPhotoFor('gen:US2707154', NONE)).toBeNull(); // Huevo hervido o escalfado
  });

  it('the oil photo is only for liquid oils, never butter, margarine or spray', () => {
    expect(foodPhotoFor('local:b-aceite', NONE)).toEqual({ kind: 'oil' });
    expect(foodPhotoFor('gen:US171411', NONE)).toEqual({ kind: 'oil' }); // soy
    expect(foodPhotoFor('local:b-mantequilla', NONE)).toBeNull();
    expect(foodPhotoFor('local:b-mantequilla-mani', NONE)).toBeNull();
    expect(foodPhotoFor('gen:US172346', NONE)).toBeNull(); // margarine
    expect(foodPhotoFor('gen:US173410', NONE)).toBeNull(); // butter
    expect(foodPhotoFor('gen:US171430', NONE)).toBeNull(); // cooking spray
  });

  it('a photo of another food of the group names the group', () => {
    expect(foodPhotoFor('local:b-lentejas')).toEqual({ kind: 'beans', group: 'legumes' });
    expect(foodPhotoFor('local:do-chivo-guisado')).toEqual({ kind: 'meat', group: 'stewedMeat' });
    // Milk and cheese in one photo: always the group, also for milk.
    expect(foodPhotoFor('local:b-leche-entera')).toEqual({ kind: 'dairy', group: 'dairy' });
    for (const key of FOOD_PHOTO_KEYS) {
      const match = foodPhotoFor(key)!;
      if (match.kind) expect(es.foodPhoto.shows[match.kind]).toBeTruthy();
      if (match.group) expect(es.foodPhoto.group[match.group]).toBeTruthy();
    }
  });

  it('a meal shows the bandera when it has white rice, beans and chicken or meat; else its main food', () => {
    const bandera = [
      { name: 'Arroz blanco (con aceite)', foodKey: 'local:do-arroz-blanco', kcal: 300 },
      { name: 'Habichuelas rojas guisadas', foodKey: 'local:do-habichuelas-rojas', kcal: 180 },
      { name: 'Pollo guisado', foodKey: 'local:do-pollo-guisado', kcal: 250 },
    ];
    expect(mealPhotoFor(bandera)).toEqual({ kind: 'plate' });
    const withGoat = [...bandera.slice(0, 2), { name: 'Chivo guisado', foodKey: 'local:do-chivo-guisado', kcal: 240 }];
    expect(mealPhotoFor(withGoat)).toEqual({ kind: 'plate' });
    // Without the beans it is not the bandera: the photo of the food with the most calories, as the drawing.
    const riceAndChicken = [bandera[0], bandera[2]];
    expect(mealArtFor(riceAndChicken)).toBe('rice');
    expect(mealPhotoFor(riceAndChicken)).toEqual({ kind: 'rice' });
    const ownFood = [{ name: 'Mi receta', foodKey: 'custom:7', kcal: 80 }];
    expect(mealPhotoFor(ownFood)).toBeNull();
    expect(mealPhotoFor([])).toBeNull();
  });

  it('choosing a photo never changes the foods or the diary entries', () => {
    const entry = Object.freeze({ name: 'Huevo frito', foodKey: 'local:do-huevo-frito', kcal: 90, protein: 6.3, grams: 46 });
    const entries = Object.freeze([entry]);
    const before = JSON.stringify(entries);
    expect(mealPhotoFor(entries)).toEqual({ kind: 'friedEgg' });
    expect(JSON.stringify(entries)).toBe(before);
    const food = LOCAL_FOODS.find((f) => f.id === 'do-huevo-frito')!;
    const foodBefore = JSON.stringify(food);
    foodPhotoFor(`local:${food.id}`);
    expect(JSON.stringify(food)).toBe(foodBefore);
  });

  it("a food's own photo comes first, and keeps its kind for the meal's bandera", () => {
    const own = new Set(['do-pollo-guisado', 'fr-manzana']);
    expect(foodPhotoFor('local:fr-manzana', own)).toEqual({ food: 'fr-manzana', kind: undefined });
    expect(foodPhotoFor('local:do-pollo-guisado', own)).toEqual({ food: 'do-pollo-guisado', kind: 'chicken' });
    // Only built-in foods have their own photo; the rest keep the reviewed choice.
    expect(foodPhotoFor('gen:US2706710', own)).toEqual({ kind: 'chicken' });
    expect(foodPhotoFor('local:b-lentejas', own)).toEqual({ kind: 'beans', group: 'legumes' });
    // With the photos in the app: each one shows its own (orange juice, never the passion fruit juice).
    for (const id of FOODS_WITH_OWN_PHOTO) expect(foodPhotoFor(`local:${id}`)?.food).toBe(id);
    expect(foodPhotoFor('local:dr-jugo-naranja')).toEqual({ food: 'dr-jugo-naranja', kind: undefined });
  });

  it('every food with its own photo is a built-in food with both files (scripts/import-food-photos.py)', () => {
    const source = fs.readFileSync(path.join(root, 'src', 'components', 'foodPhotosByFood.ts'), 'utf8');
    const registered = [...source.matchAll(/^  '([a-z0-9-]+)': \{/gm)].map((m) => m[1]);
    expect(registered.sort()).toEqual([...FOODS_WITH_OWN_PHOTO].sort());
    for (const id of FOODS_WITH_OWN_PHOTO) {
      expect(LOCAL_FOODS.some((f) => f.id === id)).toBe(true);
      expect(webpSize(fs.readFileSync(path.join(root, 'assets', 'food-photos', 'webp', `${id}.webp`)))).toEqual([1024, 1024]);
      expect(webpSize(fs.readFileSync(path.join(root, 'assets', 'food-photos', 'thumbs', `${id}.webp`)))).toEqual([384, 384]);
    }
  });

  it('every registered photo exists in both sizes, square WebP, as delivered (manifest checksums)', () => {
    const source = fs.readFileSync(path.join(root, 'src', 'components', 'foodPhotos.ts'), 'utf8');
    const registry = source.slice(source.indexOf('export const FOOD_PHOTOS'));
    const files = [...registry.matchAll(/require\('\.\.\/\.\.\/(assets\/food-photos\/(?:thumbs|webp)\/[a-z-]+\.webp)'\)/g)].map((m) => m[1]);
    expect(files).toHaveLength(42);
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'docs', 'fotos-comida', 'manifest.json'), 'utf8')) as {
      assets: { variants: Record<'webp' | 'thumb', { path: string; sha256: string; dimensions: [number, number] }> }[];
    };
    const expected = new Map(manifest.assets.flatMap((a) => [a.variants.webp, a.variants.thumb].map((v) => [v.path, v] as const)));
    for (const file of files) {
      const bytes = fs.readFileSync(path.join(root, file));
      const delivered = expected.get(file);
      expect(delivered).toBeDefined();
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(delivered!.sha256);
      expect(webpSize(bytes)).toEqual(delivered!.dimensions);
      expect(delivered!.dimensions[0]).toBe(file.includes('/thumbs/') ? 384 : 1024);
    }
  });
});
