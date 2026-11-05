import { compareFoods } from '../compareFoods';

const mangu = { kcal: 140, protein: 1.5, carbs: 34, fat: 0.4, fiber: 2.3, sodium: 4 };
const arroz = { kcal: 130, protein: 2.7, carbs: 28, fat: 0.3, fiber: 0.4 };

describe('compareFoods', () => {
  it('compares per 100 g and says which has more', () => {
    const r = compareFoods({ per100g: mangu }, { per100g: arroz });
    expect(r.protein).toEqual({ a: 1.5, b: 2.7, more: 'b' });
    expect(r.carbs.more).toBe('a');
    expect(r.fiber.more).toBe('a');
  });

  it('calls differences within 5 % equal', () => {
    expect(compareFoods({ per100g: { ...mangu, kcal: 134 } }, { per100g: arroz }).kcal.more).toBeNull();
    expect(compareFoods({ per100g: mangu }, { per100g: arroz }).kcal.more).toBe('a');
    expect(compareFoods({ per100g: { ...mangu, kcal: 0 } }, { per100g: { ...arroz, kcal: 0 } }).kcal).toEqual({ a: 0, b: 0, more: null });
  });

  it('keeps missing values as null, never as 0, and never picks a side for them', () => {
    const r = compareFoods({ per100g: mangu }, { per100g: arroz, missing: ['protein'] });
    expect(r.sodium).toEqual({ a: 4, b: null, more: null });
    expect(r.sugar).toEqual({ a: null, b: null, more: null });
    expect(r.protein).toEqual({ a: 1.5, b: null, more: null });
  });

  it('compares portions when grams are given', () => {
    const r = compareFoods({ per100g: mangu, grams: 200 }, { per100g: arroz, grams: 150 });
    expect(r.kcal).toEqual({ a: 280, b: 195, more: 'a' });
  });
});
