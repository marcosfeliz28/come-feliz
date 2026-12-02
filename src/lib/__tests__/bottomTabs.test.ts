import {
  ALL_TAB_ROUTES,
  DIRECT_TAB_ROUTES,
  MORE_TAB_ROUTES,
  SW16_TAB_BAR_HEIGHT,
  SW16_TAB_LABEL_SIZE,
  SW16_TAB_MIN_CELL_WIDTH,
  sw16LabelWidth,
  sw16Layout,
} from '../bottomTabs';

describe('SW-16 option 2 bottom navigation', () => {
  it('keeps five direct destinations and puts Progress and Settings under More', () => {
    expect(DIRECT_TAB_ROUTES).toEqual(['index', 'training', 'log', 'plans', 'coach']);
    expect(MORE_TAB_ROUTES).toEqual(['progress', 'settings']);
    expect(ALL_TAB_ROUTES).toEqual(['index', 'training', 'log', 'plans', 'coach', 'progress', 'settings']);
    expect(new Set(ALL_TAB_ROUTES).size).toBe(7);
  });

  it('keeps every control at least 48 dp wide', () => {
    expect(SW16_TAB_MIN_CELL_WIDTH).toBeGreaterThanOrEqual(48);
    expect(SW16_TAB_BAR_HEIGHT).toBeGreaterThanOrEqual(82);
  });

  it('never reduces any visible destination name below 16 dp', () => {
    expect(SW16_TAB_LABEL_SIZE).toBeGreaterThanOrEqual(16);
  });

  it('scrolls the five direct labels but always reserves fixed space for More', () => {
    const labels = ['Macros', 'Ejercicios', 'Registrar', 'Planes', 'Coach'];
    const compact = sw16Layout(labels, 320, 1, 'Más');
    expect(compact.moreWidth).toBe(sw16LabelWidth('Más'));
    expect(compact.directAvailable).toBe(320 - compact.moreWidth);
    expect(compact.scrollDirect).toBe(true);
    expect(compact.directWidths.every((width) => width >= 48)).toBe(true);

    const wide = sw16Layout(labels, 600, 1, 'Más');
    expect(wide.scrollDirect).toBe(false);
  });

  it('grows label cells instead of shrinking or wrapping large text', () => {
    expect(sw16LabelWidth('Registrar', 2)).toBeGreaterThan(sw16LabelWidth('Registrar', 1));
    expect(sw16Layout(['Registrar'], 120, 2, 'Más').scrollDirect).toBe(true);
  });
});
