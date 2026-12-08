import type { LocalizedText } from '../lib/types';

/*
 * L3-09 (Dot's rule, approved by the owner on 8 Dec 2026): Dominican alternatives for four foods of the 28-day templates, for
 * when the person cannot find the original. Always an OPTION shown next to the original, never an automatic swap: the plan,
 * its grams and its daily totals stay those of the original food. Grams are proportional to the original's (rounded to whole
 * grams, half up), so they hold for every portion of the templates (Secado, Aumento) and of the reto screen:
 *   - Fresas → Lechosa: 0.70 × the grams (about the same carbohydrates, not the same fibre or sugar).
 *   - Pechuga de pavo asada → Pechuga de pollo a la plancha, sin piel (USDA FDC 171534): grams × 30.1 / 30.54, the protein
 *     per 100 g of the two catalogue records (the same protein).
 *   - Almendras → Maní tostado sin sal: the same grams; unsalted only (never the salted alias), never with a peanut allergy.
 *   - Salmón al horno → Tilapia a la plancha (0.875 ×) with Aguacate (0.75 ×): an optional variant of the plate, not the
 *     same macros or omega-3.
 * The ratios are written as whole-number fractions so the rounding is exact (0.7 × 165 is 115.49999… in floating point).
 * Source: docs/entregas-dot/2026-12-08/lote-3/L3-09-SUSTITUCIONES-PROPORCIONALES.md (commit a63c2b2e).
 */

/** One food of an alternative: grams = round(original × num / den), half up. `label`: its name when not the catalogue's. */
export type RetoAlternativePart = { food: string; num: number; den: number; label?: LocalizedText };

export type RetoAlternative = {
  /** Catalogue id of the original food (src/data/foods-latam.ts). */
  from: string;
  parts: RetoAlternativePart[];
  /** A different plate the person may choose (salmon → tilapia with avocado), not an equivalent. */
  voluntary?: boolean;
  /** Shown with the alternative every time (the peanut allergy). */
  warning?: LocalizedText;
};

/** Protein per 100 g of b-pavo-pechuga (30.1) and b-pechuga-parrilla (30.54), × 100: a test checks them against the catalogue. */
export const TURKEY_PROTEIN_X100 = 3010;
export const CHICKEN_GRILLED_PROTEIN_X100 = 3054;

export const RETO_ALTERNATIVES: readonly RetoAlternative[] = [
  { from: 'fr-fresas', parts: [{ food: 'fr-lechosa', num: 70, den: 100 }] },
  { from: 'b-pavo-pechuga', parts: [{ food: 'b-pechuga-parrilla', num: TURKEY_PROTEIN_X100, den: CHICKEN_GRILLED_PROTEIN_X100 }] },
  {
    from: 'b-almendras',
    parts: [{ food: 'b-mani', num: 1, den: 1, label: { es: 'Maní tostado sin sal', en: 'Unsalted roasted peanuts' } }],
    warning: { es: 'No uses maní si tienes alergia al maní.', en: 'Don’t use peanuts if you have a peanut allergy.' },
  },
  {
    from: 'b-salmon',
    parts: [
      { food: 'b-tilapia', num: 875, den: 1000 },
      { food: 'fr-aguacate', num: 75, den: 100 },
    ],
    voluntary: true,
  },
];

/** Texts of the alternatives, in the templates' day notes and on the reto screen. `{from}`, `{to}`: filled in by retoAlternatives.ts. */
export const RETO_ALTERNATIVE_TEXT = {
  /** A template's day note: «Alternativa a Fresas 130 g: Lechosa 91 g.» */
  line: { es: 'Alternativa a {from}: {to}.', en: 'Alternative to {from}: {to}.' },
  lineVoluntary: { es: 'Alternativa voluntaria a {from}: {to}.', en: 'Optional alternative to {from}: {to}.' },
  /** Next to the food on the reto screen. */
  short: { es: 'Alternativa: {to}.', en: 'Alternative: {to}.' },
  shortVoluntary: { es: 'Alternativa voluntaria: {to}.', en: 'Optional alternative: {to}.' },
  /** Between the foods of a two-food alternative. */
  and: { es: ' y ', en: ' and ' },
  /** Once per day (template) or meal (reto screen) that has an alternative. */
  notice: {
    es: 'Si no lo consigues, revisa la alternativa. La porción y los valores pueden cambiar.',
    en: 'If you can’t find it, check the alternative. The serving and nutrition values may differ.',
  },
} as const satisfies Record<string, LocalizedText>;
