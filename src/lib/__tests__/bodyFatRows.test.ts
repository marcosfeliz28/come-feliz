import { bodyFatFromRows } from '../bodyFat';

describe('body fat from the latest tape measures', () => {
  it('uses the latest waist and neck of the rows', () => {
    const rows = [
      { date: '2026-10-01', kind: 'waist', cm: 92 },
      { date: '2026-11-01', kind: 'waist', cm: 90 },
      { date: '2026-11-01', kind: 'neck', cm: 38 },
      { date: '2026-11-05', kind: 'chest', cm: 110 },
    ];
    expect(bodyFatFromRows('male', 178, rows)).toEqual({ pct: 20, missing: [] });
  });

  it('ignores the older value of a kind, whatever the order of the rows', () => {
    const rows = [
      { date: '2026-11-01', kind: 'waist', cm: 90 },
      { date: '2026-10-01', kind: 'waist', cm: 120 },
      { date: '2026-11-01', kind: 'neck', cm: 38 },
    ];
    expect(bodyFatFromRows('male', 178, rows).pct).toBe(20);
  });

  it('women need the hip as well, and say which measure to add', () => {
    const full = [
      { date: '2026-11-01', kind: 'waist', cm: 75 },
      { date: '2026-11-01', kind: 'hip', cm: 100 },
      { date: '2026-11-01', kind: 'neck', cm: 33 },
    ];
    expect(bodyFatFromRows('female', 165, full)).toEqual({ pct: 29, missing: [] });

    const noHip = full.filter((r) => r.kind !== 'hip');
    expect(bodyFatFromRows('female', 165, noHip)).toEqual({ pct: null, missing: ['hip'] });
  });

  it('gives no number and names what is missing when there are no measures', () => {
    expect(bodyFatFromRows('male', 178, [])).toEqual({ pct: null, missing: ['waist', 'neck'] });
    expect(bodyFatFromRows('female', 165, [{ date: '2026-11-01', kind: 'waist', cm: 75 }])).toEqual({ pct: null, missing: ['neck', 'hip'] });
  });

  it('gives no number for impossible measures (waist not larger than neck)', () => {
    const rows = [
      { date: '2026-11-01', kind: 'waist', cm: 38 },
      { date: '2026-11-01', kind: 'neck', cm: 40 },
    ];
    expect(bodyFatFromRows('male', 178, rows)).toEqual({ pct: null, missing: [] });
  });
});
