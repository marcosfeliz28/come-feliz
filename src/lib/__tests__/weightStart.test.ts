import { correctsStart, readWeightStart, startToKeep, startWeighIn } from '../weightStart';

// QA encargo 51, punto 3: «Guardar otro peso el mismo día lo reemplaza. "Inicio" también pasa de 175 a 174.2 lb».
const D1 = '2026-12-08';
const D2 = '2026-12-09';

describe('starting weight', () => {
  it('keeps the first weigh-in when its own day is weighed again, once', () => {
    const rows = [{ date: D1, kg: 79.38 }];
    expect(startToKeep(rows, D1, 79.02, null)).toEqual({ date: D1, kg: 79.38 });
    // Already kept: a third weight that day does not move it.
    expect(startToKeep([{ date: D1, kg: 79.02 }], D1, 78.9, { date: D1, kg: 79.38 })).toBeNull();
  });

  it('keeps nothing for another day, the same value, or an empty history', () => {
    expect(startToKeep([{ date: D1, kg: 80 }], D2, 79, null)).toBeNull();
    expect(startToKeep([{ date: D1, kg: 80 }, { date: D2, kg: 79 }], D2, 78, null)).toBeNull();
    expect(startToKeep([{ date: D1, kg: 80 }], D1, 80, null)).toBeNull();
    expect(startToKeep([], D1, 80, null)).toBeNull();
  });

  it('«Inicio» is the kept start while its day is still the first one, else the first weigh-in', () => {
    const kept = { date: D1, kg: 80 };
    expect(startWeighIn([{ date: D1, kg: 79 }], kept)).toEqual(kept);
    expect(startWeighIn([{ date: D1, kg: 79 }, { date: D2, kg: 78 }], kept)).toEqual(kept);
    // An earlier day added later, or the start's day deleted: the list decides.
    expect(startWeighIn([{ date: '2026-12-01', kg: 82 }, { date: D1, kg: 79 }], kept)).toEqual({ date: '2026-12-01', kg: 82 });
    expect(startWeighIn([{ date: D2, kg: 78 }], kept)).toEqual({ date: D2, kg: 78 });
    expect(startWeighIn([], kept)).toBeUndefined();
    expect(startWeighIn([{ date: D1, kg: 79 }], null)).toEqual({ date: D1, kg: 79 });
  });

  it('reads only a real weigh-in from storage', () => {
    expect(readWeightStart({ date: D1, kg: 80 })).toEqual({ date: D1, kg: 80 });
    for (const bad of [null, 'x', { date: D1 }, { date: '8/12/2026', kg: 80 }, { date: D1, kg: 5000 }, { date: D1, kg: Number.NaN }]) {
      expect(readWeightStart(bad)).toBeNull();
    }
  });

  it('deleting or moving the start\'s day corrects it', () => {
    expect(correctsStart(D1, { date: D1, kg: 80 })).toBe(true);
    expect(correctsStart(D2, { date: D1, kg: 80 })).toBe(false);
    expect(correctsStart(D1, null)).toBe(false);
  });
});
