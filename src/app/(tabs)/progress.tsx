import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';

import { AdBanner } from '../../components/AdBanner';
import { BarChart, LineChart, MacroSplit } from '../../components/charts';
import { LockedCard } from '../../components/LockedCard';
import { Card, EmptyState, Screen, Segmented, SectionTitle, Small } from '../../components/ui';
import { getDailyTotals, getWaterRange, listWeights, type DayTotals, type WeightRow } from '../../db/repo';
import { currentLocale } from '../../i18n';
import { fromDateKey, lastNDays, todayKey } from '../../lib/dates';
import { formatDateShort, formatNumber } from '../../lib/format';
import { macroEnergyShare, sumTotals } from '../../lib/nutrition';
import { hasFeature } from '../../lib/tiers';
import { displayWeight, weightUnit } from '../../lib/units';
import { useApp, useTier } from '../../store/app';
import { font, spacing, useColors } from '../../theme';

type Range = 7 | 30 | 90;

type Data = { days: DayTotals[]; weights: WeightRow[]; avgWaterMl: number };

export default function ProgressScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const tier = useTier();
  const goals = useApp((s) => s.goals);
  const profile = useApp((s) => s.profile);
  const [range, setRange] = useState<Range>(7);
  const [data, setData] = useState<Data | null>(null);

  const locked = range > 7 && !hasFeature(tier, 'advancedStats');

  useFocusEffect(
    useCallback(() => {
      if (locked) return;
      const keys = lastNDays(todayKey(), range);
      const from = keys[0];
      const to = keys[keys.length - 1];
      Promise.all([getDailyTotals(from, to), listWeights(from, to), getWaterRange(from, to)]).then(([totals, weights, water]) => {
        const byDate = new Map(totals.map((d) => [d.date, d]));
        const days = keys.map((date) => byDate.get(date) ?? { date, kcal: 0, protein: 0, carbs: 0, fat: 0 });
        const waterDays = water.filter((w) => w.ml > 0);
        const avgWaterMl = waterDays.length ? waterDays.reduce((s, w) => s + w.ml, 0) / waterDays.length : 0;
        setData({ days, weights, avgWaterMl });
      });
    }, [range, locked]),
  );

  const goal = goals?.kcal ?? 2000;
  const logged = data?.days.filter((d) => d.kcal > 0) ?? [];
  const avg = logged.length ? logged.reduce((s, d) => s + d.kcal, 0) / logged.length : 0;
  const onTarget = logged.filter((d) => d.kcal >= goal * 0.8 && d.kcal <= goal * 1.05).length;
  const share = macroEnergyShare(sumTotals(logged));
  const units = profile?.units ?? 'metric';
  const unit = weightUnit(units);

  return (
    <Screen>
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
        <LockedCard title={t('progress.lockedTitle')} body={t('progress.lockedBody')} icon="stats-chart" />
      ) : !data ? null : logged.length === 0 && data.weights.length === 0 ? (
        <EmptyState icon="stats-chart-outline" text={t('progress.noData')} />
      ) : (
        <>
          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <Kpi label={t('progress.avgCalories')} value={`${formatNumber(avg, locale)}`} unit="kcal" />
            <Kpi label={t('progress.daysOnTarget')} value={`${onTarget}/${logged.length}`} />
            <Kpi label={t('progress.avgWater')} value={formatNumber(data.avgWaterMl / 1000, locale, 1)} unit="L" />
          </View>

          <Card style={{ gap: spacing.md }}>
            <SectionTitle right={<Small>{`— ${t('progress.goalLine')} ${formatNumber(goal, locale)}`}</Small>}>{t('progress.caloriesChart')}</SectionTitle>
            <BarChart
              data={data.days.map((d) => ({
                label: range === 7 ? new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(fromDateKey(d.date)) : formatDateShort(d.date, locale),
                value: d.kcal,
              }))}
              goal={goal}
              labelEvery={range === 7 ? 1 : range === 30 ? 7 : 21}
              accessibilityLabel={`${t('progress.caloriesChart')}: ${t('progress.avgCalories')} ${formatNumber(avg, locale)} kcal`}
            />
          </Card>

          {logged.length > 0 && (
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

          {data.weights.length > 0 && (
            <Card style={{ gap: spacing.md }}>
              <SectionTitle>{t('progress.weightChart')}</SectionTitle>
              {data.weights.length > 1 ? (
                <LineChart
                  points={data.weights.map((w) => ({
                    x: fromDateKey(w.date).getTime(),
                    value: displayWeight(w.kg, units),
                    label: formatDateShort(w.date, locale),
                  }))}
                  formatValue={(v) => `${formatNumber(v, locale, 1)} ${unit}`}
                  accessibilityLabel={t('progress.weightChart')}
                />
              ) : (
                <Text style={{ color: c.text, fontSize: font.title, fontWeight: '800' }}>
                  {formatNumber(displayWeight(data.weights[0].kg, units), locale, 1)} {unit}
                </Text>
              )}
            </Card>
          )}
        </>
      )}
      <AdBanner />
    </Screen>
  );
}

function Kpi({ label, value, unit }: { label: string; value: string; unit?: string }) {
  const c = useColors();
  return (
    <Card style={{ flex: 1, padding: spacing.md, gap: 4 }}>
      <Text style={{ color: c.text, fontSize: font.large, fontWeight: '800' }}>
        {value}
        {unit ? <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '400' }}> {unit}</Text> : null}
      </Text>
      <Text style={{ color: c.textMuted, fontSize: font.small }} numberOfLines={2}>
        {label}
      </Text>
    </Card>
  );
}
