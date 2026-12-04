import { sw15LabelHeight, sw15LabelLayout } from '../Sw15BodyMap';
import { SW15_REGIONS } from '../../data/sw15Atlas';

it('keeps all direct atlas labels clear in two gutters around the narrow figure', () => {
  const hidden = new Set(['cuello', 'deltoide-frontal', 'antebrazo', 'tibial', 'trapecio', 'lumbar', 'aductores']);
  const soleus = SW15_REGIONS.front.find((item) => item.id === 'soleo')!;
  for (const side of ['front', 'back'] as const) {
    const rows = SW15_REGIONS[side].filter((item) => !hidden.has(item.id));
    const labels = sw15LabelLayout(side === 'back' ? [...rows, { ...soleus, ...soleus.xref }] : rows, 280, 56);
    expect(labels).toHaveLength(side === 'front' ? 5 : 9);
    for (const right of [true, false]) {
      const column = labels.filter((item) => item.right === right);
      for (const [i, row] of column.entries()) {
        expect(row.top).toBeGreaterThanOrEqual(i === 0 ? 0 : column[i - 1].top + 56);
        expect(row.top + 56).toBeLessThanOrEqual(280);
        expect(row.region.es).not.toBe('');
        expect(row.region.en).not.toBe('');
      }
    }
  }
});

it('expands label gutters before a later catalog release activates the remaining candidates', () => {
  const soleus = SW15_REGIONS.front.find((item) => item.id === 'soleo')!;
  for (const side of ['front', 'back'] as const) {
    const rows = side === 'back' ? [...SW15_REGIONS.back, { ...soleus, ...soleus.xref }] : SW15_REGIONS.front;
    const height = sw15LabelHeight(rows, 240, 56);
    expect(height).toBeGreaterThan(280);
    const result = sw15LabelLayout(rows, height, 56);
    expect(result).toHaveLength(side === 'front' ? 9 : 12);
    for (const right of [false, true]) {
      const column = result.filter((item) => item.right === right);
      for (const [i, label] of column.entries()) {
        expect(label.top).toBeGreaterThanOrEqual(i === 0 ? 0 : column[i - 1].top + 56);
        expect(label.top + 56).toBeLessThanOrEqual(height);
      }
    }
  }
});
