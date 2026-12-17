import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, View } from 'react-native';

import { EdSubScreen } from '../components/edSubScreen';
import { Text } from '../components/typography';
import { Body, Button, Card, ErrorNote, Field, SectionTitle, Small } from '../components/ui';
import { getEntriesForDate, kvGet, kvSet } from '../db/repo';
import { currentLocale } from '../i18n';
import {
  calorieBalance,
  EXERCISE_KCAL_KV,
  EXERCISE_KCAL_MAX,
  macroLines,
  sanitizeExerciseKcal,
  withExerciseKcal,
  type MacroLine,
} from '../lib/dailyMacros';
import { dateParam, daysBetween, todayKey } from '../lib/dates';
import { formatDateLong, formatNumber } from '../lib/format';
import { dayGoalsFor } from '../lib/goalHistory';
import { sumTotals } from '../lib/nutrition';
import { suggestedMeal } from '../lib/meals';
import type { MacroTotals } from '../lib/types';
import { parseDecimal } from '../lib/units';
import { useApp, useGoalsOn } from '../store/app';
import { radius, spacing, type, useColors } from '../theme';

const ZERO: MacroTotals = { kcal: 0, protein: 0, carbs: 0, fat: 0 };

/**
 * «Mis macros de hoy» (Marcos, 17 Dec 2026): where Macros leads once the result is the daily goal, so the person is never
 * left on a dead end. In the order MyFitnessPal made familiar: Meta − Comida + Ejercicio = Te quedan, then each macro with
 * what is eaten, the goal and what is left. Everything comes from the diary, the goal in force on the day and the exercise
 * calories the person types here. «Cambiar mis calorías» opens Metas diarias, where the goal is set by hand.
 */
export default function DailyMacrosScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const params = useLocalSearchParams<{ date?: string }>();
  const date = dateParam(params.date);
  const goals = useApp((s) => s.goals);
  const goalsOn = useGoalsOn();
  const day = dayGoalsFor(goals, goalsOn, date);

  const [totals, setTotals] = useState<MacroTotals>(ZERO);
  const [exercise, setExercise] = useState(0);
  const [exerciseText, setExerciseText] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [saving, setSaving] = useState(false);

  // Read on focus too: back from logging a meal or changing the goal, the day is read again.
  // Keyed on the raw param (a plain string), so the React Compiler can keep this callback memoized.
  const rawDate = params.date;
  const load = useCallback(() => {
    let alive = true;
    const day = dateParam(rawDate);
    Promise.all([getEntriesForDate(day), kvGet<unknown>(EXERCISE_KCAL_KV)])
      .then(([entries, rawExercise]) => {
        if (!alive) return;
        const kcal = sanitizeExerciseKcal(rawExercise)[day] ?? 0;
        setTotals(sumTotals(entries));
        setExercise(kcal);
        setExerciseText(kcal > 0 ? String(kcal) : '');
        setLoadError(false);
        setLoaded(true);
      })
      .catch(() => {
        if (!alive) return;
        setLoadError(true);
        setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, [rawDate]);
  useFocusEffect(load);

  const n = (v: number) => formatNumber(v, locale);
  const balance = calorieBalance(day.kcal, totals.kcal, exercise);
  const lines = macroLines(day, totals);
  const isToday = date === todayKey();
  const age = daysBetween(date, todayKey());
  const dayLabel = isToday ? t('common.today') : age === 1 ? t('common.yesterday') : formatDateLong(date, locale);

  const typed = exerciseText.trim() === '' ? 0 : parseDecimal(exerciseText);
  const exerciseInvalid = !Number.isFinite(typed) || typed < 0 || typed > EXERCISE_KCAL_MAX;
  const exerciseChanged = !exerciseInvalid && Math.round(typed) !== exercise;

  const saveExercise = async () => {
    if (exerciseInvalid || saving) return;
    setSaving(true);
    setSaveError(false);
    try {
      const current = sanitizeExerciseKcal(await kvGet<unknown>(EXERCISE_KCAL_KV));
      const kcal = Math.round(typed);
      await kvSet(EXERCISE_KCAL_KV, withExerciseKcal(current, date, kcal));
      setExercise(kcal);
      setExerciseText(kcal > 0 ? String(kcal) : '');
      AccessibilityInfo.announceForAccessibility(t('dailyMacros.exerciseSaved', { kcal: n(kcal) }));
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  };

  const over = balance.remaining < 0;
  const remainingText = over ? t('dailyMacros.overBy', { kcal: n(-balance.remaining) }) : t('dailyMacros.leftKcal', { kcal: n(balance.remaining) });

  return (
    <EdSubScreen fallback="/macros" eyebrow={dayLabel} title={t('dailyMacros.title')}>
      {loadError ? <ErrorNote text={t('dailyMacros.loadError')} onRetry={() => { load(); }} retryLabel={t('common.retry')} /> : null}

      <Card style={{ gap: spacing.md }}>
        <SectionTitle>{t('dailyMacros.caloriesTitle')}</SectionTitle>
        <View
          testID="daily-macros-remaining"
          accessible
          accessibilityLabel={t('dailyMacros.equationA11y', { goal: n(balance.goal), food: n(balance.food), exercise: n(balance.exercise), remaining: remainingText })}
          style={{ gap: spacing.sm }}
        >
          <Text style={{ color: over ? c.danger : c.text, ...type.numLg }}>{n(Math.abs(balance.remaining))}</Text>
          <Text style={{ color: over ? c.danger : c.textMuted, ...type.caption }}>{over ? t('dailyMacros.overLabel') : t('dailyMacros.leftLabel')}</Text>
          <Bar progress={balance.progress} color={over ? c.danger : c.primary} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: spacing.sm, rowGap: spacing.xs }}>
            <Term value={n(balance.goal)} label={t('dailyMacros.goal')} />
            <Op sign="−" />
            <Term value={n(balance.food)} label={t('dailyMacros.food')} />
            <Op sign="+" />
            <Term value={n(balance.exercise)} label={t('dailyMacros.exercise')} />
            <Op sign="=" />
            <Term value={n(balance.remaining)} label={t('dailyMacros.remaining')} strong />
          </View>
        </View>
        <Small>{goals?.custom ? t('dailyMacros.goalByHand') : t('dailyMacros.goalFromData')}</Small>
      </Card>

      <Card style={{ gap: spacing.md }}>
        <SectionTitle>{t('dailyMacros.macrosTitle')}</SectionTitle>
        {lines.map((line) => (
          <MacroRow key={line.key} line={line} />
        ))}
      </Card>

      <Card style={{ gap: spacing.md }}>
        <SectionTitle>{t('dailyMacros.exerciseTitle')}</SectionTitle>
        <Small>{t('dailyMacros.exerciseHint')}</Small>
        <Field
          row
          label={t('dailyMacros.exerciseField')}
          value={exerciseText}
          onChangeText={(v) => setExerciseText(v.replace(/[^\d]/g, '').slice(0, 4))}
          keyboardType="number-pad"
          suffix="kcal"
          placeholder="0"
          error={exerciseInvalid ? t('dailyMacros.exerciseRange', { max: n(EXERCISE_KCAL_MAX) }) : null}
        />
        {saveError ? <Text accessibilityLiveRegion="polite" style={{ color: c.danger }}>{t('dailyMacros.exerciseError')}</Text> : null}
        <Button title={t('dailyMacros.exerciseSave')} variant="secondary" icon="flame-outline" onPress={saveExercise} loading={saving} disabled={!loaded || !exerciseChanged} />
      </Card>

      <Button
        title={t('dailyMacros.logFood')}
        icon="add-circle-outline"
        onPress={() => router.push({ pathname: '/add', params: { meal: suggestedMeal(), date } })}
      />
      <Button title={t('dailyMacros.changeCalories')} variant="secondary" icon="create-outline" onPress={() => router.push('/goals')} />
      <Body muted>{t('dailyMacros.howItWorks')}</Body>
    </EdSubScreen>
  );
}

function Bar({ progress, color }: { progress: number; color: string }) {
  const c = useColors();
  const pct = Math.round(Math.max(0, Math.min(1, progress)) * 100);
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: 10, borderRadius: radius.md, backgroundColor: c.surfaceAlt, overflow: 'hidden' }}>
      <View style={{ width: `${pct}%`, height: '100%', borderRadius: radius.md, backgroundColor: color }} />
    </View>
  );
}

