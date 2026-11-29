import type { TextStyle, ViewStyle } from 'react-native';

/*
 * Layout props of an exercise tile in the zone detail (zoneDetailEditorial.tsx) that keep a long name inside its card.
 * A flex item cannot shrink below its content's width unless minWidth is 0, so a word like «semisentadilla» pushed the
 * tile (and the page, at 320) wider than the screen. The tile and its text may shrink. The name wraps only between words;
 * a long single word is never broken or hyphenated by the platform (`hyphens` / `overflowWrap` broke «mancuernas» without a
 * hyphen on Android, 29 Nov 2026): the screen shrinks that word's font to fit instead (WordFitText, lib/textFit.ts).
 */
export const ZONE_TILE_BOX: ViewStyle = { minWidth: 0, maxWidth: '100%' };

/** The name takes the rest of the tile's row and may shrink with it. */
export const ZONE_TILE_TEXT: TextStyle = {
  flex: 1,
  flexShrink: 1,
  minWidth: 0,
};

/** Width of a lowercase letter in em used to fit the longest word of a tile name: wide letters («m», «n») make «mancuernas» need more than the body average. */
export const ZONE_TILE_LETTER_EM = 0.6;
