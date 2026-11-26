import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Svg, { Circle, Line, Path, Polygon, Polyline, Text as SvgText } from 'react-native-svg';

import { currentLocale } from '../i18n';
import { formatNumber, formatWeekdayShort } from '../lib/format';
import type { Locale } from '../lib/types';
import { edType, font, FONT_FAMILY, useColors } from '../theme';
import { CardTitle, DisplayText, ED, EdButton, EdCard, EdPhotoHero } from './editorial';
import { ED_PHOTOS } from './editorialPhotos';
import { Text } from './typography';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** One weigh-in of the week: its day ('YYYY-MM-DD') and the weight in the person's unit. */
export type WeekWeight = { date: string; value: number };

/**
 * The top of «Progreso» (v2, approved 26 Nov 2026; designs 25/26): brand (COME in ink, FELIZ in the action color), the title,
 * «Cada paso cuenta.» in the secondary ink and ChatGPT's approved jogger photo (23) in a rounded card with the
 * «Escena ilustrativa» label. Light and dark share this layout; only the tokens change.
 */
export function ProgressHero({ title, subtitle }: { title: string; subtitle: string }) {
  return <EdPhotoHero title={title} subtitle={subtitle} photo={ED_PHOTOS.progressHero} height={190} focusY={0.11} />;
}

/**
 * «Peso» of the last 7 days: the real weigh-ins on a small chart (day labels, grid, mint line and dots) and the three
 * figures under it (start, now, change). With none it says so and offers to log one. Nothing here is example data.
 */
export function WeekWeightCard({
  days,
  weights: rawWeights,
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
  // A weigh-in that is not a number never reaches the chart (it would break the scale and the lines).
  const weights = rawWeights.filter((w) => Number.isFinite(w.value));
  const byDate = new Map(weights.map((w) => [w.date, w.value]));
  const first = weights[0];
  const last = weights[weights.length - 1];
  const change = first && last ? last.value - first.value : 0;
  const changeText = `${change > 0 ? '+' : change < 0 ? '−' : ''}${n1(Math.abs(change))} ${unit}`;

  // The chart's vertical range: three equal steps (0,5 kg or more) that hold every weight, with a little air.
  const lo = weights.length ? Math.min(...weights.map((w) => w.value)) : 0;
  const hi = weights.length ? Math.max(...weights.map((w) => w.value)) : 1;
  const step = [0.5, 1, 2, 5, 10, 20, 50].find((st) => hi - lo <= st * 1.5) ?? 50;
  const bottom = Math.floor((lo - step * 0.2) / step) * step;
  const top = bottom + step * 3;
  const ticks = [0, 1, 2, 3].map((k) => top - k * step);

  const LEFT = 52;
  const H = 124;
  const PAD_B = 26;
  const plotW = Math.max(width - LEFT - 6, 10);
  const plotH = H - PAD_B - 8;
  const x = (i: number) => LEFT + (plotW / days.length) * (i + 0.5);
  const y = (v: number) => 8 + plotH * (1 - (v - bottom) / (top - bottom));
  const pts = days.map((d, i) => (byDate.has(d) ? { i, v: byDate.get(d)! } : null)).filter((p): p is { i: number; v: number } => p !== null);

  const a11y = weights.length
    ? t('editorial.weightA11y', { start: `${n1(first.value)} ${unit}`, now: `${n1(last.value)} ${unit}`, change: changeText })
    : t('editorial.weightChartA11yNone');

  const chart = (
    <View accessible accessibilityLabel={a11y} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && (
          <Svg width={width} height={H}>
            {ticks.map((v, i) => (
              <Line key={i} x1={LEFT} x2={LEFT + plotW} y1={y(v)} y2={y(v)} stroke={c.edBorder} strokeWidth={1} />
            ))}
            {ticks.map((v, i) => (
              <SvgText key={`l${i}`} x={LEFT - 6} y={y(v) + 5} fontSize={16} fill={c.edMuted} textAnchor="end" fontFamily={FONT_FAMILY}>
                {n1(v)}
              </SvgText>
            ))}
            {days.map((d, i) => (
              <SvgText key={`d${d}`} x={x(i)} y={H - 4} fontSize={16} fill={c.edMuted} textAnchor="middle" fontFamily={FONT_FAMILY}>
                {cap(formatWeekdayShort(d, locale))}
              </SvgText>
            ))}
            {pts.length > 1 && (
              <Polygon points={`${x(pts[0].i)},${8 + plotH} ${pts.map((p) => `${x(p.i)},${y(p.v)}`).join(' ')} ${x(pts[pts.length - 1].i)},${8 + plotH}`} fill={c.edChart} />
            )}
            {pts.length > 1 && <Polyline points={pts.map((p) => `${x(p.i)},${y(p.v)}`).join(' ')} fill="none" stroke={c.text} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />}
            {pts.map((p) => (
              <Circle key={p.i} cx={x(p.i)} cy={y(p.v)} r={4.5} fill={c.text} stroke={c.edCard} strokeWidth={2} />
            ))}
          </Svg>
        )}
      </View>
  );
  const noWeights = (
    <View style={{ gap: 8 }}>
      <Text style={[{ color: c.text }, edType('body')]}>{t('editorial.weightNone')}</Text>
      <EdButton title={t('editorial.weightAdd')} tone="peach" onPress={onLog} />
    </View>
  );

  // v2 (designs 25/26): «PESO ACTUAL» card with «Actual», the figure, «Inicio» and «Cambio»; then the chart card.
  // Light and dark are the same layout. Real weigh-ins only (the design's example figures are not installed).
  const serif = { fontFamily: font.display, fontWeight: '700' as const };
  return (
    <>
      {weights.length > 0 && (
        <EdCard style={{ gap: ED.gap }}>
          <View accessible accessibilityLabel={`${t('editorial.weightNow')}: ${n1(last.value)} ${unit}. ${t('editorial.weightStart')}: ${n1(first.value)} ${unit}. ${t('editorial.weightChange')}: ${weights.length > 1 ? changeText : '—'}`} style={{ gap: ED.gap }}>
            <View style={{ gap: 6 }}>
              <Text style={[{ color: c.edPeach, textTransform: 'uppercase' }, edType('overline')]}>{t('editorial.weightNowOverline')}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 9 }}>
                <Text style={[{ color: c.text }, edType('sectionTitle'), serif, { fontWeight: '600' }]}>{t('editorial.weightNow')}</Text>
                <Text style={[{ color: c.text }, edType('dataMain')]}>{`${n1(last.value)} ${unit}`}</Text>
              </View>
            </View>
            <View style={{ height: 1, backgroundColor: c.edBorder }} />
            <View style={{ flexDirection: 'row' }}>
              {[
                { label: t('editorial.weightStart'), value: `${n1(first.value)} ${unit}` },
                { label: t('editorial.weightChange'), value: weights.length > 1 ? changeText : '—' },
              ].map((st, i) => (
                <View key={st.label} style={{ flex: 1, paddingLeft: i === 0 ? 0 : ED.padCompact, borderLeftWidth: i === 0 ? 0 : 1, borderLeftColor: c.edBorder, gap: 2 }}>
                  <Text style={[{ color: c.edMuted }, edType('label')]}>{st.label}</Text>
                  <Text style={[{ color: c.text }, edType('dataSecondary'), { fontSize: Math.round(20 * (font.body / 16)), lineHeight: Math.round(23 * (font.body / 16)), fontWeight: '700' }]}>{st.value}</Text>
                </View>
              ))}
            </View>
          </View>
        </EdCard>
      )}
      <EdCard style={{ gap: ED.gap }}>
        <Text style={[{ color: c.text }, edType('label'), { fontWeight: '700' }]}>{`${t('editorial.weightTitle')} (${unit})`}</Text>
        {chart}
        {weights.length === 0 && noWeights}
      </EdCard>
    </>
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

