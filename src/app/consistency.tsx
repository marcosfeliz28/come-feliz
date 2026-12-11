import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, StyleSheet, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';
import { Text } from '../components/typography';

import { BADGE_PHOTOS } from '../components/higgsfieldFotos';
import { HIGGSFIELD_OBJECTS, RAMA_REALISTA, TANDA3_OBJECTS } from '../components/approvedObjects';
import { EdCard } from '../components/editorial';
import { EdSubLoading, EdSubScreen } from '../components/edSubScreen';
import { DecorImage, ErrorNote, SectionTitle, Small, SwitchRow, type IconName } from '../components/ui';
import { getDailyTotals, getWaterRange, listCompleteDays, listLoggedDays } from '../db/repo';
import { type Badge, computeBadges, longestRun, visibleBadges, waterGoalDays } from '../lib/consistency';
import { todayKey } from '../lib/dates';
import { loadKeepingData } from '../lib/loadGuard';
import { formatDayMonth, formatFixed, formatWeekdayShort } from '../lib/format';
import { currentLocale } from '../i18n';
import { buildDays, periodStats, rollingPeriods, type DayData, type PeriodStats } from '../lib/periods';
import { computeProtectedStreak, type Streak } from '../lib/streak';
import { useApp, useGoalsOn } from '../store/app';
import { isWide, radius, spacing, titleType, type, typeSize, useColors, useScheme } from '../theme';
import { ScreenImage } from '../components/ScreenImage';

/**
 * «Tu constancia»: habits seen in the user's own data (days logged, complete, with the water goal
 * and with the protein goal) and badges for keeping them up. It replaces, as a proposal, the
 * "score of the day": no number is invented to grade a day. Nothing rewards eating more or less.
 */

const FIRST_DAY = '0000-01-01';

/** Badge not earned yet: faded; on the web also grayscale (native has no filter, the opacity alone carries it). */
const notEarned = (dark: boolean) => ({
  // A half-faded photo nearly disappears into the card (audit E12; phone tests 30 Nov: still washed out in light at 0.5 and 0.65).
  opacity: 0.8,
  ...(Platform.OS === 'web' ? ({ filter: `grayscale(${dark ? 0.6 : 0.85})` } as object) : null),
});

type Data = { streak: Streak; best: number; week: PeriodStats; days: DayData[]; badges: Badge[] };

