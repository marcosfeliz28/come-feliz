import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from '../../components/typography';

import { AdBanner } from '../../components/AdBanner';
import { CalorieChart, LineChart, MacroSplit, type ChartBar } from '../../components/charts';
import { CompareCard } from '../../components/CompareCard';
import { MacrosLocked, useMacrosAdvanced } from '../../components/MacrosLock';
import { WeeklySummaryCard } from '../../components/WeeklySummaryCard';
import { ED, EdScreen, EdSectionTitle } from '../../components/editorial';
import { GoalsCard, NoRecordsCard, ProgressHero, useProgressLayout, WeekMovementCard, WeekWeightCard, type WeekWeight } from '../../components/progresoEditorial';
import { HIGGSFIELD_EMPTY, HIGGSFIELD_OBJECTS, TANDA3_OBJECTS, TOOL_OBJECTS } from '../../components/approvedObjects';
import { Card, Chip, Divider, EmptyState, ErrorNote, InfoNote, ListRow, SectionTitle, Segmented, Small, useTextScale, type IconName } from '../../components/ui';
import { getDailyTotals, getWaterRange, listCompleteDays, listWeights, listWorkoutSetsForDate, type DayTotals, type WeightRow } from '../../db/repo';
import { currentLocale } from '../../i18n';
import { averageOfLogged, dailyBars, hasNoProgressData, weeklyBars } from '../../lib/chartData';
import { fromDateKey, lastNDays, todayKey } from '../../lib/dates';
import { loadKeepingData } from '../../lib/loadGuard';
import { formatDateLong, formatDateShort, formatDayMonth, formatFixed, formatNumber, formatWeekdayShort } from '../../lib/format';
import { macroEnergyShare, sumTotals } from '../../lib/nutrition';
import { buildDays, type PeriodStats, periodStats, previousWeek } from '../../lib/periods';
import { type TrendPoint, trendShown, weightTrend } from '../../lib/trend';
import { displayWeight, weightUnit } from '../../lib/units';
import { useAdvanced, useApp, useGoalsOn } from '../../store/app';
import { usePaqueteThemed } from '../../components/paqueteUnico';
import { font, radius, spacing, useColors } from '../../theme';

type Range = 7 | 30 | 90;

/** `weightsOnly`: only the weigh-ins were read (the food charts are locked); never drawn as the food charts. */
type Data = { from: string; to: string; days: DayTotals[]; weights: WeightRow[]; avgWaterMl: number | null; complete: string[]; weightsOnly?: boolean };

