import { useCallback, useEffect, useState } from 'react';
import { Animated, Image, Pressable, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, G, Line, Path } from 'react-native-svg';

import { SW15_REGIONS, type Sw15Region, type Sw15Side } from '../data/sw15Atlas';
import { BODY_MAP_HEIGHT, BODY_MAP_WIDTH, BODY_ZONES } from '../lib/bodyMap21';
import { BODY_MAP_HIGHLIGHTS } from '../data/bodyMapHighlights';
import { useReducedMotion } from '../lib/motion';

import { currentLocale } from '../i18n';
import { Text } from './typography';
import { WordFitText } from './ui';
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
const ZONE_BY_REGION: Readonly<Record<string, string>> = Object.fromEntries(BODY_ZONES.map((z) => [z.regionId, z.id]));
const FADE_MS = 180;
const ASPECT = BODY_MAP_HEIGHT / BODY_MAP_WIDTH;
const MIN_FIGURE_WIDTH = 80;
/** The map labels wrap to two lines and shrink at most to this share of their size (QA 65: they shrank to tiny text). */
export const SW15_LABEL_MIN_SCALE = 0.85;

/** The name drawn beside the figure, without the explanatory text in brackets; screen readers still get the full name. */
export function sw15ShortLabel(name: string): string {
  return name.replace(/\s*\([^)]*\)/g, '').trim() || name;
}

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

