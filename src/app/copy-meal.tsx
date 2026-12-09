import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '../components/typography';

import { HIGGSFIELD_EMPTY } from '../components/approvedObjects';
import { EdCard } from '../components/editorial';
import { EdSubScreen } from '../components/edSubScreen';
import { Body, Button, EmptyState, ErrorNote, Small } from '../components/ui';
import { copyMeal, type DayMeal, listDayMeals } from '../db/repo';
import { currentLocale } from '../i18n';
import { dateParam, daysBetween, todayKey } from '../lib/dates';
import { todayRoute } from '../lib/diaryNavigation';
import { loadKeepingData } from '../lib/loadGuard';
import { formatDateLong, formatNumber } from '../lib/format';
import { isMealType } from '../lib/meals';
import { useApp } from '../store/app';
import { spacing, type, useColors } from '../theme';

/**
 * Improvement 13: copy a meal from another day (e.g. yesterday's breakfast) into this day's meal.
 * The copy keeps each food's own nutrients and portion; the Today screen offers to undo it.
 */
export default function CopyMealScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const hideNumbers = useApp((s) => s.hideNumbers);
  const params = useLocalSearchParams<{ meal?: string; date?: string }>();
  const meal = isMealType(params.meal) ? params.meal : 'breakfast';
  const date = dateParam(params.date);
  const setUndo = useApp((s) => s.setUndo);
  const touchData = useApp((s) => s.touchData);
  const [days, setDays] = useState<DayMeal[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  /** Reading the earlier days failed: say so instead of showing nothing, and offer to try again. */
  const [loadError, setLoadError] = useState(false);
  const load = useCallback(() => {
    void loadKeepingData(() => listDayMeals(meal, date), setDays, setLoadError);
  }, [meal, date]);
  useFocusEffect(load);

  const label = (day: string) => {
    const age = daysBetween(day, todayKey());
    return age === 0 ? t('common.today') : age === 1 ? t('common.yesterday') : formatDateLong(day, locale);
  };

  const busyRef = useRef(false);
  const copy = async (from: DayMeal) => {
    // The ref stops a second tap before the next render (point 84); `busy` only drives the spinner.
    if (busy || busyRef.current) return;
    busyRef.current = true;
    setBusy(from.date);
    try {
      const ids = await copyMeal({ date: from.date, meal }, { date, meal });
      setUndo({ message: t('copyMeal.done', { count: ids.length, meal: t(`meals.${meal}`) }), ids });
      touchData();
      router.dismissTo(todayRoute(date));
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  };

  return (
    <EdSubScreen title={t('copyMeal.title', { meal: t(`meals.${meal}`) })}>
      <Small>{t('copyMeal.hint', { day: label(date) })}</Small>
      {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}
      {days !== null && days.length === 0 && <EmptyState icon="copy-outline" object={HIGGSFIELD_EMPTY.copyMeal} text={t('copyMeal.empty', { meal: t(`meals.${meal}`) })} />}
      {days?.map((day) => (
        <EdCard key={day.date} style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ flex: 1, color: c.text, ...type.subtitle }}>{label(day.date)}</Text>
            {!hideNumbers && (
              <Text style={{ color: c.text, ...type.bodyStrong }}>
                {formatNumber(day.kcal, locale)} {t('common.kcal')}
              </Text>
            )}
          </View>
          <Body muted>{day.entries.map((e) => e.name).join(' · ')}</Body>
          <Button
            title={t('copyMeal.copy', { count: day.entries.length })}
            icon="copy-outline"
            variant="secondary"
            small
            loading={busy === day.date}
            disabled={!!busy}
            onPress={() => copy(day)}
          />
        </EdCard>
      ))}
    </EdSubScreen>
  );
}
