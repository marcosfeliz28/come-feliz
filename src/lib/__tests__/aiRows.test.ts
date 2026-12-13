import { initialRows } from '../aiRows';
import type { AiItem } from '../api';

describe('aiRows', () => {
  const baseItem: AiItem = {
    name: 'Food',
    portion: '100g',
    grams: 100,
    calories: 200,
    protein: 10,
    carbs: 20,
    fat: 5,
    confidence: 'high',
  };

  it('initialRows returns array with same length as input', () => {
    const items: AiItem[] = [
      { ...baseItem, name: 'Food 1' },
      { ...baseItem, name: 'Food 2', check: 'inconsistent' },
    ];
    const rows = initialRows(items);
    expect(rows).toHaveLength(2);
  });

  it('initialRows marks consistent items as selected', () => {
    const items: AiItem[] = [{ ...baseItem }];
    const rows = initialRows(items);
    expect(rows[0].selected).toBe(true);
  });

  it('initialRows marks inconsistent items as not selected', () => {
    const items: AiItem[] = [{ ...baseItem, check: 'inconsistent' }];
    const rows = initialRows(items);
    expect(rows[0].selected).toBe(false);
  });

  it('initialRows sets gramsText as rounded string', () => {
    const items: AiItem[] = [{ ...baseItem, grams: 100.7 }];
    const rows = initialRows(items);
    expect(rows[0].gramsText).toBe('101');
  });

  it('initialRows preserves all original properties', () => {
    const items: AiItem[] = [{ ...baseItem }];
    const rows = initialRows(items);
    expect(rows[0].name).toBe('Food');
    expect(rows[0].calories).toBe(200);
    expect(rows[0].gramsText).toBe('100');
    expect(rows[0].selected).toBe(true);
  });
});