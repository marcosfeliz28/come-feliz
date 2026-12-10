/// <reference types="jest" />
import { parseReference } from '../lib/dataSources';
import { LOCAL_FOODS } from './foods-latam';

const { readFileSync } = require('node:fs') as { readFileSync(p: string, enc: string): string };

const ID_PATTERN = /^(do|la|b|fr|dr)-[a-z0-9-]+$/;

/**
 * Foods whose official energy doesn't follow the general 4-4-9 factors: alcohol gives ~7 kcal/g,
 * and the USDA counts the citric acid of lime juice with its own, lower factor.
 */
const ALCOHOLIC = new Set(['dr-cerveza', 'dr-ron', 'fr-limon']);

const NUTRIENT_KEYS = ['kcal', 'protein', 'carbs', 'fat', 'fiber', 'sugar', 'sodium'] as const;
const REQUIRED_NUTRIENTS = new Set<string>(['kcal', 'protein', 'carbs', 'fat']);

/** Atwater energy from macros; fiber gives ~2 kcal/g instead of the 4 counted inside carbs. */
function macroKcal(n: (typeof LOCAL_FOODS)[number]['per100g']): number {
  return 4 * n.protein + 4 * n.carbs + 9 * n.fat - 2 * (n.fiber ?? 0);
}

describe('LOCAL_FOODS', () => {
  it('is not empty', () => {
    expect(LOCAL_FOODS.length).toBeGreaterThan(100);
  });

  it('has unique ids', () => {
    const seen = new Set<string>();
    const duplicates = LOCAL_FOODS.map((f) => f.id).filter((id) => {
      if (seen.has(id)) return true;
      seen.add(id);
      return false;
    });
    expect(duplicates).toEqual([]);
  });

  it('uses prefixed kebab-case ids', () => {
    const bad = LOCAL_FOODS.map((f) => f.id).filter((id) => !ID_PATTERN.test(id));
    expect(bad).toEqual([]);
  });

  it('has non-empty names in Spanish and English', () => {
    const bad = LOCAL_FOODS.filter((f) => !f.name.es.trim() || !f.name.en.trim()).map((f) => f.id);
    expect(bad).toEqual([]);
  });

  it('has lowercase, non-empty aliases', () => {
    const bad = LOCAL_FOODS.filter((f) =>
      (f.aliases ?? []).some((a) => !a.trim() || a !== a.toLowerCase()),
    ).map((f) => f.id);
    expect(bad).toEqual([]);
  });

  it('has at least one serving, each with a label and positive grams', () => {
    const bad = LOCAL_FOODS.filter(
      (f) =>
        f.servings.length === 0 ||
        f.servings.some(
          (s) =>
            !s.label.es.trim() || !s.label.en.trim() || !Number.isFinite(s.grams) || s.grams <= 0,
        ),
    ).map((f) => f.id);
    expect(bad).toEqual([]);
  });

  it('has finite, non-negative nutrient values', () => {
    const bad: string[] = [];
    for (const f of LOCAL_FOODS) {
      for (const key of NUTRIENT_KEYS) {
        const value = f.per100g[key];
        if (value === undefined && !REQUIRED_NUTRIENTS.has(key)) continue;
        if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
          bad.push(`${f.id}.${key}=${String(value)}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('has at most 900 kcal per 100 g', () => {
    const bad = LOCAL_FOODS.filter((f) => f.per100g.kcal > 900).map((f) => f.id);
    expect(bad).toEqual([]);
  });

  it('never has more fiber or sugar than carbs', () => {
    const bad = LOCAL_FOODS.filter(
      (f) =>
        (f.per100g.fiber ?? 0) > f.per100g.carbs || (f.per100g.sugar ?? 0) > f.per100g.carbs,
    ).map((f) => f.id);
    expect(bad).toEqual([]);
  });

  it('has kcal consistent with its macros (±20%)', () => {
    const bad = LOCAL_FOODS.filter((f) => f.per100g.kcal >= 20 && !ALCOHOLIC.has(f.id))
      .map((f) => ({ id: f.id, kcal: f.per100g.kcal, fromMacros: macroKcal(f.per100g) }))
      .filter(({ kcal, fromMacros }) => Math.abs(fromMacros - kcal) / kcal > 0.2)
      .map(({ id, kcal, fromMacros }) => `${id}: ${kcal} kcal vs ${fromMacros.toFixed(0)} from macros`);
    expect(bad).toEqual([]);
  });

  it('cites official records in a known format', () => {
    const withSource = LOCAL_FOODS.filter((f) => f.source !== undefined);
    const bad = withSource.filter((f) => !f.source!.trim() || parseReference(f.source) === null).map((f) => f.id);
    expect(bad).toEqual([]);
    expect(withSource.length).toBeGreaterThanOrEqual(105);
  });

  it('documents every food without a source, so the list cannot silently grow', () => {
    const doc = readFileSync('docs/FUENTES-ALIMENTOS-PENDIENTES-2026-12-10.md', 'utf8');
    const documented = [...doc.matchAll(/^\| `([a-z]+-[a-z0-9-]+)` \|/gm)].map((m) => m[1]);
    const missing = LOCAL_FOODS.filter((f) => !f.source).map((f) => f.id);
    expect(new Set(documented).size).toBe(documented.length);
    expect([...documented].sort()).toEqual([...missing].sort());
    expect(missing).toHaveLength(83);
  });

  it('uses boiled values for boiled roots (the audit found raw cassava values)', () => {
    const byId = new Map(LOCAL_FOODS.map((f) => [f.id, f]));
    expect(byId.get('do-yuca-hervida')!.per100g.kcal).toBeLessThan(140);
    expect(byId.get('do-yuca-hervida')!.source).toMatch(/^cofid:/);
    expect(byId.get('do-batata-hervida')!.per100g.kcal).toBe(76);
  });

  it('includes at least 50 Dominican dishes', () => {
    expect(LOCAL_FOODS.filter((f) => f.category === 'dominican').length).toBeGreaterThanOrEqual(50);
  });
});
