import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, useWindowDimensions, View, type LayoutChangeEvent } from 'react-native';
import { Text } from './typography';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';

import { axisTicks, rangeTicks } from '../lib/chartData';
import { currentLocale } from '../i18n';
import { formatPercent, percentsTo100 } from '../lib/format';
import { useTween } from '../lib/motion';
import { webPressed } from '../lib/webA11y';
import { font, FONT_FAMILY, radius, spacing, typeSize, useColors } from '../theme';
import { axisFontSize, dayLabelSize } from '../lib/chartLayout';

/** Size of the text inside charts (axes, values, dates): nothing under 16 (plan of 25 Nov 2026). */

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
      <Text style={{ color: c.text, fontSize: font.small, fontWeight: '600' }}>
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

/** Smallest touch target side (px). */
export const MIN_TARGET = 44;

/**
 * Where a bar's touch column sits. With a week of bars (7 or fewer) a column narrower than 44 px is
 * widened to 44, centered on its slot and kept inside the chart: the bars look the same. With many bars
 * the columns stay at their slot width, so neighbours do not cover each other.
 */
export function columnBox(i: number, slot: number, axisW: number, width: number, count: number): { left: number; width: number } {
  const center = axisW + i * slot + slot / 2;
  const w = count <= 7 ? Math.max(slot, MIN_TARGET) : slot;
  const left = Math.min(Math.max(center - w / 2, 0), Math.max(width - w, 0));
  return { left, width: w };
}

/** A bar with a 4 px rounded top and a square foot on the baseline. */
function barPath(x: number, y: number, w: number, h: number): string {
  const r = Math.min(4, w / 2, h);
  return `M${x} ${y + h}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h}Z`;
}

export type ChartBar = {
  /** Under the bar (e.g. «Mié» and «30/9»); shown every `labelEvery` bars. */
  label: string;
  sublabel?: string;
  /** What a screen reader and the readout say for this bar (e.g. «miércoles 30 sept»). */
  longLabel: string;
  /** Null: no record (no bar, and said in words). */
  value: number | null;
};

/**
 * Calories per day (or per week) for Progreso (redesign PRO02, dataviz guide): round ticks on a
 * hairline grid, the person's goal as a solid labeled line, one terracotta bar per period (never red
 * for going over), values on the bars only when there are few. Each bar can be tapped or reached
 * with a screen reader, and «Ver tabla» lists every value in words.
 */
