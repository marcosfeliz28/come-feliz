import { en } from '../i18n/en';
import { es } from '../i18n/es';
import { shownEvidence, type Supplement, type SupplementEvidence, type SupplementSource } from './supplements';

/*
 * Display helpers of the supplement entry (pure: no React). They read only the catalog data, so the same screen serves
 * every entry; nothing here is specific to one supplement.
 */

const NBSP = '\u00A0';
const UNIT = '(?:mg|mcg|µg|ug|g|kg|ml|l|UI|IU|iu|ui|CFU|UFC|gramos?|miligramos?|microgramos?|grams?|milligrams?|micrograms?|cápsulas?|capsulas?|capsules?|tabletas?|tablets?|semanas?|weeks?|meses|months?|años|years?)';
const FREQUENCY = '(?:a|per|each|every|al|por|cada) (?:day|week|día|dia|semana)';
const NUM = '\\d[\\d.,]*';
/** «30 grams a day», «600 UI», «6 meses»: a number, its unit and, when it follows, how often. */
const QUANTITY = new RegExp(`(${NUM}) (${UNIT})\\b(?: (${FREQUENCY}))?`, 'g');
/** «ages 19 to 70», «de 19 a 70», «after 6 months»: the word that opens the range, its number and the closing number. */
const RANGE = new RegExp(`\\b(de|from|ages|aged|over|después de|after|entre|between) (${NUM})(?: (a|y|to|and|-|–) (${NUM}))?`, 'gi');
/** «a day», «al día» on its own (the amount came before it, apart from the number). */
const FREQUENCY_ALONE = new RegExp(`\\b(a|per|al|por) (day|week|día|dia|semana)\\b`, 'g');
/** The localized group «tu médico» / «your doctor»: the possessive and the noun, so the noun never sits alone at a line end. */
const DOCTOR = /\b(tu|tus|your|su) (médico|medico|doctor|médica|doctora)\b/gi;

/** Joins every space of a short matched group with a no-break space. */
const glue = (m: string): string => m.replace(/ /g, NBSP);

/** Keeps a number and its unit on one line («600 UI», «6 meses», «30 grams a day») by joining them with a no-break space. */
export function keepQuantities(text: string): string {
  return text.replace(RANGE, glue).replace(QUANTITY, glue);
}

/**
 * Display-time grouping of the short groups that must not be split across lines: a number with its unit and frequency,
 * an age range, and «tu médico» / «your doctor». It joins only those few words with U+00A0, never a whole sentence, so a
 * larger text size still reflows. The stored data is never changed; use it on what is drawn, not on accessibility labels.
 */
export function keepGroups(text: string): string {
  return keepQuantities(text).replace(FREQUENCY_ALONE, glue).replace(DOCTOR, glue);
}

/** The last two words of a citation joined («revisión oficial», «root powder», «meta-analysis (PMC)»); a single word is left alone. */
export function keepCitationTail(text: string): string {
  return text.replace(/(\S+) (\S+)$/, `$1${NBSP}$2`);
}

const BINOMIAL = /^[A-Z][a-z]+ [a-z]+(?: [a-z]+)?$/;

/** The scientific names (Latin binomials) among the entry's other names, to show in italics. */
export function latinNames(s: Pick<Supplement, 'aka' | 'akaEn'>): string[] {
  return [...new Set([...(s.aka ?? []), ...(s.akaEn ?? [])])].filter((n) => BINOMIAL.test(n));
}

/** The search terms shown on the entry: `akaEn` on the English screen when it has them, otherwise `aka`. */
export function shownAka(s: Pick<Supplement, 'aka' | 'akaEn'>, locale: 'es' | 'en'): string[] {
  return locale === 'en' && s.akaEn && s.akaEn.length > 0 ? s.akaEn : (s.aka ?? []);
}

/** Splits `text` so the given names come out as their own parts: [{text, italic}]. */
export function splitItalic(text: string, names: readonly string[]): { text: string; italic: boolean }[] {
  const found = names.filter((n) => n && text.includes(n));
  if (found.length === 0) return [{ text, italic: false }];
  const escaped = found.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const parts = text.split(new RegExp(`(${escaped.join('|')})`));
  return parts.filter((p) => p !== '').map((p) => ({ text: p, italic: found.includes(p) }));
}

/** The source that backs the evidence level: the first official one, else the first. */
export function primarySource(s: Pick<Supplement, 'sources'>): SupplementSource {
  return s.sources.find((x) => x.kind !== 'fabricante') ?? s.sources[0];
}

/**
 * The i18n key of a source link's a11y suffix (point 37): on the web a link opens a new tab; on a phone `openPage` opens the
 * in-app browser, which has no tabs, so TalkBack/VoiceOver say «se abre en el navegador».
 */
export function linkSuffixKey(pdf: boolean, os: string): string {
  if (os === 'web') return pdf ? 'supplements.ed.pdfNewTab' : 'supplements.ed.newTab';
  return pdf ? 'supplements.ed.pdfOpensInBrowser' : 'supplements.ed.opensInBrowser';
}

/** Numbers the names that repeat within one entry («… · 1», «… · 2»), so two links never share a label (point 35). */
export function distinctNames(names: readonly string[]): string[] {
  const total = new Map<string, number>();
  for (const n of names) total.set(n, (total.get(n) ?? 0) + 1);
  const seen = new Map<string, number>();
  return names.map((n) => {
    if ((total.get(n) ?? 0) < 2) return n;
    const k = (seen.get(n) ?? 0) + 1;
    seen.set(n, k);
    return `${n} · ${k}`;
  });
}

