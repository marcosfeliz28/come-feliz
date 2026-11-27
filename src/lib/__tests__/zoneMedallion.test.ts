import { DETAIL_ZONES } from '../trainingZones';
import { MEDALLION_SPOTS, medallionBox } from '../zoneMedallion';

describe('zone medallion positions (QA-MEDALLONES-CINCO-ZONAS.md and tipo-nav-v2/preview.html)', () => {
  it('has a position for every detail zone', () => {
    expect(Object.keys(MEDALLION_SPOTS).sort()).toEqual([...DETAIL_ZONES].sort());
  });

  it.each([
    ['glutes', 'left', 18, 8, 106],
    ['hamstrings', 'right', 18, 8, 92],
    ['pectorals', 'left', 18, 8, 115],
    ['calves', 'right', 18, 8, 106],
    ['lats', 'right', 18, 17, 106],
    ['abs', 'left', 18, 8, 106],
    ['deltoids', 'right', 18, 145, 96],
    ['biceps', 'right', 18, 17, 96],
    ['triceps', 'right', 18, 17, 106],
    ['forearms', 'right', 18, 17, 106],
    ['obliques', 'right', 18, 17, 106],
    ['lowerBack', 'right', 18, 17, 106],
    ['quads', 'left', 18, 8, 106],
  ] as const)('%s at 390 px: %s %i, top %i, diameter %i', (zone, side, edge, top, size) => {
    expect(medallionBox(zone, 390)).toEqual({ side, edge, top, size });
  });

  it.each(DETAIL_ZONES.filter((z) => z !== 'pectorals' && z !== 'hamstrings' && z !== 'biceps'))('%s keeps a diameter of at most 92 and a 16 px margin at 320 px', (zone) => {
    const b = medallionBox(zone, 320);
    expect(b.size).toBeLessThanOrEqual(92);
    expect(b.edge).toBe(16);
  });

  it('applies the 320 px clearances of QA-MEDALLONES-320-390-2026-11-27.md', () => {
    expect(medallionBox('hamstrings', 320)).toMatchObject({ side: 'right', edge: 14, size: 78, top: 7 });
    expect(medallionBox('pectorals', 320)).toMatchObject({ side: 'left', edge: 16, size: 96, top: 7 });
    expect(medallionBox('biceps', 320)).toMatchObject({ side: 'right', edge: 14, size: 78, top: 14 });
  });

  it('crops only Bíceps, by layout (150% x 150%, left -70%, top -28%)', () => {
    expect(MEDALLION_SPOTS.biceps.crop).toEqual({ scale: 1.5, left: -0.7, top: -0.28 });
    for (const z of DETAIL_ZONES.filter((d) => d !== 'biceps')) expect(MEDALLION_SPOTS[z].crop).toBeUndefined();
  });

  it('interpolates between 320 and 390 and clamps outside', () => {
    const mid = medallionBox('glutes', 355);
    expect(mid.size).toBeGreaterThan(92);
    expect(mid.size).toBeLessThan(106);
    expect(medallionBox('glutes', 300)).toMatchObject({ size: 92, edge: 16 });
    expect(medallionBox('glutes', 600)).toEqual(medallionBox('glutes', 390));
    expect(medallionBox('lats', 320).top).toBe(14);
  });
});
