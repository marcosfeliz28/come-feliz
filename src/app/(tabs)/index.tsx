import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AdBanner } from '../../components/AdBanner';
import { MacroBar, MultiRing, ProgressRing } from '../../components/charts';
import { Confetti } from '../../components/Confetti';
import { MealSection, WaterCard } from '../../components/diary';
import { LockedCard } from '../../components/LockedCard';
import { MilestoneCard, StreakLine } from '../../components/StreakCard';
import { Card, IconButton, Screen, SwitchRow, type IconName } from '../../components/ui';
import { UndoBar } from '../../components/UndoBar';
import { FREE_HISTORY_DAYS } from '../../config';
import {
  getDayComplete,
  getEntriesForDate,
  getWater,
  kvGet,
  kvSet,
  latestWeight,
  listLoggedDays,
  setDayComplete,
  setWater,
  type WeightRow,
} from '../../db/repo';
import { currentLocale } from '../../i18n';
import { addDays, daysBetween, todayKey } from '../../lib/dates';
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
import { useApp, useTier } from '../../store/app';
import { font, radius, spacing, useColors } from '../../theme';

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
  const reducedMotion = useReducedMotion();

  const [date, setDate] = useState(todayKey());
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [water, setWaterState] = useState(0);
  const [weight, setWeight] = useState<WeightRow | null>(null);
  const [streak, setStreak] = useState<Streak | null>(null);
  const [ringView, setRingView] = useState<'kcal' | 'macros'>('kcal');
  /** The user said this day's log is complete (phase 6; used by the weekly summary). */
  const [complete, setComplete] = useState(false);
  /** Streak milestone reached just now: its message stays until closed; the confetti plays once. */
  const [celebration, setCelebration] = useState<{ days: number; confetti: boolean } | null>(null);

  const today = todayKey();
  const age = daysBetween(date, today);
  const locked = age >= FREE_HISTORY_DAYS && !hasFeature(tier, 'fullHistory');

  const reload = useCallback(async () => {
    const now = todayKey();
    const [e, w, lw, loggedDays, done] = await Promise.all([
      getEntriesForDate(date),
      getWater(date),
      latestWeight(),
      listLoggedDays(now),
      getDayComplete(date),
    ]);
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

  const totals = sumTotals(entries);
  const goalKcal = goals?.kcal ?? 2000;
  const remaining = goalKcal - totals.kcal;
  const macros = [
    { key: 'protein', value: totals.protein, goal: goals?.protein ?? 0, color: c.protein },
    { key: 'carbs', value: totals.carbs, goal: goals?.carbs ?? 0, color: c.carbs },
    { key: 'fat', value: totals.fat, goal: goals?.fat ?? 0, color: c.fat },
  ] as const;
  const pct = (value: number, goal: number) => (goal > 0 ? Math.round((value / goal) * 100) : 0);
  const ringLabel =
    ringView === 'kcal'
      ? t('diary.ringKcal', { eaten: formatNumber(totals.kcal, locale), goal: formatNumber(goalKcal, locale) })
      : macros.map((m) => `${t(`macros.${m.key}`)} ${pct(m.value, m.goal)}%`).join(', ');

  const dayLabel = age === 0 ? t('common.today') : age === 1 ? t('common.yesterday') : formatDateLong(date, locale);

  const openAdd = (meal: MealType) => router.push({ pathname: '/add', params: { meal, date } });

  const changeWater = async (ml: number) => {
    setWaterState(ml);
    await setWater(date, ml);
  };

  const quick: { icon: IconName; label: string; onPress: () => void }[] = [
    { icon: 'search', label: t('add.tabs.search'), onPress: () => openAdd(suggestedMeal()) },
    { icon: 'barcode-outline', label: t('add.scan'), onPress: () => router.push({ pathname: '/scan', params: { meal: suggestedMeal(), date } }) },
    { icon: 'camera', label: t('add.photo'), onPress: () => router.push({ pathname: '/photo', params: { meal: suggestedMeal(), date } }) },
    { icon: 'mic', label: t('add.voice'), onPress: () => router.push({ pathname: '/voice', params: { meal: suggestedMeal(), date } }) },
  ];

  return (
    <View style={{ flex: 1 }}>
      <Screen contentStyle={{ paddingTop: insets.top + spacing.sm }}>
        {/* Date navigation */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <IconButton icon="chevron-back" label={t('diary.prevDay')} onPress={() => goTo(addDays(date, -1))} />
          <View style={{ alignItems: 'center' }}>
            <Text style={{ color: c.text, fontSize: font.title, fontWeight: '800' }}>{dayLabel}</Text>
            {age <= 1 && <Text style={{ color: c.textMuted, fontSize: font.small }}>{formatDateLong(date, locale)}</Text>}
          </View>
          <IconButton icon="chevron-forward" label={t('diary.nextDay')} disabled={date >= today} onPress={() => goTo(addDays(date, 1))} />
        </View>

        {age === 0 && streak && <StreakLine streak={streak} />}

        {locked ? (
          <LockedCard title={t('diary.historyLockedTitle')} body={t('diary.historyLocked')} icon="calendar" />
        ) : (
          <>
            {age === 0 && celebration && <MilestoneCard days={celebration.days} onClose={() => setCelebration(null)} />}

            {/* Calories + macros */}
            <Card style={{ alignItems: 'center', gap: spacing.lg }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', alignSelf: 'stretch' }}>
                <Stat label={t('diary.eaten')} value={formatNumber(totals.kcal, locale)} />
                {/* Tap the ring to switch between calories and the three macros. */}
                <Pressable
                  onPress={() => setRingView((v) => (v === 'kcal' ? 'macros' : 'kcal'))}
                  accessibilityRole="button"
                  accessibilityLabel={ringLabel}
                  accessibilityHint={t('diary.ringHint')}
                >
                  {ringView === 'kcal' ? (
                    <ProgressRing progress={totals.kcal / goalKcal}>
                      <Text style={{ color: remaining < 0 ? c.danger : c.text, fontSize: font.hero, fontWeight: '800' }}>
                        {formatNumber(Math.abs(remaining), locale)}
                      </Text>
                      <Text style={{ color: c.textMuted, fontSize: font.small }}>
                        {remaining < 0 ? t('diary.overShort') : t('diary.remaining')}
                      </Text>
                    </ProgressRing>
                  ) : (
                    <MultiRing rings={macros.map((m) => ({ progress: m.goal > 0 ? m.value / m.goal : 0, color: m.color }))}>
                      {macros.map((m) => (
                        <Text key={m.key} style={{ color: m.color, fontSize: font.small, fontWeight: '800' }}>
                          {`${t(`macros.${m.key}Short`)} ${pct(m.value, m.goal)}%`}
                        </Text>
                      ))}
                    </MultiRing>
                  )}
                </Pressable>
                <Stat label={t('diary.goal')} value={formatNumber(goalKcal, locale)} />
              </View>
              <View style={{ flexDirection: 'row', gap: spacing.lg, alignSelf: 'stretch' }}>
                <MacroBar label={t('macros.protein')} value={totals.protein} goal={goals?.protein ?? 0} color={c.protein} />
                <MacroBar label={t('macros.carbs')} value={totals.carbs} goal={goals?.carbs ?? 0} color={c.carbs} />
                <MacroBar label={t('macros.fat')} value={totals.fat} goal={goals?.fat ?? 0} color={c.fat} />
              </View>
            </Card>

            {/* Quick actions */}
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              {quick.map((q) => (
                <Pressable
                  key={q.icon}
                  onPress={q.onPress}
                  accessibilityRole="button"
                  style={({ pressed }) => ({
                    flex: 1,
                    alignItems: 'center',
                    gap: 6,
                    paddingVertical: spacing.md,
                    borderRadius: radius.lg,
                    backgroundColor: c.primarySoft,
                    opacity: pressed ? 0.7 : 1,
                  })}
                >
                  <Ionicons name={q.icon} size={24} color={c.primary} />
                  <Text style={{ color: c.text, fontSize: font.small, fontWeight: '600' }}>{q.label}</Text>
                </Pressable>
              ))}
            </View>

            {MEAL_TYPES.map((meal) => (
              <MealSection
                key={meal}
                meal={meal}
                entries={entries.filter((e) => e.meal === meal)}
                onAdd={() => openAdd(meal)}
                onOpen={(e) => router.push({ pathname: '/food', params: { entryId: String(e.id) } })}
                onCopy={() => router.push({ pathname: '/copy-meal', params: { meal, date } })}
                onSave={() => router.push({ pathname: '/save-meal', params: { meal, date } })}
              />
            ))}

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

            <WaterCard ml={water} goalMl={goals?.waterMl ?? 2000} onChange={changeWater} />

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

function Stat({ label, value }: { label: string; value: string }) {
  const c = useColors();
  return (
    <View style={{ alignItems: 'center', minWidth: 64 }}>
      <Text style={{ color: c.text, fontSize: font.large, fontWeight: '700' }}>{value}</Text>
      <Text style={{ color: c.textMuted, fontSize: font.small }}>{label}</Text>
    </View>
  );
}
