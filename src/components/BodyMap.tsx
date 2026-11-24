import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import Svg, { Ellipse, G, Path, Rect } from 'react-native-svg';

import type { OwnZone } from '../lib/ownExercises';
import { useColors } from '../theme';
import { Text } from './typography';

/*
 * «Elige con el cuerpo»: a front and back silhouette; touching a muscle group picks its zone. The shapes below are
 * PROVISIONAL (simple geometry, drawn here): they are replaced by the original SVGs of package B
 * (docs/INSTRUCTIVO_CHATGPT_2026-11-24.md), which use the same zone ids. Each zone also has a button underneath, so
 * it works with a screen reader and for people who can't aim at a small shape.
 */

export type BodySide = 'front' | 'back';

type Shape = { zone: OwnZone; kind: 'ellipse' | 'rect' | 'path'; d?: string; cx?: number; cy?: number; rx?: number; ry?: number; x?: number; y?: number; w?: number; h?: number };

const FRONT: Shape[] = [
  { zone: 'shoulders', kind: 'ellipse', cx: 62, cy: 92, rx: 16, ry: 13 },
  { zone: 'shoulders', kind: 'ellipse', cx: 138, cy: 92, rx: 16, ry: 13 },
  { zone: 'chest', kind: 'rect', x: 72, y: 88, w: 56, h: 44 },
  { zone: 'arms', kind: 'rect', x: 40, y: 104, w: 18, h: 92 },
  { zone: 'arms', kind: 'rect', x: 142, y: 104, w: 18, h: 92 },
  { zone: 'core', kind: 'rect', x: 76, y: 134, w: 48, h: 70 },
  { zone: 'legs', kind: 'rect', x: 72, y: 214, w: 26, h: 96 },
  { zone: 'legs', kind: 'rect', x: 102, y: 214, w: 26, h: 96 },
  { zone: 'calves', kind: 'rect', x: 74, y: 320, w: 22, h: 80 },
  { zone: 'calves', kind: 'rect', x: 104, y: 320, w: 22, h: 80 },
];

const BACK: Shape[] = [
  { zone: 'shoulders', kind: 'ellipse', cx: 62, cy: 92, rx: 16, ry: 13 },
  { zone: 'shoulders', kind: 'ellipse', cx: 138, cy: 92, rx: 16, ry: 13 },
  { zone: 'back', kind: 'rect', x: 72, y: 88, w: 56, h: 108 },
  { zone: 'arms', kind: 'rect', x: 40, y: 104, w: 18, h: 92 },
  { zone: 'arms', kind: 'rect', x: 142, y: 104, w: 18, h: 92 },
  { zone: 'glutes', kind: 'rect', x: 72, y: 198, w: 56, h: 40 },
  { zone: 'legs', kind: 'rect', x: 72, y: 242, w: 26, h: 74 },
  { zone: 'legs', kind: 'rect', x: 102, y: 242, w: 26, h: 74 },
  { zone: 'calves', kind: 'rect', x: 74, y: 320, w: 22, h: 80 },
  { zone: 'calves', kind: 'rect', x: 104, y: 320, w: 22, h: 80 },
];

export const ZONES_BY_SIDE: Record<BodySide, OwnZone[]> = {
  front: ['chest', 'shoulders', 'arms', 'core', 'legs', 'calves'],
  back: ['back', 'shoulders', 'arms', 'glutes', 'legs', 'calves'],
};

export function BodyMap({ side, selected, onSelect, width = 200 }: { side: BodySide; selected: OwnZone | null; onSelect: (zone: OwnZone | null) => void; width?: number }) {
  const { t } = useTranslation();
  const c = useColors();
  const shapes = side === 'front' ? FRONT : BACK;
  const fill = (zone: OwnZone) => (zone === selected ? c.primary : c.border);
  const pick = (zone: OwnZone) => onSelect(zone === selected ? null : zone);
  return (
    <View style={{ alignItems: 'center', gap: 8 }}>
      <Svg width={width} height={(width * 440) / 200} viewBox="0 0 200 440" accessible={false}>
        {/* Silhouette */}
        <G fill={c.track} stroke={c.controlBorder} strokeWidth={1.5}>
          <Ellipse cx={100} cy={44} rx={24} ry={28} />
          <Path d="M58 80 Q100 66 142 80 L162 100 L162 200 L140 200 L132 410 L104 410 L100 250 L96 410 L68 410 L60 200 L38 200 L38 100 Z" />
        </G>
        {shapes.map((s, i) => {
          const key = `${s.zone}-${i}`;
          const common = { fill: fill(s.zone), onPress: () => pick(s.zone) };
          if (s.kind === 'ellipse') return <Ellipse key={key} {...common} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} />;
          if (s.kind === 'rect') return <Rect key={key} {...common} x={s.x} y={s.y} width={s.w} height={s.h} rx={8} />;
          return <Path key={key} {...common} d={s.d} />;
        })}
      </Svg>
      {/* The same choice as buttons: screen readers, and anyone who can't aim at a shape. */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
        {ZONES_BY_SIDE[side].map((zone) => (
          <Pressable
            key={zone}
            onPress={() => pick(zone)}
            accessibilityRole="button"
            accessibilityState={{ selected: zone === selected }}
            style={{ minHeight: 44, paddingHorizontal: 14, justifyContent: 'center', borderRadius: 999, borderWidth: 1.5, borderColor: zone === selected ? c.primary : c.border, backgroundColor: zone === selected ? c.primarySoft : c.surface }}
          >
            <Text style={{ color: zone === selected ? c.primary : c.text, fontWeight: '600' }}>{t(`workout.zone.${zone}`)}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
