import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, View } from 'react-native';
import { Text } from '../components/typography';

import { MacrosLockedScreen, useMacrosAdvanced } from '../components/MacrosLock';
import { EdCard } from '../components/editorial';
import { EdSubLoading, EdSubScreen } from '../components/edSubScreen';
import { Button, Chip, ErrorNote, Field, SectionTitle, Small } from '../components/ui';
import { getDailyTotals, kvGet, kvSet, kvSetMany, listCompleteDays, listWeights } from '../db/repo';
import { currentLocale } from '../i18n';
import { fromDateKey, todayKey } from '../lib/dates';
import { loadKeepingData } from '../lib/loadGuard';
import { formatNumber } from '../lib/format';
import { weightTrend, type TrendPoint } from '../lib/trend';
import type { Goals } from '../lib/types';
import { displayWeight, inputWeightToKg, parseDecimal, weightUnit } from '../lib/units';
import { goalOutOfRange, sanitizeGoals } from '../lib/validate';
import {
  acceptedState,
  estimateExpenditure,
  estimateGoalDate,
  MAX_CHANGE_KCAL,
  MIN_LOGGED_DAYS,
  MIN_WEIGH_INS,
  MIN_WEIGH_SPAN_DAYS,
  proposeGoals,
  reviewWeekKey,
  reviewWindow,
  sanitizeReviewDay,
  sanitizeReviewState,
  sanitizeTargetWeight,
  showGoalCard,
  undoneState,
  type Expenditure,
  type ReviewState,
} from '../lib/weeklyReview';
import { goalsWrite, useApp } from '../store/app';
import { spacing, type, useColors } from '../theme';

/**
 * «Revisión semanal» (Avanzado, improvements 2, 3 and 4): the estimated expenditure from what was
 * eaten and how the weight trend moved over two weeks, a proposal for the calorie goal (at most
 * 150 kcal a week, only if the person accepts it; it can be undone or the review paused), and the
 * estimated date to reach a goal weight, as a range. Rules: src/lib/weeklyReview.ts.
 */

const WEEKDAYS = [1, 2, 3, 4, 5, 6, 0] as const;

type Data = { expenditure: Expenditure; trend: TrendPoint[]; state: ReviewState; reviewDay: number; targetKg: number | null };

/** Macros Avanzada (audit E4): checked here, not only by the row on Hoy, so a link never opens it without access. */
export default function WeeklyReviewScreen() {
  return useMacrosAdvanced() ? <WeeklyReview /> : <MacrosLockedScreen feature="weeklyReview" />;
}

