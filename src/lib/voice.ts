import { localFoodToItem, matchScore, normalizeText, singular } from './search';
import type { FoodItem, Locale, LocalFood, MealType } from './types';

export { singular };

/*
 * «Sabor Latino»: turns what the user said ("Me comí un mofongo con chicharrón y un vaso de jugo de
 * chinola") into foods, portions and grams. It runs on the phone, instantly and offline, against
 * the built-in food list and the user's own foods and recipes: no AI, no credits, nothing sent.
 * The words come from the keyboard's dictation (or typing); the app never records audio.
 *
 * The result is only a proposal. Every item says what was assumed (portion size, which food) and
 * nothing is saved until the user checks and confirms it.
 */

export type VoiceConfidence = 'high' | 'medium' | 'low';

export type VoiceItem = {
  /** The user's words for this item, as said (for display). */
  phrase: string;
  /** Best match, or null when nothing matched. */
  food: FoodItem | null;
  /** Other likely foods, best first. */
  alternatives: FoodItem[];
  quantity: number;
  /** Grams for the whole item (0 when there is no food). */
  grams: number;
  /** Portion in words, e.g. "1 vaso", "2 × 1 huevo", "150 g". */
  portionLabel: string;
  /** True when the size wasn't said and a typical portion was used. */
  assumedPortion: boolean;
  confidence: VoiceConfidence;
  /** Companions taken as part of the dish (e.g. the chicharrón of a mofongo), as said. */
  inside: string[];
  /**
   * The words name more than one preparation (AMBIGUOUS_DISHES): `food` is null and the user must pick
   * one of these before anything is logged.
   */
  choices?: VoiceChoice[];
};

/** One preparation of an ambiguous dish, as the items it would log. */
export type VoiceChoice = {
  /** 'together': cooked together (moro); 'separate': white rice with the stewed beans on the side. */
  kind: 'together' | 'separate';
  items: VoiceItem[];
};

export type VoiceResult = { items: VoiceItem[]; meal: MealType | null };

type Entry = { item: FoodItem; texts: string[]; id: string; mine?: boolean };

export type VoiceCatalog = {
  entries: Entry[];
  /** Multi-word names that contain splitting or number words ("moros y cristianos", "tres leches"). */
  protectedPhrases: string[][];
  /** Every word of the food names, as written and in singular (to read diminutives). */
  words: Set<string>;
};

/* ---------- vocabulary (normalized: lowercase, no accents) ---------- */

const SEPARATORS = new Set(['y', 'e', 'mas', 'tambien', 'ademas', 'luego', 'despues', 'and', 'plus', 'then', 'also']);
const WITH = new Set(['con', 'with']);
const OF = new Set(['de', 'del', 'of']);
const ARTICLES = new Set(['el', 'la', 'los', 'las', 'mi', 'the', 'my']);
const VAGUE = new Set(['unos', 'unas', 'algunos', 'algunas', 'some']);
const FILLERS = new Set(['poquito', 'poco', 'algo', 'bien', 'rico', 'rica', 'sabroso', 'sabrosa', 'delicioso', 'deliciosa', 'me', 'i']);

const NUMBER_WORDS = new Map<string, number>(
  Object.entries({
    un: 1, una: 1, uno: 1, a: 1, an: 1, one: 1,
    dos: 2, two: 2, tres: 3, three: 3, cuatro: 4, four: 4, cinco: 5, five: 5, seis: 6, six: 6,
    siete: 7, seven: 7, ocho: 8, eight: 8, nueve: 9, nine: 9, diez: 10, ten: 10, once: 11, doce: 12, twelve: 12,
    medio: 0.5, media: 0.5, half: 0.5,
  }),
);

/** Phrases that set the meal ("para el desayuno", "cené") and are removed from the text. */
const MEAL_CUES: [MealType, string[]][] = [
  ['breakfast', ['para', 'el', 'desayuno']], ['breakfast', ['en', 'el', 'desayuno']], ['breakfast', ['de', 'desayuno']],
  ['breakfast', ['for', 'breakfast']], ['breakfast', ['desayune']], ['breakfast', ['desayuno']], ['breakfast', ['breakfast']],
  ['lunch', ['para', 'el', 'almuerzo']], ['lunch', ['en', 'el', 'almuerzo']], ['lunch', ['de', 'almuerzo']],
  ['lunch', ['for', 'lunch']], ['lunch', ['almorce']], ['lunch', ['almuerzo']], ['lunch', ['lunch']],
  ['dinner', ['para', 'la', 'cena']], ['dinner', ['en', 'la', 'cena']], ['dinner', ['de', 'cena']],
  ['dinner', ['for', 'dinner']], ['dinner', ['cene']], ['dinner', ['cena']], ['dinner', ['dinner']], ['dinner', ['supper']],
  ['snack', ['de', 'merienda']], ['snack', ['for', 'a', 'snack']], ['snack', ['merende']], ['snack', ['merienda']],
  ['snack', ['picadera']], ['snack', ['snack']],
];

