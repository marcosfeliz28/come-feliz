import { REALISTAS_EMPTY } from '../components/approvedObjects';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Text } from '../components/typography';

import { EdCard } from '../components/editorial';
import { EdSubLoading, EdSubScreen } from '../components/edSubScreen';
import { EmptyState, ErrorNote, Small } from '../components/ui';
import { getDailyTotals, getWaterRange, kvGet } from '../db/repo';
import { currentLocale } from '../i18n';
import { todayKey } from '../lib/dates';
import { loadKeepingData } from '../lib/loadGuard';
import { formatMonthYear, formatNumber } from '../lib/format';
import { HABITS_KV, sanitizeHabits } from '../lib/habits';
import { monthWindow, summarizeMonth, type MonthSummary } from '../lib/monthSummary';
import { sanitizeWins, WINS_KV } from '../lib/wins';
import { useApp, useGoalsOn } from '../store/app';
import { spacing, type, useColors } from '../theme';

/**
 * «Tu mes» (Progreso): one month of the person's own diary in a few counts. The month is the current one,
 * or the previous one in its first three days. No weight and no comparisons; the calories average is left
 * out when the numbers are hidden («Sin números»). Everything is read from this phone.
 */
export default function MonthScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  // L3-02: each day's water against the goal it had that day.
  const goalsOn = useGoalsOn();
  const hideNumbers = useApp((s) => s.hideNumbers);
  const [summary, setSummary] = useState<MonthSummary | null>(null);
  const today = todayKey();
  const win = monthWindow(today);
  const previous = win.month !== today.slice(0, 7);

  /** Reading the month failed: say so instead of showing an empty month, and keep what is on screen. */
  const [loadError, setLoadError] = useState(false);
  const focused = useRef(false);
  const load = useCallback(() => {
    const win = monthWindow(todayKey());
    void loadKeepingData(
      () => Promise.all([getDailyTotals(win.from, win.to), getWaterRange(win.from, win.to), kvGet<unknown>(WINS_KV), kvGet<unknown>(HABITS_KV)]),
      ([totals, water, rawWins, rawHabits]) =>
        setSummary(
          summarizeMonth({
            window: win,
            loggedDays: totals.map((d) => d.date),
            dailyKcal: totals.map((d) => ({ date: d.date, kcal: d.kcal })),
            water,
            waterGoalMl: goalsOn ? (date: string) => goalsOn(date).waterMl : 0,
            wins: sanitizeWins(rawWins),
            habits: sanitizeHabits(rawHabits),
            showNumbers: !hideNumbers,
          }),
        ),
      setLoadError,
      () => focused.current,
    );
  }, [goalsOn, hideNumbers]);

  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      load();
      return () => {
        focused.current = false;
      };
    }, [load]),
  );

  if (!summary) {
    return loadError ? (
      <EdSubScreen eyebrow={formatMonthYear(win.from, locale)} title={t('month.title')} subtitle={t(previous ? 'month.previousNote' : 'month.intro')}>
        <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />
      </EdSubScreen>
    ) : (
      <EdSubLoading />
    );
  }

  const dayCount = (count: number) => t('month.dayCount', { count });
  const rows: { key: string; label: string; value: string }[] = [
    { key: 'days', label: t('month.daysLogged'), value: dayCount(summary.daysLogged) },
    { key: 'streak', label: t('month.longestStreak'), value: dayCount(summary.longestStreak) },
    { key: 'water', label: t('month.waterDays'), value: dayCount(summary.waterGoalDays) },
    { key: 'wins', label: t('month.wins'), value: t('month.winCount', { count: summary.wins }) },
    { key: 'habits', label: t('month.habits'), value: t('month.habitCount', { count: summary.habitTicks }) },
  ];
  if (!hideNumbers) {
    rows.push({
      key: 'kcal',
      label: t('month.avgKcal'),
      value: summary.avgKcal === null ? '–' : `${formatNumber(summary.avgKcal, locale)} ${t('common.kcal')}`,
    });
  }

  return (
    <EdSubScreen eyebrow={formatMonthYear(win.from, locale)} title={t('month.title')} subtitle={t(previous ? 'month.previousNote' : 'month.intro')}>
      {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}

      {summary.daysLogged === 0 && <EmptyState icon="calendar-outline" object={REALISTAS_EMPTY.calendario} text={t('month.empty')} />}

      <EdCard style={{ borderTopWidth: 4, borderTopColor: c.brand, gap: spacing.xs }}>
        {rows.map((r, i) => (
          <View
            key={r.key}
            accessible
            accessibilityLabel={`${r.label}: ${r.value}`}
            style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md, minHeight: 48, paddingVertical: spacing.md }, i > 0 && { borderTopWidth: 1, borderTopColor: c.edBorder }]}
          >
            <Text style={{ flex: 1, color: c.text, ...type.body }}>{r.label}</Text>
            <Text style={{ color: c.text, ...type.subtitle, fontVariant: ['tabular-nums'] }}>{r.value}</Text>
          </View>
        ))}
      </EdCard>

      <Small>{t('month.privacy')}</Small>
    </EdSubScreen>
  );
}
