/// <reference types="jest" />
/*
 * No medical or absolute promises (decision of 8 Dec 2026, L1-13; owner's rule: Marcos Feliz and Génesis Vargas are fitness and
 * transformation coaches, never doctors, and nothing is «garantizado»). Scans every Spanish and English string of the app,
 * the text of every legal page of the server (server/src/pages/legal.ts) and the 56 daily tips of the reto
 * (src/lib/guideTips.ts, its exported data, not its comments). Negated forms («no garantizamos», «no es un diagnóstico»,
 * «no hay una cantidad sin riesgo») pass; every other exception is listed below with its reason.
 */
import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { EXAMPLE_TIPS } from '../guideTips';

// The server's pages, loaded at run time only: the app's type check does not cover the Worker's types.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { renderLegalPage } = require('../../../server/src/pages/legal') as { renderLegalPage: (kind: string, lang: 'es' | 'en', env: unknown) => string };

type Rule = { name: string; re: RegExp; negatable: boolean };

/** Unicode-aware word edges (Spanish accents count as letters). */
const W = '(?<![\\p{L}\\p{N}])';
const E = '(?![\\p{L}\\p{N}])';
const rule = (name: string, body: string, negatable = true): Rule => ({ name, re: new RegExp(`${W}(?:${body})`, 'giu'), negatable });

const RULES: readonly Rule[] = [
  rule('garantiz', 'garantiz\\p{L}*'),
  rule('guarantee', 'guarantee\\p{L}*'),
  rule('cura', `cura${E}|curas${E}|curan${E}|curar\\p{L}*|curación`),
  rule('cure', `cure${E}|cures${E}|cured${E}|curing${E}`),
  rule('tratamiento de', 'tratamiento(?:s)? (?:de|para)(?! (?:los |tus |sus )?datos)'),
  rule('treatment', 'treatment(?:s)? (?:of|for)(?! (?:your |their )?data)'),
  rule('diagnóstico', 'diagn[oó]stic\\p{L}*'),
  rule('diagnosis', 'diagnos\\p{L}*'),
  rule('100 % seguro', '100\\s?%\\s?(?:seguro|safe)'),
  rule('sin riesgo', `sin riesgo${E}|risk[- ]free${E}|no risk${E}`),
  rule('resultados asegurados', 'resultados asegurados|guaranteed results|results guaranteed'),
  rule('24/7', '24\\s?/\\s?7', false),
  rule('24 horas', `24 horas${E}|24 hours${E}`, false),
  rule('siempre disponible', 'siempre disponible\\p{L}*|always available', false),
];

/**
 * A negation right before the match, at most three words earlier and with no punctuation between: «no garantizamos»,
 * «no los prometemos ni los garantizamos», «no es un diagnóstico», «does not guarantee», «no amount is risk-free».
 */
const NEGATION = /(?<![\p{L}\p{N}])(?:no|ni|nunca|jamás|not|never|nor|doesn[’']t|don[’']t|cannot|can[’']t)(?:\s+[\p{L}’']+){0,3}\s+$/iu;

/**
 * Exceptions that are not a promise, matched against the text around the hit; each with its reason. Kept short and exact:
 * a new hit must be reworded, not added here without a reason.
 */
const ALLOWED: readonly { re: RegExp; reason: string }[] = [
  { re: /^Diagnóstico( técnico)?$|^(Technical )?diagnostics$/i, reason: 'the technical diagnostics screen of the app (logs for support), not a medical diagnosis' },
  { re: /(?:en un máximo de|como máximo|within|at most) 24 (?:horas|hours)/i, reason: 'a data retention period in the privacy policy, not an availability promise' },
];

type Hit = { where: string; rule: string; context: string };

