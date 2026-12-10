import { useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, G, Line, Path } from 'react-native-svg';

import { SW15_REGIONS, type Sw15Region, type Sw15Side } from '../data/sw15Atlas';
import { BODY_MAP_HEIGHT, BODY_MAP_WIDTH } from '../lib/bodyMap21';

import { currentLocale } from '../i18n';
import { Text } from './typography';
import { type, useColors } from '../theme';
import { ScreenImage } from './ScreenImage';

const FRAMES = {
  front: require('../../assets/own-exercises/body-map-21/frente-21.webp'),
  back: require('../../assets/own-exercises/body-map-21/espalda-21.webp'),
};

type Props = {
  side: Sw15Side;
  selected?: Sw15Region;
  onSelect: (region: Sw15Region) => void;
};

// Every zone is bilateral: its label goes to the left or right gutter and its anchor (x, y) sits on that side of the figure.
const RIGHT = new Set(['biceps', 'oblicuos', 'abdomen', 'cuadriceps', 'soleo', 'deltoide-posterior', 'dorsal', 'lumbar', 'abductores', 'isquiotibiales']);
const ASPECT = BODY_MAP_HEIGHT / BODY_MAP_WIDTH;
const toX = (x: number) => x / 1000 * BODY_MAP_WIDTH;
const toY = (y: number) => y / 1000 * BODY_MAP_HEIGHT;
const MIN_FIGURE_WIDTH = 80;

export function sw15LabelMetrics(width: number, fontScale: number) {
  const cappedScale = Math.min(fontScale, 1.5);
  const rowHeight = Math.max(48, Math.ceil(56 * cappedScale));
  const gutter = Math.max(96, Math.ceil(76 * cappedScale));
  const drawLabels = width >= MIN_FIGURE_WIDTH + gutter * 2;
  const figure = Math.min(240, drawLabels ? Math.max(MIN_FIGURE_WIDTH, width - gutter * 2) : width || 210);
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
 * The artwork (humanoid of 21 zones, 1440x2560) already contains the anatomy. SVG paths are separate controls in the same
 * coordinate system (src/lib/bodyMap21.ts). The accessible label buttons are the parallel hit surface.
 */
export function Sw15BodyMap({ side, selected, onSelect }: Props) {
  const c = useColors();
  const locale = currentLocale();
  const [width, setWidth] = useState(0);
  const { fontScale } = useWindowDimensions();
  const { rowHeight, gutter, drawLabels, figure } = sw15LabelMetrics(width, fontScale);
  const candidates = SW15_REGIONS[side];
  const figureHeight = figure * ASPECT;
  const height = drawLabels ? sw15LabelHeight(candidates, figureHeight, rowHeight) : figureHeight;
  const topFigure = (height - figureHeight) / 2;
  const leftFigure = (width - figure) / 2;
  const labels = drawLabels ? sw15LabelLayout(candidates, height, rowHeight) : [];
  const highlight = selected?.x !== undefined && selected.y !== undefined && selected.path ? selected : undefined;
  return (
    <View onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      style={{ alignSelf: 'center', width: '100%', maxWidth: 500, height }}>
      <View style={{ position: 'absolute', alignSelf: 'center', top: topFigure, width: figure, height: figureHeight, borderRadius: 16, overflow: 'hidden', backgroundColor: '#F7F2EC' }}>
      <ScreenImage resizeMethod="resize"
        source={FRAMES[side]}
        resizeMode="contain"
        accessible={false}
        accessibilityIgnoresInvertColors
        style={{ position: 'absolute', width: '100%', height: '100%' }}
      />
      <Svg
        viewBox={`0 0 ${BODY_MAP_WIDTH} ${BODY_MAP_HEIGHT}`}
        preserveAspectRatio="none"
        width="100%"
        height="100%"
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {candidates.map((region) => (
          <Path
            key={region.id}
            d={region.path}
            fill={region.id === selected?.id ? '#F8DFC0' : '#FFFFFF'}
            fillOpacity={region.id === selected?.id ? 0.54 : 0.01}
            stroke={region.id === selected?.id ? '#552715' : 'transparent'}
            strokeWidth={region.id === selected?.id ? 8 : 1}
            onPress={() => onSelect(region)}
          />
        ))}
        {highlight && (
          <>
            {!drawLabels && <Line
              x1={toX(highlight.x!)}
              y1={toY(highlight.y!)}
              x2={highlight.x! < 500 ? 220 : 1220}
              y2={toY(highlight.y!)}
              stroke="#522816"
              strokeWidth={6}
              pointerEvents="none"
            />}
            <Circle
              cx={toX(highlight.x!)}
              cy={toY(highlight.y!)}
              r={16}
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
          const anchorX = leftFigure + region.x! / 1000 * figure;
          const anchorY = topFigure + region.y! / 1000 * figureHeight;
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
