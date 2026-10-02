import { Ionicons } from '@expo/vector-icons';
import { Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Eyebrow } from '../components/today';
import { Card, Loading, Screen, SectionTitle, Small, SwitchRow, type IconName } from '../components/ui';
import { getDailyTotals, getWaterRange, listCompleteDays, listLoggedDays } from '../db/repo';
import { type Badge, type BadgeId, computeBadges, longestRun, visibleBadges, waterGoalDays } from '../lib/consistency';
import { todayKey } from '../lib/dates';
import { buildDays, periodStats, rollingPeriods, type PeriodStats } from '../lib/periods';
import { computeStreak, type Streak } from '../lib/streak';
import { useApp } from '../store/app';
import { font, radius, spacing, useColors } from '../theme';

/**
 * «Tu constancia»: habits seen in the user's own data (days logged, complete, with the water goal
 * and with the protein goal) and badges for keeping them up. It replaces, as a proposal, the
 * "score of the day": no number is invented to grade a day. Nothing rewards eating more or less.
 */

const FIRST_DAY = '0000-01-01';

const BADGE_ICONS: Record<BadgeId, IconName> = {
  streak3: 'flame-outline',
  streak7: 'flame-outline',
  streak14: 'flame-outline',
  streak30: 'flame',
  streak60: 'flame',
  streak100: 'flame',
  firstComplete: 'checkmark-done-outline',
  completeWeek: 'calendar-outline',
  water7: 'water-outline',
};

type Data = { streak: Streak; best: number; week: PeriodStats; badges: Badge[] };

export default function ConsistencyScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const goals = useApp((s) => s.goals);
  const showBadges = useApp((s) => s.showBadges);
  const setShowBadges = useApp((s) => s.setShowBadges);
  const [data, setData] = useState<Data | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!goals) return;
      let alive = true;
      const today = todayKey();
      const { from, to } = rollingPeriods(today, 7).current;
      Promise.all([listLoggedDays(today), listCompleteDays(FIRST_DAY, today), getWaterRange(FIRST_DAY, today), getDailyTotals(from, to)]).then(
        ([logged, complete, water, totals]) => {
          if (!alive) return;
          const week = periodStats(buildDays(from, to, totals, water, complete), goals, []);
          const badges = computeBadges({ loggedDays: logged, completeDays: complete, waterDays: waterGoalDays(water, goals.waterMl), today });
          setData({ streak: computeStreak(logged, today), best: longestRun(logged), week, badges });
        },
      );
      return () => {
        alive = false;
      };
    }, [goals]),
  );

  if (!data) return <Loading />;
  const { streak, best, week } = data;
  const shown = visibleBadges(data.badges);
  const earned = data.badges.filter((b) => b.earned).length;

  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <View style={{ gap: 6 }}>
        <Eyebrow>{t('consistency.eyebrow')}</Eyebrow>
        <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.hero - 4, fontWeight: '800', letterSpacing: -1 }}>
          {t('consistency.title')}
        </Text>
        <Text style={{ color: c.textMuted, fontSize: font.body }}>{t('consistency.subtitle')}</Text>
      </View>

      {/* The current logging streak. */}
      <View
        accessible
        accessibilityLabel={streak.days > 0 ? `${t('consistency.streak', { count: streak.days })}. ${t('consistency.best', { count: Math.max(best, streak.days) })}` : t('consistency.noStreak')}
        style={{ backgroundColor: c.inverse, borderRadius: radius.xl, padding: spacing.xl - 2, gap: spacing.xs }}
      >
        <Ionicons name="flame" size={28} color={c.onInverse} />
        {streak.days > 0 ? (
          <>
            <Text style={{ color: c.onInverse, fontSize: font.hero + 20, fontWeight: '800', letterSpacing: -2, fontVariant: ['tabular-nums'] }}>{streak.days}</Text>
            <Text style={{ color: c.onInverse, fontSize: font.large, fontWeight: '700' }}>{t('consistency.streakLabel', { count: streak.days })}</Text>
            <Text style={{ color: c.onInverseMuted, fontSize: font.small + 1 }}>
              {streak.loggedToday ? t('consistency.best', { count: Math.max(best, streak.days) }) : t('consistency.keepGoing')}
            </Text>
          </>
        ) : (
          <Text style={{ color: c.onInverse, fontSize: font.large, fontWeight: '700' }}>{t('consistency.noStreak')}</Text>
        )}
      </View>

      <Card style={{ gap: spacing.xs }}>
        <SectionTitle>{t('consistency.lastDays')}</SectionTitle>
        <Habit icon="create-outline" title={t('consistency.habit.logged')} value={t('consistency.of', { n: week.logged, total: week.days })} />
        <Habit
          icon="checkmark-done-outline"
          title={t('consistency.habit.complete')}
          hint={t('consistency.habit.completeHint')}
          value={t('consistency.of', { n: week.complete, total: week.days })}
        />
        <Habit icon="water-outline" title={t('consistency.habit.water')} value={t('consistency.of', { n: week.waterDays, total: week.days })} />
        <Habit
          icon="barbell-outline"
          title={t('consistency.habit.protein')}
          hint={t('consistency.habit.proteinHint')}
          value={t('consistency.of', { n: week.proteinDays, total: week.logged })}
          last
        />
      </Card>

      <View style={{ gap: spacing.md }}>
        <SectionTitle right={<Small>{t('consistency.earned', { count: earned })}</Small>}>{t('consistency.badges')}</SectionTitle>
        {showBadges && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
            {shown.map((b) => (
              <BadgeCard key={b.id} badge={b} />
            ))}
          </View>
        )}
        <Card style={{ paddingVertical: spacing.xs }}>
          <SwitchRow icon="ribbon-outline" title={t('consistency.showBadges')} subtitle={t('consistency.badgesNote')} value={showBadges} onValueChange={setShowBadges} />
        </Card>
      </View>
    </Screen>
  );
}

