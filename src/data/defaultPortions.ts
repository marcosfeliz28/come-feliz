/**
 * Point 78 (Dot's revision 2, checked 7 Dec 2026 against assets/data/generic-foods.db): the serving a generic food opens with,
 * when its first USDA portion is an unlikely amount (a whole pizza, one fluid ounce of beer, a cup of syrup, an inch of banana).
 * Each one is an existing portion of the same food (label in English, as stored, and its grams); the original portions stay as
 * choices and nothing else changes: no nutrient, no id, no logged entry. A test checks every pair against the database.
 */
export const DEFAULT_PORTIONS: Readonly<Record<string, { labelEn: string; grams: number }>> = {
  // Dot proposed an estimated 1 tbsp (21 g), not a stored portion: the stored quarter cup is used.
  US167953: { labelEn: '0.25 cup', grams: 84 }, // Fruit syrup
  US168746: { labelEn: '1 can', grams: 356 }, // Alcoholic beverage, beer, regular, all
  US168747: { labelEn: '12 fl oz', grams: 357 }, // Alcoholic beverage, beer, regular, BUDWEISER
  US168748: { labelEn: '12 fl oz', grams: 355 }, // Alcoholic beverage, beer, light, BUDWEISER SELECT
  US168749: { labelEn: '1 can or bottle (12 fl oz)', grams: 354 }, // Alcoholic beverage, beer, light
  US168835: { labelEn: '2 tbsp', grams: 38 }, // Syrups, chocolate, fudge-type
  US168836: { labelEn: '1 tbsp', grams: 20 }, // Syrups, corn, dark
  US168837: { labelEn: '1 tbsp', grams: 22 }, // Syrups, corn, light
  US168839: { labelEn: '1 tbsp', grams: 20 }, // Syrups, table blends, corn, refiner, and sugar
  US169572: { labelEn: '12 fl oz', grams: 354 }, // Alcoholic beverage, beer, light, BUD LIGHT
  US169575: { labelEn: '12 fl oz', grams: 354 }, // Alcoholic beverage, beer, light, low carb
  US169660: { labelEn: '1 tbsp', grams: 21 }, // Syrups, malt
  US169662: { labelEn: '1 tbsp', grams: 21 }, // Syrups, sorghum
  US169666: { labelEn: '2 tbsp', grams: 41 }, // Toppings, nuts in syrup
  US171906: { labelEn: '1 bottle', grams: 355 }, // Alcoholic beverages, beer, higher alcohol
  US174863: { labelEn: '1 cup', grams: 237 }, // Malt beverage, includes non-alcoholic beer
  US2708612: { labelEn: '1 piece, NFS', grams: 97 }, // Pizza, cheese, from frozen, thin crust
  US2708624: { labelEn: '1 piece, NFS', grams: 109 }, // Pizza, cheese, with vegetables, from frozen, thin crust
  US2708633: { labelEn: '1 piece, large pizza', grams: 137 }, // Pizza, cheese, with fruit, medium crust
  US2708636: { labelEn: '1 piece, NFS', grams: 102 }, // Pizza with pepperoni, from frozen, medium crust
  US2708638: { labelEn: '1 piece, small pizza', grams: 86 }, // Pizza with pepperoni, from restaurant or fast food, NS as to type of crust
  US2708639: { labelEn: '1 piece, small pizza', grams: 62 }, // Pizza with pepperoni, from restaurant or fast food, thin crust
  US2708649: { labelEn: '1 piece, extra-large pizza', grams: 143 }, // Pizza with meat other than pepperoni, from restaurant or fast food, NS as to type of crust
  US2708658: { labelEn: '1 piece, medium pizza', grams: 109 }, // Pizza with extra meat, medium crust
  US2708660: { labelEn: '1 piece, NFS', grams: 103 }, // Pizza with meat and vegetables, from frozen, thin crust
  US2708663: { labelEn: '1 piece, extra-large pizza', grams: 119 }, // Pizza with meat and vegetables, from restaurant or fast food, thin crust
  US2708665: { labelEn: '1 piece, extra-large pizza', grams: 155 }, // Pizza with meat and vegetables, from restaurant or fast food, thick crust
  US2708666: { labelEn: '1 piece, NFS', grams: 129 }, // Pizza with extra meat and extra vegetables, thin crust
  US2708667: { labelEn: '1 piece, extra-large pizza', grams: 181 }, // Pizza with extra meat and extra vegetables, thick crust
  US2708670: { labelEn: '1 piece, small pizza', grams: 106 }, // Pizza with meat and fruit, medium crust
  US2708677: { labelEn: '1 piece, NFS', grams: 141 }, // White pizza, cheese, thick crust
  US2708678: { labelEn: '1 piece, extra-large pizza', grams: 122 }, // White pizza, cheese, with vegetables, thin crust
  US2708680: { labelEn: '1 piece, medium pizza', grams: 71 }, // White pizza, cheese, with meat, thin crust
  US2708688: { labelEn: '1 piece, extra-large pizza', grams: 139 }, // Pizza, cheese, whole wheat thick crust
  US2708697: { labelEn: '1 piece, extra-large pizza', grams: 133 }, // Pizza, cheese and vegetables, gluten-free thin crust
  US2708698: { labelEn: '1 piece, extra-large pizza', grams: 155 }, // Pizza, cheese and vegetables, gluten-free thick crust
  US2708699: { labelEn: '1 piece, small pizza', grams: 79 }, // Breakfast pizza with egg
  US2709224: { labelEn: '1 banana', grams: 126 }, // Banana, raw
};
