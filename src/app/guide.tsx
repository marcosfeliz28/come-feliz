import { Ionicons } from '@expo/vector-icons';
import { randomUUID } from 'expo-crypto';
import * as Haptics from 'expo-haptics';
import type { TFunction } from 'i18next';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, ActivityIndicator, Alert, AppState, Pressable, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { GBody, GButton, GCard, GChip, GEyebrow, GPill, GSwitchRow, GTitle, GalaxyScreen } from '../components/Galaxy';
import { ExerciseDemo, useDemoSlot } from '../components/ExerciseDemo';
import { ExerciseImage } from '../components/ExerciseImage';
import { DayRing } from '../components/GalaxyParts';
import { Text } from '../components/typography';
import { BRAND, FEATURES, PREVIEW_CONTENT } from '../config';
import {
  activateService,
  deleteExampleService,
  createExampleService,
  getBoughtGuide,
  getExampleService,
  getFinishedGuide,
  lastServerTime,
  listMarks,
  logMeal,
  setMark,
  undoMeal,
  type EventMeta,
  type Mark,
  type PlanService,
} from '../db/planRepo';
import { kvGet, kvSet, listWeights } from '../db/repo';
import { currentLocale } from '../i18n';
import { getLinkedAccount } from '../lib/accountState';
import { libraryAvailable } from '../lib/exerciseLibrary';
import { guideExerciseHref } from '../lib/guideExerciseRoute';
import { plansActivate, plansDelete } from '../lib/api';
import { effectiveNow, hasAccess } from '../lib/planSync';
import { storeServiceAnswer, syncPlans } from '../lib/planSyncRunner';
import { addDays, todayKey } from '../lib/dates';
import { formatDateLong, formatNumber } from '../lib/format';
import {
  dateForDay,
  dayForDate,
  dayTarget,
  EXAMPLE_TEMPLATE,
  exercise,
  GUIDE_DAYS,
  guideDay,
  mealEntries,
  mealFoods,
  mealTarget,
  mealTotals,
  PORTION_FACTORS,
  setTarget,
  type GuideMeal,
  type RoutineItem,
} from '../lib/guideExample';
import { CHARACTERS, DEFAULT_CHARACTER, EASIER_VIDEOS, guideVideo, isOnScreen, type ExerciseCharacter } from '../lib/exerciseVideos';
import { formatRest, guideSummary, REST_SECONDS, restExtended, restLeft, retoWeights, showSummary } from '../lib/guideProgress';
import { displayWeight, weightUnit } from '../lib/units';
import type { GuideGoal } from '../lib/plans';
import { productKind } from '../lib/plans';
import type { Locale, MacroTotals } from '../lib/types';
import { useApp } from '../store/app';
import { font, spacing, type } from '../theme';
import { galaxy } from '../theme/galaxy';
import type { IconName } from '../components/ui';
import { refreshTemplate } from '../lib/guideTemplateRuntime';
import { tipText } from '../lib/guideTips';
import { applyReminders, reminderTexts } from '../lib/notifications';
import { retoDayParam } from '../lib/retoTips';
import { alternativeFor, alternativeNotice, alternativeShortText } from '../lib/retoAlternatives';
import { scaleDayForGoal, templateBaseKcal } from '../lib/retoPortions';
import { timedUnit } from '../lib/workoutDisplay';
import { NotAvailable } from '../components/NotAvailable';

const MACROS_KV = 'guideShowMacros';

const PORTION_LABELS: Record<number, string> = { 0.5: '½', 0.75: '¾', 1: '1', 1.25: '1¼', 1.5: '1½' };

/** The icon of each meal of the day. */
const MEAL_ICONS: Record<string, IconName> = { breakfast: 'cafe-outline', lunch: 'restaurant-outline', snack: 'nutrition-outline', dinner: 'moon-outline' };

/** One event for the queue: its own id, the signed-in account (if any) and the service's epoch (phase B). */
async function newEvent(epoch = 0): Promise<EventMeta> {
  const account = await getLinkedAccount();
  return { id: randomUUID(), account: account?.appUserId ?? null, epoch, at: Date.now() };
}

/**
 * The 28-day guide, day by day (proposal v2, section 2; phase A), in the area's style: the EXAMPLE
 * guide, with the day's two rings, «Lo comí» (a fixed copy in the diary, portion and undo), the routine
 * as text cards and «day done». Every mark is an event in a queue that sends nothing yet.
 */
