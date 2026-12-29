/*
 * «Descargar mi dieta» (docs/codex/E5-imagen-dieta.md): the diet of a coach plan as one tall image, laid out like the
 * reference Marcos sent on 18 Dec 2026: header, a table of meals × groups of days, key instructions and the signature.
 * This file only arranges the plan's own words; DietSheet.tsx draws them and saveDietImage.ts captures the PNG.
 */
import type { DietMeal, PlanContent, PlanDay } from './planContent';
import type { Locale, Profile } from './types';
import { formatNumber } from './format';

/** Days with the same menu share a column; one image holds at most this many columns (a second image takes the rest). */
export const DIET_SHEET_COLUMNS = 3;
/** «Indicaciones clave»: the first lines of the plan's notes. */
export const DIET_SHEET_TIPS = 6;

export type DietGroup = { labels: string[]; meals: DietMeal[] };
export type DietSheetPage = { groups: DietGroup[]; rows: string[]; page: number; pages: number };

const menuKey = (meals: DietMeal[]) =>
  JSON.stringify(meals.map((m) => [m.name.trim().toLowerCase(), m.items.map((i) => [i.food.trim().toLowerCase(), i.amount.trim().toLowerCase()])]));

/** The plan's days that carry meals, grouped by identical menu, in the order each menu first appears. */
export function groupDietDays(days: PlanDay[]): DietGroup[] {
  const groups: DietGroup[] = [];
  const byKey = new Map<string, DietGroup>();
  for (const d of days) {
    if (!d.meals?.length) continue;
    const key = menuKey(d.meals);
    const found = byKey.get(key);
    if (found) found.labels.push(d.label);
    else {
      const g = { labels: [d.label], meals: d.meals };
      byKey.set(key, g);
      groups.push(g);
    }
  }
  return groups;
}

/** Whether a plan has anything for the diet image. */
export const hasDiet = (plan: PlanContent) => plan.days.some((d) => (d.meals?.length ?? 0) > 0);

/**
 * The images: up to three groups each. Rows go by meal position (meal 1, meal 2…), named after the first group that has
 * that meal, so «Desayuno» stays on the row of the first meal even when another menu calls it «Desayuno ligero».
 */
export function dietSheetPages(plan: PlanContent): DietSheetPage[] {
  const groups = groupDietDays(plan.days);
  const chunks: DietGroup[][] = [];
  for (let i = 0; i < groups.length; i += DIET_SHEET_COLUMNS) chunks.push(groups.slice(i, i + DIET_SHEET_COLUMNS));
  return chunks.map((g, i) => {
    const count = Math.max(...g.map((x) => x.meals.length));
    const rows = Array.from({ length: count }, (_, r) => g.find((x) => x.meals[r])?.meals[r]?.name ?? '');
    return { groups: g, rows, page: i + 1, pages: chunks.length };
  });
}

const WEEKDAY_LETTER: Record<string, string> = {
  lunes: 'L', martes: 'M', miercoles: 'X', jueves: 'J', viernes: 'V', sabado: 'S', domingo: 'D',
  monday: 'Mo', tuesday: 'Tu', wednesday: 'We', thursday: 'Th', friday: 'Fr', saturday: 'Sa', sunday: 'Su',
};
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();

/** «Lunes – Jueves» and, when every label is a weekday, its short form «L – J». */
export function groupTitle(labels: string[]): { title: string; short?: string } {
  const title = labels.join(' – ');
  const letters = labels.map((l) => WEEKDAY_LETTER[plain(l)]);
  return letters.every(Boolean) && labels.length > 1 ? { title, short: letters.join(' – ') } : { title };
}

/** The plan's notes as short lines for «Indicaciones clave» (bullets and numbering removed), at most DIET_SHEET_TIPS. */
export function dietTips(notes: string | undefined): string[] {
  if (!notes) return [];
  return notes
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*(?:[-•*✓✔]|\d+[.)])\s*/, '').trim())
    .filter(Boolean)
    .slice(0, DIET_SHEET_TIPS);
}

export type DietPerson = { name?: string; age?: number; height?: string; weight?: string };

/** Name, age, height and weight as the reference shows them: «5′5″ (1.65 m)» and «164 lb (74.4 kg)». Nothing about health. */
export function dietPerson(profile: Profile | null | undefined, locale: Locale, year = new Date().getFullYear()): DietPerson {
  if (!profile) return {};
  const out: DietPerson = {};
  const name = profile.name?.trim();
  if (name) out.name = name;
  const age = year - profile.birthYear;
  if (Number.isFinite(age) && age > 0 && age < 120) out.age = age;
  if (profile.heightCm > 0) {
    const inches = Math.round(profile.heightCm / 2.54);
    out.height = `${Math.floor(inches / 12)}′${inches % 12}″ (${formatNumber(profile.heightCm / 100, locale, 2)} m)`;
  }
  if (profile.weightKg > 0) {
    out.weight = `${formatNumber(profile.weightKg * 2.20462, locale)} lb (${formatNumber(profile.weightKg, locale, 1)} kg)`;
  }
  return out;
}