/** The hits of `text` that are neither negated nor an allowed exception. */
function claimHits(where: string, text: string): Hit[] {
  const hits: Hit[] = [];
  for (const r of RULES) {
    for (const m of text.matchAll(r.re)) {
      const start = m.index ?? 0;
      const before = text.slice(Math.max(0, start - 60), start);
      const context = text.slice(Math.max(0, start - 60), start + m[0].length + 40);
      if (r.negatable && NEGATION.test(before)) continue;
      if (ALLOWED.some((a) => a.re.test(text.trim()) || a.re.test(context))) continue;
      hits.push({ where, rule: r.name, context: context.replace(/\s+/g, ' ').trim() });
    }
  }
  return hits;
}

function strings(value: unknown, path: string, out: [string, string][] = []): [string, string][] {
  if (typeof value === 'string') out.push([path, value]);
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) strings(v, `${path}.${k}`, out);
  return out;
}

const LEGAL_KINDS = ['privacy', 'terms', 'support', 'data', 'delete-account'] as const;
const legalText = (kind: (typeof LEGAL_KINDS)[number], lang: 'es' | 'en') =>
  renderLegalPage(kind, lang, { APP_NAME: 'Come Feliz', CONTACT_EMAIL: 'hola@example.com' } as never)
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ');

describe('no medical or absolute claims', () => {
  it('in any Spanish or English string of the app', () => {
    const hits = [...strings(es, 'es'), ...strings(en, 'en')].flatMap(([where, text]) => claimHits(where, text));
    expect(hits).toEqual([]);
  });

  it.each(LEGAL_KINDS)('in the legal page «%s» (es and en)', (kind) => {
    const hits = (['es', 'en'] as const).flatMap((lang) => claimHits(`${kind}/${lang}`, legalText(kind, lang)));
    expect(hits).toEqual([]);
  });

  it('in the 56 daily tips of the reto (28 Secado + 28 Aumento, both languages)', () => {
    const tips = [...EXAMPLE_TIPS.cut, ...EXAMPLE_TIPS.bulk];
    expect(tips).toHaveLength(56);
    const hits = tips.flatMap((tip, i) => [...claimHits(`tip ${i + 1} es`, tip.es), ...claimHits(`tip ${i + 1} en`, tip.en)]);
    expect(hits).toEqual([]);
  });
});

describe('the scan itself catches what it must (planted strings)', () => {
  it.each([
    'Resultados garantizados en 28 días',
    'Te garantizamos que bajarás 5 kg',
    'Este plan cura la diabetes',
    'Para curar tu ansiedad',
    'Un tratamiento de la obesidad',
    'Haz tu diagnóstico aquí',
    'Es 100 % seguro',
    'Un reto sin riesgo',
    'Resultados asegurados',
    'Atención 24/7',
    'Tu coach responde las 24 horas',
    'Siempre disponible para ti',
    'We guarantee you will lose weight',
    'It cures insomnia',
    'A treatment for obesity',
    'Get a diagnosis in the app',
    '100% safe',
    'A risk-free plan',
    'Guaranteed results',
    'Coach support 24 hours a day',
    'Always available',
    'Sin hambre y con resultados garantizados',
    'No te preocupes, te garantizamos resultados',
    'Sin dietas raras: te garantizamos que funciona',
  ])('fails on «%s»', (text) => {
    expect(claimHits('planted', text).length).toBeGreaterThan(0);
  });

  it.each([
    'No garantizamos resultados.',
    'escribirnos no garantiza ninguna devolución',
    'no los prometemos ni los garantizamos',
    'Writing to us does not guarantee any refund.',
    'we do not promise or guarantee them',
    'No es un diagnóstico.',
    'It is not a diagnosis.',
    'no hay una cantidad sin riesgo',
    'no amount is risk-free',
    'El tratamiento de tus datos personales',
    'The treatment of your data',
    'Procura dormir bien; una lectura precisa y segura',
    'An accurate and secure reading',
    'se borra en un máximo de 24 horas',
    'deleted within 24 hours',
  ])('passes on «%s»', (text) => {
    expect(claimHits('planted', text)).toEqual([]);
  });
});