function Habit({ icon, title, hint, value, last }: { icon: IconName; title: string; hint?: string; value: string; last?: boolean }) {
  const c = useColors();
  return (
    <View
      accessible
      accessibilityLabel={`${title}: ${value}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.md,
        borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth,
        borderBottomColor: c.border,
      }}
    >
      <View style={{ width: 36, height: 36, borderRadius: radius.md, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={20} color={c.success} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text>
        {hint ? <Text style={{ color: c.textMuted, fontSize: font.small }}>{hint}</Text> : null}
      </View>
      <Text style={{ color: c.text, fontSize: font.body, fontWeight: '800', fontVariant: ['tabular-nums'] }}>{value}</Text>
    </View>
  );
}

function BadgeCard({ badge }: { badge: Badge }) {
  const { t } = useTranslation();
  const c = useColors();
  const { fontScale } = useWindowDimensions();
  const title = badge.id.startsWith('streak') ? t('consistency.badge.streak', { count: badge.target }) : t(`consistency.badge.${badge.id}`);
  const state = badge.earned ? t('consistency.badgeEarned') : t('consistency.badgeProgress', { n: badge.progress, total: badge.target });
  return (
    <View
      accessible
      accessibilityLabel={`${title}. ${state}`}
      style={{
        flexGrow: 1,
        flexBasis: Math.round(150 * (font.body / 16) * Math.max(1, fontScale)),
        padding: spacing.lg,
        gap: spacing.sm,
        borderRadius: radius.xl,
        backgroundColor: c.surface,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: c.border,
      }}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: radius.lg,
          backgroundColor: badge.earned ? c.primary : c.surfaceAlt,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name={BADGE_ICONS[badge.id]} size={22} color={badge.earned ? c.onPrimary : c.textMuted} />
      </View>
      <Text style={{ color: c.text, fontSize: font.body, fontWeight: '800' }}>{title}</Text>
      <Text style={{ color: badge.earned ? c.success : c.textMuted, fontSize: font.small, fontWeight: badge.earned ? '700' : '400' }}>{state}</Text>
      {!badge.earned && (
        <View style={{ height: 6, borderRadius: radius.pill, backgroundColor: c.track, overflow: 'hidden' }}>
          <View style={{ width: `${(badge.progress / badge.target) * 100}%`, height: '100%', backgroundColor: c.primary }} />
        </View>
      )}
    </View>
  );
}
