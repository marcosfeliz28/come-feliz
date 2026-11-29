import { brandCaps, brandSplit } from '../brandText';

describe('brand strings', () => {
  it('writes «COME FELIZ» in capitals in JS', () => {
    expect(brandCaps('Come Feliz')).toBe('COME FELIZ');
  });
  it('splits into two runs that join back into the whole name, FELIZ with its leading space', () => {
    const { first, rest } = brandSplit('Come Feliz');
    expect(first).toBe('COME');
    expect(rest).toBe(' FELIZ');
    expect(first + rest).toBe('COME FELIZ');
  });
  it('handles a one-word name', () => {
    expect(brandSplit('Feliz')).toEqual({ first: 'FELIZ', rest: '' });
  });
});
