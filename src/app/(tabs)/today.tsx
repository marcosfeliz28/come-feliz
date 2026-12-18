import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, Pressable, useWindowDimensions, View, type ImageSourcePropType, type ScrollView } from 'react-native';
import { Text } from '../../components/typography';

import { AdBanner } from '../../components/AdBanner';
import { AdvancedTools } from '../../components/AdvancedTools';
import { CoachMessageCard, CoachTipCard } from '../../components/CoachCard';
import { Confetti } from '../../components/Confetti';
import { MicrosCard } from '../../components/MicrosCard';
import { MilestoneCard, StreakLine } from '../../components/StreakCard';
import { ED, EdBrand, EdIconButton, EdScreen, EdSectionTitle, EdTitle } from '../../components/editorial';
import { BalanceCard, HoyHeroLight, MoveRoutineCard, MovementCard, NutritionCard, TodayPlanCard, WaterCard } from '../../components/hoyEditorial';
import { HeroButton, HOY_G1, HoyG1Top } from '../../components/hoyG1';
import { TuDiaCard } from '../../components/TuDiaCard';
import { DayHeader, MealRow, NextStepCard, WhatToEatCard } from '../../components/today';
import { MacroCycleCard } from '../../components/MacroCycleCard';
import { HIGGSFIELD_ICONS, HIGGSFIELD_OBJECTS, TANDA3_OBJECTS } from '../../components/approvedObjects';
import type { IconName } from '../../components/ui';
import { Card, Divider, ErrorNote, LeadCell, SectionTitle, SwitchRow } from '../../components/ui';
import { UndoBar } from '../../components/UndoBar';
import { FEATURES } from '../../config';
import { readDailyHistory } from '../../db/dailyHistory';
import { getWorkoutJournalOwner } from '../../lib/workoutJournalOwner';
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
  listWorkoutSetsForDate,
  setDayComplete,
  setWater,
  type WeightRow,
} from '../../db/repo';
import { currentLocale } from '../../i18n';
import { microsTitleKey, shouldStackHoyCards } from '../../lib/hoyLayout';
import { currentCoachMessage, dismissCoachMessage, tipOfDay, type LiveMessage } from '../../lib/coachMessages';
import { addDays, dateParam, daysBetween, todayKey } from '../../lib/dates';
import { HABITS_KV, sanitizeHabits, toggleHabit, type Habit, type HabitsState } from '../../lib/habits';
import type { Fast } from '../../lib/fasting';
import { sanitizeGoals } from '../../lib/validate';
import { weightTrend } from '../../lib/trend';
import { estimateExpenditure, reviewDue, reviewWindow, sanitizeReviewDay, sanitizeReviewState } from '../../lib/weeklyReview';
import { formatDateLong, formatNumber } from '../../lib/format';
import { useDayChange } from '../../lib/dayChange';
import { useForeground } from '../../lib/foreground';
import { useReducedMotion } from '../../lib/motion';
import { sumTotals } from '../../lib/nutrition';
import { shouldShowWeightRow } from '../../lib/weighFrequency';
import { suggestedMeal } from '../../lib/meals';
import { mealSlotAt } from '../../lib/mealSlots';
import { mealFoods, type GuideDay } from '../../lib/guideExample';
import { retoMealFor, retoToday } from '../../lib/retoTipSource';
import { RetoDayCard } from '../../components/RetoDayCard';
import { foodArtFor } from '../../lib/foodArt';
import { remainingToday, suggestFoods } from '../../lib/suggest';
import { LOCAL_FOODS } from '../../data/foods-latam';
import { localFoodGroup } from '../../data/foodGroups';
import { computeProtectedStreak, milestoneToCelebrate, sanitizeCelebrated, type Streak } from '../../lib/streak';
import { MEAL_TYPES, type LogEntry, type MealType } from '../../lib/types';
import { displayWeight, weightUnit } from '../../lib/units';
import { useAdvanced, useApp, useGoalsOn } from '../../store/app';
import { dayGoalsFor } from '../../lib/goalHistory';
import { DENSITY, font, radius, spacing, typeSize, useColors, useIsLight, WIDE_COLUMN_MIN_WIDTH } from '../../theme';

