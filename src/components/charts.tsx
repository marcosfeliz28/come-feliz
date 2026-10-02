import { useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import { Text } from './typography';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { percentsTo100 } from '../lib/format';
import { useTween } from '../lib/motion';
import { font, FONT_FAMILY, radius, spacing, useColors } from '../theme';

/** One ring of a progress chart; the arc moves smoothly to a new value (at once with reduced motion). */
function Arc({ center, r, stroke, progress, color }: { center: number; r: number; stroke: number; progress: number; color: string }) {
  const c = useColors();
  const shown = useTween(progress, 700);
  const circumference = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(shown, 1));
  return (
    <>
      <Circle cx={center} cy={center} r={r} stroke={c.track} strokeWidth={stroke} fill="none" />
      {clamped > 0.001 && (
        <Circle
          cx={center}
          cy={center}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference * (1 - clamped)}
          transform={`rotate(-90 ${center} ${center})`}
        />
      )}
    </>
  );
}

/** Calorie ring: shows the eaten share of the goal; turns red when over. */
export function ProgressRing({
  progress,
  size = 170,
  stroke = 14,
  color,
  overColor,
  children,
}: {
  progress: number;
  size?: number;
  stroke?: number;
  color?: string;
  /** Color once past 100 % (red unless given: Today keeps its green, without judging). */
  overColor?: string;
  children?: React.ReactNode;
}) {
  const c = useColors();
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Arc center={size / 2} r={(size - stroke) / 2} stroke={stroke} progress={progress} color={progress > 1 ? (overColor ?? c.danger) : (color ?? c.primary)} />
      </Svg>
      {children}
    </View>
  );
}

/** Concentric rings, outermost first (e.g. protein, carbs and fat against their goals). */
export function MultiRing({
  rings,
  size = 170,
  stroke = 12,
  gap = 4,
  children,
}: {
  rings: { progress: number; color: string }[];
  size?: number;
  stroke?: number;
  gap?: number;
  children?: React.ReactNode;
}) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        {rings.map((ring, i) => (
          <Arc key={i} center={size / 2} r={(size - stroke) / 2 - i * (stroke + gap)} stroke={stroke} progress={ring.progress} color={ring.color} />
        ))}
      </Svg>
      {children}
    </View>
  );
}

export function MacroBar({ label, value, goal, color, unit = 'g' }: { label: string; value: number; goal: number; color: string; unit?: string }) {
  const c = useColors();
  const pct = goal > 0 ? Math.min(value / goal, 1) : 0;
  return (
    <View style={{ flex: 1, gap: 6 }}>
      <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '600' }} numberOfLines={1}>
        {label}
      </Text>
      <View style={{ height: 8, backgroundColor: c.track, borderRadius: radius.pill, overflow: 'hidden' }}>
        <View style={{ width: `${pct * 100}%`, height: '100%', backgroundColor: color, borderRadius: radius.pill }} />
      </View>
      <Text style={{ color: c.text, fontSize: font.small, fontWeight: '700' }}>
        {Math.round(value)}
        <Text style={{ color: c.textMuted, fontWeight: '400' }}>
          {' '}
          / {Math.round(goal)} {unit}
        </Text>
      </Text>
    </View>
  );
}

function useWidth(): [number, (e: LayoutChangeEvent) => void] {
  const [width, setWidth] = useState(0);
  return [width, (e) => setWidth(e.nativeEvent.layout.width)];
}

/** Daily bars with a dashed goal line. */
export function BarChart({
  data,
  goal,
  height = 160,
  labelEvery = 1,
  accessibilityLabel,
}: {
  data: { label: string; value: number }[];
  goal?: number;
  height?: number;
  labelEvery?: number;
  accessibilityLabel?: string;
}) {
  const c = useColors();
  const [width, onLayout] = useWidth();
  const labelH = 18;
  const chartH = height - labelH;
  const max = Math.max(goal ?? 0, ...data.map((d) => d.value), 1) * 1.1;
  const slot = data.length > 0 ? width / data.length : 0;
  const barW = Math.max(2, Math.min(28, slot * 0.6));
  return (
    <View onLayout={onLayout} style={{ height }} accessible accessibilityLabel={accessibilityLabel}>
      {width > 0 && (
        <Svg width={width} height={height}>
          {data.map((d, i) => {
            const h = (d.value / max) * chartH;
            const x = i * slot + (slot - barW) / 2;
            const over = goal !== undefined && d.value > goal * 1.05;
            return (
              <Rect
                key={i}
                x={x}
                y={chartH - h}
                width={barW}
                height={Math.max(h, d.value > 0 ? 2 : 0)}
                rx={Math.min(4, barW / 2)}
                fill={over ? c.danger : c.primary}
                opacity={d.value > 0 ? 1 : 0.3}
              />
            );
          })}
          {goal !== undefined && goal > 0 && (
            <Line
              x1={0}
              x2={width}
              y1={chartH - (goal / max) * chartH}
              y2={chartH - (goal / max) * chartH}
              stroke={c.success}
              strokeWidth={1.5}
              strokeDasharray="5 4"
            />
          )}
          {data.map((d, i) =>
            i % labelEvery === 0 ? (
              <SvgText fontFamily={FONT_FAMILY} key={`l${i}`} x={i * slot + slot / 2} y={height - 4} fontSize={10} fill={c.textMuted} textAnchor="middle">
                {d.label}
              </SvgText>
            ) : null,
          )}
        </Svg>
      )}
    </View>
  );
}

