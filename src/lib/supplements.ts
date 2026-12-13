/**
 * Popular supplements: a neutral, sourced reference (what it is, what people use it for, what the
 * official sources say). Health content for a public app, so it is validated strictly:
 *   - no promises, no brands (FORBIDDEN below); amounts only in the `dose` field (owner's decision, 24 Nov 2026),
 *     always with its source and never as personal advice;
 *   - every entry cites 1-3 official sources (NIH, MedlinePlus, NCCIH, EFSA, Cochrane);
 *   - every entry tells the reader to ask their doctor;
 *   - `reviewed` is always false until a health professional signs the entry off.
 * The coach is not a doctor or a dietitian: nothing here is personal advice.
 * Pure module: no React, no storage, no network.
 */

export type SupplementCategory =
  | 'proteinas'
  | 'aminoacidos'
  | 'vitaminas'
  | 'minerales'
  | 'acidos_grasos'
  | 'rendimiento'
  | 'plantas'
  | 'probioticos'
  | 'otros';

export type SupplementEvidence = 'fuerte' | 'moderada' | 'limitada' | 'insuficiente';

/**
 * Risk flag (audit point 30, owner-approved 7 Dec 2026), from the entry's own cited sources:
 *   'prohibido-dopaje' = a regulator cited by the entry bans it or warns against it as a supplement, and it is a substance
 *                        athletes must check against anti-doping lists;
 *   'alto-riesgo'      = sold legally, but the cited sources describe serious side effects.
 * A flagged entry shows a warning card at the top, leaves the normal catalog list and its counts, and is listed apart in «Evita».
 */
export type SupplementRisk = 'prohibido-dopaje' | 'alto-riesgo';
export const SUPPLEMENT_RISKS: readonly SupplementRisk[] = ['prohibido-dopaje', 'alto-riesgo'];

export type Supplement = {
  id: string;
  name: { es: string; en: string };
  aka?: string[];
  /** Search terms shown on the English screen instead of `aka`, when present. Search still uses both lists. */
  akaEn?: string[];
  category: SupplementCategory;
  what: { es: string; en: string };
  usedFor: { es: string[]; en: string[] };
  evidence: SupplementEvidence;
  evidenceNote: { es: string; en: string };
  cautions: { es: string[]; en: string[] };
  sources: SupplementSource[];
  /** How it is usually taken (form, with food or not, time of day), from the cited sources. No amounts. */
  howToTake?: { es: string; en: string };
  /** Common side effects (1-5), from the cited sources. */
  sideEffects?: { es: string[]; en: string[] };
  /** Medicines or conditions it interacts with (1-5), from the cited sources. */
  interactions?: { es: string[]; en: string[] };
  /** Foods where it is found naturally. */
  foods?: { es: string; en: string };
  /** How it is sold (capsules, powder, liquid, tea...). */
  forms?: { es: string; en: string };
  /**
   * Reference amount (owner's decision, 24 November 2026), always from the cited source and never personal advice:
   * 'reference' = an official recommended intake or a monograph's range for adults; 'studied' = the amounts used in
   * the studies the source describes; 'none' = the source gives no amount (risky ones say so in the text).
   */
  dose?: { kind: SupplementDoseKind; text: { es: string; en: string }; source: string };
  /**
   * True while a professional reviews this entry (audit T06–T10): the screen says so and shows no amounts, because
   * the amount text is not (yet) supported by the cited source. Only a professional's sign-off removes it.
   */
  inReview?: true;
  /** Risk flag (see SupplementRisk); absent for ordinary entries. */
  risk?: SupplementRisk;
  /**
   * Evidence for each use (point 29, Dot's revision 2 checked 7 Dec 2026): 1-4 uses, each with its own level and the study or
   * official page that grades it. Owner's decision (7 Dec 2026, «el nivel de mejor uso»): when present, the entry's overall
   * `evidence` must equal the best level among its uses (`bestUseLevel`); the parser refuses any other value.
   */
  evidenceByUse?: SupplementUseEvidence[];
  /** The official tolerable upper intake level (UL) of the nutrient, or why none is given (point 31). */
  upperLimit?: SupplementUpperLimit;
  /** Pregnancy and breastfeeding warning (point 32), shown apart from `cautions` and only when the profile is not a man's. */
  pregnancy?: SupplementPregnancy;
  reviewed: false;
};

/** A citation of one of the new per-field blocks (29, 31, 32): kept apart from `sources`, which allows at most 3. */
export type SupplementRef = { name: string; url: string };

export type SupplementUseEvidence = {
  use: { es: string; en: string };
  level: SupplementEvidence;
  note: { es: string; en: string };
  source: SupplementRef;
};

/**
 * UL (point 31). 'official': the Dietary Reference Intakes value for adults, by age group, as numbers (the text validator bans
 * amounts in strings); `scope` says whether it counts all food and supplements ('total') or only supplements and medicines
 * ('supplemental'). The other statuses carry no number: 'not-established' = the official review set none; 'not-verified' = no
 * official UL was confirmed for this form; 'not-applicable' = a blend or a form without its own UL.
 */
export type SupplementUlStatus = 'official' | 'not-established' | 'not-verified' | 'not-applicable';
export const SUPPLEMENT_UL_STATUSES: readonly SupplementUlStatus[] = ['official', 'not-established', 'not-verified', 'not-applicable'];
export type SupplementUlUnit = 'mg' | 'g';
export type SupplementUlGroup = { fromAge: number; toAge?: number; value: number };
export type SupplementUpperLimit =
  | { status: 'official'; nutrient: { es: string; en: string }; unit: SupplementUlUnit; scope: 'total' | 'supplemental'; groups: SupplementUlGroup[]; source: SupplementRef }
  | { status: 'not-established' | 'not-verified' | 'not-applicable'; source: SupplementRef };

export type SupplementPregnancy = { text: { es: string; en: string }; sources: SupplementRef[] };

/**
 * 'oficial' (default when missing) = an allowed official host; 'fabricante' = a manufacturer's label, which must live in the
 * NIH's Dietary Supplement Label Database (DSLD), never on a shop or brand site (audit point 28).
 */
export type SupplementSourceKind = 'oficial' | 'fabricante';
/**
 * `name` is the stored (citation) name; `nameEn` is its English title when the stored one is in Spanish (audit point 35). Both are
 * shown by `sourceDisplayName`, never edited at display time.
 */
