import {
  ALL_TAB_ROUTES,
  DIRECT_TAB_ROUTES,
  MORE_TAB_ROUTES,
  SW16_TAB_BAR_HEIGHT,
  SW16_TAB_LABEL_SIZE,
  SW16_TAB_MIN_CELL_WIDTH,
} from '../bottomTabs';

describe('SW-16 option 2 bottom navigation', () => {
  it('keeps five direct destinations and puts Progress and Settings under More', () => {
    expect(DIRECT_TAB_ROUTES).toEqual(['index', 'training', 'log', 'plans', 'coach']);
    expect(MORE_TAB_ROUTES).toEqual(['progress', 'settings']);
    expect(ALL_TAB_ROUTES).toEqual(['index', 'training', 'log', 'plans', 'coach', 'progress', 'settings']);
    expect(new Set(ALL_TAB_ROUTES).size).toBe(7);
  });

  it('keeps six controls at least 44 dp wide on a 320 dp phone', () => {
    expect(320 / (DIRECT_TAB_ROUTES.length + 1)).toBeGreaterThanOrEqual(SW16_TAB_MIN_CELL_WIDTH);
    expect(SW16_TAB_BAR_HEIGHT).toBeGreaterThanOrEqual(82);
  });

  it('never reduces the visible active name below 16 dp', () => {
    expect(SW16_TAB_LABEL_SIZE).toBeGreaterThanOrEqual(16);
  });
});
