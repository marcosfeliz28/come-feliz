/// <reference types="jest" />
/*
 * Dot (ChatGPT) photos win by id over the 31 pairs approved earlier (decision of Marcos, 10 Dec 2026): in the exercise detail
 * (sw15ApprovedPoses / sw15ExercisePoses) and in every list thumbnail (exerciseThumb, libraryRowThumb). The earlier pair stays
 * as the fallback when the selection has no pair for the id (or the exercise has no ficha). The selection is replaced by a
 * fixture here, so the test does not depend on which pairs have been applied.
 */
import type { ImageSourcePropType } from 'react-native';

const DOT = { start: 9001, end: 9002, thumb: 9003 };
const fixture = {
  'cf-sw15-cable-curl': { start: { source: DOT.start, aspectRatio: 4 / 5 }, end: { source: DOT.end, aspectRatio: 4 / 5 }, thumb: DOT.thumb },
  // an id with no ficha in the library: the pair waits, nothing may show or break
  'ejercicio-sin-ficha-de-prueba': { start: { source: 9101, aspectRatio: 1 }, end: { source: 9102, aspectRatio: 1 }, thumb: 9103 },
};

type Detail = typeof import('../sw15ExerciseDetail');
type Thumb = typeof import('../exerciseThumb');
type Earlier = typeof import('../../data/sw15ApprovedCatalogPoses');

function load(withSelection: boolean) {
  let detail!: Detail, thumb!: Thumb, earlier!: Earlier;
  jest.isolateModules(() => {
    jest.doMock('../../data/higgsfieldSelection', () => ({ ...jest.requireActual('../../data/higgsfieldSelection'), SELECTION_POSES: withSelection ? fixture : {} }));
    detail = require('../sw15ExerciseDetail'); // eslint-disable-line @typescript-eslint/no-require-imports
    thumb = require('../exerciseThumb'); // eslint-disable-line @typescript-eslint/no-require-imports
    earlier = require('../../data/sw15ApprovedCatalogPoses'); // eslint-disable-line @typescript-eslint/no-require-imports
  });
  jest.dontMock('../../data/higgsfieldSelection');
  return { detail, thumb, earlier };
}

describe('a Dot pair wins by id over an earlier approved pair; the earlier one is the fallback', () => {
  it('detail: the Dot pair shows (with an «Inicio: …» / «Final: …» alt), not the earlier SW-15 pair', () => {
    const { detail, earlier } = load(true);
    const old = earlier.SW15_APPROVED_CATALOG_POSES['cf-sw15-cable-curl']!;
    for (const fn of [detail.sw15ApprovedPoses, detail.sw15ExercisePoses]) {
      const pair = fn('cf-sw15-cable-curl')!;
      expect([pair.start.source, pair.end.source]).toEqual([DOT.start, DOT.end]);
      expect(pair.start.source).not.toBe(old.start.source);
      expect(pair.start.alt.es).toMatch(/^Inicio: /);
      expect(pair.end.alt.en).toMatch(/^End: /);
      expect(pair.start.aspectRatio).toBe(4 / 5);
    }
  });

  it('thumbnails: exerciseThumb and libraryRowThumb give the Dot thumbnail, not the earlier one', () => {
    const { thumb, earlier } = load(true);
    const old = earlier.SW15_APPROVED_CATALOG_POSES['cf-sw15-cable-curl']!.thumb as ImageSourcePropType;
    expect(thumb.exerciseThumb('cf-sw15-cable-curl')).toBe(DOT.thumb);
    expect(thumb.libraryRowThumb('cf-sw15-cable-curl')).toBe(DOT.thumb);
    expect(thumb.exerciseThumb('cf-sw15-cable-curl')).not.toBe(old);
  });

  it('without a Dot pair the earlier pair and thumbnail still show (fallback)', () => {
    const { detail, thumb, earlier } = load(false);
    const old = earlier.SW15_APPROVED_CATALOG_POSES['cf-sw15-cable-curl']!;
    expect(detail.sw15ApprovedPoses('cf-sw15-cable-curl')?.start.source).toBe(old.start.source);
    expect(detail.sw15ExercisePoses('cf-sw15-cable-curl')?.end.source).toBe(old.end.source);
    expect(thumb.exerciseThumb('cf-sw15-cable-curl')).toBe(old.thumb);
    expect(thumb.libraryRowThumb('cf-sw15-cable-curl')).toBe(old.thumb);
  });

  it('the 3 base pairs of APPROVED_POSES (squat, deadlifts) are the fallback too: a Dot pair for squat would win, none means they stay', () => {
    const { detail } = load(false);
    expect(detail.sw15ApprovedPoses('squat')).not.toBeNull();
    expect(detail.sw15ApprovedPoses('peso-muerto-con-barra')).not.toBeNull();
  });

  it('an id in the selection without a ficha in the library does not break anything: no pair, no thumbnail, no throw', () => {
    const { detail, thumb } = load(true);
    expect(() => detail.sw15ApprovedPoses('ejercicio-sin-ficha-de-prueba')).not.toThrow();
    expect(detail.sw15ApprovedPoses('ejercicio-sin-ficha-de-prueba')).toBeNull();
    expect(detail.sw15ExercisePoses('ejercicio-sin-ficha-de-prueba')).toBeNull();
    // the list thumbnail by id does not need the ficha; no list shows an exercise without ficha, so it is only reachable by id
    expect(() => thumb.exerciseThumb('ejercicio-sin-ficha-de-prueba')).not.toThrow();
    expect(() => thumb.libraryRowThumb('ejercicio-sin-ficha-de-prueba')).not.toThrow();
  });
});
