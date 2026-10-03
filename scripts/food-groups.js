/*
 * Food groups of the generic list (USDA categories), following the 2026 food pyramid of the Dietary
 * Guidelines for Americans 2025–2030: protein foods and dairy, vegetables and fruits, and healthy
 * fats first; grains and starchy foods smaller; highly processed foods, sweets and sugary drinks to
 * limit. Used by scripts/build-generic-foods.js; the app reads the group from the database and
 * decides the traffic light with src/lib/foodQuality.ts.
 *
 * Groups: protein, processed (cured and processed meats), dairy, veg, fruit, starch (grains,
 * bread, roots and plantains), fat, treat (sweets, desserts and packaged snacks), drink, plantDrink
 * (oat, almond, soy, rice and coconut drinks), mixed (mixed dishes, fast food, soups, sandwiches) and
 * other (spices, condiments, baby food, formula…).
 *
 * Besides the group (what it is, nutritionally), each food gets its format and how it was made, kept
 * apart (review of 3 October 2026): `liquid` (drunk: juices, milk, drinks), `preparation` (deepFried,
 * fried or noAddedFat, from the record's own words), `addedSugar` (none, all or unknown: FDA's added
 * sugars are not in the data) and `alcohol` (by its alcohol content when the record has it).
 */

/** Same normalization as src/lib/search.ts (no accents, lower case). */
const norm = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

/** First match wins: specific categories before general ones. */
const CATEGORY_RULES = [
  [/alimentos para bebes|formula infantil|jugo para bebes|agua para bebes|bebidas nutricionales|proteinas y polvos|barras nutricionales/, 'other'],
  [/no incluido|especias|sustitutos de azucar|condimento|mostaza|aceitunas|dips, salsas|salsas de pasta|indios americanos/, 'other'],
  [/platos mixtos|comida rapida|sopas|sandwich|hamburguesa|pizza|burrito|taco|mexicano|rollitos|macarrones con queso|ramen|salteados|comidas, platos fuertes|restaurante|empanizados|nuggets|nachos|arroz frito|empanadas/, 'mixed'],
  [/salchicha|embutido|fiambre|tocineta|carnes curadas/, 'processed'],
  [/leche saborizada|batidos de leche|helados|postres|pudin|gelatinas|mermeladas|azucares y miel|dulces|galletas dulces|brownies|pasteles|tartas|donas|reposteria|barras de cereal|snacks|pretzels|papitas|palomitas|chips|mayor en azucar/, 'treat'],
  [/^frutas y jugos de frutas$/, 'fruit'],
  [/bebida|cafe|^te$|refresco|jugo|agua|licores|cocteles|vino|cerveza|batidos y bebidas de granos/, 'drink'],
  [/mantequilla y grasas animales|margarina/, 'fat'],
  [/grasas y aceites|aderezos para ensalada|mayonesa|nueces|semillas|crema y sustitutos de crema|queso crema/, 'fat'],
  [/productos lacteos y huevos/, 'dairy'],
  [/huevo|tortillas de huevo/, 'protein'],
  [/leche vegetal|yogur|queso|lacteo|leche/, 'dairy'],
  [/\b(carnes?|res|cordero|ternera|caza|aves|pollo|pavo|pato|cerdo|pescados?|mariscos?|higado|visceras|legumbres?)\b|habichuelas, guisantes|soya y sustitutos/, 'protein'],
  [/papa|almidon|maiz|vegetales fritos/, 'starch'],
  [/vegetal|lechuga|brocoli|espinaca|repollo|zanahoria|tomate|cebolla|habichuelas verdes|ensalada de repollo/, 'veg'],
  [/fruta|guineo|manzana|citrico|melon|mango|lechosa|pina|pera|uva|fresa|arandano|bayas|melocoton/, 'fruit'],
  [/cereal|grano|pasta|fideos|arroz|pan|bagel|muffin|tortillas|avena|grits|galletas|panqueque|waffle|tostadas francesas|panaderia/, 'starch'],
];

/** Names that move a food to another group (roots and plantains are starch; avocado and coconut, fat…). */
const NAME_RULES = [
  [/\b(tocineta|tocino|bacon|jamon|salchicha|salchichas|chorizo|salami|longaniza|mortadela|pepperoni|fiambre|embutido|hot dog)\b/, ['protein', 'other'], 'processed'],
  [/^(?!hojas)(.*\b(yuca|mandioca|platano|platanos|name|yautia|malanga|batata|papa|papas|camote|taro)\b)/, ['veg', 'fruit', 'other'], 'starch'],
  [/^(jugo|nectar|bebida|batido|ponche|limonada)/, ['fruit'], 'drink'],
  [/\bhuevos?\b|yema|clara de huevo/, ['dairy'], 'protein'],
  [/\b(aguacate|aguacates|coco|aceituna|aceitunas)\b/, ['fruit'], 'fat'],
  [/(saborizad|endulzad|con azucar|chocolate|helado|batido|dulce de leche)/, ['dairy'], 'treat'],
];