export default function TodayScreen() {
  const { t } = useTranslation();
  // Only the reversible HOY_G1 = false header reads the theme; the live screen is the same in light and dark.
  const light = useIsLight();
  const c = useColors();
  const { width, fontScale } = useWindowDimensions();
  // The Agua card carries the glass photo of the premium V1 treatment, 115 wide: it needs its own row on every phone, so the two cards
  // also stack below 600 (the 320 / large-text rule of shouldStackHoyCards stays); side by side only on tablets.
  const stackCards = shouldStackHoyCards(width, fontScale) || width < 600;
  const locale = currentLocale();
  const goals = useApp((s) => s.goals);
  const goalsOn = useGoalsOn();
  const personalized = useApp((s) => !!s.macroOverlay);
  const profile = useApp((s) => s.profile);
  const celebrations = useApp((s) => s.celebrations);
  const dataVersion = useApp((s) => s.dataVersion);
  const advanced = useAdvanced();
  const touchData = useApp((s) => s.touchData);
  const proteinSplit = useApp((s) => s.proteinSplit);
  const showCoachTip = useApp((s) => s.showCoachTip);
  const hideNumbers = useApp((s) => s.hideNumbers);
  const weighFrequency = useApp((s) => s.weighFrequency);
  /** A message the coach sent from his panel (none while the server part is off). */
  const [coachMessage, setCoachMessage] = useState<LiveMessage | null>(null);
  const reducedMotion = useReducedMotion();
  const params = useLocalSearchParams<{ date?: string }>();
  const requestedDate = dateParam(params.date);

  const [date, setDate] = useState(requestedDate);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [water, setWaterState] = useState(0);
  const [weight, setWeight] = useState<WeightRow | null>(null);
  const [streak, setStreak] = useState<Streak | null>(null);
  // G1: «Ver detalle del día» scrolls to the detail section.
  const scrollRef = useRef<ScrollView>(null);
  const detailY = useRef(0);
  const [ringView, setRingView] = useState<'kcal' | 'macros'>('kcal');
  /** The user said this day's log is complete (phase 6; used by the weekly summary). */
  const [complete, setComplete] = useState(false);
  /** Photos saved to log later (improvement 28), on any day. */
  const [pendingPhotos, setPendingPhotos] = useState(0);
  /** The fast running now (Avanzado). */
  const [fast, setFast] = useState<Fast | null>(null);
  /** The weekly review (Avanzado): ready this week, paused, or its day; `known` once read (it is read after the diary). */
  const [review, setReview] = useState({ due: false, paused: false, day: 1, ready: false, known: false, available: false });
  /** The diary of the day was read at least once (until then, placeholders of the same size). */
  const [loaded, setLoaded] = useState(false);
  /** Reading the diary failed: say so, keep what is on screen and offer to try again. */
  const [loadError, setLoadError] = useState(false);
  /** Streak milestone reached just now: its message stays until closed; the confetti plays once. */
  const [celebration, setCelebration] = useState<{ days: number; confetti: boolean } | null>(null);
  /** Exercise sets logged on the day (card «Movimiento»). */
  const [workoutSets, setWorkoutSets] = useState(0);
  const [diaryDate, setDiaryDate] = useState<string | null>(null);
  /** The daily habits (card «Plan de hoy»); null until read. */
  const [habits, setHabits] = useState<HabitsState | null>(null);
  const [habitsError, setHabitsError] = useState(false);
  /** L2-23: the running challenge's day today (null: none). Read after the diary, so it never holds it up nor fails it. */
  const [reto, setReto] = useState<{ day: number; content: GuideDay } | null>(null);

  const today = todayKey();
  const age = daysBetween(date, today);
  const showWeightRow = shouldShowWeightRow(weighFrequency, weight?.date ?? null, today);

  const reload = useCallback(async () => {
    // GPT-090: the day's diary first. The weekly review's figures (two weeks of totals and the weights, in Avanzado) are read
    // after it is on screen, so they never hold up today's entries. The review row is always there in Avanzado (its text
    // changes, its place does not): no layout jump. The streak stays in the first read: it sits above the entries (the day
    // header), and adding it later would push them down.
    let diaryShown = false;
    let current: Streak | null = null;
    try {
      current = await loadDiary();
      diaryShown = true;
      setLoadError(false);
    } catch {
      setLoadError(true);
    } finally {
      setLoaded(true);
    }
    if (!diaryShown) return;
    currentCoachMessage(currentLocale(), FEATURES.coachMessages).then(setCoachMessage, () => setCoachMessage(null));
    // What is not the diary must not mark it as failed: on error the review keeps its last figures and stops «loading».
    await Promise.all([
      loadReview().catch(() => setReview((r) => ({ ...r, known: true, available: false }))),
      celebrateStreak().catch(() => undefined),
      retoToday(new Date()).then((r) => setReto(r ? { day: r.day, content: r.content } : null), () => setReto(null)),
    ]);

    async function loadDiary() {
      const now = todayKey();
      // Preserve the device diary if a journal identity is unavailable. Never borrow another owner's sets.
      async function readDay() {
        if (FEATURES.plansPreview) {
          const owner = await getWorkoutJournalOwner().catch(() => null);
          if (owner) {
            const day = await readDailyHistory(date, owner, useApp.getState().macroOverlay?.plan);
            return [day.entries, day.waterMl ?? 0, day.complete, day.workoutSets] as const;
          }
        }
        return Promise.all([getEntriesForDate(date), getWater(date), getDayComplete(date),
          listWorkoutSetsForDate(date).catch(() => [])] as const);
      }
      const [[e, w, done, sets], lw, loggedDays, pending, activeFast, rawHabits] = await Promise.all([
        readDay(),
        latestWeight(),
        listLoggedDays(now),
        listPendingPhotoRows(),
        getActiveFast(),
        kvGet<unknown>(HABITS_KV).then(
          (raw) => ({ ok: true as const, raw }),
          () => ({ ok: false as const, raw: null }),
        ),
      ]);
      setEntries(e);
      setComplete(done === true);
      setWaterState(w);
      setWeight(lw);
      setWorkoutSets(sets.length);
      setDiaryDate(date);
      setHabitsError(!rawHabits.ok);
      setHabits(sanitizeHabits(rawHabits.raw));
      setPendingPhotos(pending.length);
      setFast(activeFast);
      const streakNow = computeProtectedStreak(loggedDays, now);
      setStreak(streakNow);
      return streakNow;
    }

    async function loadReview() {
      const now = todayKey();
      const [rawReview, rawReviewDay] = await Promise.all([kvGet<unknown>('weeklyReview'), kvGet<unknown>('weeklyReviewDay')]);
      const reviewState = sanitizeReviewState(rawReview, sanitizeGoals);
      const reviewDay = sanitizeReviewDay(rawReviewDay);
      // Avanzado only: is there enough data (2 weeks) for the review?
      let ready = false;
      if (useApp.getState().mode === 'advanced') {
        const win = reviewWindow(now);
        const [totals, complete, weights] = await Promise.all([getDailyTotals(win.from, win.to), listCompleteDays(win.from, win.to), listWeights()]);
        ready = estimateExpenditure({ today: now, intake: totals, completeDays: complete, trend: weightTrend(weights) }).ok;
      }
      const available = reviewDue(reviewState, now, reviewDay);
      setReview({ due: ready && available, paused: reviewState.paused, day: reviewDay, ready, known: true, available });
    }

    async function celebrateStreak() {
      const shown = current;
      if (!shown) return;
      // Each milestone of a streak is celebrated once: it is written down before being shown.
      const reached = milestoneToCelebrate(shown, sanitizeCelebrated(await kvGet<unknown>('streakCelebrated')));
      if (reached !== null && shown.start) {
        await kvSet('streakCelebrated', { start: shown.start, days: reached });
        setCelebration({ days: reached, confetti: true });
      }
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
  const followToday = useRef(requestedDate === todayKey());
  const goTo = (key: string) => {
    followToday.current = key === todayKey();
    setDate(key);
  };
  const syncDay = useCallback(() => {
    const now = todayKey();
    setDate((d) => (followToday.current || d > now ? now : d));
  }, []);

  // Saving can return to an already-mounted Today screen. Follow the route's day in both that
  // case and a fresh mount, so the new entries and their undo offer are visible together.
  useEffect(() => {
    const next = dateParam(params.date);
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      followToday.current = next === todayKey();
      setDate(next);
    });
    return () => {
      active = false;
    };
  }, [params.date]);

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
  // The goal in force on the day shown, not today's (QA 55).
  const dayGoalsAll = dayGoalsFor(goals, goalsOn, date);
  const dayGoals = { kcal: dayGoalsAll.kcal, protein: dayGoalsAll.protein, carbs: dayGoalsAll.carbs, fat: dayGoalsAll.fat };
  const dayWaterMl = dayGoalsAll.waterMl;
  const remaining = dayGoals.kcal - totals.kcal;
  // The dish on the ideas card: the first idea of the «Comida de aquí» order for what is left today.
  const idea = useMemo(() => {
    if (age !== 0 || !(remaining > 0)) return null;
    const left = remainingToday(dayGoals, entries);
    // A Dominican dish first (as on the board); any dish from here when none fits.
    const first =
      // Point 81: only what fits the time of day (no camarones guisados at 7:30).
      suggestFoods(LOCAL_FOODS, left, locale, { limit: 1, sort: 'local', category: 'dominican', meal: mealSlotAt() }).items[0] ??
      suggestFoods(LOCAL_FOODS, left, locale, { limit: 1, sort: 'local', meal: mealSlotAt() }).items[0];
    if (!first) return null;
    const food = LOCAL_FOODS.find((f) => `local:${f.id}` === first.key);
    return { name: first.name, key: first.key, kind: foodArtFor({ name: food?.name.es ?? first.name, group: food ? localFoodGroup(food.id, food.category).group : null }) };
    // dayGoals is rebuilt each render from goals; its numbers are what matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [age, remaining, entries, locale, goals]);
  // «Tu próximo paso»: log the first meal, the next main meal still empty, or mark the day complete.
  const nextStep = (() => {
    if (age !== 0 || complete) return null;
    if (entries.length === 0) return { text: t('diary.nextStepFirst'), onPress: () => openAdd(suggestedMeal()) };
    const missing = (['breakfast', 'lunch', 'dinner'] as const).find((m) => !entries.some((e) => e.meal === m));
    if (missing) return { text: t('diary.nextStepMeal', { missing: t(`diary.missing.${missing}`) }), onPress: () => openAdd(missing) };
    return {
      text: t('diary.nextStepMark'),
      onPress: () => {
        setComplete(true);
        setDayComplete(date, true).catch(() => {
          setComplete(false);
          setLoadError(true);
        });
      },
    };
  })();

  const dayLabel = age === 0 ? t('common.today') : age === 1 ? t('common.yesterday') : formatDateLong(date, locale);

  const openAdd = (meal: MealType) => router.push({ pathname: '/add', params: { meal, date, focus: '1' } });

  const changeWater = async (ml: number) => {
    const goalMl = dayWaterMl;
    const crossed = (water < goalMl) !== (ml < goalMl);
    const before = water;
    setWaterState(ml);
    try {
      await setWater(date, ml);
    } catch {
      // Not saved: show the amount that is really stored, and say so.
      setWaterState(before);
      setLoadError(true);
      return;
    }
    // Say the new total aloud (screen readers don't re-read a number that changed under a button).
    AccessibilityInfo.announceForAccessibility(t('editorial.waterAnnounce', { current: formatNumber(ml, locale) }));
    // Reaching (or leaving) the water goal changes today's water reminders (src/lib/reminderPlan.ts).
    // Only then: a reload on every glass could undo a quick second tap.
    if (crossed) touchData();
  };

  const label = (h: Habit) => (h.preset ? t(`habits.preset.${h.preset}`) : (h.name ?? ''));
  const toggleHabitToday = async (h: Habit) => {
    if (!habits) return;
    const before = habits;
    const next = toggleHabit(habits, h.id, date);
    setHabits(next);
    try {
      await kvSet(HABITS_KV, next);
      touchData();
    } catch {
      setHabits(before);
      setLoadError(true);
    }
  };
  const greeting = (() => {
    const h = new Date().getHours();
    return t(h < 12 ? 'editorial.greetingMorning' : h < 19 ? 'editorial.greetingAfternoon' : 'editorial.greetingEvening');
  })();

  const wide = width >= 768;
  const dayRow = (icon: IconName, title: string, subtitle: string, onPress: () => void, image?: ImageSourcePropType) => (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 64, paddingVertical: spacing.sm, opacity: pressed ? 0.7 : 1 })}
    >
      <LeadCell image={image}>
        <View style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: c.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={icon} size={22} color={c.brand} accessibilityElementsHidden importantForAccessibility="no" />
        </View>
      </LeadCell>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{title}</Text>
        <Text style={{ color: c.textMuted, fontSize: font.meta }}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={c.textMuted} accessibilityElementsHidden importantForAccessibility="no" />
    </Pressable>
  );

  // Summary, logging and water first; ideas, meals and the rest of the day after (side by side on
  // tablets and computers, one under the other on phones).
  const tuDia = loaded ? (
    <TuDiaCard
      totals={totals}
      goals={dayGoals}
      empty={entries.length === 0}
      view={ringView}
      onToggleView={() => setRingView((v) => (v === 'kcal' ? 'macros' : 'kcal'))}
      onEditGoal={() => router.push('/goals')}
      hideNumbers={hideNumbers}
      mealsLogged={MEAL_TYPES.filter((m) => entries.some((e) => e.meal === m)).length}
      g1={HOY_G1}
      onDetail={() => scrollRef.current?.scrollTo({ y: Math.max(0, detailY.current - 12), animated: !reducedMotion })}
    />
  ) : (
    <View accessibilityLabel={t('common.loading')} style={{ height: 380, borderRadius: radius.xl, backgroundColor: c.surfaceAlt }} />
  );

  const first = (
    <>
      {/* G1 shows the summary card at the top of the screen (HoyG1Top), not here. */}
      {!HOY_G1 && tuDia}

      {/* A message from the coach only when there is a real one (board 1, third view). */}
      {age === 0 && coachMessage && (
        <CoachMessageCard
          message={coachMessage}
          onClose={() => {
            dismissCoachMessage(coachMessage.id);
            setCoachMessage(null);
          }}
        />
      )}

    </>
  );
  const second = (
    <>
      <View style={{ gap: spacing.md }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: spacing.md }}>
          <Text accessibilityRole="header" style={{ color: c.text, fontSize: typeSize('title'), fontWeight: '600', letterSpacing: -0.3 }}>
            {t('diary.yourMeals')}
          </Text>
          <Pressable
            onPress={() => router.push({ pathname: '/saved-meals', params: { meal: suggestedMeal(), date } })}
            accessibilityRole="button"
            style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
          >
            <Text style={{ color: c.primary, fontSize: typeSize('label'), fontWeight: '600' }}>{t('add.savedMeals')}</Text>
          </Pressable>
        </View>

        {FEATURES.plansPreview && age === 0 && diaryDate === date && !loadError && goalsOn && profile && (
          <MacroCycleCard key={date} date={date} goalOn={goalsOn} profile={profile}
            trained={workoutSets > 0} hasMeals={entries.length > 0} eaten={totals} complete={complete}
            locked={personalized} paused={!review.available} hidden={hideNumbers} />
        )}

        {/* Ideas only for today and while there are calories left: never to eat past the goal. */}
        {age === 0 && remaining > 0 && <WhatToEatCard idea={idea} onPress={() => router.push({ pathname: '/what-to-eat', params: { date } })} />}

        <Card style={{ paddingVertical: spacing.xs }}>
          {MEAL_TYPES.map((meal, i) => (
            <MealRow
              key={meal}
              meal={meal}
              first={i === 0}
              entries={entries.filter((e) => e.meal === meal)}
              onOpen={() => router.push({ pathname: '/meal', params: { meal, date } })}
              onAdd={() => openAdd(meal)}
              proteinTarget={advanced && proteinSplit && !hideNumbers ? proteinSplit[meal] : undefined}
              hideNumbers={hideNumbers}
            />
          ))}
        </Card>
      </View>

      {/* L2-23: under the diary (it appears after the diary is read, so nothing above it moves). Today only. */}
      {age === 0 && reto && (() => {
        const meal = retoMealFor(reto.content, mealSlotAt());
        let foods: string[] = [];
        try {
          foods = meal ? mealFoods(meal, locale).map((f) => f.name) : [];
        } catch {
          foods = [];
        }
        return (
          <RetoDayCard
            day={reto.day}
            mealLabel={meal ? t(`meals.${meal.meal}`) : null}
            foods={foods}
            onOpen={() => router.push({ pathname: '/guide', params: { day: String(reto.day) } })}
          />
        );
      })()}

      {nextStep && <NextStepCard text={nextStep.text} onPress={nextStep.onPress} />}

      {/* The coach's message of the day, from the 200 reserve messages, when he didn't send one. */}
      {age === 0 && !coachMessage && showCoachTip && <CoachTipCard text={tipOfDay(today)[locale]} />}

      {advanced && entries.length > 0 && <MicrosCard entries={entries} title={t(microsTitleKey(age), { day: dayLabel })} />}

      {advanced && age === 0 && <AdvancedTools fast={fast} proteinSplit={proteinSplit} review={review} />}

      <View style={{ gap: spacing.md }}>
        <SectionTitle>{t('diary.yourDay')}</SectionTitle>
        <Card leadCell style={{ paddingVertical: spacing.xs }}>
          {pendingPhotos > 0 && (
            <>
              {dayRow('images-outline', t('pending.todayCard', { count: pendingPhotos }), t('pending.todayCardHint'), () => router.push('/pending-photos'))}
              <Divider />
            </>
          )}
          <SwitchRow
            icon="checkmark-done-outline"
            image={HIGGSFIELD_ICONS.termineDia}
            title={t('diary.dayComplete')}
            subtitle={t('diary.dayCompleteHint')}
            value={complete}
            onValueChange={(on) => {
              setComplete(on);
              setDayComplete(date, on).catch(() => {
                setComplete(!on);
                setLoadError(true);
              });
            }}
          />
          {(entries.length > 0 || showWeightRow) && <Divider />}
          {entries.length > 0 && (
            <>
              {dayRow('share-social-outline', t('share.cta'), t('share.ctaHint'), () => router.push({ pathname: '/share', params: { date } }))}
              {showWeightRow && <Divider />}
            </>
          )}
          {/* Settings → «¿Cada cuánto quieres pesarte?»: never, or only when the last weigh-in is a week old. */}
          {showWeightRow &&
            dayRow(
              'scale-outline',
              t('diary.weightCard'),
              weight && profile
                ? t('diary.lastWeight', { value: `${formatNumber(displayWeight(weight.kg, profile.units), locale, 1)} ${weightUnit(profile.units)}` })
                : t('diary.logWeight'),
              () => router.push('/weight'),
              HIGGSFIELD_ICONS.pesoHoy,
            )}
          {/* A discreet way into Suplementos on today's page (audit point 43): the last row of «Tu día». */}
          {age === 0 && (
            <>
              <Divider />
              {dayRow('medkit-outline', t('supplements.title'), t('supplements.entryHint'), () => router.push('/supplements'), HIGGSFIELD_OBJECTS.supplements)}
            </>
          )}
        </Card>
      </View>

      <AdBanner />
    </>
  );

  return (
    <View style={{ flex: 1 }}>
      <EdScreen dense scrollRef={scrollRef} contentStyle={[width >= WIDE_COLUMN_MIN_WIDTH ? { maxWidth: 1200 } : null, light || HOY_G1 ? { paddingTop: 0 } : null]}>
        {HOY_G1 ? (
          <>
            <HoyG1Top
              dayLabel={dayLabel}
              right={<HeroButton icon="notifications-outline" label={t('editorial.openReminders')} onPress={() => router.push('/reminders')} />}
              onPrev={() => goTo(addDays(date, -1))}
              onNext={() => goTo(addDays(date, 1))}
              nextDisabled={date >= today}
            >
              {tuDia}
            </HoyG1Top>
            <View style={{ paddingHorizontal: ED.inset }}>
              {age <= 1 ? <Text style={{ color: c.text, fontSize: font.body }}>{age === 0 ? greeting : formatDateLong(date, locale)}</Text> : null}
            </View>
          </>
        ) : light ? (
          // Only with HOY_G1 = false (the earlier Hoy, kept reversible as it was): the light photo header.
          <HoyHeroLight title={dayLabel} subtitle={age === 0 ? t('editorial.daySubtitle') : formatDateLong(date, locale)} />
        ) : (
          <>
            <EdBrand
              right={
                <View style={{ flexDirection: 'row' }}>
                  <EdIconButton icon="notifications-outline" image={TANDA3_OBJECTS.inv05.row} label={t('editorial.openReminders')} onPress={() => router.push('/reminders')} />
                </View>
              }
            />
            <EdTitle title={dayLabel} subtitle={age === 0 ? greeting : formatDateLong(date, locale)} />
          </>
        )}

        {loadError && (
          <View style={{ paddingHorizontal: ED.margin }}>
            <ErrorNote text={t('diary.loadError')} retryLabel={t('common.retry')} onRetry={reload} />
          </View>
        )}

        {/* Any past day is free (approved structure, audit §7.2: the diary is the person's own data). */}
          <>
            {/* The approved design (26 Nov 2026): movement + water, the meal of the day, nutrition and the plan. */}
            <View style={{ paddingHorizontal: ED.margin, gap: DENSITY.item + 2 }}>
              {/* One layout in light and dark (audit of 8 Dec 2026, §4.1): the routine photo card, then water and movement. */}
              <View style={{ flexDirection: stackCards ? 'column' : 'row', gap: ED.gap, alignItems: 'stretch' }}>
                <MoveRoutineCard onPress={() => router.push('/workout')} />
                <View style={{ flex: stackCards ? undefined : 1, gap: ED.gap }}>
                  <WaterCard ml={water} goalMl={dayWaterMl} onChange={changeWater} />
                  <MovementCard sets={workoutSets} onOpen={() => router.push('/workout')} isToday={age === 0} />
                </View>
              </View>
              {/* Point 85: the meals are no longer listed three times. «Nutrición» is the overview of the four meals (Meriendas
                  included) and «Tus comidas» below is the one list of foods; the «Comida» photo card, a third copy of the latest
                  meal, is gone. */}
              {light && !HOY_G1 && !hideNumbers && <BalanceCard totals={totals} goals={dayGoals} />}
              <NutritionCard
                entries={entries}
                hideNumbers={hideNumbers}
                onMeal={(meal, logged) => (logged ? router.push({ pathname: '/meal', params: { meal, date } }) : openAdd(meal))}
              />
              <TodayPlanCard state={habits} date={date} error={habitsError} onToggle={toggleHabitToday} onOpenHabits={() => router.push('/habits')} label={label} isToday={age === 0} />
            </View>

            {/* What the app already did on this screen, kept below the design: summary, ideas, meals and the day's tools. */}
            <View onLayout={(e) => (detailY.current = e.nativeEvent.layout.y)} style={{ paddingHorizontal: ED.margin, paddingTop: DENSITY.section - DENSITY.item, gap: DENSITY.section }}>
              <EdSectionTitle>
                {t('editorial.detailTitle')}
              </EdSectionTitle>
              <DayHeader
                bare={HOY_G1}
                title={dayLabel}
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
              {age === 0 && celebration && <MilestoneCard days={celebration.days} onClose={() => setCelebration(null)} />}
              {wide ? (
                <View style={{ flexDirection: 'row', gap: DENSITY.section, alignItems: 'flex-start' }}>
                  <View style={{ flex: 1, gap: DENSITY.section }}>{first}</View>
                  <View style={{ flex: 1, gap: DENSITY.section }}>{second}</View>
                </View>
              ) : (
                <>
                  {first}
                  {second}
                </>
              )}
            </View>
          </>
      </EdScreen>
      <UndoBar />
      {age === 0 && celebration?.confetti && celebrations && !reducedMotion && (
        <Confetti key={celebration.days} onDone={() => setCelebration((c) => c && { ...c, confetti: false })} />
      )}
    </View>
  );
}