export default function ConsistencyScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const { width } = useWindowDimensions();
  const locale = currentLocale();
  const goals = useApp((s) => s.goals);
  // L3-02: each day against the goal it had that day.
  const goalsOn = useGoalsOn();
  const [showDefinitions, setShowDefinitions] = useState(false);
  const showBadges = useApp((s) => s.showBadges);
  const setShowBadges = useApp((s) => s.setShowBadges);
  const [data, setData] = useState<Data | null>(null);

  /** Reading the days failed: say so, keep what is on screen and offer to try again. */
  const [loadError, setLoadError] = useState(false);
  const focused = useRef(false);
  const load = useCallback(() => {
    if (!goals || !goalsOn) return;
    const today = todayKey();
    const { from, to } = rollingPeriods(today, 7).current;
    void loadKeepingData(
      () => Promise.all([listLoggedDays(today), listCompleteDays(FIRST_DAY, today), getWaterRange(FIRST_DAY, today), getDailyTotals(from, to)]),
      ([logged, complete, water, totals]) => {
        const days = buildDays(from, to, totals, water, complete);
        const week = periodStats(days, goalsOn, []);
        const badges = computeBadges({ loggedDays: logged, completeDays: complete, waterDays: waterGoalDays(water, (date) => goalsOn(date).waterMl), today });
        setData({ streak: computeProtectedStreak(logged, today), best: longestRun(logged), week, days, badges });
      },
      setLoadError,
      () => focused.current,
    );
  }, [goals, goalsOn]);

  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      load();
      return () => {
        focused.current = false;
      };
    }, [load]),
  );

  if (!data) {
    return loadError ? (
      <EdSubScreen title={t('consistency.title')} subtitle={t('consistency.subtitle')}>
        <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />
      </EdSubScreen>
    ) : (
      <EdSubLoading />
    );
  }
  const { streak, best, week } = data;
  const shown = visibleBadges(data.badges);
  const earned = data.badges.filter((b) => b.earned).length;

  return (
    <EdSubScreen title={t('consistency.title')} subtitle={t('consistency.subtitle')}>
      {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />}

      {/* The current logging streak. */}
      <View
        accessible
        accessibilityLabel={
          streak.days > 0
            ? `${t('consistency.streak', { count: streak.days })}. ${t('consistency.best', { count: Math.max(best, streak.days) })}`
            : best > 0
              ? t('consistency.restart')
              : t('consistency.firstLog')
        }
        style={{ backgroundColor: c.inverse, borderRadius: radius.xl, padding: spacing.xl - 2, gap: spacing.xs, overflow: 'hidden' }}
      >
        {/* The board's sprig of leaves (a real laurel sprig since 11 Dec 2026), half see-through, as decoration at the right. */}
        <View style={{ position: 'absolute', right: spacing.md, top: spacing.md, bottom: spacing.md, justifyContent: 'center' }}>
          <ScreenImage resizeMethod="resize" source={RAMA_REALISTA} accessible={false} resizeMode="contain" style={{ width: 92, height: 124, opacity: 0.55 }} />
        </View>
        {streak.days > 0 ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Ionicons name="flame" size={44} color={c.onInverse} accessibilityElementsHidden importantForAccessibility="no" />
              <Text style={{ color: c.onInverse, fontSize: titleType('display', isWide(width)).fontSize, fontWeight: '700', letterSpacing: -1, fontVariant: ['tabular-nums'] }}>{streak.days}</Text>
            </View>
            <Text style={{ color: c.onInverse, ...type.subtitle }}>{t('consistency.streakLabel', { count: streak.days })}</Text>
            <Text style={{ color: c.onInverseMuted, fontSize: typeSize('label') }}>
              {streak.loggedToday ? t('consistency.best', { count: Math.max(best, streak.days) }) : t('consistency.keepGoing')}
            </Text>
          </>
        ) : (
          // Never logged: the first one can be today. After a pause: pick it up, without guilt.
          <Text style={{ color: c.onInverse, ...type.subtitle, paddingRight: 96 }}>{best > 0 ? t('consistency.restart') : t('consistency.firstLog')}</Text>
        )}
      </View>

      <EdCard style={{ gap: spacing.xs }}>
        <SectionTitle right={<Small>{`${formatDayMonth(week.from, locale)} – ${formatDayMonth(week.to, locale)}`}</Small>}>{t('consistency.lastDays')}</SectionTitle>
        {/* The same 7 days as the counters below: logged and complete, logged, or nothing. */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.md }}>
          {data.days.map((d) => (
            <DayDot key={d.date} day={d} locale={locale} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg, rowGap: 4, paddingBottom: spacing.sm }}>
          <Legend kind="complete" label={t('consistency.legend.complete')} />
          <Legend kind="logged" label={t('consistency.legend.logged')} />
          <Legend kind="none" label={t('consistency.legend.none')} />
        </View>
        <Habit icon="create-outline" image={TANDA3_OBJECTS.inv16.row} title={t('consistency.habit.logged')} value={t('consistency.of', { n: week.logged, total: week.days })} />
        <Habit
          icon="checkmark-done-outline"
          image={TANDA3_OBJECTS.inv20.row}
          title={t('consistency.habit.complete')}
          hint={t('consistency.habit.completeHint')}
          value={t('consistency.of', { n: week.complete, total: week.days })}
        />
        <Habit
          icon="water-outline"
          image={TANDA3_OBJECTS.inv21.row}
          title={t('consistency.habit.water')}
          hint={
            week.avgWaterMl !== null
              ? t('consistency.habit.waterAvg', { liters: formatFixed(week.avgWaterMl / 1000, locale, 1) })
              : t('consistency.habit.waterNone')
          }
          value={t('consistency.of', { n: week.waterDays, total: week.days })}
        />
        <Habit
          icon="barbell-outline"
          image={TANDA3_OBJECTS.inv22.row}
          title={t('consistency.habit.protein')}
          hint={t('consistency.habit.proteinHint')}
          value={t('consistency.of', { n: week.proteinDays, total: week.logged })}
          last
        />
      </EdCard>

      {/* What each word means, folded: definitions, not scores. */}
      <View style={{ borderRadius: radius.xl, backgroundColor: c.surfaceAlt, overflow: 'hidden' }}>
        <Pressable
          onPress={() => setShowDefinitions((v) => !v)}
          accessibilityRole="button"
          accessibilityState={{ expanded: showDefinitions }}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 56, paddingHorizontal: spacing.lg, opacity: pressed ? 0.7 : 1 })}
        >
          <Ionicons name="help-circle-outline" size={22} color={c.brand} accessibilityElementsHidden importantForAccessibility="no" />
          <Text style={{ flex: 1, color: c.text, ...type.bodyStrong }}>{t('consistency.definitionsTitle')}</Text>
          <Ionicons name={showDefinitions ? 'chevron-up' : 'chevron-down'} size={18} color={c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
        </Pressable>
        {showDefinitions && (
          <View style={{ gap: spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg }}>
            {(['logged', 'complete', 'streak', 'badges'] as const).map((k) => (
              <View key={k} style={{ gap: 2 }}>
                <Text style={{ color: c.text, fontSize: typeSize('label'), fontWeight: '600' }}>{t(`consistency.define.${k}.title`)}</Text>
                <Text style={{ color: c.textMuted, ...type.caption }}>{t(`consistency.define.${k}.text`)}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={{ gap: spacing.md }}>
        <SectionTitle right={<Small>{t('consistency.earned', { count: earned })}</Small>}>{t('consistency.badges')}</SectionTitle>
        {showBadges && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
            {shown.map((b) => (
              <BadgeCard key={b.id} badge={b} />
            ))}
          </View>
        )}
        <EdCard style={{ paddingVertical: spacing.xs }}>
          <SwitchRow icon="ribbon-outline" image={HIGGSFIELD_OBJECTS.wins} title={t('consistency.showBadges')} subtitle={t('consistency.badgesNote')} value={showBadges} onValueChange={setShowBadges} />
        </EdCard>
      </View>
    </EdSubScreen>
  );
}

function Habit({ icon, image, title, hint, value, last }: { icon: IconName; image?: ImageSourcePropType; title: string; hint?: string; value: string; last?: boolean }) {
  const c = useColors();
  const dark = useScheme() === 'dark';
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
        borderBottomColor: c.edBorder,
      }}
    >
      {image ? (
        // Dark: the realistic object sits on the sand tile (objectChip), as in Home and Planes.
        <View style={dark ? { width: 52, height: 52, borderRadius: radius.md, backgroundColor: c.objectChip, alignItems: 'center', justifyContent: 'center' } : null} testID="habit-object">
          <DecorImage source={image} size={44} />
        </View>
      ) : (
        <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={icon} size={20} color={c.success} accessibilityElementsHidden importantForAccessibility="no" />
        </View>
      )}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{ color: c.text, ...type.bodyStrong }}>{title}</Text>
        {hint ? <Text style={{ color: c.textMuted, ...type.caption }}>{hint}</Text> : null}
      </View>
      <Text style={{ color: c.text, ...type.bodyStrong, fontVariant: ['tabular-nums'] }}>{value}</Text>
    </View>
  );
}