export function CalorieChart({
  bars,
  goal,
  goalLabel,
  formatValue,
  noRecord,
  hint,
  tableLabels,
  labelEvery = 1,
  showValues = false,
  height = 200,
}: {
  bars: ChartBar[];
  goal: number;
  goalLabel: string;
  formatValue: (v: number) => string;
  noRecord: string;
  hint: string;
  tableLabels: { show: string; hide: string };
  labelEvery?: number;
  showValues?: boolean;
  height?: number;
}) {
  const c = useColors();
  const { fontScale } = useWindowDimensions();
  // Axis text: the caption role with the phone's text size (was a fixed 16, larger than the body).
  const AXIS_FONT = axisFontSize(typeSize('caption'), fontScale);
  const [width, onLayout] = useWidth();
  const [selected, setSelected] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const axisW = 54;
  const top = showValues ? 22 : 12;
  const labelH = bars.some((b) => b.sublabel) ? 44 : 24;
  const plotH = height - top - labelH;
  const ticks = axisTicks(Math.max(goal, ...bars.map((b) => b.value ?? 0), 1));
  const maxTick = ticks[ticks.length - 1];
  const plotW = Math.max(0, width - axisW);
  const slot = bars.length > 0 ? plotW / bars.length : 0;
  const barW = Math.max(3, Math.min(24, slot * 0.6));
  const yOf = (v: number) => top + plotH - (v / maxTick) * plotH;
  // On a narrow chart the dates under neighbouring bars run into each other: then every other bar carries one.
  const subEvery = slot < AXIS_FONT * 3.2 ? Math.max(labelEvery, 2) : labelEvery;
  const sel = selected !== null ? bars[selected] : null;
  // Labels sit under their bar; with thin bars (labels every few) the first and last ones are kept
  // inside the chart, aligned to its edges.
  const labelAt = (i: number): { x: number; textAnchor: 'start' | 'middle' | 'end' } =>
    labelEvery > 1 && i === bars.length - 1
      ? { x: width - 1, textAnchor: 'end' }
      : labelEvery > 1 && i === 0
        ? { x: axisW + 1, textAnchor: 'start' }
        : { x: axisW + i * slot + slot / 2, textAnchor: 'middle' };

  return (
    <View style={{ gap: spacing.sm }}>
      {/* What the tapped bar says, in words (the same as the table). */}
      <Text accessibilityLiveRegion="polite" style={{ color: sel ? c.text : c.textMuted, fontSize: font.small, fontWeight: sel ? '600' : '400', minHeight: 20 }}>
        {sel ? `${sel.longLabel}: ${sel.value === null ? noRecord : formatValue(sel.value)}` : hint}
      </Text>
      <View onLayout={onLayout} style={{ height }}>
        {width > 0 && (
          <>
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute' }}>
              <Svg width={width} height={height}>
                {ticks.map((tk) => (
                  <Line key={`g${tk}`} x1={axisW} x2={width} y1={yOf(tk)} y2={yOf(tk)} stroke={c.border} strokeWidth={1} />
                ))}
                {ticks.map((tk) => (
                  <SvgText fontFamily={FONT_FAMILY} key={`t${tk}`} x={axisW - 6} y={yOf(tk) + 5} fontSize={AXIS_FONT} fill={c.textMuted} textAnchor="end">
                    {formatAxis(tk)}
                  </SvgText>
                ))}
                {bars.map((b, i) => {
                  if (b.value === null || b.value <= 0) return null;
                  const h = Math.max(2, (b.value / maxTick) * plotH);
                  const x = axisW + i * slot + (slot - barW) / 2;
                  return <Path key={`b${i}`} d={barPath(x, top + plotH - h, barW, h)} fill={selected === i ? c.brand : c.primary} />;
                })}
                {showValues &&
                  bars.map((b, i) =>
                    b.value !== null && b.value > 0 ? (
                      <SvgText fontFamily={FONT_FAMILY} key={`v${i}`} x={axisW + i * slot + slot / 2} y={Math.max(AXIS_FONT, yOf(b.value) - 5)} fontSize={AXIS_FONT} fontWeight="600" fill={c.text} textAnchor="middle">
                        {formatAxis(b.value)}
                      </SvgText>
                    ) : null,
                  )}
                {goal > 0 && (
                  <>
                    <Line x1={axisW} x2={width} y1={yOf(goal)} y2={yOf(goal)} stroke={c.brand} strokeWidth={1.5} />
                    <SvgText fontFamily={FONT_FAMILY} x={width - 2} y={yOf(goal) - 5} fontSize={AXIS_FONT} fontWeight="600" fill={c.brand} textAnchor="end">
                      {goalLabel}
                    </SvgText>
                  </>
                )}
                {bars.map((b, i) =>
                  (bars.length - 1 - i) % labelEvery === 0 ? (
                    <SvgText fontFamily={FONT_FAMILY} key={`l${i}`} {...labelAt(i)} y={top + plotH + 18} fontSize={labelEvery === 1 ? dayLabelSize(slot, AXIS_FONT) : AXIS_FONT} fill={c.textMuted}>
                      {b.label}
                    </SvgText>
                  ) : null,
                )}
                {bars.map((b, i) =>
                  b.sublabel && (bars.length - 1 - i) % subEvery === 0 ? (
                    <SvgText fontFamily={FONT_FAMILY} key={`s${i}`} {...(subEvery > 1 && i === bars.length - 1 ? { x: width - 1, textAnchor: 'end' as const } : labelAt(i))} y={top + plotH + 38} fontSize={AXIS_FONT} fill={c.textMuted}>
                      {b.sublabel}
                    </SvgText>
                  ) : null,
                )}
              </Svg>
            </View>
            {/* Each period's whole column can be touched (bigger than its bar) and read aloud. */}
            {bars.map((b, i) => (
              <Pressable
                key={`p${i}`}
                onPress={() => setSelected((s) => (s === i ? null : i))}
                accessibilityRole="button"
                accessibilityState={{ selected: selected === i }}
                {...webPressed(selected === i)}
                accessibilityLabel={`${b.longLabel}: ${b.value === null ? noRecord : formatValue(b.value)}`}
                style={{ position: 'absolute', ...columnBox(i, slot, axisW, width, bars.length), top: 0, height }}
              />
            ))}
          </>
        )}
      </View>
      <Pressable
        onPress={() => setTable((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded: table }}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 48, alignSelf: 'flex-start', opacity: pressed ? 0.6 : 1 })}
      >
        <Text style={{ color: c.primary, fontSize: typeSize('label'), fontWeight: '600' }}>{table ? tableLabels.hide : tableLabels.show}</Text>
      </Pressable>
      {table && (
        <View>
          {bars.map((b, i) => (
            <View
              key={`r${i}`}
              accessible
              accessibilityLabel={`${b.longLabel}: ${b.value === null ? noRecord : formatValue(b.value)}`}
              style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md, paddingVertical: 6, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: c.border }}
            >
              <Text style={{ flex: 1, color: c.text, fontSize: font.small }}>{b.longLabel}</Text>
              <Text style={{ color: b.value === null ? c.textMuted : c.text, fontSize: font.small, fontWeight: b.value === null ? '400' : '600', fontVariant: ['tabular-nums'] }}>
                {b.value === null ? noRecord : formatValue(b.value)}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

/** Axis numbers without decimals and with thousands grouped (1,000 / 2,000). */
function formatAxis(v: number): string {
  return Math.round(v).toLocaleString('en-US');
}

/**
 * Weight (or a measurement) over time, each point at its date (redesign PES02, dataviz guide): round
 * ticks on a hairline grid around the values, every weigh-in as a dot with a ring, and the trend as a
 * 2 px line only when there is one (`trend`, decided by the screen). Without a trend the dots stay
 * apart: nothing is drawn between days that have no weigh-in. The last value is labeled; the screen's
 * history list is the table.
 */
export function LineChart({
  points,
  trend,
  height = 180,
  formatValue,
  accessibilityLabel,
  legend,
}: {
  points: { x: number; value: number; label?: string }[];
  /** Smoothed values, one per point; omitted while there is no trend yet. */
  trend?: number[];
  height?: number;
  formatValue: (v: number) => string;
  accessibilityLabel?: string;
  /** Names of the dots and the line, shown when the trend is drawn. */
  legend?: { points: string; trend: string };
}) {
  const c = useColors();
  const { t } = useTranslation();
  const { fontScale } = useWindowDimensions();
  const AXIS_FONT = axisFontSize(typeSize('caption'), fontScale);
  const [width, onLayout] = useWidth();
  if (points.length === 0) return null;
  const smooth = trend && trend.length === points.length ? trend : null;
  const vs = [...points.map((p) => p.value), ...(smooth ?? [])];
  const ticks = rangeTicks(Math.min(...vs), Math.max(...vs));
  const lo = ticks[0];
  const hi = ticks[ticks.length - 1];
  const decimals = ticks.length > 1 && ticks[1] - ticks[0] < 1 ? 1 : 0;
  const axisW = 54;
  const padR = 12;
  const top = 22;
  const bottom = 26;
  const plotH = height - top - bottom;
  const xs = points.map((p) => p.x);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const plotW = Math.max(0, width - axisW - padR);
  const px = (x: number) => (maxX === minX ? axisW + plotW / 2 : axisW + 8 + ((x - minX) / (maxX - minX)) * (plotW - 16));
  const py = (v: number) => top + (1 - (v - lo) / (hi - lo || 1)) * plotH;
  const d = smooth ? points.map((p, i) => `${i === 0 ? 'M' : 'L'}${px(p.x).toFixed(1)},${py(smooth[i]).toFixed(1)}`).join(' ') : '';
  const first = points[0];
  const last = points[points.length - 1];
  // The latest weigh-in is labelled beside its own dot (left of it, above, or below near the top),
  // never the trend's value next to a dot that says something else.
  const lastY = py(last.value);
  const lastLabelY = lastY - 10 < 18 ? lastY + 20 : lastY - 10;
  // A screen reader hears the values too, not only what the chart is (TalkBack/VoiceOver read nothing inside the drawing).
  const when = (label?: string) => (label ? ` (${label})` : '');
  const values =
    points.length > 1
      ? t('chart.valuesRange', { first: formatValue(first.value), firstDate: when(first.label), last: formatValue(last.value), lastDate: when(last.label) })
      : t('chart.valueOne', { last: formatValue(last.value), lastDate: when(last.label) });
  const fullLabel = accessibilityLabel ? `${accessibilityLabel}. ${values}` : values;
  return (
    <View style={{ gap: spacing.sm }}>
      {smooth && legend && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.textMuted }} />
            <Text style={{ color: c.textMuted, fontSize: font.meta }}>{legend.points}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 14, height: 2, borderRadius: 1, backgroundColor: c.brand }} />
            <Text style={{ color: c.textMuted, fontSize: font.meta }}>{legend.trend}</Text>
          </View>
        </View>
      )}
      <View onLayout={onLayout} style={{ height }} accessible accessibilityRole="image" accessibilityLabel={fullLabel}>
        {width > 0 && (
          <Svg width={width} height={height}>
            {ticks.map((tk) => (
              <Line key={`g${tk}`} x1={axisW} x2={width - padR} y1={py(tk)} y2={py(tk)} stroke={c.border} strokeWidth={1} />
            ))}
            {ticks.map((tk) => (
              <SvgText fontFamily={FONT_FAMILY} key={`t${tk}`} x={axisW - 6} y={py(tk) + 5} fontSize={AXIS_FONT} fill={c.textMuted} textAnchor="end">
                {tk.toFixed(decimals)}
              </SvgText>
            ))}
            {smooth && <Path d={d} stroke={c.brand} strokeWidth={2} fill="none" strokeLinejoin="round" strokeLinecap="round" />}
            {points.map((p, i) => (
              <Circle
                key={i}
                cx={px(p.x)}
                cy={py(p.value)}
                r={points.length > 30 ? 3 : 4}
                fill={smooth ? c.textMuted : c.brand}
                stroke={c.surface}
                strokeWidth={2}
              />
            ))}
            <SvgText
              fontFamily={FONT_FAMILY}
              x={points.length > 1 ? px(last.x) - 8 : px(last.x)}
              y={lastLabelY}
              fontSize={AXIS_FONT}
              fontWeight="600"
              fill={c.text}
              textAnchor={points.length > 1 ? 'end' : 'middle'}
            >
              {formatValue(last.value)}
            </SvgText>
            {first.label && (
              <SvgText fontFamily={FONT_FAMILY} x={px(first.x)} y={height - 5} fontSize={AXIS_FONT} fill={c.textMuted} textAnchor={points.length > 1 ? 'start' : 'middle'}>
                {first.label}
              </SvgText>
            )}
            {last.label && points.length > 1 && (
              <SvgText fontFamily={FONT_FAMILY} x={px(last.x)} y={height - 5} fontSize={AXIS_FONT} fill={c.textMuted} textAnchor="end">
                {last.label}
              </SvgText>
            )}
          </Svg>
        )}
      </View>
    </View>
  );
}