export default function ProgressScreen() {
  const pu = usePaqueteThemed();
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const macrosAdvanced = useMacrosAdvanced();
  const goals = useApp((s) => s.goals);
  // L3-02: a closed week is judged against the goal it had, never recalculated with today's.
  const goalsOn = useGoalsOn();
  const profile = useApp((s) => s.profile);
  // «Ocultar calorías y números»: no calorie or macro figures or charts here either.
  const hideNumbers = useApp((s) => s.hideNumbers);
  const [range, setRange] = useState<Range>(7);
  /** Count only the days the person marked complete (PRO01), when there are some. */
  const [onlyComplete, setOnlyComplete] = useState(false);
  const [data, setData] = useState<Data | null>(null);
  const [week, setWeek] = useState<PeriodStats | null>(null);
  const [trend, setTrend] = useState<TrendPoint[]>([]);
  const advanced = useAdvanced();
  /** The last 7 days (the design's first cards): real weigh-ins and exercise sets, never example data. */
  const [week7, setWeek7] = useState<{ weights: WeekWeight[]; sets: number; activeDays: number } | null>(null);
  const days7 = lastNDays(todayKey(), 7);
  const { margin } = useProgressLayout();

  // The FOOD charts of 30 and 90 days and comparing are Macros Avanzada (or a running plan, or a retired tier):
  // src/lib/access.ts. Weight and its full chart are always free (owner's fixed decision, L3-51): the weight chart of the
  // chosen range shows even when the food charts are locked.
  const locked = range > 7 && !macrosAdvanced;

  /** Which reads failed (last week, last 7 days, the chosen range): say so and keep what is on screen. */
  const [failed, setFailed] = useState({ week: false, week7: false, range: false });
  const flag = (k: 'week' | 'week7' | 'range') => (f: boolean) => setFailed((p) => (p[k] === f ? p : { ...p, [k]: f }));
  const loadError = failed.week || failed.week7 || failed.range;

  const loadWeek = useCallback(() => {
    if (!goalsOn) return Promise.resolve();
    const { from, to } = previousWeek(todayKey());
    return loadKeepingData(
      () => Promise.all([getDailyTotals(from, to), getWaterRange(from, to), listCompleteDays(from, to), listWeights()]),
      ([totals, water, complete, weights]) => {
        const points = weightTrend(weights);
        setTrend(points);
        setWeek(periodStats(buildDays(from, to, totals, water, complete), goalsOn, points));
      },
      flag('week'),
    );
  }, [goalsOn]);

  const loadWeek7 = useCallback(() => {
    const keys = lastNDays(todayKey(), 7);
    const unitsNow = useApp.getState().profile?.units ?? 'metric';
    return loadKeepingData(
      () => Promise.all([listWeights(keys[0], keys[keys.length - 1]), Promise.all(keys.map((k) => listWorkoutSetsForDate(k)))]),
      ([weights, sets]) => {
        // One weigh-in per day: the latest of the day.
        const byDay = new Map(weights.map((w) => [w.date, w.kg]));
        setWeek7({
          weights: keys.filter((k) => byDay.has(k)).map((k) => ({ date: k, value: displayWeight(byDay.get(k)!, unitsNow) })),
          sets: sets.reduce((s, d) => s + d.length, 0),
          activeDays: sets.filter((d) => d.length > 0).length,
        });
      },
      flag('week7'),
    );
  }, []);

  const loadRange = useCallback(() => {
    const keys = lastNDays(todayKey(), range);
    const from = keys[0];
    const to = keys[keys.length - 1];
    // Locked: only the weigh-ins of the range are read (always free); no food totals.
    if (locked) {
      return loadKeepingData(
        () => listWeights(from, to),
        (weights) => setData({ from, to, days: [], weights, avgWaterMl: null, complete: [], weightsOnly: true }),
        flag('range'),
      );
    }
    return loadKeepingData(
      () => Promise.all([getDailyTotals(from, to), listWeights(from, to), getWaterRange(from, to), listCompleteDays(from, to)]),
      ([totals, weights, water, complete]) => {
        const byDate = new Map(totals.map((d) => [d.date, d]));
        const days = keys.map((date) => byDate.get(date) ?? { date, kcal: 0, protein: 0, carbs: 0, fat: 0 });
        // Water: the average of the days with water logged (none: no average, not zero).
        const waterDays = water.filter((w) => w.ml > 0);
        const avgWaterMl = waterDays.length ? waterDays.reduce((s, w) => s + w.ml, 0) / waterDays.length : null;
        setData({ from, to, days, weights, avgWaterMl, complete });
      },
      flag('range'),
    );
  }, [range, locked]);

  // Last week's summary and the weight trend: for every plan and mode.
  useFocusEffect(
    useCallback(() => {
      void loadWeek();
    }, [loadWeek]),
  );
  useFocusEffect(
    useCallback(() => {
      void loadWeek7();
    }, [loadWeek7]),
  );
  useFocusEffect(
    useCallback(() => {
      void loadRange();
    }, [loadRange]),
  );
  const retry = () => {
    void loadWeek();
    void loadWeek7();
    void loadRange();
  };

  const goal = goals?.kcal ?? 2000;
  const completeSet = new Set(data?.complete ?? []);
  const filter = onlyComplete && completeSet.size > 0 ? completeSet : undefined;
  const logged = data?.days.filter((d) => d.kcal > 0 && (!filter || filter.has(d.date))) ?? [];
  const bars = data ? (range === 90 ? weeklyBars(data.from, data.to, data.days, filter) : dailyBars(data.from, data.to, data.days, filter)) : [];
  const avg = averageOfLogged(bars);
  const loggedDays = data ? data.days.filter((d) => d.kcal > 0).length : 0;
  const n = (v: number) => formatNumber(v, locale);
  const chartBars: ChartBar[] = bars.map((b) =>
    range === 90
      ? {
          label: formatDateShort(b.from, locale),
          longLabel: t('progress.weekLabel', { from: formatDayMonth(b.from, locale), to: formatDayMonth(b.to, locale), count: b.days }),
          value: b.value,
        }
      : {
          label: range === 7 ? formatWeekdayShort(b.from, locale) : formatDateShort(b.from, locale),
          sublabel: range === 7 ? formatDateShort(b.from, locale) : undefined,
          longLabel: formatDateLong(b.from, locale),
          value: b.value,
        },
  );
  const trendFor = (weights: WeightRow[]) => {
    const byDate = new Map(trend.map((p) => [p.date, p.trend]));
    const values = weights.map((w) => byDate.get(w.date));
    return values.every((v): v is number => v !== undefined) ? values.map((v) => displayWeight(v, units)) : undefined;
  };
  const share = macroEnergyShare(sumTotals(logged));
  const units = profile?.units ?? 'metric';
  const unit = weightUnit(units);

  /** The weight chart of the chosen range: free in every plan and range (L3-51). */
  const weightCard = (weights: Data['weights']) =>
    weights.length > 0 ? (
      <Card style={{ gap: spacing.md }}>
        <SectionTitle>{t('progress.weightChart')}</SectionTitle>
        <Small>{trendShown(weights) ? t('trend.count', { count: weights.length }) : `${t('trend.count', { count: weights.length })} · ${t('trend.none')}`}</Small>
        <LineChart
          points={weights.map((w) => ({
            x: fromDateKey(w.date).getTime(),
            value: displayWeight(w.kg, units),
            label: formatDateShort(w.date, locale),
          }))}
          trend={trendShown(weights) ? trendFor(weights) : undefined}
          formatValue={(v) => `${formatNumber(v, locale, 1)} ${unit}`}
          accessibilityLabel={trendShown(weights) ? t('trend.chartLabel') : t('trend.chartLabelPoints')}
          legend={{ points: t('trend.legendPoints'), trend: t('trend.legendTrend') }}
        />
      </Card>
    ) : null;

  return (
    <EdScreen contentStyle={{ paddingTop: 0 }}>
      <ProgressHero title={t('progress.title')} subtitle={t('editorial.progressSubtitleLight')} />

      {/* The approved design (26 Nov 2026) with real data only: weight and movement of the last 7 days. */}
      <View style={{ paddingHorizontal: margin, gap: 11, marginTop: 2 }}>
        {loadError && <ErrorNote text={t('progress.loadError')} retryLabel={t('common.retry')} onRetry={retry} />}
        {week7 && (
          <>
            <WeekWeightCard days={days7} weights={week7.weights} unit={unit} locale={locale} onLog={() => router.push('/weight')} />
            <GoalsCard onPress={() => router.push('/goals')} />
            <WeekMovementCard sets={week7.sets} activeDays={week7.activeDays} />
            {week7.weights.length === 0 && week7.sets === 0 && <NoRecordsCard />}
          </>
        )}
      </View>

      {/* What the app already showed on this screen, kept below the design. */}
      <View style={{ paddingHorizontal: margin, paddingTop: ED.group - ED.gap, gap: spacing.xl }}>
      <EdSectionTitle>
        {t('editorial.moreProgress')}
      </EdSectionTitle>
      <Segmented<Range>
        value={range}
        onChange={setRange}
        options={[
          { value: 7, label: t('progress.range.7') },
          { value: 30, label: t('progress.range.30') },
          { value: 90, label: t('progress.range.90') },
        ]}
      />

      {locked ? (
        <>
          <MacrosLocked feature="longCharts" />
          {data && weightCard(data.weights)}
        </>
      ) : !data || data.weightsOnly ? null : hasNoProgressData(data.days, data.weights.length) ? (
        <EmptyState icon="stats-chart-outline" object={HIGGSFIELD_EMPTY.stats} text={t('progress.noData')} />
      ) : (
        <>
          {/* The period and its average, with how many days it includes (PRO01). */}
          <Card style={{ gap: spacing.sm }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: spacing.sm }}>
              {hideNumbers ? <View /> : (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                <Ionicons name="flame" size={20} color={c.primary} accessibilityElementsHidden importantForAccessibility="no" />
                <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{t('progress.avgTitle')}</Text>
              </View>
              )}
              <Small>{`${formatDayMonth(data.from, locale)}\u00A0–\u00A0${formatDayMonth(data.to, locale)}`}</Small>
            </View>
            {hideNumbers ? null : avg.value !== null ? (
              <>
                <Text style={{ color: c.text, fontSize: font.body }}>
                  <Text style={{ fontSize: font.hero, fontWeight: '700', letterSpacing: -0.5 }}>{n(avg.value)}</Text>
                  {` ${t('common.kcal')}`}
                </Text>
                <Small>{t(filter ? 'progress.avgOfComplete' : 'progress.avgOf', { n: avg.days, total: data.days.length })}</Small>
              </>
            ) : (
              <Text style={{ color: c.text, fontSize: font.body }}>{t('progress.avgNone')}</Text>
            )}
            <KpiGroup
              items={[
                {
                  icon: 'water-outline',
                  value: data.avgWaterMl === null ? '—' : formatFixed(data.avgWaterMl / 1000, locale, 1),
                  unit: data.avgWaterMl === null ? undefined : 'L',
                  label: t('progress.avgWater'),
                },
                { icon: 'calendar-outline', value: `${loggedDays}/${data.days.length}`, label: t('progress.daysLogged') },
                { icon: 'checkmark-done-outline', value: `${completeSet.size}/${data.days.length}`, label: t('progress.daysComplete') },
              ]}
            />
          </Card>

          {!hideNumbers && (
          <Card style={{ gap: spacing.md }}>
            <SectionTitle>{t('progress.caloriesChart')}</SectionTitle>
            {range === 90 && <Small>{t('progress.weeklyNote')}</Small>}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm }}>
              <Chip
                icon="checkmark-done-outline"
                label={t('progress.onlyComplete')}
                kind="toggle"
                selected={onlyComplete && completeSet.size > 0}
                onPress={() => setOnlyComplete((v) => !v)}
              />
            </View>
            {onlyComplete && completeSet.size === 0 && <Small>{t('progress.onlyCompleteNone')}</Small>}
            <CalorieChart
              bars={chartBars}
              goal={goal}
              goalLabel={t('progress.goalLine', { kcal: n(goal) })}
              formatValue={(v) => `${n(v)} ${t('common.kcal')}`}
              noRecord={t('progress.noRecord')}
              hint={t(range === 90 ? 'progress.chartHintWeek' : 'progress.chartHint')}
              tableLabels={{ show: t('progress.showTable'), hide: t('progress.hideTable') }}
              labelEvery={range === 7 ? 1 : range === 30 ? 7 : 3}
              showValues={range === 7}
            />
            <InfoNote icon="calendar-outline" title={t('progress.completeTitle', { n: completeSet.size, total: data.days.length })} text={t('progress.noZero')} />
          </Card>
          )}

          {!hideNumbers && logged.length > 0 && (
            <Card style={{ gap: spacing.md }}>
              <SectionTitle>{t('progress.macrosChart')}</SectionTitle>
              <MacroSplit
                protein={share.protein}
                carbs={share.carbs}
                fat={share.fat}
                labels={{ protein: t('macros.protein'), carbs: t('macros.carbs'), fat: t('macros.fat') }}
              />
            </Card>
          )}

          {weightCard(data.weights)}
        </>
      )}

      {/* After the period and its charts (board 4): last week's summary and the habits. */}
      {!hideNumbers && goals && week && (week.logged > 0 || week.weightChange !== null) && <WeeklySummaryCard stats={week} goals={goalsOn ? goalsOn(week.to) : goals} units={units} />}
      <Card leadCell style={{ paddingVertical: spacing.xs }}>
        <ListRow icon="calendar-outline" image={pu.tuMes} title={t('month.title')} subtitle={t('month.rowHint')} chevron onPress={() => router.push('/month')} />
        <ListRow icon="flame-outline" image={TANDA3_OBJECTS.inv14.row} title={t('consistency.title')} subtitle={t('consistency.rowHint')} chevron onPress={() => router.push('/consistency')} />
        <ListRow icon="checkbox-outline" image={TANDA3_OBJECTS.inv15.row} title={t('habits.title')} subtitle={t('habits.rowHint')} chevron onPress={() => router.push('/habits')} />
        <ListRow icon="ribbon-outline" image={HIGGSFIELD_OBJECTS.wins} title={t('wins.title')} subtitle={t('wins.rowHint')} chevron onPress={() => router.push('/wins')} />
        <ListRow icon="medkit-outline" image={HIGGSFIELD_OBJECTS.supplements} title={t('supplements.title')} subtitle={t('supplements.rowHint')} chevron onPress={() => router.push('/supplements')} />
        <ListRow icon="barbell-outline" image={HIGGSFIELD_OBJECTS.workout} title={t('workout.title')} subtitle={t('workout.rowHint')} chevron onPress={() => router.push('/workout')} />
        <ListRow icon="list-outline" image={TOOL_OBJECTS.routines} title={t('routines.title')} subtitle={t('routines.rowHint')} chevron onPress={() => router.push('/routines')} />
      </Card>

      {advanced && (
        <Card leadCell style={{ paddingVertical: spacing.xs }}>
          <ListRow icon="body-outline" image={HIGGSFIELD_OBJECTS.measurements} title={t('measurements.title')} subtitle={t('measurements.rowHint')} chevron onPress={() => router.push('/measurements')} />
          <Divider />
          <ListRow
            icon="images-outline"
            image={TANDA3_OBJECTS.inv17.row}
            title={t('progressPhotos.title')}
            subtitle={t('progressPhotos.rowHint')}
            chevron
            onPress={() => router.push('/progress-photos')}
          />
        </Card>
      )}

      {/* Comparing weeks checks Macros Avanzada inside the card (src/components/CompareCard.tsx). */}
      {advanced && goals && <CompareCard goals={goals} units={units} />}
      <AdBanner />
      </View>
    </EdScreen>
  );
}

