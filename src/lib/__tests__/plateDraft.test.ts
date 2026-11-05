import { addToPlate, PLATE_DRAFT_MAX, plateDraftView, plateEntries, type PlateDraftItem } from '../plateDraft';

const item = (name: string, group: PlateDraftItem['group'], grams: number, kcal: number, extra: Partial<PlateDraftItem> = {}): PlateDraftItem => ({
  date: '2026-11-01',
  meal: 'snack',
  foodKey: `local:${name}`,
  name,
  brand: null,
  grams,
  servingLabel: '1 porción',
  quantity: 1,
  kcal,
  protein: 10,
  carbs: 5,
  fat: 2,
  group,
  ...extra,
});

describe('plate draft («Arma tu plato»)', () => {
  it('adds up the plate and gives the Plato Come Feliz verdict', () => {
    const items = [item('pollo', 'protein', 120, 200), item('ensalada', 'veg', 150, 40), item('aguacate', 'fat', 50, 80), item('arroz', 'starch', 100, 130)];
    const view = plateDraftView(items);
    expect(view.count).toBe(4);
    expect(view.totals).toEqual({ kcal: 450, protein: 40, carbs: 20, fat: 8 });
    expect(view.plate?.hint).toBe('good');
    expect(view.plate?.complete).toBe(true);
  });

  it('says what is missing, and leaves drinks off the plate', () => {
    const view = plateDraftView([item('pollo', 'protein', 120, 200), item('jugo', 'drink', 250, 110, { liquid: true })]);
    expect(view.plate?.hint).toBe('addVeg');
    expect(view.plate?.drunk).toBe(250);
    expect(view.totals.kcal).toBe(310);
  });

  it('has no plate while empty, and counts unknown foods as unclassified', () => {
    expect(plateDraftView([]).plate).toBeNull();
    const view = plateDraftView([item('mi receta', null, 200, 300)]);
    expect(view.plate?.complete).toBe(false);
    expect(view.plate?.grams.unclassified).toBe(200);
  });

  it('never holds more than the limit', () => {
    let items: PlateDraftItem[] = [];
    for (let i = 0; i < PLATE_DRAFT_MAX + 5; i++) items = addToPlate(items, item(`f${i}`, 'veg', 10, 5));
    expect(items).toHaveLength(PLATE_DRAFT_MAX);
  });

  it('saves every food in the chosen meal and day, without the plate-only fields', () => {
    const entries = plateEntries([item('pollo', 'protein', 120, 200, { liquid: false })], 'lunch', '2026-11-05');
    expect(entries).toEqual([
      { date: '2026-11-05', meal: 'lunch', foodKey: 'local:pollo', name: 'pollo', brand: null, grams: 120, servingLabel: '1 porción', quantity: 1, kcal: 200, protein: 10, carbs: 5, fat: 2 },
    ]);
  });
});
