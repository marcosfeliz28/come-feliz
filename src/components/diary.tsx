import { View } from 'react-native';
import Svg, { ClipPath, Defs, Path, Rect } from 'react-native-svg';

import { useSettle, useTween } from '../lib/motion';
import { TANK_H, TANK_W, wavePath } from '../lib/visuals';
import { useColors } from '../theme';

/**
 * Small tank that fills towards the day's water goal. After each change the level glides and the
 * surface sloshes for a moment, then stays still; with reduced motion it just shows the level.
 */
export function WaterTank({ ml, goalMl }: { ml: number; goalMl: number }) {
  const c = useColors();
  const level = useTween(Math.min(ml / Math.max(goalMl, 1), 1), 700);
  const settle = useSettle(ml, 1600);
  const amplitude = 1 + 4 * (1 - settle);
  const y = TANK_H * (1 - level);
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={TANK_W} height={TANK_H}>
        <Defs>
          <ClipPath id="tank">
            <Rect x={0} y={0} width={TANK_W} height={TANK_H} rx={10} />
          </ClipPath>
        </Defs>
        <Rect x={0} y={0} width={TANK_W} height={TANK_H} rx={10} fill={c.track} />
        {level > 0.005 && <Path d={wavePath(y, amplitude, settle * Math.PI * 6)} fill={c.water} clipPath="url(#tank)" />}
        <Rect x={1} y={1} width={TANK_W - 2} height={TANK_H - 2} rx={9} fill="none" stroke={c.water} strokeWidth={2} />
      </Svg>
    </View>
  );
}
