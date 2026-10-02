/*
 * Food groups of the generic list (USDA categories), following the 2026 food pyramid of the Dietary
 * Guidelines for Americans 2025–2030: protein foods and dairy, vegetables and fruits, and healthy
 * fats first; grains and starchy foods smaller; highly processed foods, sweets and sugary drinks to
 * limit. Used by scripts/build-generic-foods.js; the app reads the group from the database and
 * decides the traffic light with src/lib/foodQuality.ts.
 *
 * Groups: protein, processed (cured and processed meats), dairy, veg, fruit, starch (grains,
 * bread, roots and plantains), fat, treat (sweets, desserts and packaged snacks), drink, mixed
 * (mixed dishes, fast food, soups, sandwiches) and other (spices, condiments, baby food, formula…).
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
  [/carne|res\b|cordero|ternera|caza|aves|pollo|pavo|pato|cerdo|pescado|marisco|higado|visceras|legumbre|habichuelas, guisantes|soya y sustitutos/, 'protein'],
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

/** { group, fried, solidFat } for one generic food. */
function groupOf(food) {
  const cat = norm(food.category_es);
  const name = norm(food.name_es);
  let group = 'other';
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
  const fried = /(frit|empanizad|rebozad|\bfried\b)/.test(name) || /vegetales fritos|papas fritas/.test(cat);
  const solidFat = /mantequilla y grasas animales|margarina/.test(cat) || /\b(mantequilla|manteca|margarina|sebo)\b/.test(name) && !/mani|almendra|cacahuate/.test(name);
  // Sugar in fruit, vegetables and plain dairy is their own; in syrup or sweetened, it counts.
  const sweetened = /almibar|endulzad|azucarad|con azucar|confitad|glasead|en jarabe|syrup/.test(name);
  const alcohol = /licores|cocteles|vino|cerveza/.test(cat) || /\b(alcoholica|ron|cerveza|vino|whisky|vodka|tequila|ginebra|licor|brandy|sangria|margarita|daiquiri)\b/.test(name);
  return { group, fried, solidFat, sweetened, alcohol: alcohol && group === 'drink' };
}

module.exports = { groupOf, norm };
