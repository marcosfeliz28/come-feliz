/**
 * Matches the foods the model named with the foods in the owner's labels: case, accents,
 * punctuation and small words are ignored, plurals are folded, near spellings count (fuzzy), and an
 * optional alias map treats synonyms as the same food ("moro" = "moro de guandules").
 */

/** canonical name -> other names for the same food. */
export type AliasMap = Record<string, string[]>;

const STOPWORDS = new Set([
  "de", "del", "la", "las", "el", "los", "con", "y", "e", "en", "al", "a", "un", "una", "unos", "unas", "para",
  "of", "the", "with", "and", "in", "on", "an",
]);

/** Lowercase, no accents (ñ -> n), letters and digits only, small words removed. */
export function normalizeName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter((w) => w !== "" && !STOPWORDS.has(w))
    .join(" ");
}

/** Folds common Spanish/English plurals: guandules -> guandul, tostones -> toston, papas -> papa. */
export function stem(word: string): string {
  if (word.length > 5 && /[lnrdz]es$/.test(word)) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

/**
 * Cooking and style words ("frito", "guisado", "dominicano", "fried"...). They are ignored when
 * comparing, so "huevo frito" does not look like "queso frito", while "pollo guisado" and
 * "pollo frito" both count as the chicken on the plate.
 */
const PREPARATION = new Set([
  "frito", "frita", "guisado", "guisada", "hervido", "hervida", "asado", "asada", "horneado", "horneada", "horno",
  "salteado", "salteada", "cocido", "cocida", "majado", "majada", "sancochado", "sancochada", "revuelto", "revuelta",
  "plancha", "estofado", "estofada", "empanizado", "empanizada", "rebozado", "rebozada", "ahumado", "ahumada",
  "picado", "picada", "casero", "casera", "dominicano", "dominicana", "tipico", "tipica", "estilo",
  "fried", "stewed", "boiled", "baked", "grilled", "roasted", "steamed", "sauteed", "mashed", "scrambled",
  "homemade", "dominican", "style",
]);

function tokens(normalized: string): string[] {
  return normalized === "" ? [] : normalized.split(" ").map(stem);
}

/** Food words without cooking words (all words if that would leave nothing). */
function coreTokens(normalized: string): string[] {
  const all = tokens(normalized);
  const core = all.filter((t) => !PREPARATION.has(t));
  return core.length ? core : all;
}

function dice<T>(a: T[], b: T[]): number {
  if (a.length === 0 && b.length === 0) return 1;
  if (a.length === 0 || b.length === 0) return 0;
  const counts = new Map<T, number>();
  for (const x of a) counts.set(x, (counts.get(x) ?? 0) + 1);
  let shared = 0;
  for (const y of b) {
    const n = counts.get(y) ?? 0;
    if (n > 0) {
      shared++;
      counts.set(y, n - 1);
    }
  }
  return (2 * shared) / (a.length + b.length);
}

function bigrams(text: string): string[] {
  const s = ` ${text} `;
  const out: string[] = [];
  for (let i = 0; i < s.length - 1; i++) out.push(s.slice(i, i + 2));
  return out;
}

function wordsAndLetters(a: string[], b: string[]): number {
  const sa = a.join(" ");
  const sb = b.join(" ");
  if (sa === sb) return 1;
  return Math.max(dice(a, b), dice(bigrams(sa), bigrams(sb)));
}

/**
 * Score given when both names start with the same food word ("ensalada verde" / "ensalada de
 * lechuga"): Spanish dish names put the main food first. Above the default threshold.
 */
export const HEAD_MATCH_SCORE = 0.65;

/** Index from every normalized name/alias to its normalized canonical name. */
export function buildAliasIndex(map: AliasMap = {}): Map<string, string> {
  const index = new Map<string, string>();
  for (const [canonical, aliases] of Object.entries(map)) {
    const target = normalizeName(canonical);
    if (!target) continue;
    index.set(target, target);
    for (const alias of Array.isArray(aliases) ? aliases : []) {
      const key = typeof alias === "string" ? normalizeName(alias) : "";
      if (key) index.set(key, target);
    }
  }
  return index;
}

export function canonicalName(name: string, aliases: Map<string, string> = new Map()): string {
  const n = normalizeName(name);
  return aliases.get(n) ?? n;
}

/**
 * Similarity in [0, 1] of two names already passed through `canonicalName`, on the food words
 * (cooking words removed, plurals folded): the best of the word-level Dice score, the
 * character-bigram Dice score (typos) and the same-first-word rule.
 */
export function nameSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  const ca = coreTokens(a);
  const cb = coreTokens(b);
  const head = ca[0] !== undefined && ca[0] === cb[0] ? HEAD_MATCH_SCORE : 0;
  return Math.max(wordsAndLetters(ca, cb), head);
}

/** Similarity of the whole names, cooking words included (tie-breaker only). */
function fullSimilarity(a: string, b: string): number {
  return wordsAndLetters(tokens(a), tokens(b));
}

export interface MatchPair {
  truthIndex: number;
  predIndex: number;
  score: number;
}

export const DEFAULT_MATCH_THRESHOLD = 0.6;

/** One-to-one greedy matching: the most similar pairs first, each food used at most once. */
export function matchItems(
  truthNames: readonly string[],
  predNames: readonly string[],
  options: { aliases?: Map<string, string>; threshold?: number } = {},
): MatchPair[] {
  const threshold = options.threshold ?? DEFAULT_MATCH_THRESHOLD;
  const truth = truthNames.map((n) => canonicalName(n, options.aliases));
  const pred = predNames.map((n) => canonicalName(n, options.aliases));
  const candidates: (MatchPair & { full: number })[] = [];
  truth.forEach((t, ti) =>
    pred.forEach((p, pi) => {
      const score = nameSimilarity(t, p);
      if (score >= threshold) candidates.push({ truthIndex: ti, predIndex: pi, score, full: fullSimilarity(t, p) });
    }),
  );
  // Most similar first; on a tie the one whose full name (cooking words included) is closer.
  candidates.sort((x, y) => y.score - x.score || y.full - x.full || x.truthIndex - y.truthIndex || x.predIndex - y.predIndex);
  const usedTruth = new Set<number>();
  const usedPred = new Set<number>();
  const pairs: MatchPair[] = [];
  for (const c of candidates) {
    if (usedTruth.has(c.truthIndex) || usedPred.has(c.predIndex)) continue;
    usedTruth.add(c.truthIndex);
    usedPred.add(c.predIndex);
    pairs.push({ truthIndex: c.truthIndex, predIndex: c.predIndex, score: c.score });
  }
  return pairs.sort((x, y) => x.truthIndex - y.truthIndex);
}