function Term({ value, label, strong }: { value: string; label: string; strong?: boolean }) {
  const c = useColors();
  return (
    <View style={{ alignItems: 'center', minWidth: 56 }}>
      <Text style={{ color: c.text, ...(strong ? type.bodyStrong : type.body) }}>{value}</Text>
      <Text style={{ color: c.textMuted, ...type.caption }}>{label}</Text>
    </View>
  );
}

function Op({ sign }: { sign: string }) {
  const c = useColors();
  return (
    <Text accessibilityElementsHidden importantForAccessibility="no" style={{ color: c.textMuted, ...type.bodyStrong }}>
      {sign}
    </Text>
  );
}

function MacroRow({ line }: { line: MacroLine }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const n = (v: number) => formatNumber(v, locale);
  const color = line.key === 'protein' ? c.protein : line.key === 'carbs' ? c.carbs : c.fat;
  const ink = line.key === 'protein' ? c.protein : line.key === 'carbs' ? c.carbsText : c.fatText;
  const name = t(`macros.${line.key}`);
  const status = line.left >= 0 ? t('dailyMacros.gramsLeft', { grams: n(line.left) }) : t('dailyMacros.gramsOver', { grams: n(-line.left) });
  return (
    <View
      testID={`daily-macros-${line.key}`}
      accessible
      accessibilityLabel={t('dailyMacros.macroA11y', { name, eaten: n(line.eaten), goal: n(line.goal), status })}
      style={{ gap: spacing.xs }}
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: spacing.sm }}>
        <Text style={{ color: ink, ...type.bodyStrong }}>{name}</Text>
        <Text style={{ color: c.text, ...type.body }}>{t('dailyMacros.gramsOf', { eaten: n(line.eaten), goal: n(line.goal) })}</Text>
      </View>
      <Bar progress={line.progress} color={line.left < 0 ? c.danger : color} />
      <Small style={line.left < 0 ? { color: c.danger } : undefined}>{status}</Small>
    </View>
  );
}