export default function GuideScreen() {
  const { t, i18n } = useTranslation();
  const locale = currentLocale();
  const touchData = useApp((s) => s.touchData);
  const [service, setService] = useState<PlanService | null | undefined>(undefined);
  /** A challenge bought in the store (phase B) instead of the example, and whether it is within its signed «valid until». */
  const [bought, setBought] = useState(false);
  const [access, setAccess] = useState(true);
  const [marks, setMarks] = useState<Record<string, Mark>>({});
  const [showMacros, setShowMacros] = useState(true);
  // «?day=N»: a tap on the day's tip notification (src/lib/retoTipTaps.ts) opens the challenge on that day.
  const params = useLocalSearchParams<{ day?: string }>();
  const dayParam = retoDayParam(params.day);
  const [day, setDay] = useState<number | null>(dayParam);
  // A newer tap while the screen is open: the day follows it (set during render, not in an effect).
  const [seenDayParam, setSeenDayParam] = useState(dayParam);
  if (dayParam !== seenDayParam) {
    setSeenDayParam(dayParam);
    if (dayParam !== null) setDay(dayParam);
  }
  const [startTomorrow, setStartTomorrow] = useState(false);
  const [picking, setPicking] = useState<{ target: string; factor: number } | null>(null);
  // L3-18: the portions follow the person's calorie goal; «Ver porciones originales» shows the template's grams.
  const goalKcal = useApp((s) => s.goals?.kcal ?? null);
  const sex = useApp((s) => s.profile?.sex ?? null);
  const [originalPortions, setOriginalPortions] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  // Who shows the exercise videos: kept for this visit only, as there is no saved setting yet
  // (src/lib/exerciseVideos.ts, DEFAULT_CHARACTER). A saved preference would be read here.
  const [character, setCharacter] = useState<ExerciseCharacter>(DEFAULT_CHARACTER);
  const demo = useDemoSlot();
  /** The daily tips follow the challenge: planned again once it starts, and cancelled once it is removed (src/lib/retoTips.ts). */
  const replanTips = useCallback(() => applyReminders(useApp.getState().reminders, reminderTexts(t)).catch(() => undefined), [t]);
  /** Where each exercise card sits in the scroll, to pause a video that scrolls out of view. */
  const cardBoxes = useRef(new Map<string, { y: number; height: number }>());
  /** The rest between sets: the card that started it and when it ends. One at a time. */
  const [rest, setRest] = useState<{ card: string; endsAt: number } | null>(null);
  const clearRest = useCallback(() => setRest(null), []);

  const load = useCallback(async () => {
    try {
      // The challenge Marcos published, if any (guideTemplateRuntime.ts): checked and then used by guideDay.
      // Inside the try: if the stored template cannot be read, the screen says so (with «Reintentar») instead of spinning.
      await refreshTemplate();
      const account = FEATURES.plansStore ? ((await getLinkedAccount())?.appUserId ?? null) : null;
      const [running, macros, clock] = await Promise.all([account ? getBoughtGuide(account) : Promise.resolve(null), kvGet<unknown>(MACROS_KV), lastServerTime()]);
      // L3-23: once the server finished it, the last challenge still opens, read only, for its summary and next step.
      const real = running ?? (account ? await getFinishedGuide(account) : null);
      // The example challenge is preview content: a store build only ever shows the bought one.
      const s = real ?? (FEATURES.plansPreview ? await getExampleService() : null);
      setBought(real !== null);
      // The phone's clock never goes back past the server's (planSync.effectiveNow).
      setAccess(!real || hasAccess(real, effectiveNow(Date.now(), clock)));
      setShowMacros(macros !== false);
      setService(s);
      setMarks(s ? await listMarks(s.id) : {});
      setError(false);
    } catch {
      setError(true);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
      // Phase B: the queue goes out and what the server has comes back (another phone, a refund…).
      if (FEATURES.plansStore) void syncPlans().then(load);
    }, [load]),
  );

  // The preview (the example challenge) or a build that sells retos (the bought one; decision of 8 Dec 2026, L1-04).
  if (!FEATURES.plansPreview && !FEATURES.plansStore) return <NotAvailable />;
  if (service === undefined) {
    return (
      <GalaxyScreen>
        {error ? (
          <>
            <ErrorLine text={t('plans.guide.error')} />
            <GButton variant="secondary" title={t('common.retry')} onPress={load} />
          </>
        ) : (
          <ActivityIndicator color={galaxy.food} style={{ marginTop: spacing.xxl }} />
        )}
      </GalaxyScreen>
    );
  }
  if (!service || productKind(service.product) !== 'guide') {
    return (
      <GalaxyScreen>
        <GTitle>{t('plans.guideTitle')}</GTitle>
        <GBody muted>{t('plans.guide.none')}</GBody>
      </GalaxyScreen>
    );
  }

  const goal = service.product === 'guide_bulk' ? 'bulk' : 'cut';
  const goalLabel = t(goal === 'cut' ? 'plans.product.cut' : 'plans.product.bulk');

  /** Runs one change, then reloads; a failure says so and changes nothing (each change is all or nothing). */
  const run = async (task: () => Promise<unknown>, touchesDiary = false) => {
    if (busy) return;
    setBusy(true);
    try {
      await task();
      if (touchesDiary) touchData();
      setError(false);
      if (bought) void syncPlans();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
      await load();
    }
  };

  if (service.state === 'assigned' || !service.startDate) {
    const today = todayKey();
    return (
      <GalaxyScreen>
        <View style={{ gap: spacing.sm }}>
          <GEyebrow>{goalLabel}</GEyebrow>
          <GTitle>{t('plans.guideTitle')}</GTitle>
          <GBody muted>{t('plans.guide.pickStart')}</GBody>
        </View>
        {!bought && <GPill accent="gold" icon="flask-outline" label={t('plans.guide.exampleBadge')} />}
        <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          <GChip grow label={t('plans.guide.startToday')} selected={!startTomorrow} onPress={() => setStartTomorrow(false)} />
          <GChip grow label={t('plans.guide.startTomorrow')} selected={startTomorrow} onPress={() => setStartTomorrow(true)} />
        </View>
        {error && <ErrorLine text={t('plans.guide.error')} />}
        <GButton
          title={t('plans.guide.start')}
          icon="flag-outline"
          loading={busy}
          onPress={() =>
            run(async () => {
              const day1 = startTomorrow ? addDays(today, 1) : today;
              if (!bought) await activateService(service.id, day1, Date.now());
              else {
                // A bought challenge starts on the server; its signed answer is what is stored.
                const answer = await plansActivate(service.id, day1);
                if (!(await storeServiceAnswer(answer.service))) throw new Error('bad_signature');
              }
              void replanTips();
            })
          }
        />
      </GalaxyScreen>
    );
  }

  const today = todayKey();
  const startDate = service.startDate;
  const current = dayForDate(startDate, today);
  const shown = day ?? Math.min(Math.max(current, 1), GUIDE_DAYS);
  const date = dateForDay(startDate, shown);
  // Phase B: a bought challenge is used only within its signed «valid until» (7 days without the server).
  const future = shown > current || !access;
  const template = guideDay(goal, shown);
  // L3-18: scaled once here, so the list, the totals, the portion chips and «Lo comí» all use the same grams.
  const scaled = scaleDayForGoal(template.meals, goalKcal, templateBaseKcal(goal), sex);
  const adjusted = !!scaled?.changed;
  const plan = adjusted && !originalPortions ? { ...template, meals: scaled!.meals } : template;
  const dayDone = marks[dayTarget(shown)]?.done ?? false;

  const mealsDone = plan.meals.filter((m) => marks[mealTarget(shown, m.meal)]?.done).length;
  const setsTotal = plan.routine.reduce((n, r) => n + r.sets, 0);
  const setsDone = plan.routine.reduce((n, r, index) => n + Array.from({ length: r.sets }, (_, s) => marks[setTarget(shown, index, s + 1)]?.done).filter(Boolean).length, 0);
  const mealsLine = t('plans.guide.ringMeals', { done: mealsDone, total: plan.meals.length });
  const routineLine = t('plans.guide.ringRoutine', { done: setsDone, total: setsTotal });

  const toggleMacros = (value: boolean) => {
    setShowMacros(value);
    kvSet(MACROS_KV, value).catch(() => undefined);
  };

  const confirmDeleteData = () =>
    Alert.alert(t('plans.guide.deleteDataConfirm'), t('plans.guide.deleteDataText'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('plans.guide.deleteData'),
        style: 'destructive',
        onPress: () =>
          run(async () => {
            await plansDelete(service.id);
            await syncPlans();
            void replanTips();
            router.back();
          }),
      },
    ]);

  const confirmRemove = () =>
    Alert.alert(t('plans.guide.removeConfirm'), t('plans.guide.removeText'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('plans.guide.remove'),
        style: 'destructive',
        onPress: () =>
          run(async () => {
            await deleteExampleService(service.id);
            void replanTips();
            router.back();
          }),
      },
    ]);

  /**
   * «Repetir el reto» (L3-23) makes a new one, never resets this one: a bought challenge is bought again through its
   * requirements (a new purchase, a new service); the example is replaced by a fresh example after a confirmation (its
   * marks go with it, the diary stays).
   */
  const repeat = () => {
    if (bought) {
      router.push({ pathname: '/plan-eligibility', params: { product: service.product } });
      return;
    }
    Alert.alert(t('plans.guide.repeatConfirm'), t('plans.guide.repeatText'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('plans.guide.repeat'),
        onPress: () =>
          run(async () => {
            await deleteExampleService(service.id);
            await createExampleService(randomUUID(), service.product, EXAMPLE_TEMPLATE, Date.now());
            setDay(null);
            void replanTips();
          }),
      },
    ]);
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!demo.active) return;
    const box = cardBoxes.current.get(demo.active.split('|')[0]);
    const { contentOffset, layoutMeasurement } = event.nativeEvent;
    if (box && !isOnScreen(box.y, box.height, contentOffset.y, layoutMeasurement.height)) demo.stop();
  };
  const goToDay = (next: number) => {
    demo.stop();
    setRest(null);
    setDay(next);
  };
  const chooseCharacter = (next: ExerciseCharacter) => {
    demo.stop();
    setCharacter(next);
  };
  const hasVideos = plan.routine.some((item) => guideVideo(item.exercise, character));

  return (
    <GalaxyScreen onScroll={onScroll}>
      <View style={{ gap: spacing.xs }}>
        <GEyebrow>{`${t('plans.guideTitle')} · ${goalLabel}`}</GEyebrow>
        <GTitle>{t('plans.guide.dayOf', { day: shown, total: GUIDE_DAYS })}</GTitle>
        <GBody muted>{formatDateLong(date, locale)}</GBody>
      </View>
      {!bought && <GPill accent="gold" icon="flask-outline" label={t('plans.guide.exampleBadge')} />}
      {bought && !access && service.state !== 'finished' && <ErrorLine text={t('plans.guide.offlineTooLong')} />}
      {current < 1 && <GBody muted>{t('plans.guide.notStarted', { date: formatDateLong(startDate, locale) })}</GBody>}
      {/* The day's tip (also the 8:00 notification, src/lib/retoTips.ts), at the top of every day. */}
      {plan.tip && tipText(plan.tip, locale) !== '' && (
        <GCard accent="health">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingLeft: spacing.xs }}>
            <Ionicons name="bulb-outline" size={18} color={galaxy.healthText} accessibilityElementsHidden importantForAccessibility="no" />
            <Text style={{ color: galaxy.healthText, ...type.overline }} accessibilityRole="header">
              {t('plans.guide.tipTitle')}
            </Text>
          </View>
          <Text style={{ color: galaxy.text, ...type.body, paddingLeft: spacing.xs }}>{tipText(plan.tip, locale)}</Text>
        </GCard>
      )}
      {showSummary(current, marks) && (
        <SummaryCard goal={goal} marks={marks} startDate={startDate} finished={current > GUIDE_DAYS || service.state === 'finished'} onRepeat={repeat} busy={busy} />
      )}
      {/* Marcos's message for this day (written once in his program); not shown before the day arrives. */}
      {plan.message && shown <= current && (
        <GCard accent="gold">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingLeft: spacing.xs }}>
            <Ionicons name="chatbubble-ellipses-outline" size={18} color={galaxy.gold} accessibilityElementsHidden importantForAccessibility="no" />
            <Text style={{ color: galaxy.gold, fontSize: font.small, fontWeight: '600', letterSpacing: 1 }} accessibilityRole="header">
              {t('plans.guide.coachMessage', { coach: BRAND.coachName })}
            </Text>
          </View>
          <GBody>{plan.message}</GBody>
        </GCard>
      )}

      <DayRing
        day={shown}
        meals={mealsDone / plan.meals.length}
        routine={setsTotal ? setsDone / setsTotal : 0}
        dayWord={t('plans.guide.ringDay')}
        ofTotal={t('plans.guide.ringOf', { total: GUIDE_DAYS })}
        label={`${t('plans.guide.dayOf', { day: shown, total: GUIDE_DAYS })}. ${mealsLine}. ${routineLine}.`}
      />
      <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: spacing.lg }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Legend color={galaxy.food} icon="restaurant-outline" text={mealsLine} />
        <Legend color={galaxy.moveText} icon="barbell-outline" text={routineLine} />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <NavButton icon="chevron-back" label={t('plans.guide.prevDay')} disabled={shown <= 1} onPress={() => goToDay(shown - 1)} />
        <Text style={{ color: galaxy.text, fontSize: font.body, fontWeight: '600' }}>{shown === current ? t('plans.guide.today') : t('plans.guide.dayShort', { day: shown })}</Text>
        <NavButton icon="chevron-forward" label={t('plans.guide.nextDay')} disabled={shown >= GUIDE_DAYS} onPress={() => goToDay(shown + 1)} />
      </View>

      <GSwitchRow title={t('plans.guide.showMacros')} subtitle={t('plans.guide.showMacrosHint')} value={showMacros} onValueChange={toggleMacros} />
      {adjusted && (
        <View style={{ gap: spacing.xs }}>
          <GBody muted size={font.small}>
            {originalPortions ? t('plans.guide.portionsOriginal') : t('plans.guide.portionsAdjusted', { kcal: formatNumber(scaled!.goalKcal, locale) })}
          </GBody>
          <GButton
            small
            variant="ghost"
            title={originalPortions ? t('plans.guide.showAdjustedPortions') : t('plans.guide.showOriginalPortions')}
            onPress={() => setOriginalPortions((v) => !v)}
          />
        </View>
      )}
      {showMacros && <TotalsLine totals={plan.meals.reduce((acc, m) => add(acc, mealTotals(m, locale)), zero())} label={t('plans.guide.dayTotal')} />}
      {error && <ErrorLine text={t('plans.guide.error')} />}

      {plan.meals.map((meal) => {
        const target = mealTarget(shown, meal.meal);
        const done = marks[target]?.done ?? false;
        const open = picking?.target === target;
        const mealName = t(`plans.guide.meals.${meal.meal}`);
        return (
          <MealCard key={target} meal={meal} locale={locale} showMacros={showMacros} done={done}>
            {future ? (
              <GBody muted size={font.small}>
                {t('plans.guide.notYet')}
              </GBody>
            ) : done ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, flexWrap: 'wrap' }}>
                <GPill accent="health" icon="checkmark-circle-outline" label={t('plans.guide.logged')} />
                <GButton
                  small
                  variant="secondary"
                  title={t('common.undo')}
                  accessibilityLabel={t('plans.guide.undoMeal', { meal: mealName })}
                  disabled={busy}
                  onPress={() => run(async () => undoMeal(service.id, target, await newEvent(service.epoch)), true)}
                />
              </View>
            ) : open ? (
              <View style={{ gap: spacing.sm }}>
                <Text style={{ color: galaxy.text, fontSize: font.small, fontWeight: '600' }}>{t('plans.guide.portion')}</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
                  {PORTION_FACTORS.map((f) => (
                    <GChip
                      key={f}
                      label={PORTION_LABELS[f]}
                      accessibilityLabel={t('plans.guide.portionLabel', { factor: formatNumber(f, locale, 2) })}
                      selected={picking.factor === f}
                      onPress={() => setPicking({ target, factor: f })}
                    />
                  ))}
                </View>
                {showMacros && <TotalsLine totals={mealTotals(meal, locale, picking.factor)} />}
                <GButton
                  title={t('plans.guide.logIt')}
                  icon="checkmark"
                  loading={busy}
                  onPress={() =>
                    run(async () => {
                      await logMeal(service.id, target, mealEntries(meal, date, locale, picking.factor), await newEvent(service.epoch));
                      setPicking(null);
                    }, true)
                  }
                />
                <GButton variant="ghost" title={t('common.cancel')} onPress={() => setPicking(null)} />
              </View>
            ) : (
              <GButton title={t('plans.guide.ateIt')} icon="restaurant-outline" accessibilityLabel={t('plans.guide.ateItLabel', { meal: mealName })} onPress={() => setPicking({ target, factor: 1 })} />
            )}
          </MealCard>
        );
      })}

      <GTitle size={font.title}>{t(plan.rest ? 'plans.guide.restTitle' : 'plans.guide.routineTitle')}</GTitle>
      <GPill accent="food" icon="hand-left-outline" label={t('plans.guide.painStop')} />
      {hasVideos && (
        <View style={{ gap: spacing.xs }}>
          <Text accessibilityRole="header" style={{ color: galaxy.text, fontSize: font.small, fontWeight: '600' }}>
            {t('plans.demo.characterTitle')}
          </Text>
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: spacing.sm }}>
            {CHARACTERS.map((c) => (
              <GChip key={c} grow label={t(`plans.demo.characters.${c}`)} selected={character === c} onPress={() => chooseCharacter(c)} />
            ))}
          </View>
          <GBody muted size={font.small}>
            {t('plans.demo.note')}
          </GBody>
        </View>
      )}
      {plan.routine.map((item, index) => {
        const cardKey = `${shown}-${index}`;
        return (
          <View key={cardKey} onLayout={(e: LayoutChangeEvent) => cardBoxes.current.set(cardKey, { y: e.nativeEvent.layout.y, height: e.nativeEvent.layout.height })}>
            <ExerciseCard
              item={item}
              locale={locale}
              future={future}
              character={character}
              demoKey={cardKey}
              demoActive={demo.active}
              onDemoPlay={demo.play}
              onDemoStop={demo.stop}
              done={(set) => marks[setTarget(shown, index, set)]?.done ?? false}
              onToggle={(set, value) =>
                run(async () => {
                  await setMark(service.id, setTarget(shown, index, set), value, await newEvent(service.epoch));
                  // A set done, with more to go today: the rest starts by itself.
                  if (value && setsDone + 1 < setsTotal) setRest({ card: cardKey, endsAt: Date.now() + REST_SECONDS * 1000 });
                })
              }
              restEndsAt={rest?.card === cardKey ? rest.endsAt : null}
              onRestExtend={() => setRest((r) => (r ? { ...r, endsAt: restExtended(r.endsAt, Date.now()) } : r))}
              onRestEnd={clearRest}
            />
          </View>
        );
      })}
      {libraryAvailable() && <GButton variant="ghost" small icon="library-outline" title={t('plans.library.open')} onPress={() => router.push('/exercises')} />}

      {!future && (
        <GButton
          title={t(dayDone ? 'plans.guide.dayDoneUndo' : 'plans.guide.dayDone')}
          icon={dayDone ? 'checkmark-done' : 'flag-outline'}
          variant={dayDone ? 'secondary' : 'primary'}
          disabled={busy}
          onPress={() => run(async () => setMark(service.id, dayTarget(shown), !dayDone, await newEvent(service.epoch)))}
        />
      )}

      {bought ? (
        <GButton variant="ghost" title={t('plans.guide.deleteData')} icon="trash-outline" onPress={confirmDeleteData} />
      ) : (
        <>
          {PREVIEW_CONTENT && (
            <GBody muted size={font.small}>
              {PREVIEW_CONTENT.exampleNote('guide', i18n.language.startsWith('en'))}
            </GBody>
          )}
          <GButton variant="ghost" title={t('plans.guide.remove')} icon="trash-outline" onPress={confirmRemove} />
        </>
      )}
    </GalaxyScreen>
  );
}

