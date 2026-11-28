import { ZONE_TILE_BOX, ZONE_TILE_TEXT } from '../zoneTileLayout';

describe('zone detail exercise tile layout', () => {
  it('lets the tile shrink below its content and never exceed its row', () => {
    expect(ZONE_TILE_BOX.minWidth).toBe(0);
    expect(ZONE_TILE_BOX.maxWidth).toBe('100%');
  });

  it('lets the name shrink and wrap instead of pushing the tile wider', () => {
    expect(ZONE_TILE_TEXT.flexShrink).toBe(1);
    expect(ZONE_TILE_TEXT.minWidth).toBe(0);
    expect(ZONE_TILE_TEXT).toMatchObject({ hyphens: 'auto', overflowWrap: 'anywhere' });
  });
});
