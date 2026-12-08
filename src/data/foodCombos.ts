import type { LocalizedText, MealType } from '../lib/types';

/**
 * Point 80: one-tap Dominican combos. Each one is a list of foods that already exist in the built-in
 * list (src/data/foods-latam.ts), each with the grams of one of that food's own servings, so the
 * entries it logs are the same a person would log one by one (and can be edited one by one). No new
 * food and no value of its own: a combo only groups catalog foods. Ids are stable: never rename one.
 * `meals`: the meals it is usually eaten at (shown first there; it can be logged at any meal).
 * Tests: src/lib/__tests__/foodCombos.test.ts.
 */
export type FoodComboItem = { foodId: string; grams: number };
export type FoodCombo = {
  id: string;
  name: LocalizedText;
  meals: readonly MealType[];
  items: readonly FoodComboItem[];
  /** Point 79: other names the search finds it by (whole words), in either language. */
  aliases?: readonly string[];
};

export const FOOD_COMBOS: readonly FoodCombo[] = [
  {
    id: 'bandera',
    name: { es: 'La bandera dominicana', en: 'La bandera (rice, beans and chicken)' },
    meals: ['lunch', 'dinner'],
    aliases: ['bandera', 'bandera con pollo', 'dominican bandera', 'dominican flag meal'],
    items: [
      { foodId: 'do-arroz-blanco', grams: 240 },
      { foodId: 'do-habichuelas-rojas', grams: 130 },
      { foodId: 'do-pollo-guisado', grams: 130 },
      { foodId: 'do-ensalada-verde', grams: 100 },
    ],
  },
  {
    id: 'mangu-tres-golpes',
    name: { es: 'Mangú con los tres golpes', en: 'Mangú with los tres golpes' },
    meals: ['breakfast', 'dinner'],
    items: [
      { foodId: 'do-mangu', grams: 230 },
      { foodId: 'do-salami-frito', grams: 60 },
      { foodId: 'do-queso-frito', grams: 60 },
      { foodId: 'do-huevo-frito', grams: 46 },
    ],
  },
  {
    id: 'desayuno-tipico',
    name: { es: 'Desayuno típico (pan, huevos y queso)', en: 'Typical breakfast (bread, eggs and cheese)' },
    meals: ['breakfast'],
    items: [
      { foodId: 'do-pan-de-agua', grams: 60 },
      { foodId: 'b-huevos-revueltos', grams: 120 },
      { foodId: 'b-queso-blanco', grams: 30 },
      { foodId: 'dr-cafe-azucar', grams: 60 },
    ],
  },
  {
    id: 'avena-pan',
    name: { es: 'Avena caliente con pan', en: 'Hot oat drink with bread' },
    meals: ['breakfast', 'dinner'],
    items: [
      { foodId: 'dr-avena-caliente', grams: 240 },
      { foodId: 'do-pan-de-agua', grams: 60 },
    ],
  },
  {
    id: 'sancocho-completo',
    name: { es: 'Sancocho con arroz y aguacate', en: 'Sancocho with rice and avocado' },
    meals: ['lunch'],
    items: [
      { foodId: 'do-sancocho', grams: 450 },
      { foodId: 'do-arroz-blanco', grams: 158 },
      { foodId: 'fr-aguacate', grams: 50 },
    ],
  },
  {
    id: 'moro-pollo-horno',
    name: { es: 'Moro, pollo al horno y ensalada', en: 'Moro, roast chicken and salad' },
    meals: ['lunch', 'dinner'],
    items: [
      { foodId: 'do-moro-guandules', grams: 260 },
      { foodId: 'do-pollo-horno', grams: 110 },
      { foodId: 'do-ensalada-verde', grams: 100 },
    ],
  },
  {
    id: 'yuca-huevo',
    name: { es: 'Yuca hervida con huevo y aguacate', en: 'Boiled cassava with egg and avocado' },
    meals: ['breakfast', 'dinner'],
    items: [
      { foodId: 'do-yuca-hervida', grams: 150 },
      { foodId: 'b-huevos-revueltos', grams: 120 },
      { foodId: 'fr-aguacate', grams: 50 },
    ],
  },
  // Added from Dot's proposal (point 80, revision 2, checked 7 Dec 2026): every food and serving is the catalog's own.
  {
    id: 'mangu-huevo-aguacate',
    name: { es: 'Mangú con huevo y aguacate', en: 'Mangú with egg and avocado' },
    meals: ['breakfast', 'dinner'],
    items: [
      { foodId: 'do-mangu', grams: 230 },
      { foodId: 'b-huevo-hervido', grams: 50 },
      { foodId: 'fr-aguacate', grams: 50 },
    ],
  },
  {
    id: 'yuca-bacalao',
    name: { es: 'Yuca hervida con bacalao guisado', en: 'Boiled cassava with stewed salt cod' },
    meals: ['dinner', 'lunch'],
    // L3-20: also one of the Holy Week combos (reused, not duplicated).
    aliases: ['semana santa', 'holy week'],
    items: [
      { foodId: 'do-yuca-hervida', grams: 150 },
      { foodId: 'do-bacalao-guisado', grams: 110 },
    ],
  },
  {
    id: 'guineitos-huevo-aguacate',
    name: { es: 'Guineítos con huevo y aguacate', en: 'Boiled green bananas with egg and avocado' },
    meals: ['dinner', 'breakfast'],
    items: [
      // Dot proposed one guineíto (70 g); a plate is usually the catalog's «3 guineítos».
      { foodId: 'do-guineitos-hervidos', grams: 210 },
      { foodId: 'b-huevo-hervido', grams: 50 },
      { foodId: 'fr-aguacate', grams: 50 },
    ],
  },
  {
    id: 'pan-sobao-huevo-cafe',
    name: { es: 'Pan sobao con huevo y café', en: 'Pan sobao with egg and coffee' },
    meals: ['breakfast'],
    items: [
      { foodId: 'do-pan-sobao', grams: 60 },
      { foodId: 'b-huevo-hervido', grams: 50 },
      { foodId: 'dr-cafe-negro', grams: 60 },
    ],
  },
  {
    id: 'casabe-aguacate-lechosa',
    name: { es: 'Casabe con aguacate y lechosa', en: 'Cassava bread with avocado and papaya' },
    meals: ['snack'],
    items: [
      { foodId: 'do-casabe', grams: 25 },
      { foodId: 'fr-aguacate', grams: 50 },
      { foodId: 'fr-lechosa', grams: 145 },
    ],
  },
  // L3-20 (Dot, lote 3, checked 8 Dec 2026): seasonal and street-food combos. Every food and serving is the catalog's own.
  {
    id: 'nochebuena-moro-pastel-rusa',
    name: { es: 'Moro de guandules, pastel en hoja y ensalada rusa', en: 'Rice with pigeon peas, a pastel en hoja and potato salad' },
    meals: ['dinner'],
    aliases: ['nochebuena', 'cena de navidad', 'cena de nochebuena', 'christmas eve', 'christmas eve dinner'],
    items: [
      { foodId: 'do-moro-guandules', grams: 175 },
      { foodId: 'do-pasteles-en-hoja', grams: 180 },
      { foodId: 'do-ensalada-rusa', grams: 120 },
    ],
  },
  {
    id: 'semana-santa-bacalao-guineitos-habichuelas',
    name: { es: 'Bacalao con guineítos y habichuelas con dulce', en: 'Stewed salt cod with green bananas and sweet beans' },
    meals: ['lunch', 'dinner'],
    aliases: ['semana santa', 'holy week'],
    items: [
      { foodId: 'do-bacalao-guisado', grams: 150 },
      { foodId: 'do-guineitos-hervidos', grams: 210 },
      { foodId: 'do-habichuelas-con-dulce', grams: 125 },
    ],
  },
  {
    id: 'calle-pica-pollo-tostones',
    name: { es: 'Pica pollo con tostones', en: 'Dominican fried chicken with tostones' },
    meals: ['lunch', 'dinner'],
    aliases: ['pica pollo con tostones', 'fried chicken with tostones'],
    items: [
      { foodId: 'do-pica-pollo', grams: 110 },
      { foodId: 'do-tostones', grams: 110 },
    ],
  },
  {
    id: 'calle-pescado-frito-tostones-yaniqueque',
    name: { es: 'Pescado frito, tostones y yaniqueque', en: 'Fried fish, tostones and yaniqueque' },
    meals: ['lunch'],
    aliases: ['pescado con tostones', 'pescado frito con tostones', 'fried fish with tostones'],
    items: [
      { foodId: 'do-pescado-frito', grams: 150 },
      { foodId: 'do-tostones', grams: 110 },
      { foodId: 'do-yaniqueque', grams: 80 },
    ],
  },
];
