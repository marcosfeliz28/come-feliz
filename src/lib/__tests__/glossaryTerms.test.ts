/// <reference types="jest" />
/*
 * L2-09: the app's names follow the glossary (docs/GLOSARIO.md, taken from src/lib/serviceCatalog.ts). Terms that are wrong
 * for someone are banned from every ES/EN string: «Chequeo directo con Marcos» is false for Génesis's clients, «Plan aumento de
 * glúteos» is not the product's name (it is «Plan Glúteos»), and «meses de Coach» is a retired product that nobody can buy. The
 * only strings allowed to name the Coach months are those shown just to whoever already has them (LEGACY_ONLY).
 */
import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { LINE_LABELS } from '../serviceCatalog';

/** Strings shown only to holders of the retired Coach tier or Coach months (src/app/(tabs)/coach.tsx: `unlocked && codeActive`). */
const LEGACY_ONLY = new Set(['coach.codeActive']);

const FORBIDDEN: { lang: 'es' | 'en'; term: RegExp; why: string }[] = [
  { lang: 'es', term: /chequeo directo con marcos/i, why: 'false for Génesis Vargas’s clients: «Chequeo directo con tu coach»' },
  { lang: 'en', term: /direct check-in with marcos/i, why: 'false for Génesis Vargas’s clients' },
  { lang: 'es', term: /aumento de glúteos/i, why: 'the product is «Plan Glúteos»' },
  { lang: 'en', term: /glute-building/i, why: 'the product is the «Glutes plan»' },
  { lang: 'es', term: /mes(es)? de coach/i, why: 'retired product: only for legacy holders' },
  { lang: 'en', term: /coach months?/i, why: 'retired product: only for legacy holders' },
];

function entries(o: unknown, path = ''): [string, string][] {
  if (typeof o === 'string') return [[path, o]];
  if (Array.isArray(o)) return o.flatMap((v, i) => entries(v, `${path}[${i}]`));
  if (o && typeof o === 'object') return Object.entries(o).flatMap(([k, v]) => entries(v, path ? `${path}.${k}` : k));
  return [];
}

describe('glossary terms (L2-09)', () => {
  it.each(FORBIDDEN)('$lang: no «$term» ($why)', ({ lang, term }) => {
    const hits = entries(lang === 'es' ? es : en).filter(([path, text]) => term.test(text) && !LEGACY_ONLY.has(path));
    expect(hits).toEqual([]);
  });

  it('the legacy-only strings still exist (so the allowlist cannot hide a stale key)', () => {
    for (const path of LEGACY_ONLY) {
      const value = path.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], es);
      expect(typeof value).toBe('string');
    }
  });

  it('the plan names on the phone are the catalog’s', () => {
    expect(LINE_LABELS.gluteos).toBe('Plan Glúteos');
    expect(es.plans.hub.glutesTitle).toBe(LINE_LABELS.gluteos);
    expect(es.plans.product.lines.gluteos.title).toBe(LINE_LABELS.gluteos);
    expect(es.plans.hub.directCheck).toBe('Chequeo directo con tu coach');
    expect(es.plans.hub.planPill).toBe('Chequeo directo con tu coach');
  });
});
