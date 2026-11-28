import type { TextStyle, ViewStyle } from 'react-native';

/*
 * Layout props of an exercise tile in the zone detail (zoneDetailEditorial.tsx) that keep a long name inside its card.
 * A flex item cannot shrink below its content's width unless minWidth is 0, so a word like «semisentadilla» pushed the
 * tile (and the page, at 320) wider than the screen. The tile and its text may shrink; the text wraps, hyphenating on
 * web where the browser has the language's rules, and breaking inside the word only when nothing else fits.
 */
export const ZONE_TILE_BOX: ViewStyle = { minWidth: 0, maxWidth: '100%' };

/** Web-only text properties react-native-web passes through to CSS; react-native's own types do not list them. */
export const ZONE_TILE_TEXT: TextStyle = {
  flex: 1,
  flexShrink: 1,
  minWidth: 0,
  ...({ hyphens: 'auto', overflowWrap: 'anywhere' } as TextStyle),
};