const zero = (): MacroTotals => ({ kcal: 0, protein: 0, carbs: 0, fat: 0 });
const add = (a: MacroTotals, b: MacroTotals): MacroTotals => ({ kcal: a.kcal + b.kcal, protein: a.protein + b.protein, carbs: a.carbs + b.carbs, fat: a.fat + b.fat });

function TotalsLine({ totals, label }: { totals: MacroTotals; label?: string }) {
  const { t } = useTranslation();
  const text = t('plans.guide.totals', {
    kcal: Math.round(totals.kcal),
    protein: Math.round(totals.protein),
    carbs: Math.round(totals.carbs),
    fat: Math.round(totals.fat),
  });
  return <Text style={{ color: galaxy.textMuted, fontSize: font.meta }}>{label ? `${label}: ${text}` : text}</Text>;
}

function ErrorLine({ text }: { text: string }) {
  return (
    <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
      <Ionicons name="alert-circle-outline" size={20} color={galaxy.food} accessibilityElementsHidden importantForAccessibility="no" />
      <Text style={{ flex: 1, color: galaxy.text, fontSize: font.small }}>{text}</Text>
    </View>
  );
}

function Legend({ color, icon, text }: { color: string; icon: IconName; text: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Ionicons name={icon} size={16} color={color} accessibilityElementsHidden importantForAccessibility="no" />
      <Text style={{ color: galaxy.text, fontSize: font.small, fontWeight: '600' }}>{text}</Text>
    </View>
  );
}

