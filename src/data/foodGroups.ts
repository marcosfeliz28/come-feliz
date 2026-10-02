import type { FoodCategory } from '../lib/types';
import type { FoodGroup, FoodQuality } from '../lib/foodQuality';

/**
 * Food group of each built-in food (src/data/foods-latam.ts) for the Plato Come Feliz and the traffic
 * light, following the 2026 food pyramid. Most come from the food's category; Dominican and Latin
 * dishes, and the foods whose category isn't their group (plantains and roots are «víveres», avocado
 * and nuts are fats, ham and sausages processed meats), are listed one by one. Mixed dishes (moro,
 * sancocho, locrio…) are «platos mixtos»: they aren't split into parts.
 */

type Entry = FoodGroup | [FoodGroup, ...('fried' | 'solidFat' | 'sweetened' | 'alcohol')[]];

const BY_ID: Record<string, Entry> = {
  // Dominican dishes
  'do-mangu': 'starch',
  'do-salami-frito': ['processed', 'fried'],
  'do-queso-frito': ['dairy', 'fried'],
  'do-huevo-frito': ['protein', 'fried'],
  'do-arroz-blanco': 'starch',
  'do-concon': ['starch', 'fried'],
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
  'do-pollo-frito': ['protein', 'fried'],
  'do-pica-pollo': ['protein', 'fried'],
  'do-pollo-horno': 'protein',
  'do-res-guisada': 'protein',
  'do-carne-molida': 'protein',
  'do-cerdo-guisado': 'protein',
  'do-chuleta-frita': ['protein', 'fried'],
  'do-chicharron-cerdo': ['protein', 'fried'],
  'do-chicharron-pollo': ['protein', 'fried'],
  'do-chivo-guisado': 'protein',
  'do-rabo-guisado': 'protein',
  'do-pescado-frito': ['protein', 'fried'],
  'do-bacalao-guisado': 'protein',
  'do-arenque-guisado': 'processed',
  'do-camarones-guisados': 'protein',
  'do-longaniza-frita': ['processed', 'fried'],
  'do-tostones': ['starch', 'fried'],
  'do-maduros-fritos': ['starch', 'fried'],
  'do-platano-verde-hervido': 'starch',
  'do-platano-maduro-hervido': 'starch',
  'do-yuca-hervida': 'starch',
  'do-batata-hervida': 'starch',
  'do-yautia-hervida': 'starch',
  'do-guineitos-hervidos': 'starch',
  'do-mofongo': ['starch', 'fried'],
  'do-pastelon-maduro': 'mixed',
  'do-pasteles-en-hoja': 'mixed',
  'do-quipe': ['mixed', 'fried'],
  'do-pastelito-pollo': ['mixed', 'fried'],
  'do-catibia': ['mixed', 'fried'],
  'do-yaniqueque': ['starch', 'fried'],
  'do-bollitos-yuca': ['mixed', 'fried'],
  'do-casabe': 'starch',
  'do-pan-de-agua': 'starch',
  'do-pan-sobao': 'starch',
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
  'do-yuca-frita': ['starch', 'fried'],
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
  'la-tortilla-harina': 'starch',
  'la-frijoles-refritos': ['protein', 'fried'],
  'la-gallo-pinto': 'mixed',
  'la-pupusa-queso': 'mixed',
  'la-ceviche': 'protein',
  'la-tamal': 'mixed',
  'la-pozole': 'mixed',
  'la-papa-huancaina': 'mixed',
  'la-arroz-con-gandules': 'mixed',
  'la-mofongo-camarones': ['mixed', 'fried'],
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
  'b-granola': ['starch', 'sweetened'],
  'b-corn-flakes': ['starch', 'sweetened'],
  'b-mantequilla': ['fat', 'solidFat'],
  'b-mani': 'fat',
  'b-almendras': 'fat',
  'b-galletas-soda': 'starch',
  'b-papitas': ['treat', 'fried'],
  'b-papas-fritas': ['starch', 'fried'],
  'b-pizza-queso': 'mixed',
  'b-ketchup': 'other',
  'fr-aguacate': 'fat',
  'fr-coco': 'fat',
  'fr-guineo-maduro': 'fruit',
  'dr-cerveza': ['drink', 'alcohol'],
  'dr-ron': ['drink', 'alcohol'],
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

/** Group and flags of a built-in food. */
export function localFoodGroup(id: string, category: FoodCategory): Pick<FoodQuality, 'group' | 'fried' | 'solidFat' | 'sweetened' | 'alcohol'> {
  const entry = BY_ID[id];
  if (!entry) return { group: BY_CATEGORY[category] };
  const [group, ...flags] = Array.isArray(entry) ? entry : [entry];
  return {
    group,
    ...(flags.includes('fried') ? { fried: true } : {}),
    ...(flags.includes('solidFat') ? { solidFat: true } : {}),
    ...(flags.includes('sweetened') ? { sweetened: true } : {}),
    ...(flags.includes('alcohol') ? { alcohol: true } : {}),
  };
}

/** Ids listed here (for a test: every one must exist in the food list). */
export const GROUPED_IDS = Object.keys(BY_ID);