type KpiItem = { label: string; value: string; unit?: string; icon: IconName };

/**
 * Three small figures under the average. Side by side as tiles when each one has room for its label
 * at the current text size; otherwise as rows (narrow phones, large text), so no label is ever cut.
 */
function KpiGroup({ items }: { items: KpiItem[] }) {
  const c = useColors();
  const scale = useTextScale();
  const [width, setWidth] = useState(0);
  const tiles = width > 0 && (width - spacing.sm * (items.length - 1)) / items.length >= 112 * scale;
  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={tiles ? { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm } : { marginTop: spacing.sm, borderRadius: radius.lg, backgroundColor: c.surfaceAlt, paddingHorizontal: spacing.md }}
    >
      {items.map((k, i) => {
        const a11y = `${k.label}: ${k.value}${k.unit ? ` ${k.unit}` : ''}`;
        const value = (
          <Text style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>
            {k.value}
            {k.unit ? <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '400' }}> {k.unit}</Text> : null}
          </Text>
        );
        return tiles ? (
          <View
            key={k.label}
            accessible
            accessibilityLabel={a11y}
            style={{ flex: 1, padding: spacing.sm + 2, gap: 4, borderRadius: radius.lg, backgroundColor: c.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: c.border }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name={k.icon} size={20} color={k.icon.startsWith('water') ? c.water : c.primary} accessibilityElementsHidden importantForAccessibility="no" />
              {value}
            </View>
            <Text style={{ color: c.textMuted, fontSize: font.meta }}>{k.label}</Text>
          </View>
        ) : (
          <View
            key={k.label}
            accessible
            accessibilityLabel={a11y}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.sm,
              minHeight: 48,
              paddingVertical: spacing.sm,
              borderTopWidth: i === 0 ? 0 : 1,
              borderTopColor: c.border,
            }}
          >
            <Ionicons name={k.icon} size={18} color={c.brand} accessibilityElementsHidden importantForAccessibility="no" />
            <Text style={{ flex: 1, color: c.textMuted, fontSize: font.body }}>{k.label}</Text>
            {value}
          </View>
        );
      })}
    </View>
  );
}
