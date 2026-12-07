/// <reference types="jest" />
// One-off, read-only catalog probe. Do not ship in the app or keep in CI.
import { LOCAL_FOODS } from '../../data/foods-latam';
import { evaluateFood, scoreValues } from '../foodQuality';
import { qualityOf, type FoodRow } from '../genericFoods';
import { localFoodToItem } from '../search';
import type { Nutrients } from '../types';

/* eslint-disable @typescript-eslint/no-require-imports -- mirrors semaforoExport.test.ts; no app Node types */
const fs = require('fs') as { writeFileSync(path: string, data: string): void };
const { DatabaseSync } = require('node:sqlite') as {
  DatabaseSync: new (path: string, options: { readOnly: boolean }) => {
    prepare(sql: string): { all(): FoodRow[] }; close(): void;
  };
};
/* eslint-enable @typescript-eslint/no-require-imports */
declare const process: { env: Record<string, string | undefined> };

type Food = Parameters<typeof evaluateFood>[0];
const per100g = (r: FoodRow): Nutrients => ({
  kcal: r.kcal, protein: r.protein, carbs: r.carbs, fat: r.fat,
  ...(r.fiber !== null ? { fiber: r.fiber } : {}),
  ...(r.sugar !== null ? { sugar: r.sugar } : {}),
  ...(r.sodium !== null ? { sodium: r.sodium } : {}),
});
type InputRow = { source: 'app' | 'generic'; id: string; es: string; en: string; food: Food };

it('reports green-to-yellow changes without modifying the engine', () => {
  const db = new DatabaseSync('assets/data/generic-foods.db', { readOnly: true });
  try {
    const generic: InputRow[] = db.prepare('SELECT * FROM foods ORDER BY id').all().map(r => ({
      source: 'generic', id: r.id, es: r.name_es, en: r.name_en, food: { per100g: per100g(r), quality: qualityOf(r) },
    }));
    const app: InputRow[] = LOCAL_FOODS.map(f => ({
      source: 'app', id: f.id, es: f.name.es, en: f.name.en, food: localFoodToItem(f, 'es'),
    }));
    expect(generic).toHaveLength(13552);
    expect(app).toHaveLength(187);
    const changed = [];
    const previousReport = { sodiumOver800: 0, saturatesOver10: 0 };
    for (const { food, ...row } of [...app, ...generic]) {
      const e = evaluateFood(food);
      if (e.status !== 'complete' || e.light !== 'green') continue;
      const { sodium, satFat } = scoreValues(food);
      if (sodium === undefined || satFat === undefined) throw Error('Unexpected green with missing data: ' + row.id);
      if (sodium > 800) previousReport.sodiumOver800++;
      if (satFat > 10) previousReport.saturatesOver10++;
      if (sodium <= 600 && satFat <= 5) continue;
      changed.push({ ...row, group: food.quality?.group, liquidFlag: food.quality?.liquid ?? null,
        oldRule: e.rule, sodiumMg100g: sodium, satFatG100g: satFat, proposedLight: 'yellow',
        proposedReason: sodium > 600 ? (satFat > 5 ? 'sodiumSatFatCap' : 'sodiumCap') : 'satFatCap' });
    }
    const result = { catalogRows: { app: app.length, generic: generic.length, total: app.length + generic.length },
      previousReport, proposed: { changed: changed.length,
        sodium: changed.filter(x => x.sodiumMg100g > 600).length, satFat: changed.filter(x => x.satFatG100g > 5).length,
        both: changed.filter(x => x.sodiumMg100g > 600 && x.satFatG100g > 5).length }, changed };
    expect(new Set(changed.map(r => r.source + ':' + r.id)).size).toBe(changed.length);
    if (!process.env.CF_IMPACT_JSON) throw Error('Set CF_IMPACT_JSON to an output path outside the app');
    fs.writeFileSync(process.env.CF_IMPACT_JSON, JSON.stringify(result, null, 2) + '\n');
  } finally {
    db.close();
  }
});
