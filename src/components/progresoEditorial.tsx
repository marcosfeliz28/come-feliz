import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Polygon, Polyline, Text as SvgText } from 'react-native-svg';

import { currentLocale } from '../i18n';
import { formatNumber, formatWeekdayShort } from '../lib/format';
import type { Locale } from '../lib/types';
import { edType, font, FONT_FAMILY, useColors, useIsLight } from '../theme';
import { CardTitle, CoverPhoto, DisplayText, ED, EdBrand, EdButton, EdCard, Fade } from './editorial';
import { ED_PHOTOS } from './editorialPhotos';
import { Text } from './typography';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** One weigh-in of the week: its day ('YYYY-MM-DD') and the weight in the person's unit. */
export type WeekWeight = { date: string; value: number };

/**
 * The top of «Progreso». Dark: ChatGPT's approved running photo (08) under the brand, the title, «Cada paso cuenta» in italic
 * serif and the short terracotta rule. Light: brand, title and subtitle, then the same photo in a rounded card.
 */
export function ProgressHero({ title, subtitle }: { title: string; subtitle: string }) {
  const c = useColors();
  const light = useIsLight();
  const insets = useSafeAreaInsets();
  if (light) {
    return (
      <View style={{ gap: ED.gap }}>
        <View style={{ height: insets.top + 8 }} />
        <EdBrand look="split" />
        <View style={{ paddingHorizontal: ED.inset, gap: 2 }}>
          <DisplayText accessibilityRole="header" numberOfLines={2} style={[{ color: c.text }, edType('screenTitle')]}>
            {title}
          </DisplayText>
          <Text style={[{ color: c.text }, edType('cardTitle'), { fontStyle: 'italic', fontWeight: '400' }]}>{subtitle}</Text>
        </View>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: 190, marginHorizontal: ED.margin, borderRadius: ED.photoRadius, overflow: 'hidden', backgroundColor: c.edTile }}>
          <CoverPhoto source={ED_PHOTOS.run.large} ratio={ED_PHOTOS.run.ratio} focusX={0.4} focusY={0.35} />
        </View>
      </View>
    );
  }
  return (
    <View style={{ minHeight: 300, justifyContent: 'flex-end', overflow: 'hidden', paddingBottom: 18 }}>
      <CoverPhoto source={ED_PHOTOS.run.large} ratio={ED_PHOTOS.run.ratio} focusX={0.4} focusY={0.4} />
      <Fade color={c.edBackground} from={0} to={1} style={{ top: '30%' }} />
      {/* A soft veil under the brand, so it reads over the bright sky of the photo. */}
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 130 }}>
        <Fade color={c.edBackground} from={0.85} to={0} />
      </View>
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
  const light = useIsLight();
  const [width, setWidth] = useState(0);
  const n1 = (v: number) => formatNumber(v, locale, 1);
  // A weigh-in that is not a number never reaches the chart (it would break the scale and the lines).
  const weights = rawWeights.filter((w) => Number.isFinite(w.value));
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

  const chart = (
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
            {light && pts.length > 1 && (
              <Polygon points={`${x(pts[0].i)},${8 + plotH} ${pts.map((p) => `${x(p.i)},${y(p.v)}`).join(' ')} ${x(pts[pts.length - 1].i)},${8 + plotH}`} fill={c.edMint} fillOpacity={0.1} />
            )}
            {pts.length > 1 && <Polyline points={pts.map((p) => `${x(p.i)},${y(p.v)}`).join(' ')} fill="none" stroke={c.edMint} strokeWidth={2.5} strokeLinejoin="round" />}
            {pts.map((p) => (
              <Circle key={p.i} cx={x(p.i)} cy={y(p.v)} r={5} fill={c.edMint} />
            ))}
          </Svg>
        )}
      </View>
  );
  const noWeights = (
    <View style={{ gap: 8 }}>
      <Text style={[{ color: c.text }, edType('body')]}>{t('editorial.weightNone')}</Text>
      <EdButton title={t('editorial.weightAdd')} tone={light ? 'peach' : 'mint'} onPress={onLog} />
    </View>
  );

  if (light) {
    // The approved light design: «Actual», «Inicio» and «Cambio» in one card, the chart («Peso (kg)») in another.
    const serif = { fontFamily: font.display, fontWeight: '600' as const };
    return (
      <>
        {weights.length > 0 && (
          <EdCard style={{ gap: ED.gap }}>
            <View accessible accessibilityLabel={`${t('editorial.weightNow')}: ${n1(last.value)} ${unit}. ${t('editorial.weightStart')}: ${n1(first.value)} ${unit}. ${t('editorial.weightChange')}: ${weights.length > 1 ? changeText : '—'}`} style={{ gap: ED.gap }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 12 }}>
                <Text style={[{ color: c.text, fontFamily: font.display, fontWeight: '400' }, edType('sectionTitle')]}>{t('editorial.weightNow')}</Text>
                <Text style={[{ color: c.text }, edType('dataMain'), serif]}>{`${n1(last.value)} ${unit}`}</Text>
              </View>
              <View style={{ height: 1, backgroundColor: c.edBorder }} />
              <View style={{ flexDirection: 'row' }}>
                {[
                  { label: t('editorial.weightStart'), value: `${n1(first.value)} ${unit}` },
                  { label: t('editorial.weightChange'), value: weights.length > 1 ? changeText : '—' },
                ].map((st, i) => (
                  <View key={st.label} style={{ flex: 1, paddingLeft: i === 0 ? 0 : ED.padCompact, borderLeftWidth: i === 0 ? 0 : 1, borderLeftColor: c.edBorder, gap: 2 }}>
                    <Text style={[{ color: c.text }, edType('label')]}>{st.label}</Text>
                    <Text style={[{ color: c.text }, edType('dataSecondary'), serif]}>{st.value}</Text>
                  </View>
                ))}
              </View>
            </View>
          </EdCard>
        )}
        <EdCard style={{ gap: ED.gap }}>
          <Text style={[{ color: c.text }, edType('label')]}>{`${t('editorial.weightTitle')} (${unit})`}</Text>
          {chart}
          {weights.length === 0 && noWeights}
        </EdCard>
      </>
    );
  }

  return (
    <EdCard style={{ gap: ED.gap }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: c.edMint, alignItems: 'center', justifyContent: 'center' }}>
          <MaterialCommunityIcons name="scale-bathroom" size={28} color={c.edOnMint} />
        </View>
        <CardTitle>{t('editorial.weightTitle')}</CardTitle>
      </View>
      {chart}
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

