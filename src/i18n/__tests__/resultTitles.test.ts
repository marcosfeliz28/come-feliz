/// <reference types="jest" />
/*
 * L3-45 (CL-087): the result titles of «Registrar comida» use plain words, no database names. The credit (USDA FoodData
 * Central, Open Food Facts) stays on the food's screen and in each row's origin.
 */
import { en } from '../en';
import { es } from '../es';

describe('L3-45: plain result titles', () => {
  it('says «Alimentos comunes» and «Productos de supermercado»', () => {
    expect(es.add.genericResults).toBe('Alimentos comunes');
    expect(es.add.onlineResults).toBe('Productos de supermercado');
    expect(en.add.genericResults).toBe('Common foods');
    expect(en.add.onlineResults).toBe('Supermarket products');
  });

  it('no section title names a database; the food screen keeps the credit', () => {
    for (const dict of [es, en]) {
      for (const title of [dict.add.genericResults, dict.add.onlineResults, dict.add.localResults, dict.add.myResults]) expect(title).not.toMatch(/USDA|Open Food Facts|FoodData/i);
      expect(dict.food.source.generic).toContain('USDA');
      expect(dict.food.source.off).toContain('Open Food Facts');
    }
  });
});