const SWEET_BAKERY = /\b(galletas? dulces?|pastel|pasteles|bizcocho|donas?|brownies?|tartas?|pie de|croissant|panecillos? dulces?|glaseado|bunuelo|churro)\b|chocolate|azucarad|merengue|caramelo|frosting|cubierta/;

/*
 * Foods that the category and the first word misplace (review of 3 October 2026), decided first:
 * coconut water is a drink, not a fat; plant drinks are their own group; nut and seed butters are
 * fats wherever USDA files them; butter, margarine and lard are fats, not dairy.
 */
const COCONUT_WATER = /^((nueces|bebidas), )?agua de coco\b/;
const PLANT_DRINK = /\bleche de (avena|almendras?|arroz|soya|soja|anacardo|maranon|canamo|guisantes|nueces)\b/;
// Coconut milk is a drink only where USDA files it with drinks (31 kcal); the cooking one is a fat.
const COCONUT_MILK = /\bleche de coco\b/;
const DRINK_CATEGORY = /^(bebidas|leche vegetal)$/;
const NOT_PLANT_DRINK = /yogur|para cocinar|extraido de la pulpa|helado|postre|cocido con|preparad[oa] con/;
// Juices keep their nutritional group (fruit or vegetables) and are liquids, whatever data set or
// category USDA files them under (lemon juice is a fruit juice in SR Legacy and a condiment in FNDDS).
const JUICE = /^jugos? de\b/;
const NOT_PLAIN_JUICE = /bebida|coctel|ponche|refresco|nectar|mezcla|polvo|con leche|batido|almeja|carne|pescado/;
const VEG_JUICE = /^jugos? de (tomate|vegetales|zanahoria|remolacha|apio|pepino|repollo|chucrut|vegetal)/;
// Drunk rather than eaten (not on the plate), by category or name; powders and cooking milks aside.
const LIQUID_CATEGORY = /^(agua|batidos|bebidas|cafe$|cerveza$|jugo|otros jugos|otras bebidas|leche saborizada|leche,|leche vegetal$|licores|refrescos|te$|vino$)/;
const NOT_LIQUID = /en polvo(?!.*reconstitu)|polvo(?!.*reconstitu)|evaporada|condensada|mezcla seca|concentrado congelado|granos de cafe|hojas de te|helad/;
// Broth and stock (ready to serve, not cubes or powder): a liquid in a recipe, already in the cooked weight.
const BROTH = /^(sopa, )?((sopa o |swanson, )?caldo|consome)\b/;
const NOT_BROTH = /\bsec[oa]s?\b|\bdry\b|cubo|cubito|polvo|deshidratad|granulad|concentrad|pasta|sopa de|con (fideos|arroz|vegetales|verduras|pollo y|carne)/;
const NUT_BUTTER = /^mantequillas? de (mani|almendras?|anacardo|sesamo|semillas|girasol|avellanas?|nueces|cacahuate|pistacho)\b/;
const DAIRY_FAT = /^(mantequilla|margarina|manteca|ghee|sebo)\b(?! de)/;

/** How it was cooked, from the record's own words (es and en): never «frito» alone for deep-frying. */
const NO_ADDED_FAT = /sin grasa (anadida|agregada)|sin aceite|without (added )?fat|no added fat|cooked without fat/;
const DEEP_FRIED = /empanizad|rebozad|apanad|capead|tempura|papitas|papas fritas|chicharr|frituras?\b|bunuelos?\b|croquetas?\b|nuggets?\b|tostones|bacalaitos?|falafel|hush pupp|aros de cebolla|onion rings|breaded|battered|deep[- ]?fried|french[- ]fr(ied|ies)|fried, coated|coated, fried|(potato|tortilla|corn|plantain|banana) chips/;
const FRIED = /\b(frit[oa]s?|sofrit[oa]s?|refrit[oa]s?|salteados?)\b|\b(fried|sauteed|stir[- ]fried|pan[- ]fried)\b|with added fat|made with (oil|butter|margarine)|cooked with (oil|fat|butter)/;