/**
 * «Metas» (light «Progreso»): ChatGPT's approved shoe, dumbbell and water photo (11) behind «Define tu próxima meta» and
 * «Crear meta», which opens the goals screen. In the dark design the same photo is only a band at the bottom.
 */
export function GoalsCard({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const light = useIsLight();
  if (!light) {
    return (
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: 190, borderRadius: ED.photoRadius, overflow: 'hidden', backgroundColor: c.edTile }}>
        <CoverPhoto source={ED_PHOTOS.goals.large} ratio={ED_PHOTOS.goals.ratio} focusX={0.4} focusY={0.5} />
      </View>
    );
  }
  return (
    <EdCard style={{ minHeight: 170, padding: 0 }}>
      <CoverPhoto source={ED_PHOTOS.goals.small} ratio={ED_PHOTOS.goals.ratio} focusX={0.85} focusY={0.5} />
      <Fade color={c.edCard} from={1} to={0} direction="right" style={{ width: '75%' }} />
      <View style={{ padding: ED.pad, gap: 8, alignItems: 'flex-start', maxWidth: '62%' }}>
        <DisplayText accessibilityRole="header" style={[{ color: c.text }, edType('sectionTitle')]}>
          {t('editorial.goalsTitle')}
        </DisplayText>
        <Text style={[{ color: c.text }, edType('body')]}>{t('editorial.goalsText')}</Text>
        <EdButton title={t('editorial.goalsAction')} tone="peach" onPress={onPress} accessibilityHint={t('editorial.goalsHint')} />
      </View>
    </EdCard>
  );
}