function BadgeCard({ badge }: { badge: Badge }) {
  const { t } = useTranslation();
  const c = useColors();
  const dark = useScheme() === 'dark';
  const { fontScale } = useWindowDimensions();
  const locale = currentLocale();
  const title = badge.id.startsWith('streak') ? t('consistency.badge.streak', { count: badge.target }) : t(`consistency.badge.${badge.id}`);
  const rule = badge.id.startsWith('streak') ? t('consistency.rule.streak', { count: badge.target }) : t(`consistency.rule.${badge.id}`);
  const state =
    badge.earned && badge.earnedOn
      ? t('consistency.badgeEarnedOn', { date: formatDayMonth(badge.earnedOn, locale) })
      : t('consistency.badgeProgress', { n: badge.progress, total: badge.target });
  return (
    <View
      accessible
      accessibilityLabel={`${title}. ${rule}. ${state}`}
      style={{
        flexGrow: 1,
        flexBasis: Math.round(150 * (typeSize('body') / 16) * Math.max(1, fontScale)),
        padding: spacing.lg,
        gap: spacing.sm,
        borderRadius: radius.xl,
        backgroundColor: c.surface,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: c.edBorder,
      }}
    >
      {/* Earned: the photograph in full color. Not yet: the same photograph faded and desaturated (the text below says the state). */}
      <ScreenImage resizeMethod="resize"
        source={BADGE_PHOTOS[badge.id]}
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no"
        resizeMode="contain"
        style={[{ width: 72, height: 72 }, badge.earned ? null : notEarned(dark)]}
      />
      <Text style={{ color: c.text, ...type.bodyStrong }}>{title}</Text>
      <Text style={{ color: c.textMuted, ...type.caption }}>{rule}</Text>
      <Text style={{ color: badge.earned ? c.success : c.textMuted, ...type.bodySmall, fontWeight: badge.earned ? '600' : '400' }}>{state}</Text>
      {!badge.earned && (
        <View style={{ height: 6, borderRadius: radius.pill, backgroundColor: c.track, overflow: 'hidden' }}>
          <View style={{ width: `${(badge.progress / badge.target) * 100}%`, height: '100%', backgroundColor: c.primary }} />
        </View>
      )}
    </View>
  );
}

