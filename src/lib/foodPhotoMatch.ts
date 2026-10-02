import type { FoodArtKind } from './foodArt';
import { FOODS_WITH_OWN_PHOTO } from './foodPhotoIds';

/**
 * Which foods may show one of the app's 21 food photos (assets/food-photos, received on 2 October
 * 2026: 18 made with ChatGPT, 3 with Higgsfield; see docs/AUDITORIA.md). Unlike the drawings
 * (src/lib/foodArt.ts), which follow name rules and are plainly drawings, a photo looks like the real
 * thing, so it is shown only for foods reviewed one by one, by key, against what the photo shows.
 * The most specific photo wins: a food's own photo (the 153 requested one by one, named by the food's
 * id; src/lib/foodPhotoIds.ts), then the photo of its exact preparation (a fried egg shows the fried
 * egg, never the boiled ones), then the photo of its group.
 *
 * - `exact`: the photo shows this food (white rice for «Arroz blanco», diced mango for «Mango»).
 * - a `group`: the photo shows another food of the same group (stewed red beans for «Lentejas
 *   cocidas»); the food's screen says so in words, and never calls it a photo of that food.
 *
 * Every other food keeps its drawing, also when a photo of its kind exists (an apple never shows
 * the mango, an omelet never shows the scrambled eggs, butter never shows the oil). The same choice
 * is used everywhere (Hoy, search, the food's screen, Tu plato, ideas). A photo never stands for the
 * portion, the ingredients or the nutrition logged.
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
  | 'friedEgg'
  | 'scrambledEgg'
  | 'oil'
>;

/** Groups a photo may illustrate for a food it doesn't show: `photo.group.<group>` in src/i18n. */
export type FoodPhotoGroup = 'legumes' | 'stewedMeat' | 'oats' | 'bread' | 'dairy' | 'fish';

/**
 * A food's photo: one of the 21 by kind (with the group it illustrates, when it shows another food),
 * or the food's own photo (`food`, its id), which keeps the kind for the «bandera» of a meal.
 */
export type FoodPhotoMatch = { kind: FoodPhotoKind; group?: FoodPhotoGroup; food?: undefined } | { food: string; kind?: FoodPhotoKind; group?: undefined };

const exact = (kind: FoodPhotoKind): FoodPhotoMatch => ({ kind });
const group = (kind: FoodPhotoKind, g: FoodPhotoGroup): FoodPhotoMatch => ({ kind, group: g });

/**
 * Reviewed against src/data/foods-latam.ts and assets/data/generic-foods.db (October 2026). Left
 * out on purpose, among others: brown rice, concón and chofán (they look different), refried beans,
 * egg whites, eggs whose preparation is unknown or mixed («hervido o escalfado», «tortilla de huevo o
 * huevos revueltos»), omelets, butter, margarine and cooking spray, ground beef, sliced bread,
 * yogurt, other fruits and juices, and raw ingredients.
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
  // Huevos hervidos, huevo frito y huevos revueltos: each egg its own photo.
  'local:b-huevo-hervido': exact('eggs'),
  'gen:US173424': exact('eggs'),
  'local:do-huevo-frito': exact('friedEgg'),
  'gen:US173423': exact('friedEgg'),
  'local:b-huevos-revueltos': exact('scrambledEgg'),
  'gen:US172187': exact('scrambledEgg'),
  // Aceite vegetal (liquid cooking oils only).
  'local:b-aceite': exact('oil'),
  'gen:US171025': exact('oil'),
  'gen:US171029': exact('oil'),
  'gen:US171411': exact('oil'),
  'gen:US171413': exact('oil'),
  'gen:US172336': exact('oil'),
  // Pollo guisado.
  'local:do-pollo-guisado': exact('chicken'),
  'gen:US2706710': exact('chicken'),
  // Un filete de pescado a la plancha.
  'local:b-tilapia': group('fish', 'fish'),
  // Mangú, tostones y sancocho.
  'local:do-mangu': exact('viveres'),
  'local:do-tostones': exact('tostones'),
  'gen:US168199': exact('tostones'),
  'local:do-sancocho': exact('soup'),
  'gen:US2707128': exact('soup'),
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
};

/** The photo a food may show, by its key (`local:…`, `gen:…`); null for every other food. */
export function foodPhotoFor(key: string | null | undefined, own: ReadonlySet<string> = FOODS_WITH_OWN_PHOTO): FoodPhotoMatch | null {
  if (!key) return null;
  const curated = BY_KEY[key] ?? null;
  if (key.startsWith('local:') && own.has(key.slice(6))) return { food: key.slice(6), kind: curated?.kind };
  return curated;
}

/**
 * A meal's photo. A meal with white rice, beans and chicken or meat is the «bandera»: the photo of
 * that plate. Any other meal shows the photo of its food with the most calories (the same food as
 * mealArtFor's drawing), or none.
 */
export function mealPhotoFor(entries: readonly { foodKey: string; kcal: number }[]): FoodPhotoMatch | null {
  if (entries.length === 0) return null;
  const kinds = new Set(entries.map((e) => foodPhotoFor(e.foodKey)?.kind));
  if (kinds.has('rice') && kinds.has('beans') && (kinds.has('chicken') || kinds.has('meat'))) return exact('plate');
  const main = entries.reduce((a, b) => (b.kcal > a.kcal ? b : a));
  return foodPhotoFor(main.foodKey);
}

/** For tests and the audit: every reviewed key. */
export const FOOD_PHOTO_KEYS: readonly string[] = Object.keys(BY_KEY);
