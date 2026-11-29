import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useWindowDimensions, View, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Circle, Line, Path, Polygon, Polyline, Text as SvgText } from 'react-native-svg';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { currentLocale } from '../i18n';
import { dayLabelSize } from '../lib/chartLayout';
import { formatNumber, formatWeekdayShort } from '../lib/format';
import type { Locale } from '../lib/types';
import { BRAND } from '../config';
import { ED_TYPE, edType, font, FONT_FAMILY, useColors, useIsLight } from '../theme';
import { CoverPhoto, DisplayText, ED, EdButton, EdCard } from './editorial';
import { ED_PHOTOS } from './editorialPhotos';
import { Text } from './typography';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** One weigh-in of the week: its day ('YYYY-MM-DD') and the weight in the person's unit. */
export type WeekWeight = { date: string; value: number };

/**
 * Premium V1 layout of «Progreso» (assets/ui/editorial-premium-v1/progreso.css, approved by Marcos 28 Nov 2026 for the standard
 * empty state only): side margin 22 (16 on a narrow phone, below 360), cards of 21 radius with a 2 px contact edge and a soft shadow,
 * 12/16 padding (16 all round when narrow) and card titles of 27 px (a size of the specimen, not of `ED_TYPE.cardTitle`).
 */
export function useProgressLayout() {
  const { width } = useWindowDimensions();
  const light = useIsLight();
  const compact = width < 360;
  const margin = compact ? 16 : 22;
  const card: ViewStyle = {
    paddingVertical: compact ? 16 : 12,
    paddingHorizontal: 16,
    boxShadow: light ? '0 2px 0 #D8D8CF, 0 9px 18px rgba(24,62,51,0.043)' : '0 2px 0 #0A1511, 0 9px 18px rgba(0,0,0,0.2)',
  };
  return { compact, margin, card, cardRadius: 21 };
}

/** The 27/28.6 card title of the Progreso specimen (Source Serif 4, 630 shown as 600), scaled with the text size setting. */
function specimenTitle(): TextStyle {
  const base = edType('cardTitle');
  const k = Number(base.fontSize) / ED_TYPE.cardTitle.size;
  return { ...base, fontSize: Math.round(27 * k), lineHeight: Math.round(28.6 * k), letterSpacing: Math.round(27 * k * -0.025 * 100) / 100 };
}

function SpecimenTitle({ children }: { children: string }) {
  const c = useColors();
  return (
    <DisplayText accessibilityRole="header" style={[{ color: c.text }, specimenTitle()]}>
      {children}
    </DisplayText>
  );
}

/**
 * The top of «Progreso» (premium V1): brand (COME in ink, FELIZ in the action color) over a hairline, the 47 px title,
 * «Cada paso cuenta.» in the secondary ink and ChatGPT's approved jogger photo (23) in a 22 radius card with the
 * «Escena ilustrativa» pill. Light and dark share this layout; only the tokens change.
 */