function WeeklyReview() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const profile = useApp((s) => s.profile);
  const goals = useApp((s) => s.goals);
  const overlay = useApp((s) => s.macroOverlay);
  const busy = useRef(false);
  const [data, setData] = useState<Data | null>(null);
  const [targetText, setTargetText] = useState('');
  const today = todayKey();

  /** Reading the data for the review failed: say so, keep what is on screen and offer to try again. */
  const [loadError, setLoadError] = useState(false);
  const reload = useCallback(
    () =>
      loadKeepingData(
        () => {
          const { from, to } = reviewWindow(today);
          return Promise.all([
            getDailyTotals(from, to),
            listCompleteDays(from, to),
            listWeights(),
            kvGet<unknown>('weeklyReview'),
            kvGet<unknown>('weeklyReviewDay'),
            kvGet<unknown>('targetWeightKg'),
          ]);
        },
        ([totals, complete, weights, rawState, rawDay, rawTarget]) => {
          const trend = weightTrend(weights);
          const targetKg = sanitizeTargetWeight(rawTarget);
          setData({
            expenditure: estimateExpenditure({ today, intake: totals, completeDays: complete, trend }),
            trend,
            state: sanitizeReviewState(rawState, sanitizeGoals),
            reviewDay: sanitizeReviewDay(rawDay),
            targetKg,
          });
          if (targetKg !== null && profile) setTargetText(formatNumber(displayWeight(targetKg, profile.units), locale, 1));
        },
        setLoadError,
      ),
    [today, profile, locale],
  );

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  if (!data || !profile || !goals) {
    return loadError ? (
      <EdSubScreen eyebrow={t('review.eyebrow')} title={t('review.title')} subtitle={t('review.subtitle')}>
        <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={() => void reload()} />
      </EdSubScreen>
    ) : (
      <EdSubLoading />
    );
  }

  const n = (v: number, d = 0) => formatNumber(v, locale, d);
  /** «-0,3 kg», «+0,2 lb» or «0 kg» (to one decimal, with a sign only when it moved). */
  const weeklyChange = (kg: number) => {
    const v = Math.round(displayWeight(kg, profile.units) * 10) / 10;
    return `${v > 0 ? '+' : ''}${n(v, 1)} ${unit}`;
  };
  const unit = weightUnit(profile.units);
  const week = reviewWeekKey(today, data.reviewDay);
  const doneThisWeek = data.state.week === week;
  const e = data.expenditure;
  const proposal = e.ok ? proposeGoals({ expenditureKcal: e.kcal, avgIntake: e.avgIntake, profile, goals, now: fromDateKey(today) }) : null;

  /**
   * The new goals and the review state are written in one transaction: either both change or neither,
   * so a failure can never leave an accepted review without its goal (or the reverse). A second tap while
   * one is running is ignored.
   */
  const commit = async (nextGoals: Goals | null, state: ReviewState) => {
    if (busy.current) return;
    busy.current = true;
    try {
      // L3-02: the new goal goes with its date, in the same transaction.
      const write = nextGoals ? goalsWrite(nextGoals) : null;
      await (write ? kvSetMany({ ...write, weeklyReview: state }) : kvSet('weeklyReview', state));
      if (write) useApp.setState({ goals: write.goals, goalHistory: write.goalHistory });
      setData((d) => d && { ...d, state });
    } catch {
      Alert.alert(t('review.saveError'));
    } finally {
      busy.current = false;
    }
  };
  const accept = async (next: Goals) => {
    if (goalOutOfRange(next)) {
      Alert.alert(t('settings.goalsOutOfRange'));
      return;
    }
    await commit(next, acceptedState(data.state, week, goals));
  };
  const keep = () => commit(null, { ...data.state, week, previous: null });
  const undo = async () => {
    if (!data.state.previous || goalOutOfRange(data.state.previous)) return;
    await commit(data.state.previous, undoneState(data.state));
  };
  const setPaused = (paused: boolean) => commit(null, { ...data.state, paused });
  const setReviewDay = async (day: number) => {
    await kvSet('weeklyReviewDay', day);
    setData((d) => d && { ...d, reviewDay: day });
  };

  const targetValue = parseDecimal(targetText);
  const targetKgInput = Number.isFinite(targetValue) ? inputWeightToKg(targetValue, profile.units) : NaN;
  const targetValid = sanitizeTargetWeight(targetKgInput) !== null;
  const saveTarget = async () => {
    if (!targetValid) return;
    const kg = Math.round(targetKgInput * 10) / 10;
    await kvSet('targetWeightKg', kg);
    setData((d) => d && { ...d, targetKg: kg });
  };

  const goalDate = estimateGoalDate({ today, trend: data.trend, targetKg: data.targetKg });
  const monthYear = (key: string) => {
    const [y, m] = key.split('-').map(Number);
    return new Intl.DateTimeFormat(locale === 'es' ? 'es-DO' : 'en-US', { month: 'long', year: 'numeric' }).format(new Date(y, m - 1, 1));
  };

  return (
    <EdSubScreen eyebrow={t('review.eyebrow')} title={t('review.title')} subtitle={t('review.subtitle')}>
      {loadError && <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={() => void reload()} />}

      {/* Estimated expenditure. */}
      <EdCard style={{ gap: spacing.sm }}>
        <SectionTitle>{t('review.expenditure')}</SectionTitle>
        {e.ok ? (
          <>
            <Text style={{ color: c.text, ...type.numLg, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
              {n(e.kcal)}
              <Text style={{ color: c.textMuted, ...type.body, fontWeight: '400' }}>{` ${t('review.kcalDay')}`}</Text>
            </Text>
            <Small>
              {t('review.expenditureHow', {
                intake: n(e.avgIntake),
                days: e.days,
                change: weeklyChange(e.kgPerWeek),
              })}
            </Small>
            {!e.usedComplete && <Small>{t('review.completeTip')}</Small>}
          </>
        ) : e.reason === 'data' ? (
          <>
            <Text style={{ color: c.text, ...type.bodyStrong }}>{t('review.needData')}</Text>
            <Small>{t('review.loggedProgress', { n: e.logged, total: MIN_LOGGED_DAYS })}</Small>
            <Small>{t('review.weighInProgress', { n: e.weighIns, total: MIN_WEIGH_INS })}</Small>
            {e.weighIns >= MIN_WEIGH_INS && e.spanDays < MIN_WEIGH_SPAN_DAYS && <Small>{t('review.weighInSpread', { days: MIN_WEIGH_SPAN_DAYS })}</Small>}
          </>
        ) : (
          <Text style={{ color: c.text, ...type.body }}>{t('review.implausible')}</Text>
        )}
      </EdCard>

      {/* The goal: a proposal the person accepts, or not. */}
      {overlay && <Small>{t('settings.planMacros')}</Small>}
      {!overlay && showGoalCard(proposal !== null, data.state, doneThisWeek) && (
        <EdCard style={{ gap: spacing.md }}>
          <SectionTitle>{t('review.goalTitle')}</SectionTitle>
          {data.state.paused ? (
            <>
              <Text style={{ color: c.text, ...type.body }}>{t('review.pausedText')}</Text>
              <Button title={t('review.resume')} variant="secondary" icon="play" onPress={() => setPaused(false)} />
            </>
          ) : doneThisWeek ? (
            <>
              <Text style={{ color: c.text, ...type.body }}>{data.state.previous ? t('review.acceptedText', { kcal: n(goals.kcal) }) : t('review.keptText')}</Text>
              {data.state.previous && <Button title={t('review.undo')} variant="secondary" icon="arrow-undo" onPress={undo} />}
              <Small>{t('review.nextWeek')}</Small>
            </>
          ) : !proposal ? null : proposal.kind === 'lowIntake' ? (
            <>
              <Text style={{ color: c.text, ...type.body }}>{t('review.lowIntake', { intake: n(e.ok ? e.avgIntake : 0), kcal: n(goals.kcal) })}</Text>
              <Button title={t('review.done')} icon="checkmark" onPress={keep} />
            </>
          ) : proposal.kind === 'belowResting' ? (
            <>
              <Text style={{ color: c.text, ...type.body }}>{t('review.belowResting', { kcal: n(e.ok ? e.kcal : 0), resting: n(proposal.restingKcal) })}</Text>
              <Button title={t('review.done')} icon="checkmark" onPress={keep} />
            </>
          ) : proposal.kind === 'keep' ? (
            <>
              <Text style={{ color: c.text, ...type.body }}>{t('review.keepText', { kcal: n(goals.kcal) })}</Text>
              <Button title={t('review.done')} icon="checkmark" onPress={keep} />
            </>
          ) : (
            <>
              <View accessible accessibilityLabel={t('review.proposalA11y', { from: n(goals.kcal), to: n(proposal.goals.kcal) })} style={{ gap: 2 }}>
                <Small>{t('review.current', { kcal: n(goals.kcal) })}</Small>
                <Text style={{ color: c.text, ...type.title }}>
                  {t('review.proposed', { kcal: n(proposal.goals.kcal), delta: `${proposal.delta > 0 ? '+' : ''}${n(proposal.delta)}` })}
                </Text>
                <Small>
                  {`${t('macros.protein')} ${n(proposal.goals.protein)} g · ${t('macros.carbs')} ${n(proposal.goals.carbs)} g · ${t('macros.fat')} ${n(proposal.goals.fat)} g`}
                </Small>
              </View>
              <Text style={{ color: c.text, ...type.body }}>
                {t(`review.why.${profile.goal}`, { target: n(proposal.target) })}
                {proposal.capped ? ` ${t('review.capped', { max: MAX_CHANGE_KCAL })}` : ''}
              </Text>
              {goals.custom && <Small>{t('review.customNote')}</Small>}
              <Button title={t('review.accept')} icon="checkmark" onPress={() => accept(proposal.goals)} />
              <Button title={t('review.keep')} variant="secondary" onPress={keep} />
            </>
          )}
          {!data.state.paused && (
            <>
              <Button title={t('review.pause')} variant="ghost" small icon="pause" onPress={() => setPaused(true)} />
              <Small>{t('review.pauseHint')}</Small>
            </>
          )}
        </EdCard>
      )}

      {/* Estimated date to reach the goal weight. */}
      <EdCard style={{ gap: spacing.md }}>
        <SectionTitle>{t('review.dateTitle')}</SectionTitle>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm }}>
          <Field
            label={t('review.targetWeight')}
            value={targetText}
            onChangeText={setTargetText}
            keyboardType="decimal-pad"
            suffix={unit}
            containerStyle={{ flex: 1 }}
            error={targetText !== '' && !targetValid ? t('review.targetInvalid') : null}
          />
          <Button title={t('common.save')} small onPress={saveTarget} disabled={!targetValid} style={{ minHeight: 48 }} />
        </View>
        <Text style={{ color: c.text, ...type.body }}>
          {goalDate.ok
            ? monthYear(goalDate.earliest) === monthYear(goalDate.latest)
              ? t('review.dateSame', { month: monthYear(goalDate.earliest) })
              : t('review.dateRange', { from: monthYear(goalDate.earliest), to: monthYear(goalDate.latest) })
            : t(`review.dateNo.${goalDate.reason}`)}
        </Text>
        {goalDate.ok && <Small>{t('review.dateNote')}</Small>}
      </EdCard>

      {/* Which day of the week the review is ready. */}
      <View style={{ gap: spacing.sm }}>
        <SectionTitle>{t('review.day')}</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {WEEKDAYS.map((d) => (
            <Chip key={d} tone="strong" label={t(`review.weekday.${d}`)} selected={data.reviewDay === d} onPress={() => setReviewDay(d)} />
          ))}
        </View>
      </View>
      <Small>{t('review.disclaimer')}</Small>
    </EdSubScreen>
  );
}