/** One pre-rendered highlight (same body, zone glowing) that fades in while `active` and fades out, then asks to be unmounted. */
function HighlightLayer({ zone, active, fadeMs, onGone }: { zone: string; active: boolean; fadeMs: number; onGone: (zone: string) => void }) {
  const [opacity] = useState(() => new Animated.Value(fadeMs === 0 && active ? 1 : 0));
  useEffect(() => {
    const anim = Animated.timing(opacity, { toValue: active ? 1 : 0, duration: fadeMs, useNativeDriver: true });
    anim.start(({ finished }) => { if (finished && !active) onGone(zone); });
    return () => anim.stop();
  }, [active, fadeMs, opacity, onGone, zone]);
  return <View pointerEvents="none" style={{ position: 'absolute', width: '100%', height: '100%' }}><Animated.Image testID={`sw15-highlight-${zone}`} source={BODY_MAP_HIGHLIGHTS[zone]} resizeMode="contain"
    resizeMethod="resize" accessible={false} accessibilityIgnoresInvertColors
    style={{ position: 'absolute', width: '100%', height: '100%', opacity }} /></View>;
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
  const reduced = useReducedMotion();
  const fadeMs = reduced ? 0 : FADE_MS;
  const [preview, setPreview] = useState<string | undefined>();
  const lit = preview ?? selected?.id;
  const zoneOn = (regionId?: string) => {
    const zone = regionId ? ZONE_BY_REGION[regionId] : undefined;
    return zone && BODY_ZONES.some((z) => z.id === zone && z.side === side) ? zone : undefined;
  };
  const litZone = zoneOn(lit);
  const [layers, setLayers] = useState<string[]>([]);
  const [seenZone, setSeenZone] = useState<string | undefined>();
  if (litZone !== seenZone) {
    setSeenZone(litZone);
    if (litZone && !layers.includes(litZone)) setLayers([...layers, litZone]);
  }
  const sideZones = BODY_ZONES.filter((z) => z.side === side).map((z) => z.id).join();
  useEffect(() => {
    // Warm the cache for this side so the first press does not flash.
    for (const zone of sideZones.split(',')) {
      try {
        const uri = Image.resolveAssetSource(BODY_MAP_HIGHLIGHTS[zone])?.uri;
        if (uri) void Promise.resolve(Image.prefetch(uri)).catch(() => undefined);
      } catch { /* prefetch is only an optimisation */ }
    }
  }, [sideZones]);
  const gone = useCallback((zone: string) => setLayers((l) => l.filter((z) => z !== zone)), []);
  const hover = (id: string | undefined) => ({
    onPressIn: () => id && setPreview(id),
    onPressOut: () => setPreview(undefined),
  });
  return (
    <View onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      style={{ alignSelf: 'center', width: '100%', maxWidth: 500 }}>
    <View style={{ width: '100%', height }}>
      <View style={{ position: 'absolute', alignSelf: 'center', top: topFigure, width: figure, height: figureHeight, borderRadius: 16, overflow: 'hidden', backgroundColor: '#F7F2EC' }}>
      <ScreenImage resizeMethod="resize"
        source={FRAMES[side]}
        resizeMode="contain"
        accessible={false}
        accessibilityIgnoresInvertColors
        style={{ position: 'absolute', width: '100%', height: '100%' }}
      />
      {layers.filter((zone) => zoneOn(BODY_ZONES.find((z) => z.id === zone)?.regionId)).map((zone) => <HighlightLayer key={zone} zone={zone} active={zone === litZone} fadeMs={fadeMs} onGone={gone} />)}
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
            fill="#FFFFFF"
            fillOpacity={0.01}
            stroke="transparent"
            {...hover(region.id)}
            {...({ onMouseEnter: () => setPreview(region.id), onMouseLeave: () => setPreview(undefined) } as object)}
            onPress={() => onSelect(region)}
          />
        ))}
      </Svg>
      </View>
      {drawLabels && <Svg width={width} height={height} style={{ position: 'absolute' }} pointerEvents="none"
        accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {labels.map(({ region, right, top }) => {
          const anchorX = leftFigure + region.x! / 1000 * figure;
          const anchorY = topFigure + region.y! / 1000 * figureHeight;
          return <G key={region.id} opacity={0.9}>
            {/* The figure box is always light (#F7F2EC): a halo in the page background colour keeps the line visible on it in dark. */}
            <Line x1={right ? width - gutter : gutter} y1={top + rowHeight / 2}
              x2={anchorX} y2={anchorY} stroke={c.background} strokeWidth={3.25} />
            <Line x1={right ? width - gutter : gutter} y1={top + rowHeight / 2}
              x2={anchorX} y2={anchorY} stroke={c.text} strokeWidth={1.25} />
            <Circle cx={anchorX} cy={anchorY} r={3} fill={c.background} />
            <Circle cx={anchorX} cy={anchorY} r={2} fill={c.text} />
          </G>;
        })}
      </Svg>}
      {labels.map(({ region, right, top }) => (
        <Pressable key={region.id} accessibilityRole="button" accessibilityLabel={region[locale]}
          accessibilityState={{ selected: region.id === selected?.id }} onPress={() => onSelect(region)}
          {...hover(region.id)} onHoverIn={() => setPreview(region.id)} onHoverOut={() => setPreview(undefined)}
          style={{ position: 'absolute', top, ...(right ? { right: 0 } : { left: 0 }),
            width: gutter, height: rowHeight, justifyContent: 'center', paddingHorizontal: 3 }}>
          {/* WordFitText: «Isquiotibiales» is one word, so it shrinks to the gutter instead of splitting mid-word at 1,3 / 2,0 (QA 74). */}
          <WordFitText
            text={sw15ShortLabel(region[locale])}
            numberOfLines={2}
            style={{ fontSize: type.label.fontSize, fontWeight: '600', color: c.text, textDecorationLine: region.id === selected?.id ? 'underline' : 'none', textAlign: right ? 'left' : 'right' }}
          />
        </Pressable>
      ))}
    </View>
    {/* Narrow screen or large font: the side labels are not drawn, so the 21 zones would be nameless paths. Same zones as buttons. */}
    {width > 0 && !drawLabels && <View testID="sw15-zone-list" accessibilityRole="list"
      style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 12 }}>
      {candidates.map((region) => (
        <Pressable key={region.id} accessibilityRole="button" accessibilityLabel={region[locale]}
          accessibilityState={{ selected: region.id === selected?.id }} onPress={() => onSelect(region)}
          style={{ minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8,
            borderRadius: 12, borderWidth: 1, borderColor: region.id === selected?.id ? c.edPeach : c.controlBorder,
            backgroundColor: region.id === selected?.id ? c.edPeach : c.edCard }}>
          <Text style={{ fontSize: type.label.fontSize, fontWeight: '600', textAlign: 'center',
            color: region.id === selected?.id ? c.edOnPeach : c.text }}>
            {region[locale]}
          </Text>
        </Pressable>
      ))}
    </View>}
    </View>
  );
}
