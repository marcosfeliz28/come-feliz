import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { LOCAL_FOODS } from '../data/foods-latam';
import { getDailyTotals, getRecentEntries, listCompleteDays, listWeights } from '../db/repo';
import { currentLocale } from '../i18n';
import { formatNumber } from '../lib/format';
import { dailyGap, mealOptions, weekSnapshot, type CycleData } from '../lib/macroCycle';
import { mealSlotAt } from '../lib/mealSlots';
import type { Goals, MacroTotals, Profile } from '../lib/types';
import { reviewWindow } from '../lib/weeklyReview';
import { spacing, useColors } from '../theme';
import { Text } from './typography';
import { useMacrosAdvanced } from './MacrosLock';
import { Button, Card, Divider, ErrorNote, ListRow, Small, SubHeading } from './ui';

type Props = {
  date: string;
  eaten: MacroTotals;
  hasMeals: boolean;
  complete: boolean;
  trained: boolean;
  hidden: boolean;
  locked: boolean;
  paused: boolean;
  profile: Profile;
  goalOn: (date: string) => Goals;
};

export function MacroCycleCard(props: Props) {
  const { t } = useTranslation();
  const c = useColors();
  const [open, setOpen] = useState(false);
  const [rest, setRest] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const { date, profile, goalOn, eaten, trained, hidden, complete, hasMeals } = props;
  const left = dailyGap(goalOn(date), eaten, profile.weightKg);
  const locale = currentLocale();
  const n = (v: number) => formatNumber(v, locale, 1);
  const mode = trained ? t('cycle.training') : rest ? t('cycle.rest') : t('cycle.noSets');
  return (
    <Card style={{ gap: spacing.sm }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }}
        style={{ minHeight: 48, justifyContent: 'center', gap: spacing.xs }}
        onPress={() => setOpen(!open)}>
        <SubHeading>{t('cycle.title')}</SubHeading>
        <Small>{mode}</Small>
        {!hasMeals && <Small>{t('cycle.noMeals')}</Small>}
        {!hidden && hasMeals && !complete && (
          <>
            <Text style={{ color: c.text }}>{t('cycle.gap', { kcal: n(left.kcal), carbs: n(left.carbs), fat: n(left.fat) })}</Text>
            <Small>{left.protein === null ? t('cycle.checkProtein') : t('cycle.protein', { grams: n(left.protein) })}</Small>
          </>
        )}
        <Small style={{ color: c.primary }}>{open ? t('cycle.close') : t('cycle.open')}</Small>
      </Pressable>
      {open && (
        <>
          {!trained && <Button small variant="secondary" onPress={() => setRest(!rest)}
            title={rest ? t('cycle.unmark') : t('cycle.mark')} />}
          <Small>{trained ? t('cycle.trainingTip') : rest ? t('cycle.restTip') : t('cycle.unknownTip')}</Small>
          {hidden ? <Small>{t('cycle.hidden')}</Small> : <Details key={attempt} {...props} retry={() => setAttempt(a => a + 1)} />}
        </>
      )}
    </Card>
  );
}

function Details({ date, profile, goalOn, eaten, trained, locked, paused, complete, retry }: Props & { retry: () => void }) {
  const { t } = useTranslation();
  const advanced = useMacrosAdvanced();
  const locale = currentLocale();
  const [data, setData] = useState<CycleData | null | 'failed'>(null);
  useFocusEffect(useCallback(() => {
    let live = true;
    const { from, to } = reviewWindow(date);
    setData(null);
    Promise.all([getDailyTotals(from, to), listCompleteDays(from, to), listWeights(), getRecentEntries()])
      .then(([totals, completeDays, weights, recent]) => {
        if (live) setData({ totals, completeDays, weights, recent: recent.filter(e => e.date <= date).map(e => e.foodKey) });
      })
      .catch(() => { if (live) setData('failed'); });
    return () => { live = false; };
  }, [date]));
  if (!data) return <Small>{t('common.loading')}</Small>;
  if (data === 'failed') return <ErrorNote text={t('diary.loadError')} retryLabel={t('common.retry')} onRetry={retry} />;
  const left = dailyGap(goalOn(date), eaten, profile.weightKg);
  const meal = mealSlotAt();
  const options = complete ? [] : mealOptions(LOCAL_FOODS, locale, meal, left, data.recent, trained);
  const week = advanced ? weekSnapshot(date, data, goalOn, profile, locked, paused) : null;
  const n = (v: number) => formatNumber(v, locale, 1);
  const summary = (m: MacroTotals) => t('cycle.summary', { kcal: n(m.kcal), protein: n(m.protein), carbs: n(m.carbs), fat: n(m.fat) });
  return (
    <View style={{ gap: spacing.sm }}>
      {!complete && (
        <>
          <Divider />
          <SubHeading>{t('cycle.alternatives')}</SubHeading>
          {!options.length && <Small>{t('cycle.noOption')}</Small>}
          {options.map(({ source, food }) => (
            <ListRow key={food.key} wrapContent chevron title={food.name}
              subtitle={[source === 'recent' ? t('cycle.recent') : t('cycle.library'), food.servingLabel, summary(food)].join(' · ')}
              onPress={() => router.push({ pathname: '/food', params: { key: food.key, meal, date } })} />
          ))}
        </>
      )}
      {week && (
        <View style={{ gap: spacing.sm }}>
          <Divider />
          <SubHeading>{t('cycle.week')}</SubHeading>
          {week.actual && week.targets ? (
            <>
              <Small>{t('cycle.days', { days: week.days })}</Small>
              <Small>{t('cycle.logged', { value: summary(week.actual) })}</Small>
              <Small>{t('cycle.targets', { value: summary(week.targets) })}</Small>
            </>
          ) : <Small>{t('cycle.noWeek')}</Small>}
          <Small>{t(`cycle.trend.${week.direction ?? 'missing'}`)}</Small>
          <Small>{week.advice === 'change'
            ? t(week.delta > 0 ? 'cycle.raise' : 'cycle.lower', { amount: n(Math.abs(week.delta)) })
            : t(`cycle.advice.${week.advice}`)}</Small>
          {week.advice === 'change' && <Button small title={t('review.title')} variant="secondary" onPress={() => router.push('/weekly-review')} />}
        </View>
      )}
    </View>
  );
}
