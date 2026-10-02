import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AdBanner } from '../../components/AdBanner';
import { AdvancedTools } from '../../components/AdvancedTools';
import { CoachMessageCard, CoachTipCard } from '../../components/CoachCard';
import { Confetti } from '../../components/Confetti';
import { LockedCard } from '../../components/LockedCard';
import { MicrosCard } from '../../components/MicrosCard';
import { MilestoneCard, StreakLine } from '../../components/StreakCard';
import { BrandBar, DayHeader, DaySummaryCard, LogActions, MealRow, WaterRow, WhatToEatCard, type QuickAction } from '../../components/today';
import { Card, Screen, SectionTitle, SwitchRow } from '../../components/ui';
import { UndoBar } from '../../components/UndoBar';
import { FEATURES, FREE_HISTORY_DAYS } from '../../config';
import {
  getActiveFast,
  getDailyTotals,
  getDayComplete,
  getEntriesForDate,
  getWater,
  kvGet,
  kvSet,
  latestWeight,
  listCompleteDays,
  listLoggedDays,
  listWeights,
  listPendingPhotoRows,
  setDayComplete,
  setWater,
  type WeightRow,
} from '../../db/repo';
import { currentLocale } from '../../i18n';
import { currentCoachMessage, dismissCoachMessage, tipOfDay, type LiveMessage } from '../../lib/coachMessages';
import { addDays, daysBetween, todayKey } from '../../lib/dates';
import type { Fast } from '../../lib/fasting';
import { sanitizeGoals } from '../../lib/validate';
import { weightTrend } from '../../lib/trend';
import { estimateExpenditure, reviewDue, reviewWindow, sanitizeReviewDay, sanitizeReviewState } from '../../lib/weeklyReview';
import { formatDateLong, formatNumber } from '../../lib/format';
import { useDayChange } from '../../lib/dayChange';
import { useForeground } from '../../lib/foreground';
import { useReducedMotion } from '../../lib/motion';
import { sumTotals } from '../../lib/nutrition';
import { hasFeature } from '../../lib/tiers';
import { suggestedMeal } from '../../lib/meals';
import { computeStreak, milestoneToCelebrate, sanitizeCelebrated, type Streak } from '../../lib/streak';
import { MEAL_TYPES, type LogEntry, type MealType } from '../../lib/types';
import { displayWeight, weightUnit } from '../../lib/units';
import { useAdvanced, useApp, useTier } from '../../store/app';
import { font, spacing, useColors } from '../../theme';

