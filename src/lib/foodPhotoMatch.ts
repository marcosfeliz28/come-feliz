import type { FoodArtKind } from './foodArt';

/**
 * Which foods may show one of the app's food photos (assets/food-photos, made with ChatGPT on
 * 2 October 2026; see docs/AUDITORIA.md). Unlike the drawings (src/lib/foodArt.ts), which follow
 * name rules and are plainly drawings, a photo looks like the real thing, so it is shown only for
 * foods reviewed one by one, by key, against what the photo shows:
 *
 * - `exact`: the photo shows this food (white rice for «Arroz blanco», diced mango for «Mango»).
 * - a `group`: the photo shows another food of the same group (stewed red beans for «Lentejas
 *   cocidas»); the food's screen says so in words, and never calls it a photo of that food.
 *
 * Every other food keeps its drawing, also when a photo of its kind exists (an apple never shows
 * the mango). A photo never stands for the portion, the ingredients or the nutrition logged.
 */

/** The photo kinds, one per file: what each one shows is `photo.shows.<kind>` in src/i18n. */
export type FoodPhotoKind = Extract<
  FoodArtKind,
  | 'plate'
  | 'rice'
  | 'beans'
  | 'chicken'
  | 'eggs'
  | 'fish'
  | 'meat'
  | 'salad'
  | 'viveres'
  | 'tostones'
  | 'oats'
  | 'fruit'
  | 'soup'
  | 'bread'
  | 'dairy'
  | 'drink'
  | 'coffee'
  | 'sweet'
>;

/** Groups a photo may illustrate for a food it doesn't show: `photo.group.<group>` in src/i18n. */
export type FoodPhotoGroup = 'legumes' | 'stewedMeat' | 'oats' | 'bread' | 'dairy' | 'fish';

export type FoodPhotoMatch = { kind: FoodPhotoKind; group?: FoodPhotoGroup };

const exact = (kind: FoodPhotoKind): FoodPhotoMatch => ({ kind });
const group = (kind: FoodPhotoKind, g: FoodPhotoGroup): FoodPhotoMatch => ({ kind, group: g });

/**
 * Reviewed against src/data/foods-latam.ts and assets/data/generic-foods.db (October 2026). Left
 * out on purpose, among others: brown rice, concón and chofán (they look different), refried beans,
 * egg whites, ground beef, sliced bread, yogurt, other fruits and juices, and raw ingredients.
 */
const BY_KEY: Record<string, FoodPhotoMatch> = {
  // Arroz blanco cocido.
  'local:do-arroz-blanco': exact('rice'),
  'local:b-arroz-blanco-hervido': exact('rice'),
  'gen:US168878': exact('rice'),
  'gen:US168880': exact('rice'),
  'gen:US168882': exact('rice'),
  'gen:US168930': exact('rice'),
  'gen:US168932': exact('rice'),
  'gen:US168935': exact('rice'),
  // Habichuelas rojas guisadas.
  'local:do-habichuelas-rojas': exact('beans'),
  'local:do-habichuelas-negras': group('beans', 'legumes'),
  'local:do-habichuelas-blancas': group('beans', 'legumes'),
  'local:do-guandules-guisados': group('beans', 'legumes'),
  'local:b-lentejas': group('beans', 'legumes'),
  'gen:US174285': group('beans', 'legumes'),
  'gen:US175194': group('beans', 'legumes'),
  // Huevos hervidos.
  'local:b-huevo-hervido': exact('eggs'),
  'gen:US173424': exact('eggs'),
  'gen:US2707154': exact('eggs'),
  // Res guisada.
  'local:do-res-guisada': exact('meat'),
  'local:do-chivo-guisado': group('meat', 'stewedMeat'),
  'local:do-cerdo-guisado': group('meat', 'stewedMeat'),
  'local:do-rabo-guisado': group('meat', 'stewedMeat'),
  'gen:US2706503': group('meat', 'stewedMeat'),
  // Ensalada verde.
  'local:do-ensalada-verde': exact('salad'),
  // Avena cocida con guineo.
  'local:dr-avena-caliente': group('oats', 'oats'),
  'local:b-avena-cruda': group('oats', 'oats'),
  'gen:US173905': group('oats', 'oats'),
  // Mango.
  'local:fr-mango': exact('fruit'),
  'gen:US169910': exact('fruit'),
  'gen:US2709242': exact('fruit'),
  // Pan de agua.
  'local:do-pan-de-agua': exact('bread'),
  'gen:US172675': exact('bread'),
  'local:do-pan-sobao': group('bread', 'bread'),
  // Un vaso de leche y queso blanco: always the group, since it shows both.
  'local:b-leche-entera': group('dairy', 'dairy'),
  'local:b-leche-descremada': group('dairy', 'dairy'),
  'local:b-queso-blanco': group('dairy', 'dairy'),
  'local:do-queso-frito': group('dairy', 'dairy'),
  'gen:US746782': group('dairy', 'dairy'),
  'gen:US2705755': group('dairy', 'dairy'),
  'gen:US172223': group('dairy', 'dairy'),
  // Jugo de chinola.
  'local:dr-jugo-chinola': exact('drink'),
  'gen:US169110': exact('drink'),
  'gen:US2709328': exact('drink'),
  // Café negro.
  'local:dr-cafe-negro': exact('coffee'),
  'local:dr-cafe-azucar': exact('coffee'),
  'gen:US171890': exact('coffee'),
  // Flan.
  'local:la-flan': exact('sweet'),
  'gen:US167574': exact('sweet'),
  // Photos still to arrive: until their file is added (src/components/foodPhotos.ts) these foods
  // keep their drawing.
  'local:do-pollo-guisado': exact('chicken'),
  'gen:US2706710': exact('chicken'),
  'local:b-tilapia': group('fish', 'fish'),
  'local:do-mangu': exact('viveres'),
  'local:do-tostones': exact('tostones'),
  'gen:US168199': exact('tostones'),
  'local:do-sancocho': exact('soup'),
  'gen:US2707128': exact('soup'),
};

/** The photo a food may show, by its key (`local:…`, `gen:…`); null for every other food. */
export function foodPhotoFor(key: string | null | undefined): FoodPhotoMatch | null {
  return (key && BY_KEY[key]) || null;
}

/** A meal's photo: that of its food with the most calories (the same food as mealArtFor's drawing). */
export function mealPhotoFor(entries: readonly { foodKey: string; kcal: number }[]): FoodPhotoMatch | null {
  if (entries.length === 0) return null;
  const main = entries.reduce((a, b) => (b.kcal > a.kcal ? b : a));
  return foodPhotoFor(main.foodKey);
}

/** For tests and the audit: every reviewed key. */
export const FOOD_PHOTO_KEYS: readonly string[] = Object.keys(BY_KEY);
