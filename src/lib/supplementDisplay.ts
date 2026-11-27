import type { Supplement, SupplementSource } from './supplements';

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
export function latinNames(s: Pick<Supplement, 'aka'>): string[] {
  return (s.aka ?? []).filter((n) => BINOMIAL.test(n));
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
