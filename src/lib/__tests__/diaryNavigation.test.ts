import { todayRoute, TODAY_ROUTE } from '../diaryNavigation';

describe('diaryNavigation', () => {
  it('exports TODAY_ROUTE constant', () => {
    expect(TODAY_ROUTE).toBe('/today');
  });

  it('todayRoute returns object with pathname and params', () => {
    const result = todayRoute('2026-01-15');
    expect(result).toHaveProperty('pathname', '/today');
    expect(result).toHaveProperty('params');
    expect(result.params).toHaveProperty('date');
  });

  it('todayRoute uses dateParam for date formatting', () => {
    const result = todayRoute('2026-01-15');
    expect(result.params.date).toBe('2026-01-15');
  });

  it('todayRoute handles undefined date', () => {
    const result = todayRoute(undefined);
    expect(result).toHaveProperty('pathname', '/today');
    expect(result.params).toHaveProperty('date');
  });

  it('todayRoute handles null date', () => {
    const result = todayRoute(null);
    expect(result).toHaveProperty('pathname', '/today');
  });

  it('todayRoute handles empty string date', () => {
    const result = todayRoute('');
    expect(result).toHaveProperty('pathname', '/today');
  });
});