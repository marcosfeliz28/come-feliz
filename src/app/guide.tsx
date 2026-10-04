import { Ionicons } from '@expo/vector-icons';
import { randomUUID } from 'expo-crypto';
import type { TFunction } from 'i18next';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, View } from 'react-native';

import { Text } from '../components/typography';
import { Button, Card, Chip, ErrorNote, IconButton, InfoNote, Loading, PageHeader, Screen, SectionTitle, Small, StatusPill, SwitchRow } from '../components/ui';
import { FEATURES } from '../config';
import { activateService, deleteExampleService, getExampleService, listMarks, logMeal, setMark, undoMeal, type EventMeta, type Mark, type PlanService } from '../db/planRepo';
import { kvGet, kvSet } from '../db/repo';
import { currentLocale } from '../i18n';
import { getLinkedAccount } from '../lib/accountState';
import { addDays, todayKey } from '../lib/dates';
import { formatDateLong, formatNumber } from '../lib/format';
import {
  dateForDay,
  dayForDate,
  dayTarget,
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
import { productKind } from '../lib/plans';
import type { Locale, MacroTotals } from '../lib/types';
import { useApp } from '../store/app';
import { font, radius, spacing, useColors } from '../theme';

const MACROS_KV = 'guideShowMacros';

const PORTION_LABELS: Record<number, string> = { 0.5: '½', 0.75: '¾', 1: '1', 1.25: '1¼', 1.5: '1½' };

/** One event for the queue: its own id, the signed-in account (if any) and epoch 0 until phase B. */
async function newEvent(): Promise<EventMeta> {
  const account = await getLinkedAccount();
  return { id: randomUUID(), account: account?.appUserId ?? null, epoch: 0, at: Date.now() };
}

/**
 * The 21-day guide, day by day (proposal v2, section 2; phase A): the EXAMPLE guide, with «Lo comí»
 * (a fixed copy in the diary, portion and undo), the day's routine as text cards and «day done». Every
 * mark is an event in a queue that sends nothing yet.
 */
export default function GuideScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const touchData = useApp((s) => s.touchData);
  const [service, setService] = useState<PlanService | null | undefined>(undefined);
  const [marks, setMarks] = useState<Record<string, Mark>>({});
  const [showMacros, setShowMacros] = useState(true);
  const [day, setDay] = useState<number | null>(null);
  const [startTomorrow, setStartTomorrow] = useState(false);
  const [picking, setPicking] = useState<{ target: string; factor: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    try {
      const [s, macros] = await Promise.all([getExampleService(), kvGet<unknown>(MACROS_KV)]);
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
    }, [load]),
  );

  if (!FEATURES.plansPreview) return null;
  if (service === undefined)
    return error ? (
      <Screen>
        <ErrorNote text={t('plans.guide.error')} onRetry={load} retryLabel={t('common.retry')} />
      </Screen>
    ) : (
      <Loading />
    );
  if (!service || productKind(service.product) !== 'guide') {
    return (
      <Screen>
        <PageHeader title={t('plans.guideTitle')} />
        <InfoNote text={t('plans.guide.none')} />
      </Screen>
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
      <Screen>
        <PageHeader eyebrow={goalLabel} title={t('plans.guideTitle')} subtitle={t('plans.guide.pickStart')} />
        <StatusPill tone="peach" icon="flask-outline" label={t('plans.guide.exampleBadge')} />
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Chip tone="strong" label={t('plans.guide.startToday')} selected={!startTomorrow} onPress={() => setStartTomorrow(false)} />
          <Chip tone="strong" label={t('plans.guide.startTomorrow')} selected={startTomorrow} onPress={() => setStartTomorrow(true)} />
        </View>
        {error && <ErrorNote text={t('plans.guide.error')} />}
        <Button
          title={t('plans.guide.start')}
          icon="flag-outline"
          loading={busy}
          onPress={() => run(() => activateService(service.id, startTomorrow ? addDays(today, 1) : today, Date.now()))}
        />
      </Screen>
    );
  }

  const today = todayKey();
  const startDate = service.startDate;
  const current = dayForDate(startDate, today);
  const shown = day ?? Math.min(Math.max(current, 1), GUIDE_DAYS);
  const date = dateForDay(startDate, shown);
  const future = shown > current;
  const plan = guideDay(goal, shown);
  const dayDone = marks[dayTarget(shown)]?.done ?? false;

  const toggleMacros = (value: boolean) => {
    setShowMacros(value);
    kvSet(MACROS_KV, value).catch(() => undefined);
  };

  const confirmRemove = () =>
    Alert.alert(t('plans.guide.removeConfirm'), t('plans.guide.removeText'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('plans.guide.remove'),
        style: 'destructive',
        onPress: () =>
          run(async () => {
            await deleteExampleService(service.id);
            router.back();
          }),
      },
    ]);

  return (
    <Screen>
      <PageHeader
        eyebrow={`${t('plans.guideTitle')} · ${goalLabel}`}
        title={t('plans.guide.dayOf', { day: shown, total: GUIDE_DAYS })}
        subtitle={formatDateLong(date, locale)}
      />
      <StatusPill tone="peach" icon="flask-outline" label={t('plans.guide.exampleBadge')} />
      {current < 1 && <InfoNote text={t('plans.guide.notStarted', { date: formatDateLong(startDate, locale) })} />}
      {current > GUIDE_DAYS && <InfoNote icon="trophy-outline" text={t('plans.guide.finished')} />}

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <IconButton icon="chevron-back" label={t('plans.guide.prevDay')} disabled={shown <= 1} onPress={() => setDay(shown - 1)} />
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }}>{shown === current ? t('plans.guide.today') : t('plans.guide.dayShort', { day: shown })}</Text>
        <IconButton icon="chevron-forward" label={t('plans.guide.nextDay')} disabled={shown >= GUIDE_DAYS} onPress={() => setDay(shown + 1)} />
      </View>

      <SwitchRow icon="pie-chart-outline" title={t('plans.guide.showMacros')} subtitle={t('plans.guide.showMacrosHint')} value={showMacros} onValueChange={toggleMacros} />
      {showMacros && <TotalsLine totals={plan.meals.reduce(sumInto, zero())} label={t('plans.guide.dayTotal')} />}
      {error && <ErrorNote text={t('plans.guide.error')} />}

      {plan.meals.map((meal) => {
        const target = mealTarget(shown, meal.meal);
        const done = marks[target]?.done ?? false;
        const open = picking?.target === target;
        return (
          <MealCard key={target} meal={meal} locale={locale} showMacros={showMacros}>
            {future ? (
              <Small>{t('plans.guide.notYet')}</Small>
            ) : done ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, flexWrap: 'wrap' }}>
                <StatusPill tone="sage" icon="checkmark-circle-outline" label={t('plans.guide.logged')} />
                <Button
                  small
                  variant="secondary"
                  title={t('common.undo')}
                  accessibilityLabel={t('plans.guide.undoMeal', { meal: t(`plans.guide.meals.${meal.meal}`) })}
                  disabled={busy}
                  onPress={() => run(async () => undoMeal(service.id, target, await newEvent()), true)}
                />
              </View>
            ) : open ? (
              <View style={{ gap: spacing.sm }}>
                <Text style={{ color: c.text, fontSize: font.small, fontWeight: '600' }}>{t('plans.guide.portion')}</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
                  {PORTION_FACTORS.map((f) => (
                    <Chip
                      key={f}
                      tone="strong"
                      label={PORTION_LABELS[f]}
                      accessibilityLabel={t('plans.guide.portionLabel', { factor: formatNumber(f, locale, 2) })}
                      selected={picking.factor === f}
                      onPress={() => setPicking({ target, factor: f })}
                    />
                  ))}
                </View>
                {showMacros && <TotalsLine totals={mealTotals(meal, locale, picking.factor)} />}
                <Button
                  title={t('plans.guide.logIt')}
                  icon="checkmark"
                  loading={busy}
                  onPress={() =>
                    run(async () => {
                      await logMeal(service.id, target, mealEntries(meal, date, locale, picking.factor), await newEvent());
                      setPicking(null);
                    }, true)
                  }
                />
                <Button variant="ghost" title={t('common.cancel')} onPress={() => setPicking(null)} />
              </View>
            ) : (
              <Button
                title={t('plans.guide.ateIt')}
                icon="restaurant-outline"
                accessibilityLabel={t('plans.guide.ateItLabel', { meal: t(`plans.guide.meals.${meal.meal}`) })}
                onPress={() => setPicking({ target, factor: 1 })}
              />
            )}
          </MealCard>
        );
      })}

      <SectionTitle>{t(plan.rest ? 'plans.guide.restTitle' : 'plans.guide.routineTitle')}</SectionTitle>
      <InfoNote tone="peach" icon="hand-left-outline" text={t('plans.guide.painStop')} />
      {plan.routine.map((item, index) => (
        <ExerciseCard
          key={`${shown}-${index}`}
          item={item}
          locale={locale}
          future={future}
          disabled={busy}
          done={(set) => marks[setTarget(shown, index, set)]?.done ?? false}
          onToggle={(set, value) => run(async () => setMark(service.id, setTarget(shown, index, set), value, await newEvent()))}
        />
      ))}

      {!future && (
        <Button
          title={t(dayDone ? 'plans.guide.dayDoneUndo' : 'plans.guide.dayDone')}
          icon={dayDone ? 'checkmark-done' : 'flag-outline'}
          variant={dayDone ? 'secondary' : 'primary'}
          disabled={busy}
          onPress={() => run(async () => setMark(service.id, dayTarget(shown), !dayDone, await newEvent()))}
        />
      )}

      <Small>{t('plans.guide.exampleNote')}</Small>
      <Button variant="ghost" title={t('plans.guide.remove')} icon="trash-outline" onPress={confirmRemove} />
    </Screen>
  );
}

