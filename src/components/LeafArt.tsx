import Svg, { Path } from 'react-native-svg';

/**
 * A sprig of leaves drawn in lines, the decoration of the boards' streak card and share card. Made
 * for this app; hidden from screen readers.
 */
export function LeafArt({ width, height, color, strokeWidth = 2 }: { width: number; height: number; color: string; strokeWidth?: number }) {
  return (
    <Svg width={width} height={height} viewBox="208 246 96 144" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path d="M232 250c40 20 64 70 52 132M244 300c18-8 30-24 34-44M252 342c-20-2-36-12-46-30M262 380c20-10 32-28 34-50" stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" />
      <Path d="M278 256c-22 6-34 26-30 48 22-6 34-26 30-48zM296 318c-22 4-36 22-34 44 22-4 36-22 34-44zM214 316c20 4 34 20 34 40-20-4-34-20-34-40z" stroke={color} strokeWidth={strokeWidth} fill="none" />
    </Svg>
  );
}
