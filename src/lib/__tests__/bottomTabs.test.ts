import { B7_TAB_BAR_HEIGHT, B7_TAB_MIN_CELL_WIDTH, B7_TAB_ROUTES, b7TabLabel } from '../bottomTabs';

describe('SW-16 B7 bottom navigation', () => {
  it('keeps the seven approved destinations in their approved order', () => {
    expect(B7_TAB_ROUTES).toEqual(['index', 'progress', 'training', 'log', 'plans', 'coach', 'settings']);
    expect(new Set(B7_TAB_ROUTES).size).toBe(7);
  });

  it('keeps every cell at least 44 dp wide on a 320 dp phone', () => {
    expect(320 / B7_TAB_ROUTES.length).toBeGreaterThanOrEqual(B7_TAB_MIN_CELL_WIDTH);
    expect(B7_TAB_BAR_HEIGHT).toBeGreaterThanOrEqual(72);
  });

  it('uses the compact Spanish labels approved for the crowded bar', () => {
    expect(B7_TAB_ROUTES.map((route) => b7TabLabel(route, 'es-DO'))).toEqual([
      'Macros',
      'Progre.',
      'Entrena',
      'Añadir',
      'Planes',
      'Coach',
      'Ajustes',
    ]);
  });

  it('provides compact English labels without changing route identity', () => {
    expect(B7_TAB_ROUTES.map((route) => b7TabLabel(route, 'en-US'))).toEqual([
      'Macros',
      'Progr.',
      'Train',
      'Add',
      'Plans',
      'Coach',
      'Settings',
    ]);
  });
});
