import { LOCAL_FOODS } from '../data/foods-latam';
import { RETO_ALTERNATIVE_TEXT, RETO_ALTERNATIVES, type RetoAlternative } from '../data/retoAlternatives';
import type { Locale } from './types';

/*
 * L3-09: the optional Dominican alternative of a food of the 28-day templates (rules and texts in
 * src/data/retoAlternatives.ts). Pure functions: the grams of the alternative for the grams shown, and its text.
 */

const byFrom = new Map(RETO_ALTERNATIVES.map((a) => [a.from, a]));
const foodById = new Map(LOCAL_FOODS.map((f) => [f.id, f]));

/** round(grams × num / den), half up, in whole-number arithmetic (so 165 × 70 / 100 = 115.5 gives 116). */
export function proportionalGrams(grams: number, num: number, den: number): number {
  const g = Math.round(grams);
  return Math.floor((2 * g * num + den) / (2 * den));
}

export type AlternativeFood = { food: string; name: string; grams: number };
export type ResolvedAlternative = { rule: RetoAlternative; foods: AlternativeFood[]; warning?: string };

/** The alternative of `food` for `grams` of it, or null when the food has none. */
export function alternativeFor(food: string, grams: number, locale: Locale): ResolvedAlternative | null {
  const rule = byFrom.get(food);
  if (!rule) return null;
  const foods = rule.parts.map((p) => {
    const f = foodById.get(p.food);
    if (!f) throw new Error(`reto_alternative_food:${p.food}`);
    return { food: p.food, name: (p.label ?? f.name)[locale], grams: proportionalGrams(grams, p.num, p.den) };
  });
  return { rule, foods, ...(rule.warning ? { warning: rule.warning[locale] } : {}) };
}

const fill = (s: string, values: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? '');

/** «Lechosa 91 g» or «Tilapia a la plancha 114 g y Aguacate 98 g». */
export function alternativeFoodsText(alt: ResolvedAlternative, locale: Locale): string {
  return alt.foods.map((f) => `${f.name} ${f.grams} g`).join(RETO_ALTERNATIVE_TEXT.and[locale]);
}

/** The short line next to the food on the reto screen: «Alternativa: Lechosa 70 g.» (+ the allergy warning). */
export function alternativeShortText(alt: ResolvedAlternative, locale: Locale): string {
  const line = fill((alt.rule.voluntary ? RETO_ALTERNATIVE_TEXT.shortVoluntary : RETO_ALTERNATIVE_TEXT.short)[locale], { to: alternativeFoodsText(alt, locale) });
  return alt.warning ? `${line} ${alt.warning}` : line;
}

export const alternativeNotice = (locale: Locale): string => RETO_ALTERNATIVE_TEXT.notice[locale];

/**
 * The lines a template day note carries for its foods (each food id with its grams, in the order of the day): one line per
 * different alternative, then the notice once. Empty when no food has one.
 */
export function alternativeNoteLines(items: readonly { food: string; grams: number }[], locale: Locale): string[] {
  const lines: string[] = [];
  for (const it of items) {
    const alt = alternativeFor(it.food, it.grams, locale);
    if (!alt) continue;
    const from = `${foodById.get(it.food)!.name[locale]} ${it.grams} g`;
    const line = fill((alt.rule.voluntary ? RETO_ALTERNATIVE_TEXT.lineVoluntary : RETO_ALTERNATIVE_TEXT.line)[locale], { from, to: alternativeFoodsText(alt, locale) });
    const full = alt.warning ? `${line} ${alt.warning}` : line;
    if (!lines.includes(full)) lines.push(full);
  }
  return lines.length ? [...lines, alternativeNotice(locale)] : [];
}
