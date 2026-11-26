import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';

import { currentLocale } from '../i18n';
import { formatNumber, formatWeekdayShort } from '../lib/format';
import type { Locale } from '../lib/types';
import { edType, FONT_FAMILY, useColors } from '../theme';
import { CardTitle, DisplayText, ED, EdBrand, EdButton, EdCard, Fade, PhotoReserve } from './editorial';
import { Text } from './typography';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** One weigh-in of the week: its day ('YYYY-MM-DD') and the weight in the person's unit. */
export type WeekWeight = { date: string; value: number };

/**
 * The top of «Progreso»: the reserved space of the hero photo (the runner is not delivered as a separate file yet) under the
 * brand, the title, «Cada paso cuenta» in italic serif and the short terracotta rule.
 */
export function ProgressHero({ title, subtitle }: { title: string; subtitle: string }) {
  const c = useColors();
  return (
    <View style={{ minHeight: 300, justifyContent: 'flex-end', overflow: 'hidden', paddingBottom: 18 }}>
      <PhotoReserve />
      <Fade color={c.edBackground} from={0} to={1} style={{ top: '30%' }} />
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0 }}>
        <SafeTop />
        <EdBrand leafFirst spaced />
      </View>
      <View style={{ paddingHorizontal: ED.inset, gap: 4, paddingTop: 96 }}>
        <DisplayText accessibilityRole="header" numberOfLines={2} style={[{ color: '#FFFFFF' }, edType('screenTitle')]}>
          {title}
        </DisplayText>
        <Text style={[{ color: '#FFFFFF' }, edType('cardTitle'), { fontStyle: 'italic', fontWeight: '400' }]}>{subtitle}</Text>
        <View style={{ width: 52, height: 3, borderRadius: 2, backgroundColor: c.edPeach, marginTop: 8 }} />
      </View>
    </View>
  );
}

function SafeTop() {
  const insets = useSafeAreaInsets();
  return <View style={{ height: insets.top }} />;
}

/**
 * «Peso» of the last 7 days: the real weigh-ins on a small chart (day labels, grid, mint line and dots) and the three
 * figures under it (start, now, change). With none it says so and offers to log one. Nothing here is example data.
 */