/**
 * «Metas» (v2, designs 25/26): the title, «Define tu próxima meta.», «Crear meta» (opens the goals screen) and, on the right,
 * ChatGPT's line drawing of a summit with a flag point (drawn in code from tipo-nav-v2/pantallas-v2.html, in the ink color).
 */
export function GoalsCard({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  return (
    <EdCard style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingVertical: 14, paddingHorizontal: ED.padCompact }}>
      <View style={{ flex: 1, gap: 4, alignItems: 'flex-start' }}>
        <DisplayText accessibilityRole="header" style={[{ color: c.text }, edType('sectionTitle'), { fontSize: Math.round(25 * (font.body / 16)), lineHeight: Math.round(30 * (font.body / 16)) }]}>
          {t('editorial.goalsTitle')}
        </DisplayText>
        <Text style={[{ color: c.edMuted }, edType('body')]}>{t('editorial.goalsText')}</Text>
        <EdButton title={t('editorial.goalsAction')} tone="peach" onPress={onPress} accessibilityHint={t('editorial.goalsHint')} style={{ marginTop: 6, paddingHorizontal: 14, borderRadius: 10 }} />
      </View>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: 91, height: 74 }}>
        <Svg width={91} height={74} viewBox="0 0 91 74">
          <Path d="M7 53h74M10 48l10-22 13 11 14-26 15 27 13-9 8 19M12 61h66" stroke={c.text} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Circle cx={47} cy={11} r={4} stroke={c.text} strokeWidth={2} fill="none" />
        </Svg>
      </View>
    </EdCard>
  );
}