/** Added sugars (FDA): which foods are sweeteners, which have only their own sugar. */
const SWEETENER = /^(azucar|azucares|miel|sirope|jarabes?|melaza|panela|raspadura)\b(?!.*(sustituto|edulcorante|sin azucar))/;
const SWEETENER_EN = /^(sugars?|honey|syrups?|molasses)(,|$)(?!.*(substitute|sugar[- ]free|reduced[- ]sugar|sugar substitute))/;
const REGULAR_SODA_EN = /^(beverages, )?(carbonated|soft drink|cola\b|soda\b|ginger ale|lemon-lime soda|root beer|tonic water)/;
const NOT_REGULAR_SODA = /low calorie|diet|sugar[- ]free|zero|without sugar|unsweetened|club soda|seltzer|(?<!tonic )\bwater\b/;
const SWEET_WORDS = /almibar|endulzad|azucarad|con azucar|azucar(es)? anadid|anadid[oa]s? de azucar|receta dulce|added sugar|sugar added|confitad|glasead|escarchad|en jarabe|saborizad|chocolate|\bdulces? de\b|\ben dulce\b|\bcon dulce\b|salsa dulce|caramel|miel\b|garapinad|frosted|sweetened|syrup|honey|candied|glazed|flavored/;
// Flavoured dairy and cereals: some of their sugar is likely added (fruit yogurt, vanilla, «sabor a…»).
const FLAVORED = /\bde frutas?\b|con frutas?\b|frutos rojos|\bsabor(es)?\b|vainilla|fresa|melocoton|arandano|parfait|postre|batido|sundae|fruit|vanilla|strawberry|blueberry/;
const UNSWEETENED = /sin azucar|sin endulzar|no endulzad|unsweetened|no sugar added|without added sugar|en agua\b|water pack/;
const WHOLE_STARCH = /\b(yuca|mandioca|platanos?|batatas?|camote|papas?|name|yautia|malanga|taro|arroz|avena|quinoa|quinua|maiz|elote|cebada|trigo|bulgur|mijo|amaranto|cuscus|pasta|fideos|espaguetis?|macarrones|casabe|polenta|semola)\b/;
const MADE_STARCH = /\b(pan|panes|galletas?|cereal(es)?|bizcochos?|panecillos?|muffins?|bagels?|cookies?|panqueques?|waffles?|barras?|pastel(es)?|bollos?|rosquillas?|tostadas?|croissants?|pretzels?|mezcla|tortillas? de harina|granola|instantane[oa])\b/;
const PLAIN_DRINK = /^jugo de .*(crudo|natural|exprimido|100)|^agua\b(?!.*(tonica|saborizad|con gas y sabor|vitamin|energ))|^cafe\b.*(colado|preparado|negro)|^te\b.*(preparado|infusion)|brewed|juice, (raw|fresh)|100% juice/;
const SAUCE_OR_DRESSING = /aderezo|mayonesa|salsa|dressing|mayonnaise|sauce|ketchup|relish|encurtid|pickle/;
const CANNED_FRUIT = /enlatad|canned|en jugo|juice pack|en almibar|syrup|confitad|candied/;

/** Added sugar of a generic food (see src/lib/foodQuality.ts, AddedSugar). */
function addedSugarOf(group, name, nameEn) {
  if (SWEETENER.test(name) || SWEETENER_EN.test(nameEn)) return 'all';
  if (COCONUT_WATER.test(name)) return SWEET_WORDS.test(name) && !UNSWEETENED.test(name) ? 'unknown' : 'none';
  // A 100 % juice's sugar is its own (FDA); a juice that doesn't say so may be sweetened.
  if (JUICE.test(name) && (group === 'fruit' || group === 'veg')) {
    if (SWEET_WORDS.test(name) && !UNSWEETENED.test(name)) return 'unknown';
    return group === 'veg' || /\b100\b|crud[oa]|exprimid|natural|sin azucar|sin endulzar/.test(name) ? 'none' : 'unknown';
  }
  if (group === 'drink' && REGULAR_SODA_EN.test(nameEn) && !NOT_REGULAR_SODA.test(nameEn)) return 'all';
  const sweet = SWEET_WORDS.test(name) && !UNSWEETENED.test(name);
  switch (group) {
    case 'fruit':
      return sweet || (CANNED_FRUIT.test(name) && !UNSWEETENED.test(name)) ? 'unknown' : 'none';
    case 'veg':
      return sweet || SAUCE_OR_DRESSING.test(name) ? 'unknown' : 'none';
    case 'dairy':
      return sweet || FLAVORED.test(name) || FLAVORED.test(nameEn) || SAUCE_OR_DRESSING.test(name) ? 'unknown' : 'none';
    case 'protein':
      return sweet || SAUCE_OR_DRESSING.test(name) ? 'unknown' : 'none';
    case 'fat':
      if (NUT_BUTTER.test(name)) return UNSWEETENED.test(name) ? 'none' : 'unknown';
      return sweet || SAUCE_OR_DRESSING.test(name) ? 'unknown' : 'none';
    case 'starch':
      return WHOLE_STARCH.test(name) && !MADE_STARCH.test(name) && !sweet && !FLAVORED.test(name) ? 'none' : 'unknown';
    case 'drink':
      return PLAIN_DRINK.test(name) && !sweet ? 'none' : 'unknown';
    case 'plantDrink':
      return UNSWEETENED.test(name) || /unsweetened/.test(nameEn) ? 'none' : 'unknown';
    default:
      return 'unknown';
  }
}

