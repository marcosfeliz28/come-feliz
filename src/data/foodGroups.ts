import type { FoodCategory } from '../lib/types';
import type { AddedSugar, FoodGroup, FoodQuality, Preparation } from '../lib/foodQuality';

/**
 * Food group of each built-in food (src/data/foods-latam.ts) for the Plato Come Feliz and the traffic
 * light. Most come from the food's category; Dominican and Latin dishes, and the foods whose category
 * isn't their group (plantains and roots are «víveres», avocado and nuts are fats, ham and sausages
 * processed meats), are listed one by one. Mixed dishes (moro, sancocho, locrio…) are «platos mixtos».
 *
 * Tags, from each recipe as cooked here (review of 3 October 2026; each one shown in the review
 * workbook so a professional can correct it):
 *   - how it is cooked: 'deepFried' (in plenty of oil, battered or breaded: tostones, pica pollo,
 *     chicharrón, frituras), 'fried' (in a pan with some fat: a fried egg, chuleta, salami) or
 *     'noAddedFat'; untagged = not fried. The fat is in the food's values either way;
 *   - its sugar (FDA's added sugars): by default 'none' for fruit, vegetables, plain dairy, meat, fish,
 *     eggs, beans, fats and plain roots and grains (their sugar is their own), 'unknown' for the rest;
 *     'sugar:unknown' / 'sugar:none' / 'sugar:all' change it for one food;
 *   - 'liquid' (drunk: milk; drinks and plant drinks always), 'alcohol', 'solidFat', 'sweetened'.
 */

type Tag = 'deepFried' | 'fried' | 'noAddedFat' | 'solidFat' | 'sweetened' | 'alcohol' | 'liquid' | 'sugar:none' | 'sugar:all' | 'sugar:unknown';
type Entry = FoodGroup | [FoodGroup, ...Tag[]];

const BY_ID: Record<string, Entry> = {
  // Dominican dishes
  'do-mangu': 'starch',
  'do-salami-frito': ['processed', 'fried'],
  'do-queso-frito': ['dairy', 'fried'],
  'do-huevo-frito': ['protein', 'fried'],
  'do-arroz-blanco': 'starch',
  'do-concon': 'starch',
  'do-habichuelas-rojas': 'protein',
  'do-habichuelas-negras': 'protein',
  'do-habichuelas-blancas': 'protein',
  'do-guandules-guisados': 'protein',
  'do-moro-guandules': 'mixed',
  'do-moro-habichuelas-rojas': 'mixed',
  'do-moro-habichuelas-negras': 'mixed',
  'do-locrio-pollo': 'mixed',
  'do-locrio-salami': 'mixed',
  'do-arroz-con-pollo': 'mixed',
  'do-sancocho': 'mixed',
  'do-asopao-pollo': 'mixed',
  'do-pollo-guisado': 'protein',
  'do-pollo-frito': ['protein', 'deepFried'],
  'do-pica-pollo': ['protein', 'deepFried'],
  'do-pollo-horno': 'protein',
  'do-res-guisada': 'protein',
  'do-carne-molida': 'protein',
  'do-cerdo-guisado': 'protein',
  'do-chuleta-frita': ['protein', 'fried'],
  'do-chicharron-cerdo': ['protein', 'deepFried'],
  'do-chicharron-pollo': ['protein', 'deepFried'],
  'do-chivo-guisado': 'protein',
  'do-rabo-guisado': 'protein',
  'do-pescado-frito': ['protein', 'deepFried'],
  'do-bacalao-guisado': 'protein',
  'do-arenque-guisado': 'processed',
  'do-camarones-guisados': 'protein',
  'do-longaniza-frita': ['processed', 'fried'],
  'do-tostones': ['starch', 'deepFried'],
  'do-maduros-fritos': ['starch', 'fried'],
  'do-platano-verde-hervido': 'starch',
  'do-platano-maduro-hervido': 'starch',
  'do-yuca-hervida': 'starch',
  'do-batata-hervida': 'starch',
  'do-yautia-hervida': 'starch',
  'do-guineitos-hervidos': 'starch',
  'do-mofongo': ['starch', 'deepFried'],
  'do-pastelon-maduro': 'mixed',
  'do-pasteles-en-hoja': 'mixed',
  'do-quipe': ['mixed', 'deepFried'],
  'do-pastelito-pollo': ['mixed', 'deepFried'],
  'do-catibia': ['mixed', 'deepFried'],
  'do-yaniqueque': ['starch', 'deepFried', 'sugar:unknown'],
  'do-bollitos-yuca': ['mixed', 'deepFried'],
  'do-casabe': 'starch',
  'do-pan-de-agua': ['starch', 'sugar:unknown'],
  'do-pan-sobao': ['starch', 'sugar:unknown'],
  'do-espaguetis': 'mixed',
  'do-berenjena-guisada': 'veg',
  'do-tayota-guisada': 'veg',
  'do-ensalada-verde': 'veg',
  'do-ensalada-rusa': 'mixed',
  'do-ensalada-coditos': 'mixed',
  'do-habichuelas-con-dulce': 'treat',
  'do-arroz-con-leche': 'treat',
  'do-majarete': 'treat',
  'do-dulce-leche-cortada': 'treat',
  'do-bizcocho': 'treat',
  'do-chofan': ['mixed', 'fried'],
  'do-mondongo': 'protein',
  'do-yuca-frita': ['starch', 'deepFried'],
  'do-chimi': 'mixed',
  // Other Latin dishes
  'la-arepa': 'starch',
  'la-arepa-queso': 'mixed',
  'la-empanada-carne': 'mixed',
  'la-taco-pastor': 'mixed',
  'la-taco-pollo': 'mixed',
  'la-burrito': 'mixed',
  'la-quesadilla': 'mixed',
  'la-tortilla-maiz': 'starch',
  'la-tortilla-harina': ['starch', 'sugar:unknown'],
  'la-frijoles-refritos': ['protein', 'fried'],
  'la-gallo-pinto': 'mixed',
  'la-pupusa-queso': 'mixed',
  'la-ceviche': 'protein',
  'la-tamal': 'mixed',
  'la-pozole': 'mixed',
  'la-papa-huancaina': 'mixed',
  'la-arroz-con-gandules': 'mixed',
  'la-mofongo-camarones': ['mixed', 'deepFried'],
  'la-tres-leches': 'treat',
  'la-flan': 'treat',
  'la-guacamole': 'fat',
  // Basic foods whose category isn't their group
  'b-jamon-pavo': 'processed',
  'b-salami': 'processed',
  'b-salchicha': 'processed',
  'b-whey': 'other',
  'b-papa-hervida': 'starch',
  'b-pure-papa': 'starch',
  'b-maiz': 'starch',
  'b-granola': ['starch', 'sweetened', 'sugar:unknown'],
  'b-corn-flakes': ['starch', 'sweetened', 'sugar:unknown'],
  'b-mantequilla': ['fat', 'solidFat'],
  'b-mani': 'fat',
  'b-almendras': 'fat',
  'b-galletas-soda': ['starch', 'sugar:unknown'],
  'b-papitas': ['treat', 'deepFried'],
  'b-papas-fritas': ['starch', 'deepFried'],
  'b-pizza-queso': 'mixed',
  'b-ketchup': 'other',
  'fr-aguacate': 'fat',
  'fr-coco': 'fat',
  'fr-guineo-maduro': 'fruit',
  'dr-cerveza': ['drink', 'alcohol'],
  'dr-ron': ['drink', 'alcohol'],
  // Sugar that isn't the default of their group, and milk (drunk).
  'b-pan-integral': ['starch', 'sugar:unknown'],
  'b-pan-blanco': ['starch', 'sugar:unknown'],
  'b-mayonesa': ['fat', 'sugar:unknown'],
  'b-mantequilla-mani': ['fat', 'sugar:unknown'],
  'b-azucar': ['treat', 'sugar:all'],
  'b-miel': ['treat', 'sugar:all'],
  'dr-refresco-cola': ['drink', 'sugar:all'],
  // A 100 % juice keeps its group and is a liquid (as in the generic list); sweetened juices are drinks.
  'dr-jugo-naranja': ['fruit', 'liquid', 'sugar:none'],
  // «Limón (jugo)»: lime juice, as the generic lemon and lime juices.
  'fr-limon': ['fruit', 'liquid', 'sugar:none'],
  'dr-agua-coco': ['drink', 'sugar:none'],
  'dr-cafe-negro': ['drink', 'sugar:none'],
  'b-leche-entera': ['dairy', 'liquid'],
  'b-leche-descremada': ['dairy', 'liquid'],
};

