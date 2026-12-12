/// <reference types="jest" />
import { LOCAL_FOODS } from '../../data/foods-latam';
import type { FoodItem } from '../types';
import { buildVoiceCatalog, DOMINICAN_AMOUNTS, interpretMeal, singular, undiminish } from '../voice';

const es = buildVoiceCatalog(LOCAL_FOODS, [], 'es');
const en = buildVoiceCatalog(LOCAL_FOODS, [], 'en');

/** Compact view of the result: food key, grams, assumed portion. */
const read = (text: string, catalog = es) =>
  interpretMeal(text, catalog).items.map((i) => [i.food?.key ?? null, i.grams, i.assumedPortion]);

describe('voice logging (Sabor Latino): what was said → foods and portions', () => {
  it('the mofongo example: chicharrón taken as part of the mofongo, juice by the glass', () => {
    const { items, meal } = interpretMeal('Me comí un mofongo con chicharrón y un vaso de jugo de chinola', es);
    expect(meal).toBeNull();
    expect(items.map((i) => i.food?.key)).toEqual(['local:do-mofongo', 'local:dr-jugo-chinola']);
    // The size of "un mofongo" wasn't said: it is shown as assumed, and the preparation is explained.
    expect(items[0]).toMatchObject({ grams: 250, assumedPortion: true, inside: ['chicharrón'], phrase: 'mofongo' });
    expect(items[1]).toMatchObject({ grams: 240, assumedPortion: false, portionLabel: '1 vaso' });
  });

  it('meal words set the meal; "los tres golpes" are three foods', () => {
    const { items, meal } = interpretMeal('Desayuné mangú con los tres golpes', es);
    expect(meal).toBe('breakfast');
    expect(items.map((i) => i.food?.key)).toEqual(['local:do-mangu', 'local:do-salami-frito', 'local:do-queso-frito', 'local:do-huevo-frito']);
    expect(interpretMeal('en la cena comí arroz', es).meal).toBe('dinner');
    expect(interpretMeal('I had rice for lunch', en).meal).toBe('lunch');
  });

  it('amounts: halves, units from the food’s own servings, weights and counts', () => {
    expect(read('una taza y media de arroz')).toEqual([['local:do-arroz-blanco', 237, false]]);
    expect(read('medio plato de sancocho')[0]).toEqual(['local:do-sancocho', 225, false]);
    expect(read('150 gramos de pollo guisado')).toEqual([['local:do-pollo-guisado', 150, false]]);
    expect(read('8 onzas de jugo de naranja')).toEqual([['local:dr-jugo-naranja', 227, false]]);
    expect(read('dos huevos hervidos')).toEqual([['local:b-huevo-hervido', 100, false]]);
    // "tres tostones" are three pieces, not three servings of five.
    expect(read('tres tostones')).toEqual([['local:do-tostones', 66, false]]);
    expect(read('1/2 taza de arroz')[0][1]).toBe(79);
  });

  it('"y media" after a unit that is followed by another food is a new item', () => {
    const items = interpretMeal('un vaso y media taza de avena', es).items;
    expect(items.map((i) => i.phrase)).toEqual(['vaso', 'avena']);
    expect(items[0].food).toBeNull();
    expect(items[1]).toMatchObject({ grams: 120, portionLabel: '0.5 × 1 taza' });
  });

  it('keeps names that contain "y", "con" or numbers whole', () => {
    expect(read('arroz con pollo')[0][0]).toBe('local:do-arroz-con-pollo');
    expect(read('moros y cristianos')[0][0]).toBe('local:do-moro-habichuelas-negras');
    expect(read('un pedazo de bizcocho de tres leches')).toEqual([['local:la-tres-leches', 140, false]]);
  });

  it('a size changes the grams and marks the portion as assumed', () => {
    const [item] = interpretMeal('un plato grande de moro de habichuelas', es).items;
    expect(item).toMatchObject({ food: { key: 'local:do-moro-habichuelas-rojas' }, assumedPortion: true });
    expect(item.portionLabel).toContain('(grande)');
  });

  describe('«arroz con habichuelas»: moro or white rice with stewed beans — the user picks (point 10)', () => {
    const keysOf = (choice: { items: { food: FoodItem | null }[] }) => choice.items.map((i) => i.food?.key);

    it('is never assigned silently: no food, low confidence, and the two preparations to pick from', () => {
      for (const said of ['arroz con habichuelas', 'Arroz con habichuelas rojas', 'arroz con frijoles', 'un arrocito con habichuelitas']) {
        const [item, ...rest] = interpretMeal(said, es).items;
        expect(rest).toEqual([]);
        expect(item).toMatchObject({ food: null, confidence: 'low', grams: 0 });
        expect(item.choices!.map((c) => c.kind)).toEqual(['together', 'separate']);
        expect(keysOf(item.choices![0])).toEqual(['local:do-moro-habichuelas-rojas']);
        expect(keysOf(item.choices![1])).toEqual(['local:do-arroz-blanco', 'local:do-habichuelas-rojas']);
      }
    });

    it('black beans and English work the same; «rice and beans» is not split at «and»', () => {
      const [black] = interpretMeal('arroz con habichuelas negras', es).items;
      expect(keysOf(black.choices![0])).toEqual(['local:do-moro-habichuelas-negras']);
      expect(keysOf(black.choices![1])).toEqual(['local:do-arroz-blanco', 'local:do-habichuelas-negras']);
      const items = interpretMeal('I had rice and beans', en).items;
      expect(items).toHaveLength(1);
      expect(items[0].choices).toHaveLength(2);
    });

    it('the amount said goes to the moro, or to the rice; the beans get their usual ladle, marked as assumed', () => {
      const [item] = interpretMeal('un plato grande de arroz con habichuelas', es).items;
      const [moro] = item.choices![0].items;
      const [rice, beans] = item.choices![1].items;
      // «plato» is the food's own lunch serving (moro 260 g, rice 240 g), × 1.5 for «grande».
      expect(moro).toMatchObject({ grams: 390, assumedPortion: true });
      expect(moro.portionLabel).toContain('(grande)');
      expect(rice).toMatchObject({ grams: 360, assumedPortion: true });
      expect(beans).toMatchObject({ grams: 130, assumedPortion: true, portionLabel: '1 cucharón' });
    });

    it('said explicitly, there is nothing to ask: «moro», «moro de habichuelas», «arroz y habichuelas»', () => {
      expect(read('moro de habichuelas')[0][0]).toBe('local:do-moro-habichuelas-rojas');
      expect(interpretMeal('moro', es).items[0].choices).toBeUndefined();
      expect(read('arroz y habichuelas').map((r) => r[0])).toEqual(['local:do-arroz-blanco', 'local:do-habichuelas-rojas']);
      // «Arroz con guandules» is moro de guandules everywhere: no question.
      expect(read('arroz con guandules')[0][0]).toBe('local:do-moro-guandules');
    });

    it('the user\'s own food with exactly that name wins', () => {
      const own: FoodItem = {
        key: 'custom:7',
        name: 'Arroz con habichuelas',
        source: 'custom',
        per100g: { kcal: 140, protein: 4, carbs: 25, fat: 3 },
        servings: [{ label: '1 plato', grams: 350 }],
      };
      const mine = buildVoiceCatalog(LOCAL_FOODS, [own], 'es');
      const [item] = interpretMeal('arroz con habichuelas', mine).items;
      expect(item.food?.key).toBe('custom:7');
      expect(item.choices).toBeUndefined();
    });
  });

  it('unknown foods stay unknown (to search by hand); guesses are marked low', () => {
    const items = interpretMeal('un sushi con salsa rara', es).items;
    expect(items[0]).toMatchObject({ phrase: 'sushi', food: null, grams: 0, confidence: 'low' });
    expect(items.slice(1).every((i) => i.confidence === 'low')).toBe(true);
    expect(interpretMeal('', es).items).toEqual([]);
    expect(interpretMeal('  hoy comí  ', es).items).toEqual([]);
  });

  it('offers alternatives when the words fit several foods', () => {
    const [rice] = interpretMeal('arroz', es).items;
    expect(rice.food?.key).toBe('local:do-arroz-blanco');
    expect(rice.alternatives.map((f) => f.key)).toContain('local:b-arroz-blanco-hervido');
  });

  it('understands English, and English words with the Spanish app', () => {
    expect(read('I had two eggs and a glass of orange juice', en)).toEqual([
      ['local:do-huevo-frito', 92, false],
      ['local:dr-jugo-naranja', 240, false],
    ]);
    expect(read('one and a half cups of rice', en)).toEqual([['local:do-arroz-blanco', 237, false]]);
    expect(read('a glass of orange juice', es)).toEqual([['local:dr-jugo-naranja', 240, false]]);
  });

  it('the user’s own foods and recipes are found, first on a tie', () => {
    const mine: FoodItem = {
      key: 'recipe:7',
      source: 'recipe',
      name: 'Mangú de mi abuela',
      per100g: { kcal: 150, protein: 1, carbs: 27, fat: 4 },
      servings: [{ label: '1 porción', grams: 250 }],
    };
    const catalog = buildVoiceCatalog(LOCAL_FOODS, [mine], 'es');
    expect(read('mangú de mi abuela', catalog)).toEqual([['recipe:7', 250, true]]);
  });

  it('is fast enough to feel instant (target: text processed well under 2 s)', () => {
    const text = 'Me comí un mofongo con chicharrón, dos huevos, una taza y media de arroz, habichuelas y un vaso de jugo de chinola';
    const start = Date.now();
    for (let n = 0; n < 20; n++) interpretMeal(text, es);
    expect((Date.now() - start) / 20).toBeLessThan(200);
  });

  it('Dominican diminutives: yuquita, huevito, juguito, arrocito, habichuelitas…', () => {
    const keys = (text: string) => interpretMeal(text, es).items.map((i) => i.food?.key ?? null);
    // What the owner said in the first test on a phone.
    expect(keys('Comí chicharrón con una yuquita')).toEqual(['local:do-chicharron-cerdo', expect.stringMatching(/^local:do-yuca/)]);
    expect(keys('un huevito')).toEqual([expect.stringMatching(/huevo/)]);
    expect(keys('un juguito de naranja')).toEqual(['local:dr-jugo-naranja']);
    expect(keys('arrocito y habichuelitas')).toEqual([expect.stringMatching(/arroz/), expect.stringMatching(/habichuela/)]);
    expect(keys('unos platanitos')).toEqual([expect.stringMatching(/platano|maduro|toston/)]);
    expect(interpretMeal('un pedacito de pan de agua', es).items[0]).toMatchObject({ phrase: 'pan de agua' });
    // The dictation writes "morí soñando".
    expect(interpretMeal('Me tomé un morí soñando', es).items[0]).toMatchObject({ confidence: 'high' });
    // Words that only look like diminutives are left alone; sizes and units keep their meaning.
    expect(undiminish('frito', es.words)).toBeNull();
    expect(undiminish('burrito', es.words)).toBeNull();
    expect(undiminish('ahorita', es.words)).toBeNull();
    expect(undiminish('chiquito', es.words)).toBeNull();
    expect(undiminish('tacita', es.words)).toBeNull();
    expect(undiminish('pedacito', es.words)).toBe('pedazo');
    expect(undiminish('arrocito', es.words)).toBe('arroz');
    expect(undiminish('limoncito', es.words)).toBe('limon');
    expect(undiminish('habichuelitas', es.words)).toBe('habichuelas');
  });

  describe('L3-19: Dominican amount words (un chin, un puñito, un pote)', () => {
    const one = (text: string) => interpretMeal(text, es).items;

    it('the numbers live in one constant the owner can change', () => {
      expect(DOMINICAN_AMOUNTS).toEqual({ chin: 5, chinMore: 5, handful: 30, pote: 150 });
    });

    it('«un chin de» is 5 g (about a teaspoon), with the grams in the confirmation', () => {
      const [sugar] = one('un chin de azúcar');
      expect(sugar).toMatchObject({ food: expect.objectContaining({ key: 'local:b-azucar' }), grams: 5 });
      expect(sugar!.portionLabel).toContain('5 g');
      expect(one('dos chin de azúcar')[0]).toMatchObject({ grams: 10 });
    });

    it('«sal» is a whole word, not the start of «Salmón al horno» (QA 73)', () => {
      const keys = (text: string) => one(text).map((i) => i.food?.key ?? null);
      expect(keys('un chin de sal')).not.toContain('local:b-salmon');
      expect(keys('un chin de sal').filter((k) => k && /salmon|salchicha|salami/.test(k))).toEqual([]);
      // Whole words and longer phrases still match.
      expect(keys('un filete de salmón')).toEqual([expect.stringMatching(/salmon/)]);
      expect(keys('arroz y huevo')).toHaveLength(2);
    });

    it('«un chin más» adds 5 g to the food said just before', () => {
      const items = one('una cucharada de azúcar y un chin más');
      expect(items).toHaveLength(1);
      expect(items[0]).toMatchObject({ food: expect.objectContaining({ key: 'local:b-azucar' }), grams: 12 + 5 });
      expect(items[0]!.portionLabel).toMatch(/un chin más · 17 g$/);
      // Naming the same food again, or another one.
      expect(one('una taza de arroz blanco y un chin más de arroz blanco').map((i) => i.grams)).toEqual([158 + 5]);
      const two = one('una taza de arroz blanco y un chin más de azúcar');
      expect(two.map((i) => [i.food?.key, i.grams])).toEqual([
        ['local:do-arroz-blanco', 158],
        ['local:b-azucar', 5],
      ]);
      // Nothing before and no food: nothing to add to.
      expect(one('un chin más')).toEqual([]);
    });

    it('«un puñito» / «un puñado» is 30 g, or the food’s own handful', () => {
      expect(one('un puñito de arroz blanco')[0]).toMatchObject({ grams: 30 });
      expect(one('un puñado de arroz blanco')[0]).toMatchObject({ grams: 30 });
      expect(one('un puñado de arroz blanco')[0]!.portionLabel).toContain('30 g');
      // Almonds have a handful serving of their own (23 almonds, 28 g): it wins, as before.
      expect(one('un puñito de almendras')[0]).toMatchObject({ food: expect.objectContaining({ key: 'local:b-almendras' }), grams: 28 });
    });

    it('«un pote» is the food’s own container, otherwise 150 g; «medio pote» is half', () => {
      const [yogurt] = one('un pote de yogur griego');
      expect(yogurt).toMatchObject({ food: expect.objectContaining({ key: 'local:b-yogur-griego' }), grams: 170, assumedPortion: false });
      expect(yogurt!.portionLabel).toBe('1 envase · 170 g');
      expect(one('medio pote de yogur griego')[0]).toMatchObject({ grams: 85 });
      const [rice] = one('un pote de arroz blanco');
      expect(rice).toMatchObject({ grams: 150, assumedPortion: true });
      expect(rice!.portionLabel).toBe('1 pote · 150 g');
      expect(one('medio pote de arroz blanco')[0]).toMatchObject({ grams: 75 });
      expect(one('dos potes de arroz blanco')[0]).toMatchObject({ grams: 300 });
    });

    it('a user’s own food with a container serving uses it', () => {
      const mine: FoodItem = {
        key: 'mine:1',
        name: 'Habichuelas con dulce de mi abuela',
        brand: null,
        per100g: { kcal: 150, protein: 3, carbs: 30, fat: 2 },
        servings: [{ label: '1 pote', grams: 240 }],
        source: 'custom',
      } as unknown as FoodItem;
      const own = buildVoiceCatalog(LOCAL_FOODS, [mine], 'es');
      expect(interpretMeal('medio pote de habichuelas con dulce de mi abuela', own).items[0]).toMatchObject({ food: expect.objectContaining({ key: 'mine:1' }), grams: 120 });
    });
  });

  it('singular forms match plurals', () => {
    expect(['huevos', 'tostones', 'habichuelas', 'guandules', 'res', 'arroz'].map(singular)).toEqual([
      'huevo', 'toston', 'habichuela', 'guandul', 'res', 'arroz',
    ]);
  });
});