/** Lead-in words that say nothing about the food. */
const LEAD_INS: string[][] = [
  ['me', 'comi'], ['me', 'tome'], ['me', 'bebi'], ['me', 'jarte'], ['me', 'servi'], ['comi'], ['tome'], ['bebi'],
  ['comimos'], ['hoy'], ['ahorita'], ['ahora'], ['anoche'], ['esta', 'manana'], ['i', 'ate'], ['i', 'had'], ['i', 'drank'],
  ['ate'], ['had'], ['drank'], ['today'], ['tonight'],
];

/**
 * L3-19: Dominican amount words, in grams. The owner can change these numbers here (only here: the parser and its tests read
 * them from this constant).
 *   - chin: «un chin», «un chin de sal» = a little, about one teaspoon.
 *   - chinMore: «un chin más» after a food adds this much to it («arroz y un chin más»).
 *   - handful: «un puñado», «un puñito», when the food has no handful serving of its own (almonds: their 28 g handful).
 *   - pote: «un pote» = one individual container: the food's own container serving («1 envase», «1 pote», «1 unidad») when it
 *     has one, otherwise this; «medio pote» = half.
 * The confirmation shows the grams next to these words, and the person can correct them before saving.
 */
export const DOMINICAN_AMOUNTS = { chin: 5, chinMore: 5, handful: 30, pote: 150 } as const;

/** Words of a food's own container serving, best first (a container before a unit). */
const CONTAINER_WORDS = ['envase', 'pote', 'container', 'tub', 'unidad', 'unit'];

/** Units (singular). The first word names the group; labels of servings are searched for any of them. */
const UNITS: { words: string[]; grams: number | 'serving'; dominican?: 'pote' | true }[] = [
  { words: ['vaso', 'glass'], grams: 240 },
  { words: ['taza', 'cup'], grams: 200 },
  { words: ['tacita'], grams: 90 },
  { words: ['plato', 'plate', 'almuerzo'], grams: 300 },
  { words: ['porcion', 'racion', 'serving', 'portion'], grams: 'serving' },
  { words: ['pedazo', 'trozo', 'pieza', 'piece'], grams: 'serving' },
  { words: ['presa'], grams: 'serving' },
  { words: ['rebanada', 'lonja', 'tajada', 'rueda', 'ruedita', 'slice'], grams: 30 },
  { words: ['cucharada', 'tbsp', 'tablespoon'], grams: 15 },
  { words: ['cucharadita', 'tsp', 'teaspoon'], grams: 5 },
  { words: ['cucharon', 'ladle'], grams: 120 },
  { words: ['lata', 'can'], grams: 355 },
  { words: ['botella', 'bottle'], grams: 355 },
  { words: ['funda', 'paquete', 'paquetico', 'bag', 'packet'], grams: 30 },
  { words: ['punado', 'punito', 'handful'], grams: DOMINICAN_AMOUNTS.handful, dominican: true },
  { words: ['chin'], grams: DOMINICAN_AMOUNTS.chin, dominican: true },
  { words: ['pote'], grams: DOMINICAN_AMOUNTS.pote, dominican: 'pote' },
  { words: ['bola', 'scoop'], grams: 70 },
  { words: ['filete', 'fillet'], grams: 150 },
  { words: ['unidad', 'unit'], grams: 'serving' },
];

/** Units that are a weight or a volume: the amount is exact, not assumed. */
const MEASURES: { words: string[]; grams: number }[] = [
  { words: ['g', 'gr', 'gramo', 'gram'], grams: 1 },
  { words: ['kg', 'kilo', 'kilogramo'], grams: 1000 },
  { words: ['onza', 'oz', 'ounce'], grams: 28.35 },
  { words: ['libra', 'lb', 'pound'], grams: 453.6 },
  { words: ['ml', 'mililitro', 'milliliter'], grams: 1 },
  { words: ['litro', 'liter', 'l'], grams: 1000 },
];

