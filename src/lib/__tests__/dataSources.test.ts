import { parseReference } from '../dataSources';

describe('dataSources', () => {
  it('parseReference returns null for undefined/null/empty', () => {
    expect(parseReference(undefined)).toBeNull();
    expect(parseReference(null)).toBeNull();
    expect(parseReference('')).toBeNull();
  });

  it('parseReference parses USDA references', () => {
    const result = parseReference('usda:173735');
    expect(result).not.toBeNull();
    expect(result?.table).toBe('USDA FoodData Central');
    expect(result?.id).toBe('173735');
    expect(result?.url).toBe('https://fdc.nal.usda.gov/food-details/173735/nutrients');
  });

  it('parseReference rejects invalid USDA id', () => {
    expect(parseReference('usda:abc')).toBeNull();
    expect(parseReference('usda:')).toBeNull();
  });

  it('parseReference parses CoFID references', () => {
    const result = parseReference('cofid:13-210');
    expect(result).not.toBeNull();
    expect(result?.table).toBe('CoFID 2021 (UK)');
    expect(result?.id).toBe('13-210');
    expect(result?.url).toBeNull();
  });

  it('parseReference parses AFCD references', () => {
    const result = parseReference('afcd:F000449');
    expect(result).not.toBeNull();
    expect(result?.table).toBe('AFCD Release 3 (Australia)');
    expect(result?.id).toBe('F000449');
    expect(result?.url).toBeNull();
  });

  it('parseReference parses TACO references', () => {
    const result = parseReference('taco:13');
    expect(result).not.toBeNull();
    expect(result?.table).toBe('TACO 4ª ed. (Brasil)');
    expect(result?.id).toBe('13');
    expect(result?.url).toBeNull();
  });

  it('parseReference parses Open Food Facts references', () => {
    const result = parseReference('off:7460123456789');
    expect(result).not.toBeNull();
    expect(result?.table).toBe('Open Food Facts');
    expect(result?.id).toBe('7460123456789');
    expect(result?.url).toBe('https://world.openfoodfacts.org/product/7460123456789');
  });

  it('parseReference rejects invalid OFF id', () => {
    expect(parseReference('off:abc')).toBeNull();
    expect(parseReference('off:')).toBeNull();
  });

  it('parseReference returns null for unknown kind', () => {
    expect(parseReference('unknown:123')).toBeNull();
  });
});