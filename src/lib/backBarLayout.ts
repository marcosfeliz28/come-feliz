import { BRAND_EM, fitMultiplier } from './headerLayout';

/** Width of a character of the sans label («Atrás», «Back»), in em, with margin. */
const LABEL_EM_PER_CHAR = 0.62;
/** The chevron (22) and its gap (4) before «Atrás». */
const BACK_ICON = 26;
/** Space between «Atrás» and the brand. */
const GAP = 12;
/** A button beside the brand (the favourite heart): 48 and its 4 of gap. */
const RIGHT = 52;
/** The label role's largest phone text multiplier (TYPE_MAX_MULTIPLIER.label). */
const LABEL_MAX_SCALE = 1.5;

export type BackBarInput = {
  /** Window width, dp. */
  width: number;
  /** The phone's own text size (useWindowDimensions().fontScale). */
  fontScale: number;
  /** The brand's size at the app's text size (edType('brand').fontSize). */
  brandSize: number;
  /** The label's size at the app's text size (typeSize('label')). */
  labelSize: number;
  /** The back label as shown («Atrás»). */
  backLabel: string;
  /** A button beside the brand. */
  right: boolean;
  /** «Atrás» on its own row (useStackedHeader): the brand has the whole row. */
  stacked: boolean;
  /** Side margin of the bar. */
  margin?: number;
};

/**
 * The size and the largest phone text multiplier of «COME FELIZ» in the editorial back bar (src/components/edSubScreen.tsx), so
 * the brand stays on one line beside «Atrás» (and a button) at 320 and 360 dp with large text, as EdBrand does on the tabs:
 * the room left on the row, measured with the brand's width per em (BRAND_EM plus 10 %).
 */
export function backBarBrandFit({ width, fontScale, brandSize, labelSize, backLabel, right, stacked, margin = 20 }: BackBarInput): { fontSize: number; maxScale: number; room: number } {
  const scale = Math.min(Math.max(Number.isFinite(fontScale) ? fontScale : 1, 1), LABEL_MAX_SCALE);
  const back = stacked ? 0 : BACK_ICON + backLabel.length * labelSize * LABEL_EM_PER_CHAR * scale + GAP;
  const room = Math.max(0, width - 2 * margin - back - (right ? RIGHT : 0));
  const em = BRAND_EM * 1.1;
  const fontSize = Math.max(1, Math.min(brandSize, Math.floor(room / em)));
  return { fontSize, maxScale: fitMultiplier(fontSize, em, room), room };
}

/** The brand's width per em used above (exported for the test). */
export const BACK_BAR_BRAND_EM = BRAND_EM * 1.1;
