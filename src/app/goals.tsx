import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import { EdSubScreen } from '../components/edSubScreen';
import { Button, Card, Field, Small, SwitchRow } from '../components/ui';
import { currentLocale } from '../i18n';
import { scaleMacrosToKcal } from '../lib/dailyMacros';
import { formatNumber } from '../lib/format';
import { sameGoals } from '../lib/goalHistory';
import { calculateGoals, macroPercents, MIN_KCAL } from '../lib/nutrition';
import type { Goals } from '../lib/types';
import { parseDecimal } from '../lib/units';
import { GOAL_LIMITS, goalOutOfRange, handGoalsWarnings } from '../lib/validate';
import { useAdvanced, useApp } from '../store/app';
import { spacing, useColors } from '../theme';

type Form = { kcal: string; protein: string; carbs: string; fat: string; water: string };

const toForm = (g: Goals): Form => ({
  kcal: String(Math.round(g.kcal)),
  protein: String(Math.round(g.protein)),
  carbs: String(Math.round(g.carbs)),
  fat: String(Math.round(g.fat)),
  water: String(Math.round(g.waterMl / 100) / 10),
});

export default function GoalsScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const profile = useApp((s) => s.profile);
  const goals = useApp((s) => s.goals);
  const saveGoals = useApp((s) => s.saveGoals);
  const advanced = useAdvanced();
  const [form, setForm] = useState<Form>(() => toForm(goals ?? { kcal: 2000, protein: 120, carbs: 220, fat: 60, waterMl: 2000, custom: true }));
  const [saving, setSaving] = useState(false);
  /**
   * «Mantener el reparto» (Marcos, 17 Dec 2026, as in MyFitnessPal): typing calories moves the macro grams so the split stays
   * the same; off, every field is independent as before. The split is the one of the grams last set by hand (or loaded).
   */
  const [keepSplit, setKeepSplit] = useState(true);
  const split = useRef({ protein: parseDecimal(form.protein), carbs: parseDecimal(form.carbs), fat: parseDecimal(form.fat) });

  const n = (k: keyof Form) => parseDecimal(form[k]);
  const invalid = (k: keyof Form, min: number, max: number) => {
    const v = n(k);
    return !Number.isFinite(v) || v < min || v > max;
  };
  const L = GOAL_LIMITS;
  const errors = {
    kcal: invalid('kcal', L.kcal.min, L.kcal.max),
    protein: invalid('protein', L.protein.min, L.protein.max),
    carbs: invalid('carbs', L.carbs.min, L.carbs.max),
    fat: invalid('fat', L.fat.min, L.fat.max),
    water: invalid('water', L.waterMl.min / 1000, L.waterMl.max / 1000),
  };
  const valid = !Object.values(errors).some(Boolean);
  const macroKcal = (n('protein') || 0) * 4 + (n('carbs') || 0) * 4 + (n('fat') || 0) * 9;
  // Point 83 (audit C9): warnings, never errors. Without a profile, the lower minimum (women's) is the reference.
  const floor = MIN_KCAL[profile?.sex ?? 'female'];
  const calculatedKcal = profile ? calculateGoals(profile).kcal : null;
  const warnings = valid ? handGoalsWarnings({ kcal: n('kcal'), protein: n('protein'), carbs: n('carbs'), fat: n('fat') }, floor, calculatedKcal) : null;

  const set = (k: keyof Form) => (v: string) =>
    setForm((f) => {
      const next = { ...f, [k]: v };
      if (k === 'protein' || k === 'carbs' || k === 'fat') {
        const grams = { protein: parseDecimal(next.protein), carbs: parseDecimal(next.carbs), fat: parseDecimal(next.fat) };
        if (Object.values(grams).every((g) => Number.isFinite(g) && g >= 0)) split.current = grams;
      }
      if (k === 'kcal' && keepSplit) {
        const kcal = parseDecimal(v);
        if (Number.isFinite(kcal) && kcal > 0) {
          const g = scaleMacrosToKcal(split.current, kcal);
          return { ...next, protein: String(g.protein), carbs: String(g.carbs), fat: String(g.fat) };
        }
      }
      return next;
    });

  const save = async () => {
    if (!valid) return;
    setSaving(true);
    try {
      await saveGoals({ kcal: n('kcal'), protein: n('protein'), carbs: n('carbs'), fat: n('fat'), waterMl: n('water') * 1000, custom: true });
      router.back();
    } finally {
      setSaving(false);
    }
  };

  // QA encargo 51/52: «Recalcular» never replaces the person's goal on its own. It shows the goal the profile gives and
  // saves it only after «Usar esta meta»; «Cancelar» leaves the goal and the form as they were.
  const applyCalculated = async (g: Goals) => {
    await saveGoals(g);
    setForm(toForm(g));
    split.current = { protein: g.protein, carbs: g.carbs, fat: g.fat };
  };

  const recalc = () => {
    if (!profile) return;
    const g = calculateGoals(profile);
    // Goals outside what the app can store and restore are never saved (audit, 3 October 2026).
    if (goalOutOfRange(g)) {
      Alert.alert(t('settings.goalsOutOfRange'));
      return;
    }
    const num = (v: number) => formatNumber(v, locale);
    // Only a calculated goal can be «already the same»: a hand-set one with the same numbers still asks, so choosing it makes
    // the goal follow the profile again (custom: false).
    if (goals && !goals.custom && sameGoals(goals, g)) {
      Alert.alert(t('settings.recalcSame', { kcal: num(g.kcal) }));
      return;
    }
    Alert.alert(
      t('settings.recalcConfirmTitle'),
      t('settings.recalcConfirm', {
        kcal: num(g.kcal),
        protein: num(g.protein),
        carbs: num(g.carbs),
        fat: num(g.fat),
        water: formatNumber(g.waterMl / 1000, locale, 1),
        currentKcal: num(goals?.kcal ?? g.kcal),
      }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('settings.recalcUse'), onPress: () => void applyCalculated(g) },
      ],
    );
  };

  // The range of each goal (GOAL_LIMITS): what the app can store and restore, not health advice.
  const err = (bad: boolean, range: { min: number; max: number }) =>
    bad ? t('settings.goalRange', { min: formatNumber(range.min, locale), max: formatNumber(range.max, locale) }) : null;

  return (
    <EdSubScreen fallback="/settings" title={t('settings.goals')}>
      <Card style={{ gap: spacing.md }}>
        <Field row label={t('macros.calories')} value={form.kcal} onChangeText={set('kcal')} keyboardType="number-pad" suffix="kcal" error={err(errors.kcal, L.kcal)} />
        <SwitchRow title={t('settings.goalsKeepSplit')} subtitle={t('settings.goalsKeepSplitHint')} value={keepSplit} onValueChange={setKeepSplit} />
        <Field row label={t('macros.protein')} value={form.protein} onChangeText={set('protein')} keyboardType="number-pad" suffix="g" error={err(errors.protein, L.protein)} />
        <Field row label={t('macros.carbs')} value={form.carbs} onChangeText={set('carbs')} keyboardType="number-pad" suffix="g" error={err(errors.carbs, L.carbs)} />
        <Field row label={t('macros.fat')} value={form.fat} onChangeText={set('fat')} keyboardType="number-pad" suffix="g" error={err(errors.fat, L.fat)} />
        <Small>{`${t('macros.protein')} + ${t('macros.carbs')} + ${t('macros.fat')} = ${formatNumber(macroKcal, locale)} kcal`}</Small>
        {macroKcal > 0 && (
          <Small>{t('settings.goalsSplit', macroPercents({ kcal: macroKcal, protein: n('protein') || 0, carbs: n('carbs') || 0, fat: n('fat') || 0 }))}</Small>
        )}
        {warnings?.macroKcal != null && (
          <Small style={{ color: c.warningText }}>{t('settings.goalsMacroMismatch', { macroKcal: formatNumber(warnings.macroKcal, locale), kcal: formatNumber(n('kcal'), locale) })}</Small>
        )}
        {warnings?.belowFloor && <Small style={{ color: c.warningText }}>{t('settings.goalsBelowFloor', { floor: formatNumber(floor, locale) })}</Small>}
        <Field row label={t('macros.water')} value={form.water} onChangeText={set('water')} keyboardType="decimal-pad" suffix="L" error={err(errors.water, { min: L.waterMl.min / 1000, max: L.waterMl.max / 1000 })} />
      </Card>
      <Button title={t('common.save')} icon="checkmark" onPress={save} loading={saving} disabled={!valid} />
      {profile && <Button title={t('settings.recalc')} variant="secondary" icon="calculator-outline" onPress={recalc} />}
      {advanced && <Button title={t('proteinSplit.title')} variant="secondary" icon="barbell-outline" onPress={() => router.push('/protein-split')} />}
      <Small>{t('settings.goalsHint')}</Small>
      <Small>{t('settings.goalLimitsNote')}</Small>
    </EdSubScreen>
  );
}
