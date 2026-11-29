/// <reference types="jest" />
import { foodArtXml } from '../../components/foodArtXml';
import { localFoodGroup } from '../../data/foodGroups';
import { LOCAL_FOODS } from '../../data/foods-latam';
import { FOOD_ART_KINDS, foodArtFor, mealArtFor } from '../foodArt';

describe('food drawings (redesign of 2 October 2026)', () => {
  it('every kind has its drawing', () => {
    for (const kind of FOOD_ART_KINDS) expect(foodArtXml(kind)).toMatch(/^<svg [^>]*viewBox="0 0 200 200"/);
  });

  it('Dominican dishes get their own drawing, by name', () => {
    const cases: [string, string][] = [
      ['Mangú', 'viveres'],
      ['Tostones', 'tostones'],
      ['Sancocho', 'soup'],
      ['Habichuelas rojas guisadas', 'beans'],
      ['Habichuelas con dulce', 'sweet'],
      ['Arroz con leche', 'sweet'],
      ['Arroz blanco', 'rice'],
      ['Moro de guandules', 'plate'],
      ['Pollo guisado', 'chicken'],
      ['Huevo frito', 'friedEgg'],
      ['Huevos revueltos', 'scrambledEgg'],
      ['Huevo hervido', 'eggs'],
      ['Aceite de oliva', 'oil'],
      ['Arroz blanco (con aceite)', 'rice'],
      ['Bacalao guisado', 'fish'],
      ['Chuleta frita', 'meat'],
      ['Ensalada verde', 'salad'],
      ['Mango', 'fruit'],
      ['Jugo de chinola', 'drink'],
      ['Café con leche', 'coffee'],
      ['Queso frito', 'dairy'],
      ['Pan de agua', 'bread'],
      ['Avena con plátano', 'oats'],
    ];
    for (const [name, kind] of cases) expect([name, foodArtFor({ name })]).toEqual([name, kind]);
  });

  it('a word inside another food does not decide its drawing', () => {
    const cases: [string, string][] = [
      ['Café sin azúcar', 'coffee'],
      ['Café con azúcar', 'coffee'],
      ['Jugo de chinola (con azúcar)', 'drink'],
      ['Limonada (con azúcar)', 'drink'],
      ['Avena caliente (con leche y azúcar)', 'oats'],
      ['Azúcar blanca', 'sweet'],
      ['Batida de lechosa', 'drink'],
      ['Galletas de soda', 'bread'],
      ['Galletas dulces', 'sweet'],
      ['Tortilla de maíz', 'bread'],
      ['Taco, tortilla de maíz, pollo, con frijoles, queso', 'plate'],
      ['Mantequilla de maní', 'plate'],
      ['Mantequilla', 'oil'],
      ['Proteína whey (en polvo)', 'dairy'],
      ['Chocolate con leche (barra)', 'sweet'],
      ['Chocolate caliente con leche', 'dairy'],
      ['Leche con chocolate, reducida en grasa (2%)', 'dairy'],
      ['Pudines, de arroz, listo para comer', 'sweet'],
      ['Res, curada, fiambre, en gelatina', 'meat'],
    ];
    for (const [name, kind] of cases) expect([name, foodArtFor({ name })]).toEqual([name, kind]);
    // «Batida» is whipped cream here, not a «batida» to drink: its group decides.
    expect(foodArtFor({ name: 'Crema, batida', group: 'dairy' })).toBe('dairy');
  });

  it('a drink made of a fruit, vegetable or cereal is a drink, not that food (E05)', () => {
    const cases: [string, string][] = [
      ['Néctar de papaya', 'drink'],
      ['Néctar de mango', 'drink'],
      ['Jugo de naranja', 'drink'],
      ['Jugo de tomate', 'drink'],
      ['Jugo de zanahoria', 'drink'],
      ['Batido de fresa', 'drink'],
      ['Batido de avena', 'drink'],
      ['Refresco de cola', 'drink'],
      ['Agua de coco', 'drink'],
      ['Agua', 'drink'],
      ['Leche de almendras', 'drink'],
      ['Leche de avena', 'drink'],
      ['Orange juice', 'drink'],
      // Not drinks: the same words inside another food.
      ['Aguacate', 'salad'],
      ['Leche entera', 'dairy'],
      ['Papaya', 'fruit'],
      ['Fresas', 'fruit'],
      ['Sopa de pollo', 'soup'],
      ['Sopa de fideos con arroz', 'soup'],
      ['Pan con queso', 'bread'],
      ['Pan integral', 'bread'],
      ['Pan de ajo', 'bread'],
    ];
    for (const [name, kind] of cases) expect([name, foodArtFor({ name })]).toEqual([name, kind]);
  });

  it('without a known word, the food group decides; otherwise a plate', () => {
    expect(foodArtFor({ name: 'Kale crudo', group: 'veg' })).toBe('salad');
    expect(foodArtFor({ name: 'Producto X', group: 'treat' })).toBe('sweet');
    expect(foodArtFor({ name: 'Producto X' })).toBe('plate');
  });

  it('a meal shows the drawing of its food with the most calories', () => {
    expect(mealArtFor([])).toBe('plate');
    expect(
      mealArtFor([
        { name: 'Ensalada verde', kcal: 40 },
        { name: 'Pollo guisado', kcal: 241 },
        { name: 'Arroz blanco', kcal: 205 },
      ]),
    ).toBe('chicken');
  });

  it('most built-in foods get a specific drawing, not the generic plate', () => {
    // Mixed dishes (moro, locrio, quipe, tacos…) are a plate on purpose.
    const generic = LOCAL_FOODS.filter((f) => {
      const group = localFoodGroup(f.id, f.category).group;
      return group !== 'mixed' && foodArtFor({ name: f.name.es, group }) === 'plate';
    });
    expect(generic.map((f) => f.id).length).toBeLessThanOrEqual(LOCAL_FOODS.length * 0.05);
  });
});
