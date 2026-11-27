import Svg, { Circle, Path } from 'react-native-svg';

import type { SupplementCategory } from '../lib/supplements';
import { decorativeSvgProps } from '../lib/decorativeSvg';

/*
 * The nine category icons of H7 (ChatGPT, 25 November 2026; assets/ui/h7/icons/*.svg, viewBox 64, no text,
 * no brands). Fixed colors of the brand (cream disc, forest, terracotta, green): the disc keeps them
 * readable in light and dark. Decorative: the category name always sits next to it.
 */
const FOREST = '#183E33';
const TERRACOTTA = '#B74426';
const GREEN = '#2E6A4F';
const CREAM = '#F5EFE4';

function Glyph({ category }: { category: SupplementCategory }) {
  switch (category) {
    case 'proteinas':
      return (
        <>
          <Path d="M17 28v8m5-13v18m20-18v18m5-13v8M22 32h20" stroke={FOREST} strokeWidth={4} strokeLinecap="round" fill="none" />
          <Circle cx={32} cy={32} r={5} fill={TERRACOTTA} />
        </>
      );
    case 'aminoacidos':
      return (
        <>
          <Circle cx={20} cy={23} r={5} fill={TERRACOTTA} />
          <Circle cx={44} cy={23} r={5} fill={GREEN} />
          <Circle cx={32} cy={43} r={5} fill={FOREST} />
          <Path d="m24 26 6 12m10-12-6 12M25 23h14" stroke={FOREST} strokeWidth={3} fill="none" />
        </>
      );
    case 'vitaminas':
      return (
        <>
          <Circle cx={32} cy={32} r={9} fill={TERRACOTTA} />
          <Path d="M32 14v7m0 22v7M14 32h7m22 0h7M19 19l5 5m16 16 5 5m0-26-5 5M24 40l-5 5" stroke={FOREST} strokeWidth={3} strokeLinecap="round" fill="none" />
        </>
      );
    case 'minerales':
      return (
        <>
          <Path d="m32 14 15 14-15 22-15-22 15-14Z" fill="#D9C9B7" stroke={FOREST} strokeWidth={3} />
          <Path d="m17 28 15 5 15-5M32 33v17" stroke={TERRACOTTA} strokeWidth={2.5} fill="none" />
        </>
      );
    case 'acidos_grasos':
      return (
        <>
          <Path d="M32 14c7 11 14 18 14 25a14 14 0 1 1-28 0c0-7 7-14 14-25Z" fill={GREEN} stroke={FOREST} strokeWidth={3} />
          <Path d="M25 40c2 4 5 6 9 6" stroke={CREAM} strokeWidth={3} strokeLinecap="round" fill="none" />
        </>
      );
    case 'rendimiento':
      return <Path d="M36 13 19 36h12l-3 15 17-24H33l3-14Z" fill={TERRACOTTA} stroke={FOREST} strokeWidth={3} strokeLinejoin="round" />;
    case 'plantas':
      return (
        <Path
          d="M32 49V30M31 33C20 33 16 25 17 17c9-1 17 4 17 13m-2 8c11 0 16-7 15-16-9-1-16 5-16 14"
          fill="#92D3B0"
          stroke={FOREST}
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case 'probioticos':
      return (
        <>
          <Path d="M26 15h12m-10 0v9l-9 19a5 5 0 0 0 5 7h16a5 5 0 0 0 5-7l-9-19v-9" stroke={FOREST} strokeWidth={3} strokeLinecap="round" fill="none" />
          <Path d="M23 40h18" stroke={TERRACOTTA} strokeWidth={3} />
          <Circle cx={29} cy={35} r={2} fill={GREEN} />
          <Circle cx={36} cy={43} r={2} fill={GREEN} />
        </>
      );
    default:
      return (
        <>
          <Circle cx={23} cy={32} r={4} fill={FOREST} />
          <Circle cx={32} cy={32} r={4} fill={TERRACOTTA} />
          <Circle cx={41} cy={32} r={4} fill={GREEN} />
        </>
      );
  }
}

export function SupplementCategoryIcon({ category, size = 32 }: { category: SupplementCategory; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none" {...decorativeSvgProps}>
      <Circle cx={32} cy={32} r={29} fill={CREAM} />
      <Circle cx={32} cy={32} r={28} stroke={FOREST} strokeWidth={2} />
      <Glyph category={category} />
    </Svg>
  );
}
