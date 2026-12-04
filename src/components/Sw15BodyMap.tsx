import { Image, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { sw15ActiveRegions, type Sw15Region, type Sw15Side } from '../data/sw15Atlas';

const FRAMES = {
  front: require('../../assets/own-exercises/sw15-atlas/atlas-frente.webp'),
  back: require('../../assets/own-exercises/sw15-atlas/atlas-espalda.webp'),
};

type Props = {
  side: Sw15Side;
  selected?: Sw15Region;
  onSelect: (region: Sw15Region) => void;
};

/**
 * The artwork already contains the anatomy. SVG paths are separate controls and use the exact
 * normalised coordinates of each approved 1:2 canvas. The accessible list is the parallel hit surface.
 */
export function Sw15BodyMap({ side, selected, onSelect }: Props) {
  const drawable = sw15ActiveRegions(side).filter((region) => region.path);
  const highlight = selected?.x !== undefined && selected.y !== undefined && selected.path ? selected : undefined;
  return (
    <View
      style={{ alignSelf: 'center', width: '100%', maxWidth: 210, aspectRatio: 1 / 2, borderRadius: 16, overflow: 'hidden', backgroundColor: '#F7F2EC' }}
    >
      <Image
        source={FRAMES[side]}
        resizeMode="contain"
        accessible={false}
        accessibilityIgnoresInvertColors
        style={{ position: 'absolute', width: '100%', height: '100%' }}
      />
      <Svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        width="100%"
        height="100%"
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {drawable.map((region) => (
          <Path
            key={region.id}
            d={region.path}
            fill={region.id === selected?.id ? '#F8DFC0' : '#FFFFFF'}
            fillOpacity={region.id === selected?.id ? 0.54 : 0.01}
            stroke={region.id === selected?.id ? '#552715' : 'transparent'}
            strokeWidth={region.id === selected?.id ? 6 : 1}
            onPress={() => onSelect(region)}
          />
        ))}
        {highlight && (
          <>
            {!drawable.some((region) => region.id === highlight.id) && (
              <Path d={highlight.path} fill="#F8DFC0" fillOpacity={0.54} stroke="#552715" strokeWidth={6} pointerEvents="none" />
            )}
            <Line
              x1={highlight.x}
              y1={highlight.y}
              x2={(highlight.x ?? 500) < 500 ? 155 : 845}
              y2={highlight.y}
              stroke="#522816"
              strokeWidth={4}
              pointerEvents="none"
            />
            <Circle
              cx={highlight.x}
              cy={highlight.y}
              r={12}
              fill="#F8DFC0"
              stroke="#522816"
              strokeWidth={5}
              pointerEvents="none"
            />
          </>
        )}
      </Svg>
    </View>
  );
}