export default function TodayScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const locale = currentLocale();
  const tier = useTier();
  const goals = useApp((s) => s.goals);
  const profile = useApp((s) => s.profile);
  const celebrations = useApp((s) => s.celebrations);
  const dataVersion = useApp((s) => s.dataVersion);
  const advanced = useAdvanced();
  const touchData = useApp((s) => s.touchData);
  const proteinSplit = useApp((s) => s.proteinSplit);
  const showCoachTip = useApp((s) => s.showCoachTip);
  /** A message the coach sent from his panel (none while the server part is off). */
  const [coachMessage, setCoachMessage] = useState<LiveMessage | null>(null);
  const reducedMotion = useReducedMotion();

  const [date, setDate] = useState(todayKey());
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [water, setWaterState] = useState(0);
  const [weight, setWeight] = useState<WeightRow | null>(null);
  const [streak, setStreak] = useState<Streak | null>(null);
  const [ringView, setRingView] = useState<'kcal' | 'macros'>('kcal');
  /** The user said this day's log is complete (phase 6; used by the weekly summary). */
  const [complete, setComplete] = useState(false);
  /** Photos saved to log later (improvement 28), on any day. */
  const [pendingPhotos, setPendingPhotos] = useState(0);
  /** The fast running now (Avanzado). */
  const [fast, setFast] = useState<Fast | null>(null);
  /** The weekly review (Avanzado): ready this week, paused, or its day. */
  const [review, setReview] = useState({ due: false, paused: false, day: 1, ready: false });
  /** Streak milestone reached just now: its message stays until closed; the confetti plays once. */
  const [celebration, setCelebration] = useState<{ days: number; confetti: boolean } | null>(null);

  const today = todayKey();
  const age = daysBetween(date, today);
  const locked = age >= FREE_HISTORY_DAYS && !hasFeature(tier, 'fullHistory');

  const reload = useCallback(async () => {
    const now = todayKey();
    const [e, w, lw, loggedDays, done, pending, activeFast, rawReview, rawReviewDay] = await Promise.all([
      getEntriesForDate(date),
      getWater(date),
      latestWeight(),
      listLoggedDays(now),
      getDayComplete(date),
      listPendingPhotoRows(),
      getActiveFast(),
      kvGet<unknown>('weeklyReview'),
      kvGet<unknown>('weeklyReviewDay'),
    ]);
    setPendingPhotos(pending.length);
    setFast(activeFast);
    currentCoachMessage(currentLocale(), FEATURES.coachMessages).then(setCoachMessage, () => setCoachMessage(null));
    const reviewState = sanitizeReviewState(rawReview, sanitizeGoals);
    const reviewDay = sanitizeReviewDay(rawReviewDay);
    // Avanzado only: is there enough data (2 weeks) for the review?
    let ready = false;
    if (useApp.getState().mode === 'advanced') {
      const win = reviewWindow(now);
      const [totals, complete, weights] = await Promise.all([getDailyTotals(win.from, win.to), listCompleteDays(win.from, win.to), listWeights()]);
      ready = estimateExpenditure({ today: now, intake: totals, completeDays: complete, trend: weightTrend(weights) }).ok;
    }
    setReview({ due: ready && reviewDue(reviewState, now, reviewDay), paused: reviewState.paused, day: reviewDay, ready });
    setEntries(e);
    setComplete(done === true);
    setWaterState(w);
    setWeight(lw);
    const current = computeStreak(loggedDays, now);
    setStreak(current);
    // Each milestone of a streak is celebrated once: it is written down before being shown.
    const reached = milestoneToCelebrate(current, sanitizeCelebrated(await kvGet<unknown>('streakCelebrated')));
    if (reached !== null && current.start) {
      await kvSet('streakCelebrated', { start: current.start, days: reached });
      setCelebration({ days: reached, confetti: true });
    }
  }, [date, setCelebration]);

  // A copied or saved meal was added (or undone) while this screen is open: show it.
  const reloadRef = useRef(reload);
  useEffect(() => {
    reloadRef.current = reload;
  }, [reload]);
  useEffect(() => {
    if (dataVersion > 0) reloadRef.current();
  }, [dataVersion]);

  // True while the user is looking at "today": after midnight the screen moves to the new day.
  // A past day chosen on purpose is kept.
  const followToday = useRef(true);
  const goTo = (key: string) => {
    followToday.current = key === todayKey();
    setDate(key);
  };
  const syncDay = useCallback(() => {
    const now = todayKey();
    setDate((d) => (followToday.current || d > now ? now : d));
  }, []);

  useFocusEffect(
    useCallback(() => {
      syncDay();
      reload();
    }, [reload, syncDay]),
  );

  useForeground(() => {
    syncDay();
    reload();
  });

  // Midnight while the screen is open: move to the new day (only if the user was on "today").
  useDayChange(() => {
    syncDay();
    reload();
  });

  // Everything below comes from the diary and the saved goals (the same in Simple and Advanced).
  const totals = sumTotals(entries);
  const dayGoals = { kcal: goals?.kcal ?? 2000, protein: goals?.protein ?? 0, carbs: goals?.carbs ?? 0, fat: goals?.fat ?? 0 };
  const remaining = dayGoals.kcal - totals.kcal;

  const dayLabel = age === 0 ? t('common.today') : age === 1 ? t('common.yesterday') : formatDateLong(date, locale);

  const openAdd = (meal: MealType) => router.push({ pathname: '/add', params: { meal, date } });

  const changeWater = async (ml: number) => {
    const goalMl = goals?.waterMl ?? 2000;
    const crossed = (water < goalMl) !== (ml < goalMl);
    setWaterState(ml);
    await setWater(date, ml);
    // Reaching (or leaving) the water goal changes today's water reminders (src/lib/reminderPlan.ts).
    // Only then: a reload on every glass could undo a quick second tap.
    if (crossed) touchData();
  };

  const quick: QuickAction[] = [
    { icon: 'barcode-outline', label: t('add.scan'), onPress: () => router.push({ pathname: '/scan', params: { meal: suggestedMeal(), date } }) },
    { icon: 'camera', label: t('add.photo'), onPress: () => router.push({ pathname: '/photo', params: { meal: suggestedMeal(), date } }) },
    { icon: 'mic', label: t('add.voice'), onPress: () => router.push({ pathname: '/voice', params: { meal: suggestedMeal(), date } }) },
  ];

  return (
    <View style={{ flex: 1 }}>
      <Screen contentStyle={{ paddingTop: insets.top + spacing.sm }}>
        <BrandBar name={profile?.name} onProfile={() => router.push('/profile')} />

        <DayHeader
          title={dayLabel}
          // Older days already have the date as their title.
          dateLabel={age <= 1 ? formatDateLong(date, locale) : ''}
          aside={
            age === 0 && streak ? (
              <StreakLine streak={streak} align="flex-start" onPress={() => router.push('/consistency')} hint={t('consistency.openHint')} />
            ) : undefined
          }
          onPrev={() => goTo(addDays(date, -1))}
          onNext={() => goTo(addDays(date, 1))}
          nextDisabled={date >= today}
        />

        {locked ? (
          <LockedCard title={t('diary.historyLockedTitle')} body={t('diary.historyLocked')} icon="calendar" />
        ) : (
          <>
            {age === 0 && celebration && <MilestoneCard days={celebration.days} onClose={() => setCelebration(null)} />}

            <DaySummaryCard
              totals={totals}
              goals={dayGoals}
              view={ringView}
              onToggleView={() => setRingView((v) => (v === 'kcal' ? 'macros' : 'kcal'))}
              onEditGoal={() => router.push('/goals')}
            />

            {age === 0 && coachMessage && (
              <CoachMessageCard
                message={coachMessage}
                onClose={() => {
                  dismissCoachMessage(coachMessage.id);
                  setCoachMessage(null);
                }}
              />
            )}

            {advanced && entries.length > 0 && <MicrosCard entries={entries} title={t('micros.dayTitle')} />}

            <LogActions onLog={() => openAdd(suggestedMeal())} quick={quick} />

            {pendingPhotos > 0 && (
              <Pressable onPress={() => router.push('/pending-photos')} accessibilityRole="button">
                <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                  <Ionicons name="images-outline" size={26} color={c.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: c.text, fontSize: font.large, fontWeight: '700' }}>{t('pending.todayCard', { count: pendingPhotos })}</Text>
                    <Text style={{ color: c.textMuted, fontSize: font.small }}>{t('pending.todayCardHint')}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={c.textMuted} />
                </Card>
              </Pressable>
            )}

            {/* Ideas only for today and while there are calories left: never to eat past the goal. */}
            {age === 0 && remaining > 0 && (
              <WhatToEatCard remainingKcal={remaining} onPress={() => router.push({ pathname: '/what-to-eat', params: { date } })} />
            )}

            {/* The coach's message of the day, from the 200 reserve messages, when he didn't send one. */}
            {age === 0 && !coachMessage && showCoachTip && <CoachTipCard text={tipOfDay(today)[locale]} />}

            <SectionTitle
              right={
                <Pressable
                  onPress={() => router.push({ pathname: '/saved-meals', params: { meal: suggestedMeal(), date } })}
                  accessibilityRole="button"
                  style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
                >
                  <Text style={{ color: c.primary, fontSize: font.small + 1, fontWeight: '700' }}>{t('add.savedMeals')}</Text>
                </Pressable>
              }
            >
              {t('diary.yourMeals')}
            </SectionTitle>
            <Card style={{ paddingVertical: spacing.xs }}>
              {MEAL_TYPES.map((meal, i) => (
                <MealRow
                  key={meal}
                  meal={meal}
                  first={i === 0}
                  entries={entries.filter((e) => e.meal === meal)}
                  onOpen={() => router.push({ pathname: '/meal', params: { meal, date } })}
                  onAdd={() => openAdd(meal)}
                  onCopy={() => router.push({ pathname: '/copy-meal', params: { meal, date } })}
                  proteinTarget={advanced && proteinSplit ? proteinSplit[meal] : undefined}
                />
              ))}
            </Card>

            <WaterRow ml={water} goalMl={goals?.waterMl ?? 2000} onChange={changeWater} />

            {advanced && age === 0 && <AdvancedTools fast={fast} proteinSplit={proteinSplit} review={review} />}

            <Card style={{ paddingVertical: spacing.xs }}>
              <SwitchRow
                icon="checkmark-done-outline"
                title={t('diary.dayComplete')}
                subtitle={t('diary.dayCompleteHint')}
                value={complete}
                onValueChange={(on) => {
                  setComplete(on);
                  setDayComplete(date, on);
                }}
              />
            </Card>

            {entries.length > 0 && (
              <Pressable onPress={() => router.push({ pathname: '/share', params: { date } })} accessibilityRole="button">
                <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                  <Ionicons name="share-social-outline" size={26} color={c.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: c.text, fontSize: font.large, fontWeight: '700' }}>{t('share.cta')}</Text>
                    <Text style={{ color: c.textMuted, fontSize: font.small }}>{t('share.ctaHint')}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={c.textMuted} />
                </Card>
              </Pressable>
            )}

            <Pressable onPress={() => router.push('/weight')} accessibilityRole="button">
              <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <Ionicons name="scale-outline" size={26} color={c.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.text, fontSize: font.large, fontWeight: '700' }}>{t('diary.weightCard')}</Text>
                  <Text style={{ color: c.textMuted, fontSize: font.small }}>
                    {weight && profile
                      ? t('diary.lastWeight', {
                          value: `${formatNumber(displayWeight(weight.kg, profile.units), locale, 1)} ${weightUnit(profile.units)}`,
                        })
                      : t('diary.logWeight')}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={c.textMuted} />
              </Card>
            </Pressable>

            <AdBanner />
          </>
        )}
      </Screen>
      <UndoBar />
      {age === 0 && celebration?.confetti && celebrations && !reducedMotion && (
        <Confetti key={celebration.days} onDone={() => setCelebration((c) => c && { ...c, confetti: false })} />
      )}
    </View>
  );
}