const SIZES = new Map<string, number>(
  Object.entries({
    grande: 1.5, big: 1.5, large: 1.5, mediano: 1, mediana: 1, medium: 1,
    pequeno: 0.6, pequena: 0.6, chiquito: 0.6, chiquita: 0.6, small: 0.6, little: 0.6,
  }),
);

/** Dishes said as a group. "Los tres golpes": fried salami, cheese and egg. */
const TRES_GOLPES = ['do-salami-frito', 'do-queso-frito', 'do-huevo-frito'];
const COMBOS = new Map<string, string[]>([
  ['tres golpes', TRES_GOLPES],
  ['los tres golpes', TRES_GOLPES],
]);

/**
 * Phrases said for two different preparations. In the Dominican Republic «arroz con habichuelas» is
 * white rice with stewed beans on the side (often with meat: «la bandera»), and some people say it for
 * moro, rice cooked together with the beans. The app never picks one silently: the user chooses. The
 * user's own food or recipe with exactly that name wins (it is theirs).
 */
const AMBIGUOUS_DISHES: { phrases: string[]; together: string; separate: [string, string] }[] = [
  {
    phrases: [
      'arroz con habichuelas',
      'arroz con habichuelas rojas',
      'arroz con frijoles',
      'arroz con frijoles rojos',
      'arroz con porotos',
      'rice and beans',
      'rice with beans',
      'rice and red beans',
      'rice with red beans',
    ],
    together: 'do-moro-habichuelas-rojas',
    separate: ['do-arroz-blanco', 'do-habichuelas-rojas'],
  },
  {
    phrases: ['arroz con habichuelas negras', 'arroz con frijoles negros', 'rice and black beans', 'rice with black beans'],
    together: 'do-moro-habichuelas-negras',
    separate: ['do-arroz-blanco', 'do-habichuelas-negras'],
  },
];

/* ---------- helpers ---------- */


const singularPhrase = (phrase: string) => phrase.split(' ').map(singular).join(' ');

function unitOf(word: string) {
  const w = singular(word);
  return UNITS.find((u) => u.words.includes(w)) ?? null;
}

function measureOf(word: string) {
  const w = singular(word);
  return MEASURES.find((m) => m.words.includes(w)) ?? null;
}

function round(n: number, step = 1) {
  return Math.round(n / step) * step;
}

const formatQty = (q: number) => (Number.isInteger(q) ? String(q) : String(Math.round(q * 100) / 100));

/* ---------- catalog ---------- */

const SPECIAL = new Set([...SEPARATORS, ...NUMBER_WORDS.keys()]);

export function buildVoiceCatalog(localFoods: LocalFood[], mine: FoodItem[], locale: Locale): VoiceCatalog {
  const other: Locale = locale === 'es' ? 'en' : 'es';
  const entries: Entry[] = [
    // The user's own foods and recipes first: on equal scores they win.
    ...mine.map((item) => ({ item, id: item.key, texts: [normalizeText(item.name)], mine: true })),
    ...localFoods.map((food) => ({
      item: localFoodToItem(food, locale),
      id: food.id,
      texts: [food.name[locale], food.name[other], ...(food.aliases ?? [])].map(normalizeText),
    })),
  ];
  const phrases = new Map<string, string[]>();
  for (const entry of entries) {
    for (const text of entry.texts) {
      const words = text.split(' ');
      if (words.length > 1 && words.some((w) => SPECIAL.has(w))) phrases.set(text, words);
    }
  }
  for (const combo of COMBOS.keys()) phrases.set(combo, combo.split(' '));
  // "rice and beans": the "and" must not split it.
  for (const text of AMBIGUOUS_DISHES.flatMap((d) => d.phrases)) {
    const words = text.split(' ');
    if (words.some((w) => SPECIAL.has(w))) phrases.set(text, words);
  }
  const words = new Set<string>();
  for (const entry of entries) {
    for (const word of entry.texts.flatMap((text) => text.split(' '))) {
      if (word.length > 1) words.add(word).add(singular(word));
    }
  }
  return { entries, protectedPhrases: [...phrases.values()].sort((a, b) => b.length - a.length), words };
}