/** One day of the week: its weekday and a circle — filled when complete, outlined when logged. */
function DayDot({ day, locale }: { day: DayData; locale: 'es' | 'en' }) {
  const { t } = useTranslation();
  const c = useColors();
  const logged = day.kcal > 0;
  const kind = logged && day.complete ? 'complete' : logged ? 'logged' : 'none';
  return (
    <View
      accessible
      accessibilityLabel={`${formatWeekdayShort(day.date, locale)} ${formatDayMonth(day.date, locale)}: ${t(`consistency.legend.${kind}`)}`}
      style={{ alignItems: 'center', gap: 6, minWidth: 36 }}
    >
      <Text style={{ color: c.textMuted, ...type.caption, textTransform: 'capitalize' }}>{formatWeekdayShort(day.date, locale)}</Text>
      <Mark kind={kind} size={32} />
    </View>
  );
}

function Mark({ kind, size }: { kind: 'complete' | 'logged' | 'none'; size: number }) {
  const c = useColors();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'center',
        // Logged days filled in green (as on the board); a complete day has a double check.
        backgroundColor: kind === 'none' ? 'transparent' : c.brand,
        borderWidth: kind === 'none' ? 2 : 0,
        borderColor: c.controlBorder,
        borderStyle: kind === 'none' ? 'dashed' : 'solid',
      }}
    >
      {kind !== 'none' && <Ionicons name={kind === 'complete' ? 'checkmark-done' : 'checkmark'} size={Math.round(size * 0.55)} color={c.surface} accessibilityElementsHidden importantForAccessibility="no" />}
    </View>
  );
}

function Legend({ kind, label }: { kind: 'complete' | 'logged' | 'none'; label: string }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Mark kind={kind} size={16} />
      <Text style={{ color: c.textMuted, ...type.caption }}>{label}</Text>
    </View>
  );
}
