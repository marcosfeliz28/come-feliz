import { initialRows } from '../aiRows';

describe('aiRows', () => {
  it('initialRows returns array with same length as input', () => {
    const items = [
      { id: '1', name: 'Food 1', grams: 100, kcal: 200, protein: 10, carbs: 20, fat: 5, check: 'ok' },
      { id: '2', name: 'Food 2', grams: 50, kcal: 100, protein: 5, carbs: 10, fat: 2, check: 'inconsistent' },
    ];
    const rows = initialRows(items);
    expect(rows).toHaveLength(2);
  });

  it('initialRows marks consistent items as selected', () => {
    const items = [{ id: '1', name: 'Food', grams: 100, kcal: 200, protein: 10, carbs: 20, fat: 5, check: 'ok' }];
    const rows = initialRows(items);
    expect(rows[0].selected).toBe(true);
  });

  it('initialRows marks inconsistent items as not selected', () => {
    const items = [{ id: '1', name: 'Food', grams: 100, kcal: 200, protein: 10, carbs: 20, fat: 5, check: 'inconsistent' }];
    const rows = initialRows(items);
    expect(rows[0].selected).toBe(false);
  });

  it('initialRows sets gramsText as rounded string', () => {
    const items = [{ id: '1', name: 'Food', grams: 100.7, kcal: 200, protein: 10, carbs: 20, fat: 5, check: 'ok' }];
    const rows = initialRows(items);
    expect(rows[0].gramsText).toBe('101');
  });

  it('initialRows preserves all original properties', () => {
    const items = [{ id: '1', name: 'Food', grams: 100, kcal: 200, protein: 10, carbs: 20, fat: 5, check: 'ok', extra: 'data' }];
    const rows = initialRows(items);
    expect(rows[0].id).toBe('1');
    expect(rows[0].name).toBe('Food');
    expect(rows[0].kcal).toBe(200);
  });
});