/* ---------- diminutives ---------- */

const LEAD_IN_WORDS = new Set(LEAD_INS.flat());

/**
 * The word a Dominican diminutive stands for ("yuquita" → "yuca", "juguito" → "jugo", "arrocito" →
 * "arroz", "habichuelitas" → "habichuelas", "pedacito" → "pedazo"), or null. Only when that word is a
 * food word or a unit the app knows, so other words ending in -ito/-ita are left alone.
 */
export function undiminish(word: string, words: Set<string>): string | null {
  const known = (w: string) => words.has(w) || !!unitOf(w);
  if (known(word) || SIZES.has(word) || FILLERS.has(word) || NUMBER_WORDS.has(word) || LEAD_IN_WORDS.has(word)) return null;
  const m = /^(.{2,}?)(?:it|ic)([oa])(s?)$/.exec(word);
  if (!m) return null;
  const [, stem, gender, plural] = m as unknown as [string, string, string, string];
  const candidates = [stem + gender, stem + 'e', stem + 'i', stem];
  if (stem.endsWith('qu')) candidates.push(`${stem.slice(0, -2)}c${gender}`); // yuqu-ita → yuca
  if (stem.endsWith('gu')) candidates.push(`${stem.slice(0, -2)}g${gender}`); // jugu-ito → jugo
  if (stem.endsWith('c')) {
    const base = stem.slice(0, -1);
    // pedac-ito → pedazo, arroc-ito → arroz, cafec-ito → cafe, panec-ito → pan
    candidates.push(`${base}z${gender}`, `${base}z`, base, base + gender);
    if (base.endsWith('e')) candidates.push(base.slice(0, -1));
  }
  for (const c of candidates) {
    if (!plural) {
      if (known(c)) return c;
      continue;
    }
    // Keep the plural as the food names write it ("habichuelas", "tostones"), so phrases still match.
    const plurals = c.endsWith('z') ? [`${c.slice(0, -1)}ces`] : /[aeiou]$/.test(c) ? [`${c}s`] : [`${c}es`];
    const written = plurals.find((p) => words.has(p));
    if (written) return written;
    if (known(c)) return c;
  }
  return null;
}

type Scored = { entry: Entry; score: number; exact: boolean; prefix: boolean };

const SHORT_WORD = 3;
const isShortWord = (phrase: string) => {
  const w = normalizeText(phrase);
  return w.length > 0 && w.length <= SHORT_WORD && !w.includes(' ');
};
const hasWholeWord = (text: string, word: string) => normalizeText(text).split(' ').includes(normalizeText(word));

function rank(catalog: VoiceCatalog, phrase: string): Scored[] {
  const query = singularPhrase(phrase);
  const out: Scored[] = [];
  for (const entry of catalog.entries) {
    let best = 0;
    let exact = false;
    let prefix = false;
    entry.texts.forEach((text, i) => {
      // The name in the app's language counts a little more than the other name and the aliases.
      const weight = i === 0 ? 1.2 : 1;
      // A short word (sal, pan, ron) is a whole word of the name, never the start or the middle of another one: «sal» is not
      // «Salmón al horno» (QA 73). Longer phrases keep the prefix match («pollo guis» still finds «Pollo guisado»).
      if (isShortWord(phrase) && !hasWholeWord(text, phrase) && !hasWholeWord(text, query)) return;
      const score = Math.max(matchScore(phrase, text), matchScore(query, text)) * weight;
      if (score > best) best = score;
      if (text === phrase || singularPhrase(text) === query) exact = true;
      else if (text.startsWith(phrase) || text.startsWith(query)) prefix = true;
    });
    if (best > 0) out.push({ entry, score: best, exact, prefix });
  }
  return out.sort((a, b) => Number(b.exact) - Number(a.exact) || b.score - a.score);
}

/* ---------- parsing ---------- */

/** 'more': «un chin más», a little more of the food said just before (DOMINICAN_AMOUNTS.chinMore). */
type Token = { raw: string; norm: string; kind: 'word' | 'number' | 'sep' | 'half' | 'more' };

