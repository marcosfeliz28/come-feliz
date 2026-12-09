import { BACK_BAR_BRAND_EM, backBarBrandFit } from '../backBarLayout';
import { shouldStackHeader } from '../headerLayout';

/*
 * The editorial back bar of the food and progress sub-screens: «‹ Atrás», then «COME FELIZ» (and on the food detail the
 * favourite heart) on one row. On the owner's ZTE (360 dp) and the narrowest phones (320 dp), at the phone's normal and large
 * text, the brand as drawn (its size × the phone's multiplier, capped) must fit the room left beside «Atrás» and the heart.
 */
const BRAND = 25;
const LABEL = 13;
const MARGIN = 20;
const BACK_ICON = 26;
const GAP = 12;

describe('back bar brand fit', () => {
  for (const width of [320, 360, 390]) {
    for (const fontScale of [1, 1.3, 1.5, 2]) {
      for (const right of [false, true]) {
        it(`${width} dp, text ×${fontScale}, ${right ? 'with' : 'without'} a button: the brand stays on its row`, () => {
          const stacked = shouldStackHeader(width, fontScale);
          const fit = backBarBrandFit({ width, fontScale, brandSize: BRAND, labelSize: LABEL, backLabel: 'Atrás', right, stacked });
          const drawn = fit.fontSize * Math.min(fontScale, fit.maxScale) * BACK_BAR_BRAND_EM;
          const labelScale = Math.min(fontScale, 1.5);
          const back = stacked ? 0 : BACK_ICON + 'Atrás'.length * LABEL * 0.62 * labelScale + GAP;
          expect(drawn + back + (right ? 52 : 0)).toBeLessThanOrEqual(width - 2 * MARGIN + 0.5);
          // Never shrunk past what a phone reads as the brand.
          expect(fit.fontSize).toBeGreaterThanOrEqual(16);
          expect(fit.maxScale).toBeGreaterThanOrEqual(1);
        });
      }
    }
  }

  it('keeps the normal brand size where it fits', () => {
    expect(backBarBrandFit({ width: 390, fontScale: 1, brandSize: BRAND, labelSize: LABEL, backLabel: 'Atrás', right: false, stacked: false }).fontSize).toBe(BRAND);
  });
});