export type SupplementSource = {
  name: string;
  url: string;
  kind?: SupplementSourceKind;
  nameEn?: string;
  /** Day (YYYY-MM-DD) a person last opened this link and confirmed it. Set by hand from the report of `npm run check:supplement-links` (point 34); never changed automatically. */
  checkedAt?: string;
};

/** True for a real calendar day written YYYY-MM-DD. */
export function isDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}
/** Data sentinel of a manufacturer source (never a brand name); the screens show the localized `supplements.manufacturerSourceName`. */
export const MANUFACTURER_SOURCE_NAME = 'Etiqueta del fabricante';

/** Hosts a manufacturer-label source may live on: the NIH's label database (DSLD) and its ODS API. Shops and brand sites never. */
export const MANUFACTURER_LABEL_HOSTS: readonly string[] = ['dsld.od.nih.gov', 'ods.od.nih.gov'];

/**
 * The DSLD search page for a name (what replaced shop links: point 28). The site's route is `search/:term/:encodeddata`; the
 * second part is what its own search bar sends for a plain search, base64 of «sort=match/» (checked in the site's bundle, 7 Dec 2026).
 */
export const DSLD_SEARCH_PARAMS = 'c29ydD1tYXRjaC8=';
export function dsldSearchUrl(name: string): string {
  return `https://dsld.od.nih.gov/search/${encodeURIComponent(name.trim().replace(/[()]/g, ''))}/${DSLD_SEARCH_PARAMS}`;
}

/** True for a DSLD search page (a list of labels, not one label). */
export function isDsldSearchUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.hostname === 'dsld.od.nih.gov' && /^\/search\/[^/]+\/[^/]+$/.test(u.pathname);
  } catch {
    return false;
  }
}

/** Words that mark a stored citation name as Spanish (so the English screen does not show it as is). */
const SPANISH_TITLE = /(?:[áéíóúñ¿¡]|\b(?:monografia|revision|ensayo|sobre|opinion de|analisis|y|de|del|con|semanas|trastornos|en|la|el|los|las|para)\b)/i;

/** True when a stored citation name reads as Spanish. */
export function isSpanishTitle(name: string): boolean {
  return SPANISH_TITLE.test(name);
}

/** The publisher fallback (i18n key) for a Spanish-titled official source on the English screen. */
function publisherKey(src: Pick<SupplementSource, 'name'> & { url?: string }): string {
  let host = '';
  try {
    host = new URL(src.url ?? '').hostname;
  } catch {
    /* keep '' */
  }
  if (/^health canada/i.test(src.name) || /(?:^|\.)(?:hc-sc\.gc\.ca|canada\.ca)$/.test(host)) return 'supplements.sourcePublisher.healthCanada';
  if (/(?:^|\.)ema\.europa\.eu$/.test(host)) return 'supplements.sourcePublisher.ema';
  if (/(?:^|\.)efsa\.europa\.eu$/.test(host)) return 'supplements.sourcePublisher.efsa';
  if (/(?:^|\.)pmc\.ncbi\.nlm\.nih\.gov$/.test(host)) return 'supplements.sourcePublisher.pmc';
  if (/(?:^|\.)pubmed\.ncbi\.nlm\.nih\.gov$/.test(host)) return 'supplements.sourcePublisher.pubmed';
  return 'supplements.sourcePublisher.official';
}

/** The publisher fallback plus the article id for PMC/PubMed, so two scientific articles never read alike. */
function withRef(label: string, url: string | undefined): string {
  let u: URL;
  try {
    u = new URL(url ?? '');
  } catch {
    return label;
  }
  const parts = u.pathname.split('/').filter(Boolean);
  const ref = parts.find((p) => /^PMC\d+$/i.test(p)) ?? (/(?:^|\.)pubmed\.ncbi\.nlm\.nih\.gov$/.test(u.hostname) ? parts.find((p) => /^\d+$/.test(p)) : undefined);
  return ref ? `${label} · ${ref}` : label;
}

/**
 * Display name of a source (audit point 35: bilingual). Manufacturer labels are localized (a DSLD search page says so); official
 * sources keep their real name, except that the English screen never shows a Spanish title: it shows `nameEn`, or the publisher.
 */
export function sourceDisplayName(src: Pick<SupplementSource, 'name' | 'kind' | 'nameEn'> & { url?: string }, t: (key: string) => string, locale: 'es' | 'en' = 'es'): string {
  if (src.kind === 'fabricante') return t(isDsldSearchUrl(src.url ?? '') ? 'supplements.dsldSearchName' : 'supplements.manufacturerSourceName');
  if (locale === 'en' && isSpanishTitle(src.name)) return src.nameEn ?? withRef(t(publisherKey(src)), src.url);
  return src.name;
}
/** 'label' = what the manufacturer's label says; its source must be a 'fabricante' source. */
export type SupplementDoseKind = 'reference' | 'studied' | 'none' | 'label';
export const SUPPLEMENT_DOSE_KINDS: readonly SupplementDoseKind[] = ['reference', 'studied', 'none', 'label'];

/** True when every source of the entry is a manufacturer label (no official review exists). */
export function isManufacturerOnly(s: Pick<Supplement, 'sources'>): boolean {
  return s.sources.length > 0 && s.sources.every((x) => x.kind === 'fabricante');
}

export const SUPPLEMENT_CATEGORIES: readonly SupplementCategory[] = [
  'proteinas',
  'aminoacidos',
  'vitaminas',
  'minerales',
  'acidos_grasos',
  'rendimiento',
  'plantas',
  'probioticos',
  'otros',
];

export const SUPPLEMENT_EVIDENCE: readonly SupplementEvidence[] = [
  'fuerte',
  'moderada',
  'limitada',
  'insuficiente',
];

/**
 * Levels the screens name (owner's decision, 7 Dec 2026): «Evidencia fuerte» and «Evidencia moderada» only. «limitada» and
 * «insuficiente» stay as data (sort, filter, featured and «Relacionados» order use them) but no screen shows a badge, label,
 * filter chip or per-use row for them.
 */
export const SHOWN_EVIDENCE: readonly SupplementEvidence[] = ['fuerte', 'moderada'];

/** The level to name on screen, or null when it is one the screens never show. */
export function shownEvidence(level: SupplementEvidence): SupplementEvidence | null {
  return SHOWN_EVIDENCE.includes(level) ? level : null;
}