export function isPdfUrl(url: string): boolean {
  return /\.pdf(?:$|[?#])/i.test(url);
}

export type SourceType = 'label' | 'publication' | 'document';

/** What a source is, in the entry's «Fuentes» list: a product label, an indexed publication or a reference document. */
export function sourceType(src: SupplementSource): SourceType {
  if (src.kind === 'fabricante') return 'label';
  try {
    return /(?:^|\.)(?:pubmed|pmc)\.ncbi\.nlm\.nih\.gov$/.test(new URL(src.url).hostname) ? 'publication' : 'document';
  } catch {
    return 'document';
  }
}

/**
 * Entries whose approved design (39-42, 54, 62) puts the evidence in the first viewport: title and subtitle, the short medical
 * line, the photograph or its absence, then «Evidencia»; «Qué es», the amount and the cautions follow. The other entries follow
 * the entry design 01-20, with «Qué es» before the evidence.
 */
export const EVIDENCE_FIRST_IDS: readonly string[] = ['spirulina', 'valerian'];

export function isEvidenceFirst(id: string): boolean {
  return EVIDENCE_FIRST_IDS.includes(id);
}

/** «Espirulina (alga azul-verde)» -> title «Espirulina» and the parenthetical «Alga azul-verde» (first letter capitalized) as subtitle. */
export function splitTitle(name: string): { title: string; subtitle: string | null } {
  const m = /^(.+?)\s*\(([^()]+)\)$/.exec(name.trim());
  if (!m) return { title: name, subtitle: null };
  const sub = m[2].trim();
  return { title: m[1].trim(), subtitle: sub.charAt(0).toUpperCase() + sub.slice(1) };
}

/**
 * Approved subtitles of the evidence-first entries (designs 39-42, 54, 62), by id. A display override only: the stored name and
 * aliases do not change. `latin` says whether the design shows the scientific name (in italics, before the subtitle): spirulina's
 * subtitle is the whole line and carries none; valerian's reads «Valeriana officinalis · Raíz y rizomas».
 */
export const DISPLAY_SUBTITLE_OVERRIDES: Readonly<Record<string, { es: string; en: string; latin: boolean }>> = {
  spirulina: { es: 'Alga azul-verde · Cianobacterias', en: 'Blue-green algae · Cyanobacteria', latin: false },
  valerian: { es: 'Raíz y rizomas', en: 'Roots and rhizomes', latin: true },
};

/** The subtitle line of an evidence-first entry: the approved override when there is one, else the name's parenthetical then the scientific names. `namesFirst`: the approved line puts the italic names before the subtitle. */
export function displaySubtitle(
  id: string,
  locale: 'es' | 'en',
  fallback: { subtitle: string | null; names: readonly string[] },
): { subtitle: string | null; names: readonly string[]; namesFirst: boolean } {
  const o = DISPLAY_SUBTITLE_OVERRIDES[id];
  return o ? { subtitle: o[locale], names: o.latin ? fallback.names : [], namesFirst: true } : { ...fallback, namesFirst: false };
}

type Localized = { es: string; en: string };

/**
 * The approved evidence row of designs 39-42, 54, 62: the heading «Evidencia» / «Evidence» and the level alone on its right. Which
 * entries get it is decided here; the words live in the translations (`supplements.ed.evidenceRow*`, audit point 36). The level
 * is named only when the screens show it (`shownEvidence`: «fuerte», «moderada»); otherwise the row keeps just its heading
 * (owner's decision, 7 Dec 2026).
 */
export const EVIDENCE_ROW_IDS: readonly string[] = ['spirulina', 'valerian'];

const ROW_TEXT = { es: es.supplements.ed, en: en.supplements.ed } as const;

/** The approved heading of the evidence row and its level text (null when that level is not shown), or null for other entries. */
export function evidenceRow(id: string, level: SupplementEvidence, locale: 'es' | 'en'): { title: string; level: string | null } | null {
  if (!EVIDENCE_ROW_IDS.includes(id)) return null;
  const words = ROW_TEXT[locale];
  const shown = shownEvidence(level);
  return { title: words.evidenceRowTitle, level: shown ? words.evidenceRowLevel[shown as keyof typeof words.evidenceRowLevel] : null };
}

/** Approved citation titles by entry id and source URL (the stored source name and the URL do not change). */
export const CITATION_TITLE_OVERRIDES: Readonly<Record<string, Readonly<Record<string, Localized>>>> = {
  spirulina: { 'https://medlineplus.gov/druginfo/natural/923.html': { es: 'MedlinePlus · Algas azul-verdes', en: 'MedlinePlus · Blue-green algae' } },
  valerian: { 'https://www.nccih.nih.gov/health/valerian': { es: 'NCCIH · Valeriana', en: 'NCCIH · Valerian' } },
};

/** The citation title to draw for a source: the approved one when the design states it, else `fallback` (the stored name). */
export function citationTitle(id: string, url: string, locale: 'es' | 'en', fallback: string): string {
  return CITATION_TITLE_OVERRIDES[id]?.[url]?.[locale] ?? fallback;
}
