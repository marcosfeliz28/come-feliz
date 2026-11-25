import { ATLAS_SELECTIONS, atlasMatches, parseAtlasEvent } from '../atlas3dSelection';

describe('Atlas 3D selection', () => {
  it('keeps adjacent shoulder and chest selections distinct', () => {
    expect(parseAtlasEvent('{"kind":"muscle","id":"deltoides"}')).toEqual({ kind: 'muscle', id: 'deltoides' });
    expect(parseAtlasEvent('{"kind":"muscle","id":"pectorales"}')).toEqual({ kind: 'muscle', id: 'pectorales' });
    expect(ATLAS_SELECTIONS.deltoides.zone).toBe('shoulders');
    expect(ATLAS_SELECTIONS.pectorales.zone).toBe('chest');
  });
  it('rejects unknown messages or inherited keys', () => {
    expect(parseAtlasEvent('{"kind":"muscle","id":"__proto__"}')).toBeNull();
    expect(parseAtlasEvent('{"kind":"navigate","id":"pectorales"}')).toBeNull();
    expect(parseAtlasEvent('not JSON')).toBeNull();
  });
  it('does not equate two neighboring leg groups with the same area', () => {
    expect(atlasMatches('cuadriceps', ['Cuádriceps'])).toBe(true);
    expect(atlasMatches('cuadriceps', ['Hamstrings'])).toBe(false);
    expect(atlasMatches('isquiotibiales', ['Isquiotibiales'])).toBe(true);
    expect(atlasMatches('isquiotibiales', ['Quadriceps'])).toBe(false);
  });
});