export function ProgressHero({ title, subtitle }: { title: string; subtitle: string }) {
  const { t } = useTranslation();
  const c = useColors();
  const light = useIsLight();
  const insets = useSafeAreaInsets();
  const { compact, margin } = useProgressLayout();
  const brand = edType('brand');
  const titleStyle = edType('screenTitle');
  const k = Number(titleStyle.fontSize) / ED_TYPE.screenTitle.size;
  const size = Math.round((compact ? 46 : 47) * k);
  const [first, ...rest] = BRAND.appName.split(' ');
  return (
    <View>
      <View accessible accessibilityLabel={BRAND.appName} style={{ marginHorizontal: margin, paddingTop: insets.top + 31, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: light ? '#C9D0C8' : '#3E574B' }}>
        <DisplayText style={{ color: c.text, ...brand, lineHeight: Math.round(25 * (Number(brand.fontSize) / 25)), textTransform: 'uppercase' }}>
          {first}
          <DisplayText style={{ color: c.edPeach, ...brand, textTransform: 'uppercase' }}>{` ${rest.join(' ')}`}</DisplayText>
        </DisplayText>
      </View>
      <View style={{ marginHorizontal: margin, marginTop: 10, marginBottom: 12 }}>
        <DisplayText accessibilityRole="header" numberOfLines={2} style={[{ color: c.text }, titleStyle, { fontSize: size, lineHeight: Math.round(size * 0.97), letterSpacing: Math.round(size * -0.045 * 100) / 100 }]}>
          {title}
        </DisplayText>
        <Text style={[{ color: c.edMuted, marginTop: 5 }, edType('body'), { lineHeight: Math.round(Number(edType('body').fontSize) * (23 / 17)) }]}>{subtitle}</Text>
      </View>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{
          height: compact ? 179 : 226,
          marginHorizontal: margin,
          borderRadius: 22,
          overflow: 'hidden',
          backgroundColor: c.edTile,
          boxShadow: '0 8px 22px rgba(24,62,51,0.10)',
        }}
      >
        <CoverPhoto source={ED_PHOTOS.progressHero.large} ratio={ED_PHOTOS.progressHero.ratio} focusX={0.5} focusY={0.5} />
        <View style={{ position: 'absolute', left: 12, bottom: 11, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.6)', paddingVertical: 6, paddingHorizontal: 11, backgroundColor: 'rgba(247,245,241,0.92)' }}>
          <Text style={[{ color: '#183E33' }, edType('button'), { lineHeight: 21 }]}>{t('editorial.coachScene')}</Text>
        </View>
      </View>
    </View>
  );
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
  const { card, cardRadius } = useProgressLayout();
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
    <View accessible accessibilityRole="image" accessibilityLabel={a11y} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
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
              <SvgText key={`d${d}`} x={x(i)} y={H - 4} fontSize={dayLabelSize(plotW / days.length)} fill={c.edMuted} textAnchor="middle" fontFamily={FONT_FAMILY}>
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
  // Nothing logged this week (premium V1, approved): the title, then a soft panel with the plain sentence and the action. No empty chart.
  const noWeights = (
    <View style={{ gap: 11 }}>
      <SpecimenTitle>{`${t('editorial.weightTitle')} (${unit})`}</SpecimenTitle>
      <View style={{ gap: 10, alignItems: 'flex-start', borderRadius: 15, backgroundColor: c.edChart, padding: 13 }}>
        <Text style={[{ color: c.text }, edType('body'), { lineHeight: 23 }]}>{t('editorial.weightNone')}</Text>
        {/* The button's 3 px lip is not layout in the specimen (its shadow is): the negative margin gives it back. */}
        <EdButton title={t('editorial.weightAdd')} tone="peach" onPress={onLog} style={{ marginBottom: -3 }} />
      </View>
    </View>
  );

  // v2 (designs 25/26): «PESO ACTUAL» card with «Actual», the figure, «Inicio» and «Cambio»; then the chart card.
  // Light and dark are the same layout. Real weigh-ins only (the design's example figures are not installed).
  const serif = { fontFamily: font.display, fontWeight: '700' as const };
  return (
    <>
      {weights.length > 0 && (
        <EdCard radiusValue={cardRadius} style={[card, { gap: ED.gap }]}>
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
      <EdCard radiusValue={cardRadius} style={[card, { gap: ED.gap }]}>
        {weights.length === 0 ? (
          noWeights
        ) : (
          <>
            <Text style={[{ color: c.text }, edType('label'), { fontWeight: '700' }]}>{`${t('editorial.weightTitle')} (${unit})`}</Text>
            {chart}
          </>
        )}
      </EdCard>
    </>
  );
}

/** «Movimiento» of the last 7 days: the exercise sets logged (Entrenar) and the days that have any. */
export function WeekMovementCard({ sets, activeDays }: { sets: number; activeDays: number }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const { card, cardRadius } = useProgressLayout();
  const metric = edType('dataSecondary');
  const mk = Number(metric.fontSize) / ED_TYPE.dataSecondary.size;
  return (
    <EdCard radiusValue={cardRadius} style={[card, { gap: 17 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: c.edChart, alignItems: 'center', justifyContent: 'center' }}>
          {/* The runner of the premium V1 specimen (24 grid, 2 stroke), drawn at 29. */}
          <Svg width={29} height={29} viewBox="0 0 24 24">
            <Circle cx={14} cy={4} r={2} stroke={c.edMint} strokeWidth={2} fill="none" />
            <Path d="m11 8 4 2-2 4 4 3m-6-9-3 4-4 1m9 1-3 5-4 2m7-7 5-1" stroke={c.edMint} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </View>
        <SpecimenTitle>{t('editorial.movementWeekTitle')}</SpecimenTitle>
      </View>
      <View style={{ flexDirection: 'row' }}>
        {[
          { v: formatNumber(sets, locale), l: t('editorial.movementWeekSets') },
          { v: formatNumber(activeDays, locale), l: t('editorial.movementWeekDays') },
        ].map((s, i) => (
          <View key={s.l} accessible accessibilityLabel={`${s.l}: ${s.v}`} style={{ flex: 1, paddingLeft: i === 0 ? 0 : ED.padCompact, borderLeftWidth: i === 0 ? 0 : 1, borderLeftColor: c.edBorder, gap: 2 }}>
            <Text style={[{ color: c.text }, metric, { fontSize: Math.round(26 * mk), lineHeight: Math.round(29 * mk) }]}>{s.v}</Text>
            <Text style={[{ color: c.text }, edType('note'), { lineHeight: Math.round(Number(edType('note').fontSize) * 1.3) }]}>{s.l}</Text>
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
  const { card, cardRadius } = useProgressLayout();
  return (
    <EdCard radiusValue={cardRadius} style={[card, { gap: 8 }]}>
      <SpecimenTitle>{t('editorial.emptyTitle')}</SpecimenTitle>
      <Text style={[{ color: c.edMuted }, edType('note'), { lineHeight: Math.round(Number(edType('note').fontSize) * 1.4) }]}>{t('editorial.emptyText')}</Text>
    </EdCard>
  );
}

/**
 * «Metas» (v2, designs 25/26): the title, «Define tu próxima meta.», «Crear meta» (opens the goals screen) and, on the right,
 * ChatGPT's premium V1 line drawing of a summit with a flag point (drawn in code from editorial-premium-v1/progreso.html, in the ink color).
 */
export function GoalsCard({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const { card, cardRadius } = useProgressLayout();
  return (
    <EdCard radiusValue={cardRadius} style={[card, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 7 }]}>
      <View style={{ flex: 1, alignItems: 'flex-start' }}>
        <SpecimenTitle>{t('editorial.goalsTitle')}</SpecimenTitle>
        <Text style={[{ color: c.edMuted, marginTop: 3 }, edType('body'), { lineHeight: 23 }]}>{t('editorial.goalsText')}</Text>
        <EdButton title={t('editorial.goalsAction')} tone="peach" onPress={onPress} accessibilityHint={t('editorial.goalsHint')} style={{ marginTop: 12, marginBottom: -3 }} />
      </View>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: 54, height: 54 }}>
        <Svg width={54} height={54} viewBox="0 0 64 64">
          <Path d="M5 53h54M9 44l11-25 11 14 12-23 13 34" stroke={c.text} strokeWidth={1.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Circle cx={43} cy={10} r={3} stroke={c.text} strokeWidth={1.6} fill="none" />
        </Svg>
      </View>
    </EdCard>
  );
}