export function WeekWeightCard({
  days,
  weights,
  unit,
  locale,
  onLog,
}: {
  days: string[];
  weights: WeekWeight[];
  unit: string;
  locale: Locale;
  onLog: () => void;
}) {
  const { t } = useTranslation();
  const c = useColors();
  const [width, setWidth] = useState(0);
  const n1 = (v: number) => formatNumber(v, locale, 1);
  const byDate = new Map(weights.map((w) => [w.date, w.value]));
  const first = weights[0];
  const last = weights[weights.length - 1];
  const change = first && last ? last.value - first.value : 0;
  const changeText = `${change > 0 ? '+' : change < 0 ? '−' : ''}${n1(Math.abs(change))} ${unit}`;

  // The chart's vertical range: four equal steps (0,5 kg or more) that hold every weight, with a little air.
  const lo = weights.length ? Math.min(...weights.map((w) => w.value)) : 0;
  const hi = weights.length ? Math.max(...weights.map((w) => w.value)) : 1;
  const step = [0.5, 1, 2, 5, 10, 20, 50].find((st) => hi - lo <= st * 3) ?? 50;
  const bottom = Math.floor((lo - step * 0.2) / step) * step;
  const top = bottom + step * 4;
  const ticks = [0, 1, 2, 3, 4].map((k) => top - k * step);

  const LEFT = 52;
  const H = 150;
  const PAD_B = 26;
  const plotW = Math.max(width - LEFT - 6, 10);
  const plotH = H - PAD_B - 8;
  const x = (i: number) => LEFT + (plotW / days.length) * (i + 0.5);
  const y = (v: number) => 8 + plotH * (1 - (v - bottom) / (top - bottom));
  const pts = days.map((d, i) => (byDate.has(d) ? { i, v: byDate.get(d)! } : null)).filter((p): p is { i: number; v: number } => p !== null);

  const a11y = weights.length
    ? t('editorial.weightA11y', { start: `${n1(first.value)} ${unit}`, now: `${n1(last.value)} ${unit}`, change: changeText })
    : t('editorial.weightChartA11yNone');

  return (
    <EdCard style={{ gap: ED.gap }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: c.edMint, alignItems: 'center', justifyContent: 'center' }}>
          <MaterialCommunityIcons name="scale-bathroom" size={28} color={c.edOnMint} />
        </View>
        <CardTitle>{t('editorial.weightTitle')}</CardTitle>
      </View>
      <View accessible accessibilityLabel={a11y} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && (
          <Svg width={width} height={H}>
            {ticks.map((v, i) => (
              <Line key={i} x1={LEFT} x2={LEFT + plotW} y1={y(v)} y2={y(v)} stroke={c.edBorder} strokeWidth={1} />
            ))}
            {days.map((d, i) => (
              <Line key={d} x1={x(i)} x2={x(i)} y1={8} y2={8 + plotH} stroke={c.edBorder} strokeWidth={1} />
            ))}
            {ticks.map((v, i) => (
              <SvgText key={`l${i}`} x={LEFT - 6} y={y(v) + 5} fontSize={16} fill={c.text} textAnchor="end" fontFamily={FONT_FAMILY}>
                {n1(v)}
              </SvgText>
            ))}
            {days.map((d, i) => (
              <SvgText key={`d${d}`} x={x(i)} y={H - 4} fontSize={16} fill={c.text} textAnchor="middle" fontFamily={FONT_FAMILY}>
                {cap(formatWeekdayShort(d, locale))}
              </SvgText>
            ))}
            {pts.length > 1 && <Polyline points={pts.map((p) => `${x(p.i)},${y(p.v)}`).join(' ')} fill="none" stroke={c.edMint} strokeWidth={2.5} strokeLinejoin="round" />}
            {pts.map((p) => (
              <Circle key={p.i} cx={x(p.i)} cy={y(p.v)} r={5} fill={c.edMint} />
            ))}
          </Svg>
        )}
      </View>
      {weights.length === 0 ? (
        <View style={{ gap: 8 }}>
          <Text style={[{ color: c.text }, edType('body')]}>{t('editorial.weightNone')}</Text>
          <EdButton title={t('editorial.weightAdd')} tone="mint" onPress={onLog} />
        </View>
      ) : (
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ gap: ED.gap }}>
          {/* The weight figure now is the main data (36/42); start and change follow as secondary data (24/30). */}
          <View style={{ gap: 2 }}>
            <Text style={[{ color: c.text }, edType('label')]}>{`${t('editorial.weightNow')} (${cap(formatWeekdayShort(last.date, locale))})`}</Text>
            <Text style={[{ color: c.text }, edType('dataMain')]}>{`${n1(last.value)} ${unit}`}</Text>
          </View>
          <View style={{ flexDirection: 'row' }}>
            {[
              { label: `${t('editorial.weightStart')} (${cap(formatWeekdayShort(first.date, locale))})`, value: `${n1(first.value)} ${unit}`, mint: false },
              { label: t('editorial.weightChange'), value: weights.length > 1 ? changeText : '—', mint: weights.length > 1 },
            ].map((s, i) => (
              <View key={s.label} style={{ flex: 1, paddingLeft: i === 0 ? 0 : ED.padCompact, borderLeftWidth: i === 0 ? 0 : 1, borderLeftColor: c.edBorder, gap: 2 }}>
                <Text style={[{ color: c.text }, edType('label')]}>{s.label}</Text>
                <Text style={[{ color: s.mint ? c.edMint : c.text }, edType('dataSecondary')]}>{s.value}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </EdCard>
  );
}

/** «Movimiento» of the last 7 days: the exercise sets logged (Entrenar) and the days that have any. */
export function WeekMovementCard({ sets, activeDays }: { sets: number; activeDays: number }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  return (
    <EdCard style={{ gap: ED.gap }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: c.edMint, alignItems: 'center', justifyContent: 'center' }}>
          <MaterialCommunityIcons name="run-fast" size={28} color={c.edOnMint} />
        </View>
        <CardTitle>{t('editorial.movementWeekTitle')}</CardTitle>
      </View>
      <View style={{ flexDirection: 'row' }}>
        {[
          { v: formatNumber(sets, locale), l: t('editorial.movementWeekSets') },
          { v: formatNumber(activeDays, locale), l: t('editorial.movementWeekDays') },
        ].map((s, i) => (
          <View key={s.l} accessible accessibilityLabel={`${s.l}: ${s.v}`} style={{ flex: 1, paddingLeft: i === 0 ? 0 : ED.padCompact, borderLeftWidth: i === 0 ? 0 : 1, borderLeftColor: c.edBorder, gap: 2 }}>
            <Text style={[{ color: c.text }, edType('dataSecondary')]}>{s.v}</Text>
            <Text style={[{ color: c.text }, edType('label')]}>{s.l}</Text>
          </View>
        ))}
      </View>
    </EdCard>
  );
}

/** Shown when there is nothing real yet: says so plainly (the design's «Aún no hay registros reales»). */
export function NoRecordsCard() {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <EdCard style={{ gap: 8 }}>
      <CardTitle>{t('editorial.emptyTitle')}</CardTitle>
      <Text style={[{ color: c.text }, edType('body')]}>{t('editorial.emptyText')}</Text>
    </EdCard>
  );
}