/** The per-use rows a screen may show: those with a level it names (an empty list hides the block). */
export function shownUses(uses: readonly SupplementUseEvidence[] | undefined): SupplementUseEvidence[] {
  return (uses ?? []).filter((u) => shownEvidence(u.level) !== null);
}

/** Hosts a source may live on (the host itself or any of its subdomains). */
export const ALLOWED_SOURCE_HOSTS: readonly string[] = [
  'ods.od.nih.gov',
  'medlineplus.gov',
  'nccih.nih.gov',
  'efsa.europa.eu',
  'cochranelibrary.com',
  'nih.gov',
  // Health Canada's natural health product monographs and the EU's herbal monographs (official; added 24 Nov 2026).
  'hc-sc.gc.ca',
  'canada.ca',
  'ema.europa.eu',
  // The US regulator's warnings on banned or tainted products (risky entries).
  'fda.gov',
];

/** Text that must never appear in an entry: doses, promises and brand names. */
export const FORBIDDEN: { label: string; re: RegExp }[] = [
  {
    label: 'dose with a unit',
    re: /\b\d+(?:[.,]\d+)?\s?(?:mg|mcg|µg|ug|iu|ui|g|gr|ml|l|gramos?|miligramos?|microgramos?|grams?|milligrams?|micrograms?|unidades internacionales|international units)\b/i,
  },
  {
    label: 'dose wording',
    re: /\b(?:dosis|dosificaci[oó]n|dose|doses|dosage|al d[ií]a|por d[ií]a|cada d[ií]a|diarios?\s+de|diariamente|per day|a day|each day|every day|daily intake of|daily doses?)\b/i,
  },
  {
    label: 'promise',
    re: /\b(?:cura|curan|curar|curar[aá]n?|curativ[oa]s?|cure|cures|cured|garantiza|garantizan|garantizado|guarantee|guarantees|guaranteed|milagro|milagros|milagroso|milagrosa|miracle|miraculous|sin efectos secundarios|no side effects|100\s?%\s?(?:seguro|natural|safe|natural)|totalmente seguro|completely safe)\b/i,
  },
  {
    label: 'weight-loss promise',
    re: /\b(?:quema(?:r|n)?\s+grasa|quemagrasas?|quemador(?:es)? de grasa|adelgaz(?:a|an|ar|ante|antes)|burns? fat|fat[- ]burn(?:er|ers|ing)?|slimming|slims?)\b/i,
  },
  {
    label: 'brand name',
    re: /\b(?:optimum nutrition|gold standard|myprotein|muscletech|cellucor|dymatize|bsn|herbalife|nature made|centrum|gnc|isagenix|amway|nutrilite|kirkland|garden of life|now foods|gatorade|pedialyte|powerade|red bull|redcon1|jarrow|solgar|nordic naturals|onnit|optimum|universal nutrition|bang energy|prozis|bpi sports|evlution|kaged|transparent labs|athletic greens|ag1|goli|olly|emergen-c)\b/i,
  },
];

/*
 * Words a «usedFor» line must never have: what people use it for is what the evidence has studied, never a promise
 * of prevention («Se ha estudiado para…» / «Studied for…»). Kept to the uses, so the notes can quote the sources.
 */
export const USE_FORBIDDEN: { label: string; re: RegExp }[] = [
  {
    label: 'prevention promise',
    re: /\b(?:previene|previenen|prevenir|prevents?|prevent|preventing)\b/i,
  },
];

const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ASK_DOCTOR_ES = /m[eé]dic[oa]|doctor|profesional de (?:la )?salud/i;
const ASK_DOCTOR_EN = /doctor|physician|health ?care (?:provider|professional)|pharmacist/i;

const ENTRY_KEYS = [
  'id',
  'name',
  'aka',
  'akaEn',
  'category',
  'what',
  'usedFor',
  'evidence',
  'evidenceNote',
  'cautions',
  'sources',
  'howToTake',
  'sideEffects',
  'interactions',
  'foods',
  'forms',
  'dose',
  'inReview',
  'risk',
  'evidenceByUse',
  'upperLimit',
  'pregnancy',
  'reviewed',
];

export class SupplementValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SupplementValidationError';
  }
}

