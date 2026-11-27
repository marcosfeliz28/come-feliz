import type { Supplement, SupplementSource } from './supplements';

/*
 * Display helpers of the supplement entry (pure: no React). They read only the catalog data, so the same screen serves
 * every entry; nothing here is specific to one supplement.
 */

const NBSP = ' ';
const UNIT = '(?:mg|mcg|µg|ug|g|kg|ml|l|UI|IU|iu|ui|CFU|UFC|gramos?|miligramos?|microgramos?|grams?|milligrams?|micrograms?|cápsulas?|capsulas?|capsules?|tabletas?|tablets?|semanas?|weeks?|meses|months?|años|years?)';
const QUANTITY = new RegExp(`(\\d[\\d.,]*) (${UNIT})\\b`, 'g');
const RANGE = /\b(de|from|ages|aged|over|después de|after) (\d)/g;

/** Keeps a number and its unit on one line («600 UI», «6 meses») by joining them with a no-break space. */
export function keepQuantities(text: string): string {
  return text.replace(QUANTITY, `$1${NBSP}$2`).replace(RANGE, `$1${NBSP}$2`);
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