const TOKEN_RE = /(\d+\s*\/\s*\d+)|(\d+(?:[.,]\d+)?)|([½¼¾])|([A-Za-zÀ-ÖØ-öø-ÿ']+)|([,;.!?\n]+)/g;

function tokenize(text: string): Token[] {
  const out: Token[] = [];
  for (const m of text.matchAll(TOKEN_RE)) {
    if (m[1]) {
      const [a, b] = m[1].split('/').map((s) => Number(s.trim()));
      out.push({ raw: m[1], norm: String(b ? a / b : a), kind: 'number' });
    } else if (m[2]) out.push({ raw: m[2], norm: m[2].replace(',', '.'), kind: 'number' });
    else if (m[3]) out.push({ raw: m[3], norm: String({ '½': 0.5, '¼': 0.25, '¾': 0.75 }[m[3]]), kind: 'number' });
    else if (m[4]) {
      const norm = normalizeText(m[4]);
      if (norm) out.push({ raw: m[4], norm, kind: 'word' });
    } else out.push({ raw: m[5], norm: ',', kind: 'sep' });
  }
  return out;
}

const startsWithAt = (tokens: Token[], at: number, words: string[]) =>
  words.every((w, k) => tokens[at + k]?.kind === 'word' && tokens[at + k].norm === w);

/** Joins multi-word food names into one token so their inner "y" or "tres" are not taken apart. */
function protect(tokens: Token[], phrases: string[][]): Token[] {
  const out: Token[] = [];
  for (let i = 0; i < tokens.length; ) {
    const phrase = phrases.find((p) => startsWithAt(tokens, i, p));
    if (phrase) {
      const part = tokens.slice(i, i + phrase.length);
      out.push({ raw: part.map((t) => t.raw).join(' '), norm: phrase.join(' '), kind: 'word' });
      i += phrase.length;
    } else out.push(tokens[i++]);
  }
  return out;
}

const isNumberToken = (t: Token | undefined) => !!t && (t.kind === 'number' || (t.kind === 'word' && NUMBER_WORDS.has(t.norm)));
const isUnitToken = (t: Token | undefined) => !!t && t.kind === 'word' && (!!unitOf(t.norm) || !!measureOf(t.norm));

/** Removes meal cues (remembering the meal) and lead-ins; turns "y media" after an amount into ½. */
function clean(tokens: Token[]): { tokens: Token[]; meal: MealType | null } {
  let meal: MealType | null = null;
  const out: Token[] = [];
  for (let i = 0; i < tokens.length; ) {
    const cue = MEAL_CUES.find(([, words]) => startsWithAt(tokens, i, words));
    if (cue) {
      meal ??= cue[0];
      i += cue[1].length;
      continue;
    }
    const lead = LEAD_INS.find((words) => startsWithAt(tokens, i, words));
    if (lead) {
      i += lead.length;
      continue;
    }
    // «un chin más»: kept as one token, so «más» does not split it like «arroz más habichuelas».
    if (startsWithAt(tokens, i, ['un', 'chin', 'mas'])) {
      out.push({ raw: tokens.slice(i, i + 3).map((x) => x.raw).join(' '), norm: 'chin mas', kind: 'more' });
      i += 3;
      continue;
    }
    const t = tokens[i];
    // "dos y medio", "una taza y media de arroz", "one and a half cups": a half more of the amount
    // just said. After a unit only when nothing else follows ("un vaso y media taza" is two items).
    if (t.kind === 'word' && (t.norm === 'y' || t.norm === 'and')) {
      const half = startsWithAt(tokens, i + 1, ['media']) || startsWithAt(tokens, i + 1, ['medio']) ? 2 : startsWithAt(tokens, i + 1, ['a', 'half']) ? 3 : 0;
      const after = tokens[i + half];
      const ends = !after || after.kind === 'sep' || OF.has(after.norm);
      if (half && (isNumberToken(out.at(-1)) || (isUnitToken(out.at(-1)) && ends))) {
        out.push({ raw: tokens.slice(i, i + half).map((x) => x.raw).join(' '), norm: '+0.5', kind: 'half' });
        i += half;
        continue;
      }
    }
    out.push(t);
    i++;
  }
  return { tokens: out, meal };
}

function splitItems(tokens: Token[]): Token[][] {
  const out: Token[][] = [[]];
  for (const t of tokens) {
    if (t.kind === 'sep' || (t.kind === 'word' && SEPARATORS.has(t.norm))) {
      if (out[out.length - 1].length > 0) out.push([]);
    } else out[out.length - 1].push(t);
  }
  return out.filter((part) => part.length > 0);
}

type Amount = {
  quantity: number;
  /** Quantity or unit said explicitly. */
  said: boolean;
  /** A real count ("dos", "3"), not just "un/una". */
  counted: boolean;
  unit: (typeof UNITS)[number] | null;
  unitWord: string | null;
  measureGrams: number | null;
  size: number;
  /** The size as said ("grande"), for the portion label. */
  sizeWord: string | null;
  food: Token[];
};

const defaultAmount = (): Amount => ({
  quantity: 1,
  said: false,
  counted: false,
  unit: null,
  unitWord: null,
  measureGrams: null,
  size: 1,
  sizeWord: null,
  food: [],
});

/** Reads "una taza y media de", "150 gramos de", "dos", "un plato grande de" at the start. */
function readAmount(tokens: Token[]): Amount {
  const a: Amount = defaultAmount();
  let i = 0;
  const at = () => tokens[i];
  const word = (t: Token | undefined) => (t && t.kind === 'word' ? t.norm : '');
  while (ARTICLES.has(word(at()))) i++;
  if (VAGUE.has(word(at()))) i++;
  else if (at()?.kind === 'number') {
    a.quantity = Number(at().norm);
    a.said = true;
    a.counted = true;
    i++;
  } else if (NUMBER_WORDS.has(word(at())) && tokens.length > i + 1) {
    // "un par de" = 2, "un cuarto de" = ¼, "a couple of" = 2.
    const next = word(tokens[i + 1]);
    if ((word(at()) === 'un' && next === 'par') || (word(at()) === 'a' && next === 'couple')) {
      a.quantity = 2;
      i += 2;
    } else if ((word(at()) === 'un' || word(at()) === 'a') && (next === 'cuarto' || next === 'quarter')) {
      a.quantity = 0.25;
      i += 2;
    } else {
      a.quantity = NUMBER_WORDS.get(word(at())) ?? 1;
      i++;
    }
    a.said = true;
    a.counted = a.quantity !== 1;
  }
  const readSizeOrHalf = () => {
    for (;;) {
      if (at()?.kind === 'half') {
        a.quantity += 0.5;
        i++;
      } else if (SIZES.has(word(at()))) {
        a.size = SIZES.get(word(at())) ?? 1;
        a.sizeWord = at().raw;
        i++;
      } else return;
    }
  };
  readSizeOrHalf();
  const measure = measureOf(word(at()));
  const unit = measure ? null : unitOf(word(at()));
  if ((measure || unit) && tokens.length > i + 1) {
    a.unit = unit;
    a.unitWord = at().raw;
    a.said = true;
    i++;
    readSizeOrHalf();
    if (measure) a.measureGrams = a.quantity * measure.grams;
  }
  if (OF.has(word(at()))) i++;
  a.food = tokens.slice(i).filter((t) => !FILLERS.has(t.norm));
  // "un mofongo grande": a size at the end.
  const last = a.food.at(-1);
  if (last && a.food.length > 1 && SIZES.has(last.norm)) {
    a.size = SIZES.get(last.norm) ?? 1;
    a.sizeWord = last.raw;
    a.food = a.food.slice(0, -1);
  }
  while (a.food.length > 0 && OF.has(a.food[0].norm)) a.food = a.food.slice(1);
  return a;
}

const text = (tokens: Token[]) => tokens.map((t) => t.norm).join(' ');
const rawText = (tokens: Token[]) => tokens.map((t) => t.raw).join(' ');

/** Grams and label of a portion of `food`. */
function portion(food: FoodItem, amount: Amount): Pick<VoiceItem, 'grams' | 'portionLabel' | 'assumedPortion' | 'quantity'> {
  const q = amount.quantity;
  if (amount.measureGrams !== null) {
    const grams = Math.min(5000, round(amount.measureGrams * amount.size));
    return { grams, quantity: 1, portionLabel: `${grams} g`, assumedPortion: amount.size !== 1 };
  }
  const servings = food.servings.filter((s) => s.grams > 0);
  const fallback = servings[0] ?? { label: '100 g', grams: 100 };
  let serving = fallback;
  let assumed = true;
  if (amount.unit) {
    const labelWords = (s: { label: string }) => normalizeText(s.label).split(' ').map(singular);
    const found =
      amount.unit.dominican === 'pote'
        ? CONTAINER_WORDS.map((w) => servings.find((s) => labelWords(s).includes(w))).find(Boolean)
        : servings.find((s) => labelWords(s).some((w) => amount.unit!.words.includes(w)));
    if (found) {
      serving = found;
      assumed = false;
    } else if (typeof amount.unit.grams === 'number') {
      serving = { label: `1 ${amount.unitWord ?? amount.unit.words[0]}`.toLowerCase(), grams: amount.unit.grams };
    }
  }
  // "tres tostones", "dos huevos": pieces of the food, from a serving of N pieces ("5 tostones").
  const piece = !amount.unit && amount.counted ? pieceOf(servings, amount.food) : null;
  if (piece) {
    const grams = Math.min(5000, Math.max(1, round(piece.grams * q * amount.size)));
    const label = piece.single ?? `${formatQty(q)} ${rawText(amount.food)}`;
    return {
      grams,
      quantity: q,
      portionLabel: piece.single ? `${formatQty(q)} × ${label}` : label,
      assumedPortion: amount.size !== 1,
    };
  }
  if (amount.size !== 1) assumed = true;
  const grams = Math.min(5000, Math.max(1, round(serving.grams * q * amount.size)));
  let label = q === 1 ? serving.label : `${formatQty(q)} × ${serving.label}`;
  if (amount.sizeWord) label = `${label} (${amount.sizeWord.toLowerCase()})`;
  // L3-19: a Dominican amount word shows its grams, so the person sees what «un chin» or «un pote» became.
  if (amount.unit?.dominican) label = `${label} · ${grams} g`;
  return { grams, quantity: q, portionLabel: label, assumedPortion: assumed };
}

/** Grams of one piece when a serving counts pieces of this food ("1 huevo", "5 tostones"). */
function pieceOf(servings: { label: string; grams: number }[], food: Token[]): { grams: number; single: string | null } | null {
  const words = new Set(food.flatMap((t) => t.norm.split(' ')).map(singular));
  let best: { grams: number; single: string | null } | null = null;
  for (const s of servings) {
    const m = /^(\d+)\s+(\S+)/.exec(normalizeText(s.label));
    if (!m) continue;
    const n = Number(m[1]);
    if (n < 1 || !words.has(singular(m[2]))) continue;
    if (n === 1) return { grams: s.grams, single: s.label };
    best ??= { grams: s.grams / n, single: null };
  }
  return best;
}

function confidenceOf(ranked: Scored[]): VoiceConfidence {
  const [best, next] = ranked;
  if (!best) return 'low';
  const close = !!next && !next.exact && next.score >= best.score * 0.9;
  if (best.exact) return 'high';
  return best.prefix && !close ? 'medium' : 'low';
}

function entryById(catalog: VoiceCatalog, id: string) {
  return catalog.entries.find((e) => e.id === id) ?? null;
}

function makeItem(phrase: string, ranked: Scored[], amount: Amount, confidence?: VoiceConfidence): VoiceItem {
  const best = ranked[0]?.entry.item ?? null;
  const alternatives = ranked.slice(1, 5).map((r) => r.entry.item);
  if (!best) {
    return { phrase, food: null, alternatives, quantity: amount.quantity, grams: 0, portionLabel: '', assumedPortion: true, confidence: 'low', inside: [] };
  }
  return { phrase, food: best, alternatives, ...portion(best, amount), confidence: confidence ?? confidenceOf(ranked), inside: [] };
}


/** A sure item for a known food (used for the options of an ambiguous dish). */
function sureItem(catalog: VoiceCatalog, id: string, phrase: string, amount: Amount): VoiceItem | null {
  const entry = entryById(catalog, id);
  return entry ? makeItem(phrase, [{ entry, score: 100, exact: true, prefix: false }], amount, 'high') : null;
}

/**
 * The item for an ambiguous dish: no food, and both preparations to pick from. The amount said goes
 * to the moro, or to the rice when separate (the beans get their usual ladle, marked as assumed).
 */
function ambiguousChoice(catalog: VoiceCatalog, phrase: string, raw: string, amount: Amount): VoiceItem | null {
  const query = singularPhrase(phrase);
  const dish = AMBIGUOUS_DISHES.find((d) => d.phrases.some((p) => p === phrase || singularPhrase(p) === query));
  if (!dish) return null;
  const together = sureItem(catalog, dish.together, raw, amount);
  const rice = sureItem(catalog, dish.separate[0], raw, amount);
  const beans = sureItem(catalog, dish.separate[1], raw, defaultAmount());
  if (!together || !rice || !beans) return null;
  return {
    phrase: raw,
    food: null,
    alternatives: [],
    quantity: amount.quantity,
    grams: 0,
    portionLabel: '',
    assumedPortion: true,
    confidence: 'low',
    inside: [],
    choices: [
      { kind: 'together', items: [together] },
      { kind: 'separate', items: [rice, beans] },
    ],
  };
}

/** Items for the food words of one part of the sentence. */
function interpretPart(catalog: VoiceCatalog, amount: Amount): VoiceItem[] {
  const food = amount.food;
  if (food.length === 0) return [];
  const phrase = text(food);

  const combo = COMBOS.get(phrase);
  if (combo) {
    return combo.flatMap((id) => {
      const entry = entryById(catalog, id);
      return entry ? [makeItem(entry.item.name, [{ entry, score: 100, exact: true, prefix: false }], defaultAmount(), 'medium')] : [];
    });
  }

  // 0. A phrase said for two preparations: the user picks (unless it is exactly one of their own foods).
  const whole = rank(catalog, phrase);
  if (!(whole[0]?.exact && whole[0].entry.mine)) {
    const ambiguous = ambiguousChoice(catalog, phrase, rawText(food), amount);
    if (ambiguous) return [ambiguous];
  }

  // 1. The whole phrase: "arroz con pollo", "jugo de chinola".
  if (whole.length > 0 && (whole[0].exact || !food.some((t) => WITH.has(t.norm)))) {
    return [makeItem(rawText(food), whole, amount)];
  }

  // 2. "X con Y": Y is part of X when X's names mention it (mofongo con chicharrón); else its own item.
  const cut = food.findIndex((t) => WITH.has(t.norm));
  if (cut > 0) {
    const head = interpretPart(catalog, { ...amount, food: food.slice(0, cut) });
    const rest = interpretPart(catalog, readAmount(food.slice(cut + 1)));
    const main = head[0];
    if (!main?.food) return [...head, ...rest];
    const mainEntry = catalog.entries.find((e) => e.item.key === main.food!.key);
    const mainText = mainEntry?.texts.join(' ') ?? '';
    const companions = rest.filter((item) => {
      const words = singularPhrase(normalizeText(item.phrase)).split(' ');
      const included = words.every((w) => mainText.includes(w));
      if (included) main.inside.push(item.phrase);
      return !included;
    });
    return [...head, ...companions];
  }

  // 3. Fewer words: "pollo guisado de mi mamá" → "pollo guisado" (low confidence).
  for (let n = food.length - 1; n >= 1; n--) {
    const shorter = rank(catalog, text(food.slice(0, n)));
    if (shorter.length > 0) return [makeItem(rawText(food), shorter, amount, 'low')];
  }
  return [makeItem(rawText(food), [], amount)];
}

/** Foods, portions and meal in what the user said. Empty when nothing food-like was found. */
export function interpretMeal(said: string, catalog: VoiceCatalog): VoiceResult {
  const words = tokenize(said).map((t) => (t.kind === 'word' ? { ...t, norm: undiminish(t.norm, catalog.words) ?? t.norm } : t));
  const { tokens, meal } = clean(protect(words, catalog.protectedPhrases));
  const items: VoiceItem[] = [];
  for (const part of splitItems(tokens)) {
    if (part[0]?.kind === 'more') {
      // «un chin más» (optionally «de <food>»): a little more of the item just before when it is the same food (or none is
      // named); otherwise «un chin de <food>».
      const named = readAmount(part.slice(1));
      const prev = items.at(-1);
      const nameds = named.food.length ? interpretPart(catalog, named) : [];
      if (prev?.food && (!nameds.length || nameds[0]!.food?.key === prev.food.key)) {
        prev.grams = Math.min(5000, prev.grams + DOMINICAN_AMOUNTS.chinMore);
        prev.portionLabel = `${prev.portionLabel} + ${part[0].raw.toLowerCase()} · ${prev.grams} g`;
        continue;
      }
      const food = named.food;
      if (food.length) items.push(...interpretPart(catalog, { ...defaultAmount(), said: true, unit: unitOf('chin'), unitWord: 'chin', food }));
      continue;
    }
    items.push(...interpretPart(catalog, readAmount(part)));
  }
  return { items, meal };
}