function fail(path: string, why: string): never {
  throw new SupplementValidationError(`${path}: ${why}`);
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function text(v: unknown, path: string, min: number, max: number): string {
  if (typeof v !== 'string') return fail(path, 'must be a string');
  const s = v.trim();
  if (s !== v) fail(path, 'has leading or trailing spaces');
  if (s.length < min || s.length > max) fail(path, `length must be ${min}-${max} (is ${s.length})`);
  if (/[\u0000-\u001f]/.test(s)) fail(path, 'has control characters');
  for (const f of FORBIDDEN) {
    const m = f.re.exec(s);
    if (m) fail(path, `forbidden text (${f.label}): "${m[0]}"`);
  }
  return s;
}

/** The dose text: amounts allowed (it is the dose), promises and brands still forbidden. */
function doseText(v: unknown, path: string): string {
  if (typeof v !== 'string') return fail(path, 'must be a string');
  const s = v.trim();
  if (s !== v || s.length < 10 || s.length > 320 || /[\u0000-\u001f]/.test(s)) fail(path, 'length must be 10-320, no extra spaces');
  for (const f of FORBIDDEN) {
    if (f.label === 'dose with a unit' || f.label === 'dose wording') continue;
    const m = f.re.exec(s);
    if (m) fail(path, `forbidden text (${f.label}): "${m[0]}"`);
  }
  return s;
}

function pair(v: unknown, path: string, min: number, max: number): { es: string; en: string } {
  if (!isRecord(v)) return fail(path, 'must be {es, en}');
  const keys = Object.keys(v).sort().join(',');
  if (keys !== 'en,es') fail(path, 'must have exactly es and en');
  return { es: text(v.es, `${path}.es`, min, max), en: text(v.en, `${path}.en`, min, max) };
}

function list(v: unknown, path: string, min: number, max: number, itemMin: number, itemMax: number): string[] {
  if (!Array.isArray(v)) return fail(path, 'must be an array');
  if (v.length < min || v.length > max) fail(path, `must have ${min}-${max} items (has ${v.length})`);
  return v.map((x, i) => text(x, `${path}[${i}]`, itemMin, itemMax));
}

function pairList(v: unknown, path: string, min: number, max: number, itemMin: number, itemMax: number) {
  if (!isRecord(v)) return fail(path, 'must be {es, en}');
  if (Object.keys(v).sort().join(',') !== 'en,es') fail(path, 'must have exactly es and en');
  const es = list(v.es, `${path}.es`, min, max, itemMin, itemMax);
  const en = list(v.en, `${path}.en`, min, max, itemMin, itemMax);
  if (es.length !== en.length) fail(path, 'es and en must have the same number of items');
  return { es, en };
}

/*
 * Number words a wide field (howToTake, sideEffects, interactions, foods, forms) must never have: counts of units,
 * servings, times or durations written in words are amounts in disguise («dos cápsulas», «ocho semanas»).
 * Amounts live only in `dose`; limits from a monograph go in `cautions`, with digits. «un/una/one» are allowed.
 */
export const NUMBER_WORDS: Record<'es' | 'en', RegExp> = {
  es: /\b(?:dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta|cuarenta|sesenta|cien|ciento|onzas?|cucharadas?|cucharaditas?)\b/i,
  en: /\b(?:two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|forty|sixty|hundred|ounces?|tablespoons?|teaspoons?)\b/i,
};

/** Text for the new wide-information fields: the usual rules, no digits at all and no number words (amounts live only in `dose`). */
function plain(v: unknown, path: string, min: number, max: number, lang: 'es' | 'en'): string {
  const s = text(v, path, min, max);
  if (/\d/.test(s)) fail(path, 'must not contain digits (amounts only in dose)');
  const m = NUMBER_WORDS[lang].exec(s);
  if (m) fail(path, `must not contain amounts in words (amounts only in dose): "${m[0]}"`);
  return s;
}

function plainPair(v: unknown, path: string, min: number, max: number): { es: string; en: string } {
  if (!isRecord(v) || Object.keys(v).sort().join(',') !== 'en,es') return fail(path, 'must have exactly es and en');
  return { es: plain(v.es, `${path}.es`, min, max, 'es'), en: plain(v.en, `${path}.en`, min, max, 'en') };
}

function plainPairList(v: unknown, path: string, min: number, max: number, itemMin: number, itemMax: number) {
  const r = pairList(v, path, min, max, itemMin, itemMax);
  for (const lang of ['es', 'en'] as const) r[lang].forEach((x, i) => plain(x, `${path}.${lang}[${i}]`, itemMin, itemMax, lang));
  return r;
}

/** True when the URL is https and its host is (a subdomain of) an allowed official host. */
export function isAllowedSourceUrl(url: string): boolean {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  if (u.protocol !== 'https:' || u.username || u.password || u.port) return false;
  const host = u.hostname.toLowerCase();
  return ALLOWED_SOURCE_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
}

/** True when the URL is https on the NIH label database (DSLD or its ODS API): a manufacturer label never points to a shop. */
export function isAllowedManufacturerLabelUrl(url: string): boolean {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  if (u.protocol !== 'https:' || u.username || u.password || u.port) return false;
  const host = u.hostname.toLowerCase();
  return MANUFACTURER_LABEL_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
}

/** A citation of a per-field block: exactly {name, url}, on an official host. */
function ref(v: unknown, path: string): SupplementRef {
  if (!isRecord(v) || Object.keys(v).sort().join(',') !== 'name,url') return fail(path, 'must be {name, url}');
  const name = text(v.name, `${path}.name`, 2, 160);
  const url = v.url;
  if (typeof url !== 'string' || url.length > 300 || /\s/.test(url) || !isAllowedSourceUrl(url)) fail(`${path}.url`, 'must be an https URL on an official health domain');
  return { name, url: url as string };
}

/** The strongest level among the uses (owner's rule «el nivel de mejor uso»): the overall level an entry with uses must carry. */
export function bestUseLevel(uses: readonly Pick<SupplementUseEvidence, 'level'>[]): SupplementEvidence {
  let best = SUPPLEMENT_EVIDENCE.length - 1;
  for (const u of uses) best = Math.min(best, SUPPLEMENT_EVIDENCE.indexOf(u.level));
  return SUPPLEMENT_EVIDENCE[best]!;
}

export const USE_EVIDENCE_LIMITS = { min: 1, max: 4, use: [5, 120], note: [20, 220] } as const;

function parseEvidenceByUse(v: unknown, at: string): SupplementUseEvidence[] {
  const path = `${at}.evidenceByUse`;
  if (!Array.isArray(v) || v.length < USE_EVIDENCE_LIMITS.min || v.length > USE_EVIDENCE_LIMITS.max) return fail(path, 'must have 1-4 uses');
  const seen = new Set<string>();
  return v.map((u, i) => {
    const p = `${path}[${i}]`;
    if (!isRecord(u) || Object.keys(u).sort().join(',') !== 'level,note,source,use') return fail(p, 'must be {use, level, note, source}');
    const use = pair(u.use, `${p}.use`, USE_EVIDENCE_LIMITS.use[0], USE_EVIDENCE_LIMITS.use[1]);
    for (const line of [use.es, use.en]) {
      for (const f of USE_FORBIDDEN) {
        const m = f.re.exec(line);
        if (m) fail(`${p}.use`, `forbidden text (${f.label}): "${m[0]}"`);
      }
    }
    if (seen.has(use.es)) fail(`${p}.use`, 'duplicate use');
    seen.add(use.es);
    if (typeof u.level !== 'string' || !SUPPLEMENT_EVIDENCE.includes(u.level as SupplementEvidence)) fail(`${p}.level`, `must be one of ${SUPPLEMENT_EVIDENCE.join(', ')}`);
    const note = pair(u.note, `${p}.note`, USE_EVIDENCE_LIMITS.note[0], USE_EVIDENCE_LIMITS.note[1]);
    return { use, level: u.level as SupplementEvidence, note, source: ref(u.source, `${p}.source`) };
  });
}

/** Adults only: the app is for people 18 and over, so the groups start at the DRI's adult band (19). */
export const UL_MIN_AGE = 19;

function parseUpperLimit(v: unknown, at: string): SupplementUpperLimit {
  const path = `${at}.upperLimit`;
  if (!isRecord(v)) return fail(path, 'must be an object');
  const status = v.status;
  if (typeof status !== 'string' || !SUPPLEMENT_UL_STATUSES.includes(status as SupplementUlStatus)) return fail(`${path}.status`, `must be one of ${SUPPLEMENT_UL_STATUSES.join(', ')}`);
  if (status !== 'official') {
    if (Object.keys(v).sort().join(',') !== 'source,status') fail(path, 'a UL without an official value is exactly {status, source}');
    return { status: status as 'not-established' | 'not-verified' | 'not-applicable', source: ref(v.source, `${path}.source`) };
  }
  if (Object.keys(v).sort().join(',') !== 'groups,nutrient,scope,source,status,unit') fail(path, 'must be {status, nutrient, unit, scope, groups, source}');
  const nutrient = pair(v.nutrient, `${path}.nutrient`, 2, 40);
  if (v.unit !== 'mg' && v.unit !== 'g') fail(`${path}.unit`, "must be 'mg' or 'g'");
  if (v.scope !== 'total' && v.scope !== 'supplemental') fail(`${path}.scope`, "must be 'total' or 'supplemental'");
  if (!Array.isArray(v.groups) || v.groups.length < 1 || v.groups.length > 4) fail(`${path}.groups`, 'must have 1-4 age groups');
  let next = UL_MIN_AGE;
  const groups = (v.groups as unknown[]).map((g, i) => {
    const p = `${path}.groups[${i}]`;
    if (!isRecord(g)) return fail(p, 'must be {fromAge, toAge?, value}');
    for (const k of Object.keys(g)) if (k !== 'fromAge' && k !== 'toAge' && k !== 'value') fail(`${p}.${k}`, 'unknown field');
    // Contiguous adult bands in order, from 19: no gap and no overlap; only the last one is open-ended.
    if (g.fromAge !== next) fail(`${p}.fromAge`, `must be ${next} (bands are contiguous from ${UL_MIN_AGE})`);
    const last = i === (v.groups as unknown[]).length - 1;
    if (g.toAge === undefined) {
      if (!last) fail(`${p}.toAge`, 'only the last band may be open-ended');
    } else if (!Number.isInteger(g.toAge) || (g.toAge as number) < (g.fromAge as number) || (g.toAge as number) > 120) fail(`${p}.toAge`, 'must be a whole age at least fromAge');
    else if (last) fail(`${p}.toAge`, 'the last band must be open-ended (no toAge)');
    if (typeof g.value !== 'number' || !Number.isFinite(g.value) || g.value <= 0 || g.value > 100000) fail(`${p}.value`, 'must be a positive number');
    next = typeof g.toAge === 'number' ? g.toAge + 1 : next;
    return { fromAge: g.fromAge as number, ...(g.toAge !== undefined ? { toAge: g.toAge as number } : {}), value: g.value as number };
  });
  return { status: 'official', nutrient, unit: v.unit as SupplementUlUnit, scope: v.scope as 'total' | 'supplemental', groups, source: ref(v.source, `${path}.source`) };
}

const PREGNANCY_ES = /embaraz|lactan|dando pecho|das el pecho|dar el pecho|amamant/i;
const PREGNANCY_EN = /pregnan|breastfeed|lactat/i;

function parsePregnancy(v: unknown, at: string): SupplementPregnancy {
  const path = `${at}.pregnancy`;
  if (!isRecord(v) || Object.keys(v).sort().join(',') !== 'sources,text') return fail(path, 'must be {text, sources}');
  const t = pair(v.text, `${path}.text`, 20, 260);
  if (!PREGNANCY_ES.test(t.es) || !PREGNANCY_EN.test(t.en)) fail(`${path}.text`, 'must be about pregnancy or breastfeeding');
  if (!ASK_DOCTOR_ES.test(t.es) || !ASK_DOCTOR_EN.test(t.en)) fail(`${path}.text`, 'must tell the reader to consult a health professional');
  if (!Array.isArray(v.sources) || v.sources.length < 1 || v.sources.length > 3) fail(`${path}.sources`, 'must have 1-3 sources');
  const sources = (v.sources as unknown[]).map((s, i) => ref(s, `${path}.sources[${i}]`));
  if (new Set(sources.map((s) => s.url)).size !== sources.length) fail(`${path}.sources`, 'duplicate source');
  return { text: t, sources };
}

function parseOne(raw: unknown, index: number): Supplement {
  const p = `supplements[${index}]`;
  if (!isRecord(raw)) return fail(p, 'must be an object');
  for (const k of Object.keys(raw)) if (!ENTRY_KEYS.includes(k)) fail(`${p}.${k}`, 'unknown field');

  const id = raw.id;
  if (typeof id !== 'string' || id.length < 2 || id.length > 60 || !ID_RE.test(id)) {
    fail(`${p}.id`, 'must be lowercase letters, digits and hyphens (2-60)');
  }
  const at = `${p}(${id})`;

  const name = pair(raw.name, `${at}.name`, 2, 80);

  let aka: string[] | undefined;
  if (raw.aka !== undefined) aka = list(raw.aka, `${at}.aka`, 1, 8, 2, 60);
  let akaEn: string[] | undefined;
  if (raw.akaEn !== undefined) akaEn = list(raw.akaEn, `${at}.akaEn`, 1, 8, 2, 60);

  const category = raw.category;
  if (typeof category !== 'string' || !SUPPLEMENT_CATEGORIES.includes(category as SupplementCategory)) {
    fail(`${at}.category`, `must be one of ${SUPPLEMENT_CATEGORIES.join(', ')}`);
  }

  const what = pair(raw.what, `${at}.what`, 20, 360);
  const usedFor = pairList(raw.usedFor, `${at}.usedFor`, 1, 4, 3, 120);
  for (const line of [...usedFor.es, ...usedFor.en]) {
    for (const f of USE_FORBIDDEN) {
      const m = f.re.exec(line);
      if (m) fail(`${at}.usedFor`, `forbidden text (${f.label}): "${m[0]}"`);
    }
  }

  const evidence = raw.evidence;
  if (typeof evidence !== 'string' || !SUPPLEMENT_EVIDENCE.includes(evidence as SupplementEvidence)) {
    fail(`${at}.evidence`, `must be one of ${SUPPLEMENT_EVIDENCE.join(', ')}`);
  }

  const evidenceNote = pair(raw.evidenceNote, `${at}.evidenceNote`, 20, 320);
  const cautions = pairList(raw.cautions, `${at}.cautions`, 1, 5, 5, 220);
  if (!cautions.es.some((c) => ASK_DOCTOR_ES.test(c))) {
    fail(`${at}.cautions.es`, 'must tell the reader to consult their doctor');
  }
  if (!cautions.en.some((c) => ASK_DOCTOR_EN.test(c))) {
    fail(`${at}.cautions.en`, 'must tell the reader to consult their doctor');
  }

  const srcRaw = raw.sources;
  if (!Array.isArray(srcRaw) || srcRaw.length < 1 || srcRaw.length > 3) {
    fail(`${at}.sources`, 'must have 1-3 sources');
  }
  const seenUrls = new Set<string>();
  const sources = (srcRaw as unknown[]).map((s, i) => {
    const sp = `${at}.sources[${i}]`;
    if (!isRecord(s)) return fail(sp, 'must be {name, url}');
    const keys = Object.keys(s).filter((k) => k !== 'nameEn' && k !== 'checkedAt').sort().join(',');
    if (keys !== 'name,url' && keys !== 'kind,name,url') fail(sp, 'must have exactly name and url (and optionally kind, nameEn and checkedAt)');
    if (s.checkedAt !== undefined && !isDateKey(s.checkedAt)) fail(`${sp}.checkedAt`, 'must be a real date written YYYY-MM-DD');
    if (s.kind !== undefined && s.kind !== 'oficial' && s.kind !== 'fabricante') fail(`${sp}.kind`, "must be 'oficial' or 'fabricante'");
    const kind: SupplementSourceKind = s.kind === 'fabricante' ? 'fabricante' : 'oficial';
    const sname = text(s.name, `${sp}.name`, 2, 120);
    if (kind === 'fabricante' && sname !== MANUFACTURER_SOURCE_NAME) {
      fail(`${sp}.name`, `a manufacturer source must be named exactly "${MANUFACTURER_SOURCE_NAME}" (no brand names)`);
    }
    const url = s.url;
    const urlOk = typeof url === 'string' && url.length <= 300 && !/\s/.test(url) && (kind === 'fabricante' ? isAllowedManufacturerLabelUrl(url) : isAllowedSourceUrl(url));
    if (!urlOk) fail(`${sp}.url`, kind === 'fabricante' ? 'must be an https URL on the NIH label database (dsld.od.nih.gov / ods.od.nih.gov), never a shop or brand site' : 'must be an https URL on an official health domain');
    if (seenUrls.has(url as string)) fail(`${sp}.url`, 'duplicate source');
    seenUrls.add(url as string);
    const src: SupplementSource = { name: sname, url: url as string };
    if (s.kind !== undefined) src.kind = kind;
    if (s.nameEn !== undefined) {
      if (kind === 'fabricante') fail(`${sp}.nameEn`, 'a manufacturer source has no English title (the screens localize it)');
      src.nameEn = text(s.nameEn, `${sp}.nameEn`, 2, 120);
    }
    if (s.checkedAt !== undefined) src.checkedAt = s.checkedAt as string;
    return src;
  });
  const onlyManufacturer = sources.every((x) => x.kind === 'fabricante');
  if (onlyManufacturer) {
    if (evidence !== 'insuficiente') fail(`${at}.evidence`, "an entry with only manufacturer sources must have evidence 'insuficiente'");
    // Owner's decision (7 Dec 2026): the note names where the information comes from, in neutral words (no «sin revisión»).
    if (!/etiqueta del fabricante/i.test(evidenceNote.es) || !/manufacturer(?:'s|’s)? label/i.test(evidenceNote.en)) {
      fail(`${at}.evidenceNote`, 'must say the information comes from the manufacturer label (es: "…etiqueta del fabricante…", en: "…manufacturer\'s label…")');
    }
  }

  const howToTake = raw.howToTake === undefined ? undefined : plainPair(raw.howToTake, `${at}.howToTake`, 20, 400);
  const sideEffects = raw.sideEffects === undefined ? undefined : plainPairList(raw.sideEffects, `${at}.sideEffects`, 1, 5, 5, 200);
  const interactions = raw.interactions === undefined ? undefined : plainPairList(raw.interactions, `${at}.interactions`, 1, 5, 5, 200);
  const foods = raw.foods === undefined ? undefined : plainPair(raw.foods, `${at}.foods`, 10, 300);
  const forms = raw.forms === undefined ? undefined : plainPair(raw.forms, `${at}.forms`, 10, 200);

  let dose: Supplement['dose'];
  if (raw.dose !== undefined) {
    const d = raw.dose;
    if (!isRecord(d) || Object.keys(d).sort().join(',') !== 'kind,source,text') fail(`${at}.dose`, 'must be {kind, text, source}');
    if (typeof d.kind !== 'string' || !SUPPLEMENT_DOSE_KINDS.includes(d.kind as SupplementDoseKind)) fail(`${at}.dose.kind`, `must be one of ${SUPPLEMENT_DOSE_KINDS.join(', ')}`);
    if (!isRecord(d.text) || Object.keys(d.text).sort().join(',') !== 'en,es') fail(`${at}.dose.text`, 'must be {es, en}');
    const t = d.text as Record<string, unknown>;
    const es = doseText(t.es, `${at}.dose.text.es`);
    const en = doseText(t.en, `${at}.dose.text.en`);
    // The amount must come from one of the entry's own sources.
    if (typeof d.source !== 'string' || !sources.some((s) => s.url === d.source)) fail(`${at}.dose.source`, 'must be the url of one of the entry sources');
    // A risky supplement (no safe amount) can't carry a number; any other kind must.
    const doseSrc = sources.find((x) => x.url === d.source)!;
    if (d.kind === 'label' && doseSrc.kind !== 'fabricante') fail(`${at}.dose.source`, "a 'label' dose must point to a manufacturer source");
    if (d.kind !== 'label' && doseSrc.kind === 'fabricante') fail(`${at}.dose.source`, "only a 'label' dose may point to a manufacturer source");
    if (d.kind === 'label' && !(/seg[uú]n la etiqueta del fabricante/i.test(es) && /per the manufacturer'?s label/i.test(en))) {
      fail(`${at}.dose.text`, "a 'label' dose must say «según la etiqueta del fabricante» / «per the manufacturer's label»");
    }
    const hasNumber = /\d/.test(es) && /\d/.test(en);
    if (d.kind === 'none' && hasNumber) fail(`${at}.dose`, "'none' must not give an amount");
    if (d.kind !== 'none' && !hasNumber) fail(`${at}.dose`, 'must give the amount in both languages');
    dose = { kind: d.kind as SupplementDoseKind, text: { es, en }, source: d.source as string };
  }

  if (raw.reviewed !== false) fail(`${at}.reviewed`, 'must be false until a professional reviews it');
  if (raw.inReview !== undefined && raw.inReview !== true) fail(`${at}.inReview`, 'must be true or absent');
  if (raw.risk !== undefined && !SUPPLEMENT_RISKS.includes(raw.risk as SupplementRisk)) fail(`${at}.risk`, `must be one of ${SUPPLEMENT_RISKS.join(', ')} or absent`);

  const out: Supplement = {
    id,
    name,
    category: category as SupplementCategory,
    what,
    usedFor,
    evidence: evidence as SupplementEvidence,
    evidenceNote,
    cautions,
    sources,
    reviewed: false,
  };
  if (aka) out.aka = aka;
  if (akaEn) out.akaEn = akaEn;
  if (howToTake) out.howToTake = howToTake;
  if (sideEffects) out.sideEffects = sideEffects;
  if (interactions) out.interactions = interactions;
  if (foods) out.foods = foods;
  if (forms) out.forms = forms;
  if (dose) out.dose = dose;
  if (raw.inReview === true) out.inReview = true;
  if (raw.risk !== undefined) out.risk = raw.risk as SupplementRisk;
  if (raw.evidenceByUse !== undefined) {
    out.evidenceByUse = parseEvidenceByUse(raw.evidenceByUse, at);
    const best = bestUseLevel(out.evidenceByUse);
    if (out.evidence !== best) fail(`${at}.evidence`, `must be the best level of its evidenceByUse ('${best}'), the owner's rule «el nivel de mejor uso»`);
  }
  if (raw.upperLimit !== undefined) out.upperLimit = parseUpperLimit(raw.upperLimit, at);
  if (raw.pregnancy !== undefined) out.pregnancy = parsePregnancy(raw.pregnancy, at);
  return out;
}

/**
 * Validates a whole supplement list (strictly) and returns it typed. Throws
 * SupplementValidationError at the first problem: wrong shape or length, an unknown enum value,
 * a source that is not https on an official domain, a repeated id, `reviewed` not false, or text
 * with a dose, a promise or a brand name.
 */
export function parseSupplements(raw: unknown): Supplement[] {
  if (!Array.isArray(raw)) return fail('supplements', 'must be an array');
  const seen = new Set<string>();
  return raw.map((r, i) => {
    const s = parseOne(r, i);
    if (seen.has(s.id)) fail(`supplements[${i}].id`, `duplicate id "${s.id}"`);
    seen.add(s.id);
    return s;
  });
}

/** Lowercase, no accents, single spaces — so "Vitamina Ñ" and "vitamina n" both find "vitamina". */
function norm(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Approved visible names that differ from the stored one, by id (Marcos's approved annex, 27 Nov 2026): «ZMA» is a brand-like
 * label, so the screens show the generic composition. The stored name stays (the record, the ids and the amounts do not change)
 * and still takes part in the search, so «ZMA» finds it.
 */
export const DISPLAY_NAME_OVERRIDES: Readonly<Record<string, { es: string; en: string }>> = {
  zma: { es: 'Zinc, magnesio y vitamina B6', en: 'Zinc, magnesium and vitamin B6' },
};

/** The name the screens show (and read aloud) for an entry. */
export function supplementName(s: Pick<Supplement, 'id' | 'name'>, locale: 'es' | 'en'): string {
  return DISPLAY_NAME_OVERRIDES[s.id]?.[locale] ?? s.name[locale];
}

/**
 * Local words people type that the entries do not carry (audit point 40), each mapped to the search words it stands for. A query
 * word matches when it, or one of its synonyms, matches. Kept here, not in `aka` (content shown on the entry). Never a synonym
 * for «quemar grasa» or any promise: `FORBIDDEN` rules out those words.
 */
export const SEARCH_SYNONYMS: Readonly<Record<string, readonly string[]>> = {
  batida: ['proteina', 'protein', 'whey'],
  batidas: ['proteina', 'protein', 'whey'],
  batido: ['proteina', 'protein', 'whey'],
  batidos: ['proteina', 'protein', 'whey'],
  licuado: ['proteina', 'protein', 'whey'],
  licuados: ['proteina', 'protein', 'whey'],
  merengada: ['proteina', 'protein', 'whey'],
  shake: ['proteina', 'protein', 'whey'],
  shakes: ['proteina', 'protein', 'whey'],
  preentreno: ['entreno', 'workout'],
  preworkout: ['entreno', 'workout'],
};

/**
 * Finds supplements by name, other names, or what they are used for, with no accents or case.
 * Every word of the query (or one of its SEARCH_SYNONYMS) must appear. `category` null/undefined = all. Name matches come first.
 */
/**
 * Comparison of two normalized sort keys (norm(): NFD without accents, lower case, only a-z 0-9 and single spaces), plain code-point order.
 * `a.localeCompare(b, locale)` builds an Intl collator on every call on Hermes/Android (C38 timer on a ZTE: ~9 of the 9.4 s to open
 * Suplementos were the list sort), and even one shared Intl.Collator keeps ICU in the path. On keys this plain the order is the same
 * as the collator's: a test pins that for the whole catalog in both languages.
 */
export function compareKeys(a: string, b: string, _locale?: 'es' | 'en'): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function searchSupplements(
  list: readonly Supplement[],
  query: string,
  category: SupplementCategory | null | undefined,
  locale: 'es' | 'en',
): Supplement[] {
  const words = norm(query).split(' ').filter(Boolean);
  const pool = category ? list.filter((s) => s.category === category) : list.slice();
  // L1-15: the normalized sort key and search texts of each entry are computed once (norm() is NFD + four regexes, and the old
  // comparator called it twice per comparison: ~18,000 calls to open the screen) and kept per entry object and locale.
  if (words.length === 0) {
    return pool
      .map((s) => ({ s, key: sortKeyOf(s, locale) }))
      .sort((a, b) => compareKeys(a.key, b.key, locale))
      .map((x) => x.s);
  }
  const scored: { s: Supplement; score: number; key: string }[] = [];
  for (const s of pool) {
    const { names, other, sortKey } = searchTexts(s, locale);
    let score = 0;
    let ok = true;
    const nameWords = names.split(' ');
    for (const w of words) {
      const alts = [w, ...(SEARCH_SYNONYMS[w] ?? [])];
      if (alts.some((a) => nameWords.some((n) => n.startsWith(a)))) score += 10;
      else if (alts.some((a) => names.includes(a))) score += 6;
      else if (alts.some((a) => other.includes(a))) score += 1;
      else {
        ok = false;
        break;
      }
    }
    if (ok) scored.push({ s, score, key: sortKey });
  }
  scored.sort((a, b) => b.score - a.score || compareKeys(a.key, b.key, locale));
  return scored.map((x) => x.s);
}

type SearchTexts = { names: string; other: string; sortKey: string };
const searchTextCache: Record<'es' | 'en', WeakMap<object, SearchTexts>> = { es: new WeakMap(), en: new WeakMap() };
const sortKeyCache: Record<'es' | 'en', WeakMap<object, string>> = { es: new WeakMap(), en: new WeakMap() };
/**
 * Browsing and the by-name sort only need the name key: the long `names`/`other` texts (several NFD passes each) are built the first
 * time somebody types a search, not when the screen opens.
 */
function sortKeyOf(s: Supplement, locale: 'es' | 'en'): string {
  const cache = sortKeyCache[locale];
  let k = cache.get(s);
  if (k === undefined) {
    k = norm(supplementName(s, locale));
    cache.set(s, k);
  }
  return k;
}
/** The normalized texts a search reads, per entry and language (entries are read-only data). */
function searchTexts(s: Supplement, locale: 'es' | 'en'): SearchTexts {
  const cache = searchTextCache[locale];
  let t = cache.get(s);
  if (!t) {
    t = {
      names: norm([s.name[locale], supplementName(s, locale), ...(s.aka ?? []), ...(s.akaEn ?? [])].join(' ')),
      other: norm([s.name[locale === 'es' ? 'en' : 'es'], s.what[locale], ...s.usedFor[locale]].join(' ')),
      sortKey: sortKeyOf(s, locale),
    };
    cache.set(s, t);
  }
  return t;
}

/** Splits a list into the ordinary entries and the risk-flagged ones (point 30: «Evita»), keeping the order of each. */
export function partitionByRisk<T extends Pick<Supplement, 'risk'>>(list: readonly T[]): { normal: T[]; avoid: T[] } {
  const normal: T[] = [];
  const avoid: T[] = [];
  for (const s of list) (s.risk ? avoid : normal).push(s);
  return { normal, avoid };
}

/** Entries per category, without the risk-flagged ones (the catalog tiles count only the ordinary list). */
export function categoryCounts(list: readonly Pick<Supplement, 'category' | 'risk'>[]): Record<SupplementCategory, number> {
  const out = Object.fromEntries(SUPPLEMENT_CATEGORIES.map((c) => [c, 0])) as Record<SupplementCategory, number>;
  for (const s of list) if (!s.risk) out[s.category] += 1;
  return out;
}

/**
 * «Relacionados» of an entry (point 43): up to `max` other entries of the same category, never a risk-flagged one, strongest
 * evidence first, then by name. A risk-flagged entry gets none (nothing should look like an alternative to it).
 */
export function relatedSupplements(list: readonly Supplement[], s: Supplement, locale: 'es' | 'en', max = 4): Supplement[] {
  if (s.risk) return [];
  const rank = (e: Supplement) => SUPPLEMENT_EVIDENCE.indexOf(e.evidence);
  return list
    .filter((e) => e.id !== s.id && e.category === s.category && !e.risk)
    .map((e) => ({ e, key: sortKeyOf(e, locale) }))
    .sort((a, b) => rank(a.e) - rank(b.e) || compareKeys(a.key, b.key, locale))
    .slice(0, max)
    .map((x) => x.e);
}

/** Evidence levels the featured block may show: the app's own «fuerte» and «moderada», nothing weaker. */
export const FEATURED_MIN_EVIDENCE: readonly SupplementEvidence[] = ['fuerte', 'moderada'];

/**
 * «Lo más usado al entrenar» (point 39): the configured ids in their order, as entries. An id that is missing from the catalog,
 * risk-flagged, or whose evidence is below «moderada» is left out, so a data change can never promote a weak entry.
 */
export function resolveFeatured(ids: readonly string[], byId: (id: string) => Supplement | undefined): Supplement[] {
  const out: Supplement[] = [];
  for (const id of ids) {
    const s = byId(id);
    if (s && !s.risk && FEATURED_MIN_EVIDENCE.includes(s.evidence) && !out.includes(s)) out.push(s);
  }
  return out;
}

/** Keeps only the entries of one evidence level; `null` keeps all (point 39). */
export function filterByEvidence<T extends Pick<Supplement, 'evidence'>>(list: readonly T[], level: SupplementEvidence | null | undefined): T[] {
  return level ? list.filter((s) => s.evidence === level) : list.slice();
}

/**
 * The list order the owner chose (DM-07 A, 8 Dec 2026): the entries with a level the screens name («fuerte», «moderada»)
 * first, then every other entry under a neutral «Otras fichas» separator. Both keep the order they came in (stable). Nothing
 * is hidden or dropped, and no negative words are shown for the second group.
 */
export function splitByShownEvidence<T extends Pick<Supplement, 'evidence'>>(list: readonly T[]): { shown: T[]; other: T[] } {
  const shown: T[] = [];
  const other: T[] = [];
  for (const s of list) (shownEvidence(s.evidence) ? shown : other).push(s);
  return { shown, other };
}

/** Strongest evidence first; entries of the same level keep the order they came in (stable), which is already by name or by relevance. */
export function sortByEvidence<T extends Pick<Supplement, 'evidence'>>(list: readonly T[]): T[] {
  const rank = (e: SupplementEvidence) => SUPPLEMENT_EVIDENCE.indexOf(e);
  return list.map((s, i) => ({ s, i })).sort((a, b) => rank(a.s.evidence) - rank(b.s.evidence) || a.i - b.i).map((x) => x.s);
}
