import type { FoodGroup } from './foodQuality';

/**
 * Which drawing goes with a food (src/components/foodArt.ts). It says what kind of food it is, never
 * its portion or ingredients. Decided by the name first (Dominican dishes and their usual words),
 * then by the food group; anything else is a generic plate. Pure, tested directly.
 */

export const FOOD_ART_KINDS = [
  'plate',
  'rice',
  'beans',
  'chicken',
  'eggs',
  'friedEgg',
  'scrambledEgg',
  'fish',
  'meat',
  'salad',
  'viveres',
  'tostones',
  'oats',
  'fruit',
  'soup',
  'bread',
  'dairy',
  'drink',
  'coffee',
  'sweet',
  'oil',
] as const;
export type FoodArtKind = (typeof FOOD_ART_KINDS)[number];

const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/**
 * First match wins: sweets before beans and rice («habichuelas con dulce», «arroz con leche»). Sugar
 * counts only as the food itself («Azúcar blanca»), never «Café con azúcar» or «Limonada (con azúcar)».
 */
const NAME_RULES: [RegExp, FoodArtKind][] = [
  // A drink named by what it is made of is a drink, not that food («Néctar de papaya», «Jugo de tomate», «Batido de
  // avena», «Agua de coco», «Leche de almendras»): first, before the words of the fruit, vegetable or cereal (audit E05).
  [/^(nectar|nectares|jugo|jugos|zumo|batido|batidos|batida de|refresco|refrescos|agua|aguas|limonada|naranjada|smoothie|milkshake|juice|bebida|infusion|leche de (almendras?|soya|soja|avena|coco|arroz|nueces|marañon)|leche vegetal|almond milk|soy milk|oat milk|coconut (water|milk))\b/, 'drink'],
  // «Pan con queso», «Pan de ajo»: the bread, not what goes in it.
  [/^(pan|panes|bread)\b/, 'bread'],
  [/^(azucar|miel|melaza|sirope)\b/, 'sweet'],
  [/\b(dulce|bizcocho|flan|helado|majarete|postre|pudin|pudines|natillas?|^gelatina|tres leches|arroz con leche|galletas? dulces?|pastel|cake|ice cream|dessert|candy|chocolate bar|^chocolate (con leche|oscuro|amargo|blanco)(?! caliente))\b/, 'sweet'],
  // Breads whose names carry another food's word («de soda», «de maíz»).
  [/(\bgalletas? de soda\b|^tortillas? de (maiz|harina)\b)/, 'bread'],
  // Nut butters are not the fat itself (no drawing of their own: the plate).
  [/^(mantequilla de (mani|cacahuate)|peanut butter)\b/, 'plate'],
  [/\b(sancocho|sopa|asopao|caldo|mondongo|soup|stew|pozole|crema de auyama)\b/, 'soup'],
  [/\b(avena|cereal|granola|corn flakes|oats?|oatmeal)\b/, 'oats'],
  [/\b(tostones?|maduros? fritos?|platano frito|fried plantain)\b/, 'tostones'],
  [/\b(mangu|platanos?|guineitos?|yuca|batata|yautia|name|malanga|mofongo|papa|papas|pure|plantain|cassava|potato)\b/, 'viveres'],
  [/\b(huevos? fritos?|fried eggs?)\b/, 'friedEgg'],
  [/\b(huevos? revueltos?|revoltillo|omelet|tortilla de huevo|scrambled eggs?)\b/, 'scrambledEgg'],
  [/\b(huevos?|eggs?)\b/, 'eggs'],
  // Only when the food is the fat itself («Aceite de oliva»), not «Arroz blanco (con aceite)».
  [/^(aceite|mantequilla(?! de (mani|cacahuate))|margarina|manteca|oil|olive oil|butter|margarine)\b/, 'oil'],
  [/\b(moro|locrio|bandera|arroz con pollo|plato|combo|burrito|taco|empanada|pastelon|quipe|pizza|sandwich|chimi|hamburguesa|burger)\b/, 'plate'],
  [/\b(pollo|pechuga|pavo|chicken|turkey)\b/, 'chicken'],
  [/\b(pescado|bacalao|arenque|atun|salmon|camarones?|mariscos?|sardinas?|tilapia|chillo|mero|fish|tuna|shrimp|ceviche)\b/, 'fish'],
  [/\b(res|carne|cerdo|chivo|rabo|chuleta|longaniza|salami|salchichas?|jamon|bistec|chicharron|beef|pork|steak|ham|sausage)\b/, 'meat'],
  [/\b(habichuelas?|frijoles?|guandules?|lentejas?|garbanzos?|beans?|lentils?)\b/, 'beans'],
  [/\b(arroz|rice|concon|chofan)\b/, 'rice'],
  [/\b(ensalada|lechuga|vegetales?|brocoli|tomates?|pepinos?|berenjena|tayota|zanahoria|espinaca|repollo|aguacate|guacamole|cebolla|aji|pimiento|auyama|vainitas|remolacha|maiz|salad|lettuce|vegetables?|broccoli|avocado|onion|pepper|corn)\b/, 'salad'],
  [/\b(cafe|te|coffee|tea)\b/, 'coffee'],
  [/(^batidas?\b|\b(jugo|batidos?|refresco|morir sonando|limonada|cerveza|ron|vino|mabi|malta|agua de coco|juice|smoothie|soda|beer|wine)\b)/, 'drink'],
  [/\b(leche|yogur|yogurt|queso|whey|milk|cheese)\b/, 'dairy'],
  [/\b(pan|panes|casabe|arepa|tortillas?|galletas?|yaniqueque|bagel|bread|toast|crackers?)\b/, 'bread'],
  [/\b(mango|guineo|banana|pina|lechosa|chinola|naranja|manzana|frutas?|sandia|melon|fresas?|uvas?|pera|guanabana|zapote|coco|guayaba|nispero|fruit|apple|orange|papaya|pineapple|guava)\b/, 'fruit'],
];

const BY_GROUP: Partial<Record<FoodGroup, FoodArtKind>> = {
  protein: 'meat',
  processed: 'meat',
  dairy: 'dairy',
  veg: 'salad',
  fruit: 'fruit',
  starch: 'viveres',
  treat: 'sweet',
  drink: 'drink',
  mixed: 'plate',
};

export function foodArtFor(food: { name: string; group?: FoodGroup | null }): FoodArtKind {
  const name = norm(food.name);
  for (const [re, kind] of NAME_RULES) if (re.test(name)) return kind;
  return (food.group && BY_GROUP[food.group]) || 'plate';
}

/** The drawing of a meal: that of the food with the most calories in it (a plate when empty). */
export function mealArtFor(entries: readonly { name: string; kcal: number }[]): FoodArtKind {
  if (entries.length === 0) return 'plate';
  const main = entries.reduce((a, b) => (b.kcal > a.kcal ? b : a));
  return foodArtFor({ name: main.name });
}
