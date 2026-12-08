/*
 * L3-01 (GPT-011): rice, beans and starchy roots weigh very differently raw and cooked (a cup of raw rice is about three of
 * cooked), so the food list says which one each record is: «crudo» or «cocido». Only for those staples; any other food, or
 * a record whose name says neither, shows no label (nothing is guessed).
 */

export type CookState = 'raw' | 'cooked';

/**
 * Built-in foods (src/data/foods-latam.ts) that are rice, beans or a starchy root, by id. All of them are values «as eaten»
 * (the file's rule), so all are cooked; a raw one would say 'raw'. A test checks every id exists.
 */
export const LOCAL_COOK_STATE: Readonly<Record<string, CookState>> = {
  'do-arroz-blanco': 'cooked',
  'b-arroz-blanco-hervido': 'cooked',
  'b-arroz-integral': 'cooked',
  'do-concon': 'cooked',
  'do-moro-guandules': 'cooked',
  'do-moro-habichuelas-rojas': 'cooked',
  'do-moro-habichuelas-negras': 'cooked',
  'do-habichuelas-rojas': 'cooked',
  'do-habichuelas-negras': 'cooked',
  'do-habichuelas-blancas': 'cooked',
  'do-guandules-guisados': 'cooked',
  'b-lentejas': 'cooked',
  'do-platano-verde-hervido': 'cooked',
  'do-platano-maduro-hervido': 'cooked',
  'do-tostones': 'cooked',
  'do-maduros-fritos': 'cooked',
  'do-yuca-hervida': 'cooked',
  'do-yuca-frita': 'cooked',
  'do-batata-hervida': 'cooked',
  'do-yautia-hervida': 'cooked',
  'do-guineitos-hervidos': 'cooked',
  'b-papa-hervida': 'cooked',
};

/** USDA names (English, as stored) of rice, beans and other pulses, and starchy roots. Flours, breads, noodles, chips and drinks are not. */
const STAPLE = /\b(rice|beans?|lentils?|chickpeas?|pigeon ?peas|cowpeas|peas, split|cassava|plantains?|sweet potato|taro|yams?|potato(?:es)?|yautia|malanga)\b/i;
const NOT_STAPLE = /\b(flour|bread|noodles?|cakes?|crackers?|chips|cereal|bran|milk|beverage|drink|syrup|snacks?|starch|sprouted|snap|vinegar|candies|casabe|sauce|soup)\b/i;
const RAW = /\b(raw|dry|uncooked|unprepared)\b/i;
const COOKED = /\b(cooked|boiled|baked|roasted|fried|stewed|mashed|canned|refried|simmered|steamed|microwaved)\b/i;

/** Raw or cooked, read from a USDA record's English name, for rice, beans and starchy roots only; undefined otherwise or when unclear. */
export function cookStateFromUsdaName(nameEn: string): CookState | undefined {
  if (!STAPLE.test(nameEn) || NOT_STAPLE.test(nameEn)) return undefined;
  const raw = RAW.test(nameEn);
  const cooked = COOKED.test(nameEn);
  if (raw === cooked) return undefined;
  return raw ? 'raw' : 'cooked';
}