/** { group, preparation, addedSugar, liquid, solidFat, sweetened, alcohol } for one generic food. */
function groupOf(food) {
  const cat = norm(food.category_es);
  const name = norm(food.name_es);
  const nameEn = norm(food.name_en);
  let group = 'other';
  if (COCONUT_WATER.test(name)) group = 'drink';
  else if (PLANT_DRINK.test(name) && !NOT_PLANT_DRINK.test(name)) group = 'plantDrink';
  else if (COCONUT_MILK.test(name) && DRINK_CATEGORY.test(cat) && !NOT_PLANT_DRINK.test(name)) group = 'plantDrink';
  else if (COCONUT_MILK.test(name) && /para cocinar|extraido de la pulpa/.test(name)) group = 'fat';
  else if (JUICE.test(name) && !NOT_PLAIN_JUICE.test(name)) group = VEG_JUICE.test(name) ? 'veg' : 'fruit';
  else if (NUT_BUTTER.test(name)) group = 'fat';
  else if (DAIRY_FAT.test(name)) group = 'fat';
  else {
    for (const [re, g] of CATEGORY_RULES) {
      if (re.test(cat)) {
        group = g;
        break;
      }
    }
    for (const [re, from, to] of NAME_RULES) {
      if (from.includes(group) && re.test(name)) {
        group = to;
        break;
      }
    }
    // Sweet bakery in the general bakery categories is a treat, not bread.
    if (group === 'starch' && SWEET_BAKERY.test(name)) group = 'treat';
  }
  const words = `${name} ${nameEn}`;
  const cookingFat = group === 'fat' && /^(aceite|grasa|manteca|margarina|shortening|oil|lard)\b/.test(name);
  const preparation = cookingFat
    ? null
    : NO_ADDED_FAT.test(words)
    ? 'noAddedFat'
    : DEEP_FRIED.test(words)
      ? 'deepFried'
      : FRIED.test(words) || /vegetales fritos|papas fritas/.test(cat)
        ? 'fried'
        : null;
  const solidFat = group === 'fat' && DAIRY_FAT.test(name);
  const sweetened = /almibar|endulzad|azucarad|con azucar|confitad|glasead|escarchad|en jarabe|syrup|frosted|sugar[- ]coated/.test(`${name} ${nameEn}`);
  const liquid =
    group === 'drink' ||
    group === 'plantDrink' ||
    (JUICE.test(name) && (group === 'fruit' || group === 'veg')) ||
    (group === 'dairy' && /^(leche|bebida lactea|yogur bebible|kefir|suero de leche)\b/.test(name) && (/reconstitu/.test(name) || !/en polvo|condensada|evaporada|dulce|seca|polvo|helad/.test(name))) ||
    (BROTH.test(name) && !NOT_BROTH.test(name)) ||
    (group !== 'fat' && LIQUID_CATEGORY.test(cat) && !NOT_LIQUID.test(name));
  // Alcohol by content where the record has it (half a gram per 100 g or more), else by name.
  const alcoholGrams = Number(food.alcohol_g);
  const byContent = food.alcohol_g !== undefined && food.alcohol_g !== '' && Number.isFinite(alcoholGrams);
  const alcoholName = /licores|cocteles|vino|cerveza/.test(cat) || /\b(alcoholica|ron|cerveza|vino|whisky|vodka|tequila|ginebra|licor|brandy|sangria|margarita|daiquiri)\b/.test(name);
  const alcohol = liquid && (byContent ? alcoholGrams >= 0.5 : alcoholName && !/sin alcohol|no alcoholic|non-?alcoholic/.test(words));
  return { group, preparation, addedSugar: addedSugarOf(group, name, nameEn), liquid, solidFat, sweetened, alcohol };
}

module.exports = { groupOf, norm };
