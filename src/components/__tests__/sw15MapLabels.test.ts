import { sw15LabelHeight, sw15LabelLayout, sw15LabelMetrics } from '../Sw15BodyMap';
import { SW15_REGIONS } from '../../data/sw15Atlas';

it('keeps the labels of all 21 zones clear in two gutters around the figure', () => {
  for (const side of ['front', 'back'] as const) {
    const rows = SW15_REGIONS[side];
    const height = sw15LabelHeight(rows, 240 * 16 / 9, 56);
    const result = sw15LabelLayout(rows, height, 56);
    expect(result).toHaveLength(side === 'front' ? 10 : 11);
    for (const right of [false, true]) {
      const column = result.filter((item) => item.right === right);
      expect(column.length).toBeGreaterThanOrEqual(5);
      for (const [i, label] of column.entries()) {
        expect(label.top).toBeGreaterThanOrEqual(i === 0 ? 0 : column[i - 1].top + 56);
        expect(label.top + 56).toBeLessThanOrEqual(height);
        expect(label.region.es).not.toBe('');
        expect(label.region.en).not.toBe('');
      }
    }
  }
});

it.each([320, 360, 390])('keeps labeled gutters at %d px with normal and enlarged type', (width) => {
  for (const fontScale of [1, 1.5]) {
    const metrics = sw15LabelMetrics(width, fontScale);
    expect(metrics.drawLabels).toBe(true);
    expect(metrics.gutter).toBeGreaterThanOrEqual(96);
    expect(metrics.figure).toBeGreaterThanOrEqual(80);
    expect(metrics.figure + metrics.gutter * 2).toBeLessThanOrEqual(width);
  }
});

it('keeps the full rear hamstring names for visible and accessible labels', () => {
  const hamstrings = SW15_REGIONS.back.find((item) => item.id === 'isquiotibiales')!;
  expect(hamstrings.es).toBe('Isquiotibiales');
  expect(hamstrings.en).toBe('Hamstrings');
});
