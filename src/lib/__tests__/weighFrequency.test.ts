import { DEFAULT_WEIGH_FREQUENCY, sanitizeWeighFrequency, shouldShowWeightRow } from '../weighFrequency';

const TODAY = '2026-11-24';

describe('how often the weight row shows on Today', () => {
  it('never shows it when the person does not want to weigh', () => {
    expect(shouldShowWeightRow('never', null, TODAY)).toBe(false);
    expect(shouldShowWeightRow('never', '2026-01-01', TODAY)).toBe(false);
  });

  it('always shows it with daily', () => {
    expect(shouldShowWeightRow('daily', null, TODAY)).toBe(true);
    expect(shouldShowWeightRow('daily', TODAY, TODAY)).toBe(true);
  });

  it('with weekly, hides it while there is a weigh-in in the last 7 days', () => {
    expect(shouldShowWeightRow('weekly', TODAY, TODAY)).toBe(false);
    expect(shouldShowWeightRow('weekly', '2026-11-18', TODAY)).toBe(false); // 6 days ago
    expect(shouldShowWeightRow('weekly', '2026-11-17', TODAY)).toBe(true); // 7 days ago
    expect(shouldShowWeightRow('weekly', null, TODAY)).toBe(true);
  });

  it('counts a weigh-in dated after today as recent', () => {
    expect(shouldShowWeightRow('weekly', '2026-11-26', TODAY)).toBe(false);
  });

  it('crosses month and year boundaries', () => {
    expect(shouldShowWeightRow('weekly', '2026-12-28', '2027-01-03')).toBe(false);
    expect(shouldShowWeightRow('weekly', '2026-12-26', '2027-01-03')).toBe(true);
  });
});

describe('stored frequency', () => {
  it('keeps the three valid values and falls back to daily for anything else', () => {
    expect(sanitizeWeighFrequency('daily')).toBe('daily');
    expect(sanitizeWeighFrequency('weekly')).toBe('weekly');
    expect(sanitizeWeighFrequency('never')).toBe('never');
    expect(sanitizeWeighFrequency('monthly')).toBe(DEFAULT_WEIGH_FREQUENCY);
    expect(sanitizeWeighFrequency(null)).toBe('daily');
    expect(sanitizeWeighFrequency(3)).toBe('daily');
    expect(DEFAULT_WEIGH_FREQUENCY).toBe('daily');
  });

  it('a new phone shows the weight row every day until the person chooses otherwise', () => {
    expect(shouldShowWeightRow(sanitizeWeighFrequency(undefined), TODAY, TODAY)).toBe(true);
  });
});
