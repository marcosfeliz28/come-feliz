import { shouldStackHoyCards, waterScaleMarks } from '../hoyLayout';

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
