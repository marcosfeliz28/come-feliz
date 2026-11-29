import { BALANCE_LABEL_MIN_SIZE, fitLabelSize, HOY_HERO_STACKED_PHOTO_HEIGHT, shouldStackHoyHero, shouldStackBalance, shouldStackHoyCards, shouldStackMeals, waterScaleMarks, waterScalePlan, waterScaleRowHeight, shouldStackQuickTiles } from '../hoyLayout';

describe('shouldStackHoyCards', () => {
  it('stacks below 375 wide', () => {
    expect(shouldStackHoyCards(320, 1)).toBe(true);
    expect(shouldStackHoyCards(374, 1)).toBe(true);
  });
  it('keeps two columns from 375 wide at a normal font scale', () => {
    expect(shouldStackHoyCards(375, 1)).toBe(false);
    expect(shouldStackHoyCards(390, 1)).toBe(false);
    expect(shouldStackHoyCards(390, 1.15)).toBe(false);
  });
  it('stacks when the font scale is above 1.15', () => {
    expect(shouldStackHoyCards(390, 1.16)).toBe(true);
    expect(shouldStackHoyCards(430, 1.3)).toBe(true);
  });
  it('ignores bad numbers', () => {
    expect(shouldStackHoyCards(NaN, NaN)).toBe(false);
  });
});

describe('waterScaleMarks', () => {
  it('is 0, half of the real goal, the goal', () => {
    expect(waterScaleMarks(2300)).toEqual([0, 1150, 2300]);
    expect(waterScaleMarks(2000)).toEqual([0, 1000, 2000]);
    expect(waterScaleMarks(3100)).toEqual([0, 1550, 3100]);
  });
  it('never breaks on a missing goal', () => {
    expect(waterScaleMarks(NaN)).toEqual([0, 0, 0]);
    expect(waterScaleMarks(-5)).toEqual([0, 0, 0]);
  });
});

describe('waterScalePlan', () => {
  it('shows nothing before the labels are measured', () => {
    expect(waterScalePlan(0, [0, 0, 0]).ready).toBe(false);
    expect(waterScalePlan(125, [10, 0, 44]).showHalf).toBe(false);
  });
  it('drops the half label in the crowded 320 column (0, 1,150, 2,300 in 125 dp)', () => {
    expect(waterScalePlan(125, [10, 44, 44]).showHalf).toBe(false);
  });
  it('keeps it, centered, where it keeps its gap from both ends (390)', () => {
    const p = waterScalePlan(209, [10, 44, 44]);
    expect(p.showHalf).toBe(true);
    expect(p.halfLeft).toBe(209 / 2 - 22);
  });
});

describe('fitLabelSize', () => {
  it('keeps the size when the word fits or is unmeasured', () => {
    expect(fitLabelSize({ natural: 100, available: 102, size: 16 })).toBe(16);
    expect(fitLabelSize({ natural: 0, available: 90, size: 16 })).toBe(16);
  });
  it('shrinks slightly so «Carbohidratos» (104) fits a 100 column', () => {
    const s = fitLabelSize({ natural: 104, available: 100, size: 16 });
    expect(s).toBe(15);
    expect(s).toBeGreaterThanOrEqual(BALANCE_LABEL_MIN_SIZE);
  });
  it('never goes under the floor', () => {
    expect(fitLabelSize({ natural: 300, available: 100, size: 16 })).toBe(BALANCE_LABEL_MIN_SIZE);
  });
});

describe('shouldStackBalance', () => {
  it('goes one column only with enlarged text', () => {
    expect(shouldStackBalance(1, 1)).toBe(false);
    expect(shouldStackBalance(1, 1.15)).toBe(false);
    expect(shouldStackBalance(1, 1.3)).toBe(true);
    expect(shouldStackBalance(1.3, 1)).toBe(true);
  });
});

describe('shouldStackMeals', () => {
  it('stacks below 375 dp (320) so «Desayuno» and «Almuerzo» stay whole', () => {
    expect(shouldStackMeals(320, 1, 1)).toBe(true);
    expect(shouldStackMeals(360, 1, 1)).toBe(true);
  });
  it('keeps three tiles at 390 with normal text', () => {
    expect(shouldStackMeals(390, 1, 1)).toBe(false);
    expect(shouldStackMeals(390, 1.15, 1)).toBe(false);
  });
  it('stacks at 390 with enlarged text', () => {
    expect(shouldStackMeals(390, 1.3, 1)).toBe(true);
    expect(shouldStackMeals(390, 1, 1.3)).toBe(true);
  });
  it('tolerates bad numbers', () => {
    expect(shouldStackMeals(NaN, NaN, NaN)).toBe(false);
  });
});

describe('water scale row at font scale 1, 1.3 and 2.0', () => {
  it('is as tall as one enlarged line so the button below never covers the numbers', () => {
    expect(waterScaleRowHeight(22, 1)).toBe(22);
    expect(waterScaleRowHeight(22, 1.3)).toBe(29);
    expect(waterScaleRowHeight(22, 2)).toBe(44);
  });
  it('never shrinks below one line, and ignores bad numbers', () => {
    expect(waterScaleRowHeight(22, 0.8)).toBe(22);
    expect(waterScaleRowHeight(NaN, NaN)).toBe(22);
  });
  it('hides the half label when enlarged numbers leave no gap', () => {
    // 320 card beside nothing: track 250 wide, numbers 2.0 x wider.
    expect(waterScalePlan(250, [20, 60, 60]).showHalf).toBe(true);
    expect(waterScalePlan(250, [40, 120, 120]).showHalf).toBe(false);
  });
});

describe('shouldStackQuickTiles', () => {
  it('stacks the scan / photo / voice tiles only with enlarged system text', () => {
    expect(shouldStackQuickTiles(1)).toBe(false);
    expect(shouldStackQuickTiles(1.15)).toBe(false);
    expect(shouldStackQuickTiles(1.3)).toBe(true);
    expect(shouldStackQuickTiles(2)).toBe(true);
    expect(shouldStackQuickTiles(NaN)).toBe(false);
  });
});

describe('shouldStackHoyHero', () => {
  it('keeps the text over the photo at normal and slightly enlarged text', () => {
    expect(shouldStackHoyHero(1)).toBe(false);
    expect(shouldStackHoyHero(1.15)).toBe(false);
  });
  it('puts the photo under the text with enlarged system text (2.0 on Android)', () => {
    expect(shouldStackHoyHero(1.3)).toBe(true);
    expect(shouldStackHoyHero(2)).toBe(true);
  });
  it('treats bad numbers as 1 and keeps a positive photo height', () => {
    expect(shouldStackHoyHero(NaN)).toBe(false);
    expect(HOY_HERO_STACKED_PHOTO_HEIGHT).toBeGreaterThan(0);
  });
});