/** Horizontal stacked bar showing the calorie share of each macro. */
export function MacroSplit({
  protein,
  carbs,
  fat,
  labels,
  under = false,
}: {
  protein: number;
  carbs: number;
  fat: number;
  labels: { protein: string; carbs: string; fat: string };
  /** Percentages under their own part of the bar instead of a legend (the names are said above it). */
  under?: boolean;
}) {
  const c = useColors();
  // Whole percentages that add up to 100 (largest remainder): 26 / 39 / 35, never 26 / 39 / 36.
  const pcts = percentsTo100([protein, carbs, fat]);
  const parts = [
    { key: 'protein', value: protein, pct: pcts[0], color: c.protein, ink: c.protein, label: labels.protein },
    { key: 'carbs', value: carbs, pct: pcts[1], color: c.carbs, ink: c.carbsText, label: labels.carbs },
    { key: 'fat', value: fat, pct: pcts[2], color: c.fat, ink: c.fatText, label: labels.fat },
  ];
  return (
    <View style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', height: 14, borderRadius: radius.pill, overflow: 'hidden', backgroundColor: c.track }}>
        {parts.map((p) => (
          <View key={p.key} style={{ flex: p.value, backgroundColor: p.color }} />
        ))}
      </View>
      {under ? (
        <View
          style={{ flexDirection: 'row' }}
          accessible
          accessibilityLabel={parts.map((p) => `${p.label} ${formatPercent(p.pct, currentLocale())}`).join(', ')}
        >
          {parts.map((p) => (
            // A small part still gets room for its number: at «Muy grande» «16 %» is wider than 16 % of a 320 dp card (29 Nov 2026).
            <View key={p.key} style={{ flex: Math.max(p.value, (protein + carbs + fat) * 0.16), minWidth: Math.ceil(font.small * 2.8), alignItems: 'center' }}>
              <Text numberOfLines={1} style={{ color: c.text, fontSize: font.small, fontVariant: ['tabular-nums'] }}>{formatPercent(p.pct, currentLocale())}</Text>
            </View>
          ))}
        </View>
      ) : (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg, rowGap: spacing.xs }}>
        {parts.map((p) => (
          <View key={p.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: p.color }} />
            {/* The name in its own color (the AA text variant, point 87) and the share in plain text: never color alone. */}
            <Text style={{ color: c.text, fontSize: font.small }}>
              <Text style={{ color: p.ink, fontWeight: '600' }}>{p.label}</Text>
              {`\u00A0${formatPercent(p.pct, currentLocale())}`}
            </Text>
          </View>
        ))}
      </View>
      )}
    </View>
  );
}
