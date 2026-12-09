import {
  ALL_TAB_ROUTES,
  DIRECT_TAB_ROUTES,
  MORE_TAB_ROUTES,
  SW16_TAB_BAR_HEIGHT,
  SW16_TAB_LABEL_SIZE,
  SW16_TAB_MIN_CELL_WIDTH,
  TAB_ICON_ONLY_SCALE,
  TAB_LABEL_MAX_MULTIPLIER,
  TAB_LABEL_MIN_DRAWN,
  fitBottomBar,
  tabLabelEm,
  activeGlobalTab,
  globalTabDestination,
  showsGlobalTabBar,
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

  it('prefers 16 dp names at Normal where they fit', () => {
    expect(SW16_TAB_LABEL_SIZE).toBe(16);
  });

  it('mounts the global control only on Home and hubs without local contextual controls', () => {
    expect(showsGlobalTabBar('/')).toBe(true);
    expect(showsGlobalTabBar('/training')).toBe(true);
    // Tu día and Macros keep the bar (UI audit A3, A4): Macros lights its tab, Tu día none, as Inicio.
    expect(showsGlobalTabBar('/macros')).toBe(true);
    expect(showsGlobalTabBar('/today')).toBe(true);
    expect(activeGlobalTab('/macros')).toBe('index');
    expect(activeGlobalTab('/today')).toBeNull();
    expect(showsGlobalTabBar('/routines')).toBe(false);
    expect(activeGlobalTab('/')).toBeNull();
    expect(activeGlobalTab('/log')).toBe('log');
  });

  it('opens guest Macros directly but guards every personal destination', () => {
    expect(globalTabDestination('index', false)).toBe('/macros');
    expect(globalTabDestination('log', false)).toEqual({
      pathname: '/onboarding',
      params: { returnTo: '/log' },
    });
    expect(globalTabDestination('plans', false)).toEqual({
      pathname: '/onboarding',
      params: { returnTo: '/plans' },
    });
    expect(globalTabDestination('plans', true)).toBe('/plans');
  });
});

describe('QA 52: all five destinations and «Más» fit without scrolling', () => {
  const es = ['Macros', 'Ejercicios', 'Registrar', 'Planes', 'Coach', 'Más'];
  const en = ['Macros', 'Exercises', 'Log', 'Plans', 'Coach', 'More'];

  it('measures names in bold IBM Plex Sans («Ejercicios» about 4.5 em)', () => {
    expect(tabLabelEm('Ejercicios')).toBeCloseTo(4.53, 1);
    expect(tabLabelEm('Más')).toBeLessThan(tabLabelEm('Coach'));
    expect(tabLabelEm('Ωμέγα')).toBeGreaterThan(0);
  });

  it.each([320, 340, 360, 390, 412])('at %i dp and Normal the longest name fits its equal cell, with a visible name', (width) => {
    for (const labels of [es, en]) {
      const fit = fitBottomBar(labels, width, 1, 16);
      expect(fit.iconOnly).toBe(false);
      expect(fit.cellWidth * labels.length).toBeLessThanOrEqual(width);
      expect(fit.cellWidth).toBeGreaterThanOrEqual(SW16_TAB_MIN_CELL_WIDTH);
      const longest = Math.max(...labels.map(tabLabelEm));
      expect(longest * fit.labelSize).toBeLessThanOrEqual(fit.cellWidth - 2);
      expect(fit.drawnSize).toBeGreaterThanOrEqual(TAB_LABEL_MIN_DRAWN);
    }
  });

  it('keeps 16 dp where it fits, and never grows past the preference', () => {
    expect(fitBottomBar(es, 900, 1, 16).labelSize).toBe(16);
    expect(fitBottomBar(es, 900, 1, 21).labelSize).toBe(21);
    expect(fitBottomBar(es, 360, 1, 21).labelSize).toBe(fitBottomBar(es, 360, 1, 16).labelSize);
  });

  it('with larger phone text the size is divided by the capped scale, so the drawn name still fits', () => {
    for (const scale of [1.15, 1.3]) {
      const fit = fitBottomBar(es, 360, scale, 16);
      expect(fit.iconOnly).toBe(false);
      const drawn = fit.labelSize * Math.min(scale, TAB_LABEL_MAX_MULTIPLIER);
      expect(Math.max(...es.map(tabLabelEm)) * drawn).toBeLessThanOrEqual(fit.cellWidth - 2);
    }
  });

  it('at very large text (Muy grande) shows pictures only, at any width', () => {
    expect(fitBottomBar(es, 360, TAB_ICON_ONLY_SCALE, 16).iconOnly).toBe(true);
    expect(fitBottomBar(es, 360, 2, 21).iconOnly).toBe(true);
    expect(fitBottomBar(es, 900, 2, 16).iconOnly).toBe(true);
    // A screen too narrow for a readable name falls back to pictures too.
    expect(fitBottomBar(es, 200, 1, 16).iconOnly).toBe(true);
  });
});