function NavButton({ icon, label, disabled, onPress }: { icon: IconName; label: string; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => ({
        width: 48,
        height: 48,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: galaxy.border,
        backgroundColor: galaxy.card,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
      })}
    >
      <Ionicons name={icon} size={22} color={galaxy.food} accessibilityElementsHidden importantForAccessibility="no" />
    </Pressable>
  );
}

function MealCard({ meal, locale, showMacros, done, children }: { meal: GuideMeal; locale: Locale; showMacros: boolean; done: boolean; children: ReactNode }) {
  const { t } = useTranslation();
  const foods = mealFoods(meal, locale);
  return (
    <GCard accent={done ? 'health' : 'food'}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingLeft: spacing.xs }}>
        <Ionicons name={MEAL_ICONS[meal.meal] ?? 'restaurant-outline'} size={18} color={galaxy.food} accessibilityElementsHidden importantForAccessibility="no" />
        <Text style={{ color: galaxy.food, fontSize: font.small, fontWeight: '600', letterSpacing: 1 }} accessibilityRole="header">
          {t(`plans.guide.meals.${meal.meal}`).toUpperCase()}
        </Text>
      </View>
      <View style={{ gap: 4, paddingLeft: spacing.xs }}>
        {foods.map((f) => {
          // L3-09: the optional Dominican alternative, next to the food it replaces (never swapped in automatically).
          const alt = alternativeFor(f.food, f.grams, locale);
          return (
            <View key={f.food}>
              <Text style={{ color: galaxy.text, fontSize: font.body }}>{t('plans.guide.foodLine', { name: f.name, grams: f.grams })}</Text>
              {alt && <Text style={{ color: galaxy.textMuted, fontSize: font.small }}>{alternativeShortText(alt, locale)}</Text>}
            </View>
          );
        })}
        {foods.some((f) => alternativeFor(f.food, f.grams, locale)) && <Text style={{ color: galaxy.textMuted, fontSize: font.small }}>{alternativeNotice(locale)}</Text>}
      </View>
      {showMacros && <TotalsLine totals={mealTotals(meal, locale)} />}
      {children}
    </GCard>
  );
}

