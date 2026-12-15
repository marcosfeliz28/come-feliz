import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PixelRatio, View, useWindowDimensions } from 'react-native';
import { Text } from './typography';

import { getDailyTotals, getWaterRange, listCompleteDays, listWeights } from '../db/repo';
import { currentLocale } from '../i18n';
import { todayKey } from '../lib/dates';
import { formatNumber } from '../lib/format';
import { visibleNutrientRows } from '../lib/hideNumbers';
import { buildDays, compareStats, type PeriodStats, periodStats, rollingPeriods } from '../lib/periods';
import { weightTrend } from '../lib/trend';
import type { Goals, UnitSystem } from '../lib/types';
import { displayWeight, weightUnit } from '../lib/units';
import { useApp, useGoalsOn } from '../store/app';
import { font, spacing, TEXT_SCALES, typeSize, useColors } from '../theme';
import { TANDA3_OBJECTS } from './approvedObjects';
import { MacrosLocked, useMacrosAdvanced } from './MacrosLock';
import { Card, DecorImage, Segmented, SectionTitle, Small, WordFitText } from './ui';

type Span = 7 | 30;

/**
 * Improvement 38 (Avanzado): the last 7 or 30 days next to the 7 or 30 before. Averages are per
 * logged day, so a period with fewer logged days still compares fairly.
 */
/** Column headers are secondary text in narrow columns: they may shrink below WORD_FIT_MIN_SIZE so «anteriores» never splits at 1,3 / 2,0 (QA 74). */
export const HEADER_MIN_SIZE = 7;

/** From this system/app font scale the label gets its own line, so the three value columns share the whole width and «Diferencia» keeps growing (OUKITEL: 53x9 px, it did not scale). */
export const COMPARE_STACK_SCALE = 1.15;

export function CompareCard({ goals, units }: { goals: Goals; units: UnitSystem }) {
  // Macros Avanzada (audit E4): the card checks access itself, wherever it is placed.
  return useMacrosAdvanced() ? <CompareWeeks goals={goals} units={units} /> : <MacrosLocked feature="compareWeeks" />;
}

