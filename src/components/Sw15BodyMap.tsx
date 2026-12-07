import { useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, G, Line, Path } from 'react-native-svg';

import { sw15ActiveRegions, sw15Region, type Sw15Region, type Sw15Side } from '../data/sw15Atlas';

import { currentLocale } from '../i18n';
import { Text } from './typography';
import { type, useColors } from '../theme';
import { ScreenImage } from './ScreenImage';

const FRAMES = {
  front: require('../../assets/own-exercises/sw15-atlas/atlas-frente.webp'),
  back: require('../../assets/own-exercises/sw15-atlas/atlas-espalda.webp'),
};

type Props = {
  side: Sw15Side;
  selected?: Sw15Region;
  onSelect: (region: Sw15Region) => void;
};

// These are bilateral shapes in the approved atlas; use the nearer side of the actual shape.
const RIGHT = new Set(['biceps', 'abdomen', 'cuadriceps', 'deltoide-posterior', 'dorsal', 'abductores', 'isquiotibiales']);
const MIN_FIGURE_WIDTH = 80;

export function sw15LabelMetrics(width: number, fontScale: number) {
  const cappedScale = Math.min(fontScale, 1.5);
  const rowHeight = Math.max(48, Math.ceil(56 * cappedScale));
  const gutter = Math.max(96, Math.ceil(76 * cappedScale));
  const drawLabels = width >= MIN_FIGURE_WIDTH + gutter * 2;
  const figure = Math.min(210, drawLabels ? Math.max(MIN_FIGURE_WIDTH, width - gutter * 2) : width || 210);
  return { rowHeight, gutter, drawLabels, figure };
}

export function sw15LabelHeight(regions: readonly Sw15Region[], figureHeight: number, rowHeight: number): number {
  let left = 0;
  let right = 0;
  for (const region of regions) {
    if (region.x === undefined || region.y === undefined) continue;
    if (RIGHT.has(region.id)) right++;
    else left++;
  }
  return Math.max(figureHeight, rowHeight * Math.max(5, left, right));
}

export function sw15LabelLayout(regions: readonly Sw15Region[], height: number, rowHeight: number) {
  return [false, true].flatMap((right) => {
    const labels = regions.filter((r) => r.x !== undefined && r.y !== undefined && RIGHT.has(r.id) === right)
      .sort((a, b) => a.y! - b.y!);
    let nextTop = 0;
    return labels.map((region, index) => {
      const desiredY = region.y! / 1000 * height;
      const top = Math.max(nextTop, Math.min(desiredY - rowHeight / 2, height - (labels.length - index) * rowHeight));
      nextTop = top + rowHeight;
      return { region, right, top };
    });
  });
}

/**
 * The artwork already contains the anatomy. SVG paths are separate controls and use the exact
 * normalised coordinates of each approved 1:2 canvas. The accessible list is the parallel hit surface.
 */
export function Sw15BodyMap({ side, selected, onSelect }: Props) {
  const c = useColors();
  const locale = currentLocale();
  const [width, setWidth] = useState(0);
  const { fontScale } = useWindowDimensions();
  const { rowHeight, gutter, drawLabels, figure } = sw15LabelMetrics(width, fontScale);
  const drawable = sw15ActiveRegions(side).filter((region) => region.path);
  const soleus = side === 'back' ? sw15Region('back', 'soleo') : undefined;
  const candidates = soleus ? [...drawable, soleus] : drawable;
  const height = drawLabels ? sw15LabelHeight(candidates, figure * 2, rowHeight) : figure * 2;
  const topFigure = (height - figure * 2) / 2;
  const leftFigure = (width - figure) / 2;
  const labels = drawLabels ? sw15LabelLayout(candidates, height, rowHeight) : [];
  const highlight = selected?.x !== undefined && selected.y !== undefined && selected.path ? selected : undefined;
  return (
    <View onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      style={{ alignSelf: 'center', width: '100%', maxWidth: 500, height }}>
      <View style={{ position: 'absolute', alignSelf: 'center', top: topFigure, width: figure, height: figure * 2, borderRadius: 16, overflow: 'hidden', backgroundColor: '#F7F2EC' }}>
      <ScreenImage resizeMethod="resize"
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
            {!drawLabels && <Line
              x1={highlight.x}
              y1={highlight.y}
              x2={(highlight.x ?? 500) < 500 ? 155 : 845}
              y2={highlight.y}
              stroke="#522816"
              strokeWidth={4}
              pointerEvents="none"
            />}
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
      {drawLabels && <Svg width={width} height={height} style={{ position: 'absolute' }} pointerEvents="none"
        accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {labels.map(({ region, right, top }) => {
          const x = region.x!;
          const anchorX = leftFigure + (right && region.id !== 'abdomen' ? (side === 'front' ? 995 : 962) - x : x) / 1000 * figure;
          const anchorY = topFigure + region.y! / 1000 * figure * 2;
          return <G key={region.id} opacity={0.76}>
            <Line x1={right ? width - gutter : gutter} y1={top + rowHeight / 2}
              x2={anchorX} y2={anchorY} stroke={c.text} strokeWidth={1.25} />
            <Circle cx={anchorX} cy={anchorY} r={2} fill={c.text} />
          </G>;
        })}
      </Svg>}
      {labels.map(({ region, right, top }) => (
        <Pressable key={region.id} accessibilityRole="button" accessibilityLabel={region[locale]}
          accessibilityState={{ selected: region.id === selected?.id }} onPress={() => onSelect(region)}
          style={{ position: 'absolute', top, ...(right ? { right: 0 } : { left: 0 }),
            width: gutter, height: rowHeight, justifyContent: 'center', paddingHorizontal: 3 }}>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            android_hyphenationFrequency="none"
            style={{ fontSize: type.label.fontSize, fontWeight: '600', color: c.text, textDecorationLine: region.id === selected?.id ? 'underline' : 'none', textAlign: right ? 'left' : 'right' }}
          >
            {region[locale]}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
