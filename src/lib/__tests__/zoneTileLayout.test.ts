import { fitWordSize } from '../textFit';
import { ZONE_TILE_BOX, ZONE_TILE_LETTER_EM, ZONE_TILE_TEXT } from '../zoneTileLayout';

describe('zone detail exercise tile layout', () => {
  it('lets the tile shrink below its content and never exceed its row', () => {
    expect(ZONE_TILE_BOX.minWidth).toBe(0);
    expect(ZONE_TILE_BOX.maxWidth).toBe('100%');
  });

  it('lets the name shrink and wrap instead of pushing the tile wider', () => {
    expect(ZONE_TILE_TEXT.flexShrink).toBe(1);
    expect(ZONE_TILE_TEXT.minWidth).toBe(0);
    expect(ZONE_TILE_TEXT).not.toHaveProperty('hyphens');
    expect(ZONE_TILE_TEXT).not.toHaveProperty('overflowWrap');
  });

  // Label size 16 (fontScale 1), 20.8 («Muy grande» 1.3) and 32 (2.0 as the system scale): the word always gets a size that fits.
  it.each([1, 1.3, 2])('shrinks «mancuernas» to fit a 54 dp text column at font scale %s', (scale) => {
    const size = fitWordSize('Peso muerto rumano con mancuernas', 16, 54, scale, ZONE_TILE_LETTER_EM);
    expect(size).toBeLessThan(16);
    expect(size * scale * 10 * ZONE_TILE_LETTER_EM).toBeLessThanOrEqual(54 + 1e-9);
  });
  it('keeps the size when the word already fits, or before the width is known', () => {
    expect(fitWordSize('Plancha', 16, 120, 1, ZONE_TILE_LETTER_EM)).toBe(16);
    expect(fitWordSize('Plancha', 16, 0, 1, ZONE_TILE_LETTER_EM)).toBe(16);
  });
});