/** The group a category means, for the foods not listed above. */
const BY_CATEGORY: Record<FoodCategory, FoodGroup> = {
  dominican: 'mixed',
  latin: 'mixed',
  fruit: 'fruit',
  vegetable: 'veg',
  protein: 'protein',
  dairy: 'dairy',
  grain: 'starch',
  drink: 'drink',
  snack: 'treat',
  fat: 'fat',
  sweet: 'treat',
  other: 'other',
};

/** Added sugar by group when a food has no tag (see the header). */
const DEFAULT_ADDED_SUGAR: Record<FoodGroup, AddedSugar> = {
  fruit: 'none',
  veg: 'none',
  dairy: 'none',
  protein: 'none',
  fat: 'none',
  starch: 'none',
  processed: 'unknown',
  treat: 'unknown',
  drink: 'unknown',
  plantDrink: 'unknown',
  mixed: 'unknown',
  other: 'unknown',
};

export type LocalQuality = Pick<FoodQuality, 'group' | 'preparation' | 'addedSugar' | 'alcohol' | 'liquid' | 'solidFat' | 'sweetened'>;

/** Group and tags of a built-in food. */
export function localFoodGroup(id: string, category: FoodCategory): LocalQuality {
  const entry = BY_ID[id] ?? BY_CATEGORY[category];
  const [group, ...tags] = Array.isArray(entry) ? entry : [entry];
  const sugarTag = tags.find((t) => t.startsWith('sugar:'));
  const preparation = tags.find((t): t is Preparation => t === 'deepFried' || t === 'fried' || t === 'noAddedFat');
  return {
    group,
    addedSugar: sugarTag ? (sugarTag.slice(6) as AddedSugar) : DEFAULT_ADDED_SUGAR[group],
    ...(preparation ? { preparation } : {}),
    ...(tags.includes('liquid') || group === 'drink' || group === 'plantDrink' ? { liquid: true } : {}),
    ...(tags.includes('solidFat') ? { solidFat: true } : {}),
    ...(tags.includes('sweetened') ? { sweetened: true } : {}),
    ...(tags.includes('alcohol') ? { alcohol: true } : {}),
  };
}

/** Ids listed here (for a test: every one must exist in the food list). */
export const GROUPED_IDS = Object.keys(BY_ID);