function CompareWeeks({ goals, units }: { goals: Goals; units: UnitSystem }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const hideNumbers = useApp((s) => s.hideNumbers);
  // L3-02: each day against the goal it had that day.
  const goalsOn = useGoalsOn();
  const [span, setSpan] = useState<Span>(7);
  const { fontScale } = useWindowDimensions();
  // The in-app «Muy grande» (xlarge, 1,35) is separate from the Android system scale: OUKITEL kept the row at 53x9 px with it (Dot, C52).
  const appScale = useApp((s) => TEXT_SCALES[s.textSize] ?? 1);
  const stacked = Math.max(1, fontScale, PixelRatio.getFontScale?.() ?? 1, appScale) >= COMPARE_STACK_SCALE;
  const [data, setData] = useState<{ current: PeriodStats; previous: PeriodStats } | null>(null);

  useFocusEffect(
    useCallback(() => {
      const { current, previous } = rollingPeriods(todayKey(), span);
      Promise.all([
        getDailyTotals(previous.from, current.to),
        getWaterRange(previous.from, current.to),
        listCompleteDays(previous.from, current.to),
        listWeights(),
      ]).then(([totals, water, complete, weights]) => {
        const trend = weightTrend(weights);
        setData({
          current: periodStats(buildDays(current.from, current.to, totals, water, complete), goalsOn ?? goals, trend),
          previous: periodStats(buildDays(previous.from, previous.to, totals, water, complete), goalsOn ?? goals, trend),
        });
      });
    }, [span, goals, goalsOn]),
  );

  const unit = weightUnit(units);
  const delta = data ? compareStats(data.current, data.previous) : null;
  const n = (v: number | null | undefined, digits = 0, suffix = '') => (v == null ? '—' : `${formatNumber(v, locale, digits)}${suffix}`);
  const signed = (v: number | null, digits = 0, suffix = '') =>
    v == null ? '' : `${v > 0 ? '+' : v < 0 ? '−' : '±'}${formatNumber(Math.abs(v), locale, digits)}${suffix}`;
  const kgDigits = 1;
  const w = (kg: number | null) => (kg == null ? null : displayWeight(kg, units));

  const rows = data
    ? [
        { key: 'kcal', label: t('compare.kcal'), a: n(data.current.avg?.kcal), b: n(data.previous.avg?.kcal), d: signed(delta!.kcal) },
        { key: 'protein', label: t('compare.protein'), a: n(data.current.avg?.protein, 0, ' g'), b: n(data.previous.avg?.protein, 0, ' g'), d: signed(delta!.protein, 0, ' g') },
        { key: 'carbs', label: t('compare.carbs'), a: n(data.current.avg?.carbs, 0, ' g'), b: n(data.previous.avg?.carbs, 0, ' g'), d: signed(delta!.carbs, 0, ' g') },
        { key: 'fat', label: t('compare.fat'), a: n(data.current.avg?.fat, 0, ' g'), b: n(data.previous.avg?.fat, 0, ' g'), d: signed(delta!.fat, 0, ' g') },
        { key: 'logged', label: t('compare.logged'), a: `${data.current.logged}/${span}`, b: `${data.previous.logged}/${span}`, d: signed(delta!.logged) },
        {
          key: 'water',
          label: t('compare.water'),
          a: n(data.current.avgWaterMl == null ? null : data.current.avgWaterMl / 1000, 1, ' L'),
          b: n(data.previous.avgWaterMl == null ? null : data.previous.avgWaterMl / 1000, 1, ' L'),
          d: signed(delta!.waterMl == null ? null : delta!.waterMl / 1000, 1, ' L'),
        },
        {
          key: 'weight',
          label: t('compare.weight'),
          a: signed(w(data.current.weightChange), kgDigits, ` ${unit}`) || '—',
          b: signed(w(data.previous.weightChange), kgDigits, ` ${unit}`) || '—',
          d: '',
        },
      ]
    : [];

  return (
    <Card style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <DecorImage source={TANDA3_OBJECTS.inv19.row} />
        <View style={{ flex: 1 }}>
          <SectionTitle>{t('compare.title')}</SectionTitle>
        </View>
      </View>
      <Segmented<Span>
        value={span}
        onChange={setSpan}
        options={[
          { value: 7, label: t('compare.weeks') },
          { value: 30, label: t('compare.months') },
        ]}
      />
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        {!stacked && <Text style={{ flex: 2, color: c.textMuted, fontSize: font.meta }} />}
        {/* WordFitText: «Diferencia» is one word, so it never splits mid-word (QA 73). With a large font the three headers get equal columns. */}
        <WordFitText text={t(span === 7 ? 'compare.last7' : 'compare.last30')} style={{ flex: 1.2, color: c.textMuted, fontSize: font.meta, textAlign: 'right' }} minSize={HEADER_MIN_SIZE} />
        <WordFitText text={t(span === 7 ? 'compare.prev7' : 'compare.prev30')} style={{ flex: 1.2, color: c.textMuted, fontSize: font.meta, textAlign: 'right' }} minSize={HEADER_MIN_SIZE} />
        <WordFitText text={t('compare.diff')} style={{ flex: stacked ? 1.2 : 1, color: c.textMuted, fontSize: font.meta, textAlign: 'right' }} minSize={HEADER_MIN_SIZE} />
      </View>
      {visibleNutrientRows(rows, hideNumbers).map((r) => (
        <View key={r.key} style={stacked ? { gap: spacing.xs } : { flexDirection: 'row', gap: spacing.sm }} accessible accessibilityLabel={`${r.label}: ${r.a}, ${r.b}, ${r.d}`}>
          <WordFitText text={r.label} style={{ ...(stacked ? null : { flex: 2 }), color: c.text, fontSize: typeSize('label') }} />
          <View style={stacked ? { flexDirection: 'row', gap: spacing.sm } : { flex: 3.4, flexDirection: 'row', gap: spacing.sm }}>
            <Text style={{ flex: 1.2, color: c.text, fontSize: typeSize('label'), fontWeight: '600', textAlign: 'right' }}>{r.a}</Text>
            <Text style={{ flex: 1.2, color: c.textMuted, fontSize: typeSize('label'), textAlign: 'right' }}>{r.b}</Text>
            <Text style={{ flex: stacked ? 1.2 : 1, color: c.textMuted, fontSize: typeSize('label'), textAlign: 'right' }}>{r.d}</Text>
          </View>
        </View>
      ))}
      <Small>{t('compare.note')}</Small>
    </Card>
  );
}