/** Line chart for weight (points at their date position). */
export function LineChart({
  points,
  trend,
  height = 160,
  formatValue,
  accessibilityLabel,
}: {
  points: { x: number; value: number; label?: string }[];
  /**
   * Optional smoothed values, one per point (the weight trend, improvement 1). With it, the points
   * are drawn as light dots and the trend as the line, and the label shows the last trend value.
   */
  trend?: number[];
  height?: number;
  formatValue: (v: number) => string;
  accessibilityLabel?: string;
}) {
  const c = useColors();
  const [width, onLayout] = useWidth();
  const padX = 8;
  const padTop = 16;
  const padBottom = 18;
  if (points.length === 0) return null;
  const xs = points.map((p) => p.x);
  const smooth = trend && trend.length === points.length ? trend : null;
  const vs = [...points.map((p) => p.value), ...(smooth ?? [])];
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minV = Math.min(...vs);
  const maxV = Math.max(...vs);
  // At least 1 unit tall, centered: a weight that barely moves is drawn in the middle, not at the bottom.
  const spanV = Math.max(maxV - minV, 1);
  const baseV = (minV + maxV) / 2 - spanV / 2;
  const px = (x: number) => (maxX === minX ? width / 2 : padX + ((x - minX) / (maxX - minX)) * (width - padX * 2));
  const py = (v: number) => padTop + (1 - (v - baseV) / spanV) * (height - padTop - padBottom);
  const lineValue = (i: number) => (smooth ? smooth[i] : points[i].value);
  const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${px(p.x).toFixed(1)},${py(lineValue(i)).toFixed(1)}`).join(' ');
  const first = points[0];
  const last = points[points.length - 1];
  const lastValue = lineValue(points.length - 1);
  return (
    <View onLayout={onLayout} style={{ height }} accessible accessibilityLabel={accessibilityLabel}>
      {width > 0 && (
        <Svg width={width} height={height}>
          <Path d={d} stroke={c.primary} strokeWidth={2.5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          {points.map((p, i) => (
            <Circle key={i} cx={px(p.x)} cy={py(p.value)} r={points.length > 30 ? 2 : 3.5} fill={smooth ? c.textMuted : c.primary} opacity={smooth ? 0.6 : 1} />
          ))}
          <SvgText fontFamily={FONT_FAMILY} x={px(last.x)} y={py(lastValue) - 8} fontSize={11} fontWeight="bold" fill={c.text} textAnchor="end">
            {formatValue(lastValue)}
          </SvgText>
          {first.label && (
            <SvgText fontFamily={FONT_FAMILY} x={padX} y={height - 4} fontSize={10} fill={c.textMuted}>
              {first.label}
            </SvgText>
          )}
          {last.label && points.length > 1 && (
            <SvgText fontFamily={FONT_FAMILY} x={width - padX} y={height - 4} fontSize={10} fill={c.textMuted} textAnchor="end">
              {last.label}
            </SvgText>
          )}
        </Svg>
      )}
    </View>
  );
}

/** Horizontal stacked bar showing the calorie share of each macro. */
export function MacroSplit({ protein, carbs, fat, labels }: { protein: number; carbs: number; fat: number; labels: { protein: string; carbs: string; fat: string } }) {
  const c = useColors();
  // Whole percentages that add up to 100 (largest remainder): 26 / 39 / 35, never 26 / 39 / 36.
  const pcts = percentsTo100([protein, carbs, fat]);
  const parts = [
    { key: 'protein', value: protein, pct: pcts[0], color: c.protein, label: labels.protein },
    { key: 'carbs', value: carbs, pct: pcts[1], color: c.carbs, label: labels.carbs },
    { key: 'fat', value: fat, pct: pcts[2], color: c.fat, label: labels.fat },
  ];
  return (
    <View style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', height: 14, borderRadius: radius.pill, overflow: 'hidden', backgroundColor: c.track }}>
        {parts.map((p) => (
          <View key={p.key} style={{ flex: p.value, backgroundColor: p.color }} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg, rowGap: spacing.xs }}>
        {parts.map((p) => (
          <View key={p.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: p.color }} />
            <Text style={{ color: c.text, fontSize: font.small }}>
              {`${p.label}\u00A0${p.pct}\u00A0%`}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