const zero = (): MacroTotals => ({ kcal: 0, protein: 0, carbs: 0, fat: 0 });

function sumInto(acc: MacroTotals, meal: GuideMeal): MacroTotals {
  const m = mealTotals(meal, currentLocale());
  return { kcal: acc.kcal + m.kcal, protein: acc.protein + m.protein, carbs: acc.carbs + m.carbs, fat: acc.fat + m.fat };
}

function TotalsLine({ totals, label }: { totals: MacroTotals; label?: string }) {
  const { t } = useTranslation();
  const c = useColors();
  const text = t('plans.guide.totals', {
    kcal: Math.round(totals.kcal),
    protein: Math.round(totals.protein),
    carbs: Math.round(totals.carbs),
    fat: Math.round(totals.fat),
  });
  return <Text style={{ color: c.textMuted, fontSize: font.small }}>{label ? `${label}: ${text}` : text}</Text>;
}

function MealCard({ meal, locale, showMacros, children }: { meal: GuideMeal; locale: Locale; showMacros: boolean; children: React.ReactNode }) {
  const { t } = useTranslation();
  const c = useColors();
  const foods = mealFoods(meal, locale);
  return (
    <Card style={{ gap: spacing.md }}>
      <Text style={{ color: c.primary, fontSize: font.small, fontWeight: '700', letterSpacing: 1 }} accessibilityRole="header">
        {t(`plans.guide.meals.${meal.meal}`).toUpperCase()}
      </Text>
      <View style={{ gap: 4 }}>
        {foods.map((f) => (
          <Text key={f.food} style={{ color: c.text, fontSize: font.body }}>
            {t('plans.guide.foodLine', { name: f.name, grams: f.grams })}
          </Text>
        ))}
      </View>
      {showMacros && <TotalsLine totals={mealTotals(meal, locale)} />}
      {children}
    </Card>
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
  disabled,
  done,
  onToggle,
}: {
  item: RoutineItem;
  locale: Locale;
  future: boolean;
  disabled: boolean;
  done: (set: number) => boolean;
  onToggle: (set: number, value: boolean) => void;
}) {
  const { t } = useTranslation();
  const c = useColors();
  const ex = exercise(item.exercise);
  if (!ex) return null;
  const sets = Array.from({ length: item.sets }, (_, i) => i + 1);
  return (
    <Card style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
        {/* Room for the animation: none until there is a written licence (proposal v2, section 3). */}
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ width: 72, height: 72, borderRadius: radius.md, borderWidth: 1, borderStyle: 'dashed', borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name="body-outline" size={28} color={c.textMuted} />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ color: c.text, fontSize: font.body, fontWeight: '700' }} accessibilityRole="header">
            {ex.name[locale]}
          </Text>
          <Text style={{ color: c.primary, fontSize: font.body, fontWeight: '600' }}>{prescription(item, t)}</Text>
          <Small>{t('plans.guide.animationPending')}</Small>
        </View>
      </View>
      <Text style={{ color: c.text, fontSize: font.small }}>{ex.how[locale]}</Text>
      {future ? (
        <Small>{t('plans.guide.notYet')}</Small>
      ) : (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {sets.map((set) => {
          const on = done(set);
          return (
            <Chip
              key={set}
              icon={on ? 'checkmark' : undefined}
              label={t('plans.guide.set', { n: set })}
              accessibilityLabel={t('plans.guide.setLabel', { n: set, exercise: ex.name[locale] })}
              selected={on}
              onPress={() => {
                if (!disabled) onToggle(set, !on);
              }}
            />
          );
        })}
      </View>
      )}
    </Card>
  );
}