function prescription(item: RoutineItem, t: TFunction): string {
  const each = item.minutes ? t('plans.guide.minutes', { count: item.minutes }) : item.seconds ? t('plans.guide.seconds', { count: item.seconds }) : String(item.reps ?? '');
  const base = `${item.sets} × ${each}`;
  return item.perSide ? `${base} ${t('plans.guide.perSide')}` : base;
}

function ExerciseCard({
  item,
  locale,
  future,
  character,
  demoKey,
  demoActive,
  onDemoPlay,
  onDemoStop,
  done,
  onToggle,
  restEndsAt,
  onRestExtend,
  onRestEnd,
}: {
  item: RoutineItem;
  locale: Locale;
  future: boolean;
  character: ExerciseCharacter;
  demoKey: string;
  demoActive: string | null;
  onDemoPlay: (key: string) => void;
  onDemoStop: () => void;
  done: (set: number) => boolean;
  onToggle: (set: number, value: boolean) => void;
  restEndsAt: number | null;
  onRestExtend: () => void;
  onRestEnd: () => void;
}) {
  const { t } = useTranslation();
  const [easier, setEasier] = useState(false);
  const ex = exercise(item.exercise);
  if (!ex) return null;
  const sets = Array.from({ length: item.sets }, (_, i) => i + 1);
  const name = ex.name[locale];
  const rx = prescription(item, t);
  const canEasier = EASIER_VIDEOS[item.exercise] !== undefined;
  const video = guideVideo(item.exercise, character, easier && canEasier);
  const key = `${demoKey}|${character}|${easier ? 'easier' : 'standard'}`;
  // Straight to the exercise's page: RepDB's when this build has it, else the app's own (QA 52: no «not on the list» stop).
  const details = () => router.push(guideExerciseHref({ guide: item.exercise, rx, character, easier: easier && canEasier }));
  const toggleEasier = () => {
    if (demoActive?.startsWith(`${demoKey}|`)) onDemoStop();
    setEasier(!easier);
  };

  return (
    <GCard accent="move">
      {video ? (
        <>
          {/* The video (owner's request, 4 October 2026): the still first, the demonstration when asked. */}
          <ExerciseDemo
            media={video}
            label={easier ? t('plans.demo.easierName', { exercise: name }) : name}
            active={demoActive === key}
            onPlay={() => onDemoPlay(key)}
            onStop={onDemoStop}
          />
          <View style={{ gap: 4, paddingLeft: spacing.xs }}>
            <Text style={{ color: galaxy.text, fontSize: font.large, fontWeight: '600' }} accessibilityRole="header">
              {name}
            </Text>
            <Text style={{ color: galaxy.moveText, fontSize: font.body, fontWeight: '600' }}>{rx}</Text>
          </View>
          {canEasier && (
            <View style={{ flexDirection: 'row' }}>
              <GChip icon={easier ? 'checkmark' : 'swap-horizontal-outline'} label={t('plans.demo.easier')} kind="toggle" selected={easier} onPress={toggleEasier} accessibilityLabel={t('plans.demo.easierLabel', { exercise: name })} />
            </View>
          )}
        </>
      ) : (
        <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start', paddingLeft: spacing.xs }}>
          {/* No video for this exercise: its drawing, which opens its page. */}
          <Pressable
            onPress={details}
            accessibilityRole="button"
            accessibilityLabel={t('plans.exercise.open', { exercise: name })}
            style={({ pressed }) => ({ width: 80, height: 80, borderRadius: 17, borderWidth: 2, borderColor: `${galaxy.move}AA`, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}
          >
            <ExerciseImage id={ex.library} size={76} radius={15} />
            <View style={{ position: 'absolute', right: 4, top: 4, width: 24, height: 24, borderRadius: 12, backgroundColor: galaxy.button, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="play" size={13} color={galaxy.onButton} style={{ marginLeft: 2 }} accessibilityElementsHidden importantForAccessibility="no" />
            </View>
          </Pressable>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ color: galaxy.text, fontSize: font.large, fontWeight: '600' }} accessibilityRole="header">
              {name}
            </Text>
            <Text style={{ color: galaxy.moveText, fontSize: font.body, fontWeight: '600' }}>{rx}</Text>
            <Text style={{ color: galaxy.textMuted, fontSize: font.meta }}>{t('plans.exercise.tapHint')}</Text>
          </View>
        </View>
      )}
      <Text style={{ color: galaxy.text, fontSize: font.small, lineHeight: Math.round(font.small * 1.45), paddingLeft: spacing.xs }}>{ex.how[locale]}</Text>
      {video && <GButton variant="ghost" small icon="body-outline" title={t('plans.demo.details')} accessibilityLabel={t('plans.exercise.open', { exercise: name })} onPress={details} />}
      {future ? (
        <GBody muted size={font.small}>
          {t('plans.guide.notYet')}
        </GBody>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {sets.map((set) => {
            const on = done(set);
            return (
              <GChip
                key={set}
                icon={on ? 'checkmark' : undefined}
                label={t('plans.guide.set', { n: set })}
                accessibilityLabel={t('plans.guide.setLabel', { n: set, exercise: name })}
                kind="toggle"
                selected={on}
                onPress={() => onToggle(set, !on)}
              />
            );
          })}
        </View>
      )}
      {!future && (
        <GButton
          variant="ghost"
          small
          icon="create-outline"
          title={timedUnit(item.exercise) ? t('workout.guideLinkTimed') : t('workout.guideLink')}
          accessibilityLabel={
            timedUnit(item.exercise) ? t('workout.guideLinkTimedA11y', { exercise: name }) : t('workout.guideLinkA11y', { exercise: name })
          }
          onPress={() => router.push({ pathname: '/workout-exercise', params: { id: item.exercise, source: 'guide' } })}
        />
      )}
      {restEndsAt !== null && !future && <RestTimer endsAt={restEndsAt} onExtend={onRestExtend} onEnd={onRestEnd} />}
    </GCard>
  );
}

/**
 * The rest between sets: counts down from the clock (a phone that sleeps loses nothing), «+15 s» and
 * «Saltar». At zero it vibrates once, tells the screen reader, says «on to the next set» and goes away.
 */
export function RestTimer({ endsAt, onExtend, onEnd }: { endsAt: number; onExtend: () => void; onEnd: () => void }) {
  const { t } = useTranslation();
  const [now, setNow] = useState(() => Date.now());
  const left = restLeft(endsAt, now);
  const ended = left === 0;
  const completion = useRef<{ deadline: number; dismissAt: number } | null>(null);
  const callbacks = useRef({ onEnd, t });
  useEffect(() => { callbacks.current = { onEnd, t }; }, [onEnd, t]);

  useFocusEffect(useCallback(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let active = false;
    const stop = () => {
      active = false;
      if (timer !== undefined) clearTimeout(timer);
      timer = undefined;
    };
    const tick = () => {
      if (!active) return;
      const current = Date.now();
      const remaining = restLeft(endsAt, current);
      setNow((previous) => restLeft(endsAt, previous) === remaining ? previous : current);
      if (remaining > 0) {
        const nextSecond = endsAt - (remaining - 1) * 1000;
        timer = setTimeout(tick, Math.max(1, nextSecond - current));
        return;
      }
      if (completion.current?.deadline !== endsAt) {
        completion.current = { deadline: endsAt, dismissAt: current + 4000 };
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
        AccessibilityInfo.announceForAccessibility(callbacks.current.t('plans.guide.restDone'));
      }
      timer = setTimeout(() => {
        if (active) callbacks.current.onEnd();
      }, Math.max(0, completion.current.dismissAt - current));
    };
    const subscription = AppState.addEventListener('change', (state) => {
      stop();
      if (state === 'active') {
        active = true;
        tick();
      }
    });
    if (AppState.currentState === 'active' || AppState.currentState == null) {
      active = true;
      tick();
    }
    return () => { stop(); subscription.remove(); };
  }, [endsAt]));

  const time = formatRest(left);
  return (
    <View
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap', paddingLeft: spacing.xs }}
      accessibilityLabel={ended ? t('plans.guide.restDone') : t('plans.guide.restLabel', { time })}
    >
      <Ionicons name={ended ? 'checkmark-circle-outline' : 'timer-outline'} size={22} color={ended ? galaxy.health : galaxy.moveText} accessibilityElementsHidden importantForAccessibility="no" />
      {ended ? (
        <Text style={{ flex: 1, color: galaxy.healthText, fontSize: font.body, fontWeight: '600' }}>{t('plans.guide.restDone')}</Text>
      ) : (
        <>
          <Text style={{ color: galaxy.textMuted, fontSize: font.small, fontWeight: '600' }}>{t('plans.guide.rest')}</Text>
          <Text numberOfLines={1} style={{ flexGrow: 1, flexShrink: 0, color: galaxy.text, fontSize: font.large, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{time}</Text>
          <GButton small variant="secondary" title={t('plans.guide.restAdd')} accessibilityLabel={t('plans.guide.restAddLabel')} onPress={onExtend} />
          <GButton small variant="ghost" title={t('plans.guide.restSkip')} accessibilityLabel={t('plans.guide.restSkipLabel')} onPress={onEnd} />
        </>
      )}
    </View>
  );
}

/**
 * What the person did in the challenge: shown once its days are over, or as soon as the last day is done. Once it is over
 * (L3-23): the weight at the start and at the end if both were logged, and the next step: «Repetir el reto» (a new one) and,
 * without pressure, the plans with a coach.
 */
export function SummaryCard({ goal, marks, startDate, finished, onRepeat, busy }: { goal: GuideGoal; marks: Record<string, Mark>; startDate: string; finished: boolean; onRepeat: () => void; busy: boolean }) {
  const { t } = useTranslation();
  const locale = currentLocale();
  const units = useApp((s) => s.profile?.units ?? 'metric');
  const [weights, setWeights] = useState<ReturnType<typeof retoWeights>>(null);
  useEffect(() => {
    if (!finished) return;
    let alive = true;
    listWeights(startDate, dateForDay(startDate, GUIDE_DAYS))
      .then((rows) => alive && setWeights(retoWeights(rows, startDate)))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [finished, startDate]);
  const kg = (value: number) => `${formatNumber(displayWeight(value, units), locale, 1)} ${weightUnit(units)}`;
  const s = guideSummary(goal, marks);
  const lines = [
    t('plans.guide.summaryDays', { done: s.daysDone, total: GUIDE_DAYS }),
    t('plans.guide.summaryMeals', { done: s.mealsDone, total: s.mealsTotal }),
    // «0 de 314» reads as a failure of the plan, not as a count: the line only appears once a set was done.
    ...(s.setsDone > 0 ? [t('plans.guide.summarySets', { done: s.setsDone, total: s.setsTotal })] : []),
    t('plans.guide.summaryStreak', { count: s.bestStreak }),
  ];
  return (
    <GCard accent="gold">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingLeft: spacing.xs }}>
        <Ionicons name="trophy-outline" size={22} color={galaxy.gold} accessibilityElementsHidden importantForAccessibility="no" />
        <Text accessibilityRole="header" style={{ flex: 1, color: galaxy.text, fontSize: font.large, fontWeight: '600' }}>
          {t('plans.guide.summaryTitle')}
        </Text>
      </View>
      {finished && (
        <GBody muted size={font.small}>
          {t('plans.guide.finished')}
        </GBody>
      )}
      <View style={{ gap: 4, paddingLeft: spacing.xs }}>
        {lines.map((line) => (
          <Text key={line} style={{ color: galaxy.text, fontSize: font.body }}>
            {line}
          </Text>
        ))}
      </View>
      {weights && (
        <Text style={{ color: galaxy.text, ...type.body, paddingLeft: spacing.xs }}>
          {t('plans.guide.summaryWeight', { first: kg(weights.first.kg), last: kg(weights.last.kg) })}
        </Text>
      )}
      <GBody muted size={font.small}>
        {t('plans.guide.summaryNote')}
      </GBody>
      {finished && (
        <View style={{ gap: spacing.sm }}>
          <Text accessibilityRole="header" style={{ color: galaxy.text, ...type.subtitle, paddingLeft: spacing.xs }}>
            {t('plans.guide.nextTitle')}
          </Text>
          <GButton title={t('plans.guide.repeat')} icon="refresh-outline" loading={busy} onPress={onRepeat} />
          <GBody muted size={font.small}>
            {t('plans.guide.plansHint')}
          </GBody>
          <GButton variant="secondary" title={t('plans.guide.seePlans')} icon="people-outline" onPress={() => router.push('/plans')} />
        </View>
      )}
    </GCard>
  );
}
