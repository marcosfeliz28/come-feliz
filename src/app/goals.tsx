import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import { Button, Card, Field, Screen, Small } from '../components/ui';
import { currentLocale } from '../i18n';
import { formatNumber } from '../lib/format';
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

  const set = (k: keyof Form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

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

  const recalc = async () => {
    if (!profile) return;
    const g = calculateGoals(profile);
    // Goals outside what the app can store and restore are never saved (audit, 3 October 2026).
    if (goalOutOfRange(g)) {
      Alert.alert(t('settings.goalsOutOfRange'));
      return;
    }
    await saveGoals(g);
    setForm(toForm(g));
  };

  // The range of each goal (GOAL_LIMITS): what the app can store and restore, not health advice.
  const err = (bad: boolean, range: { min: number; max: number }) =>
    bad ? t('settings.goalRange', { min: formatNumber(range.min, locale), max: formatNumber(range.max, locale) }) : null;

  return (
    <Screen>
      <Card style={{ gap: spacing.md }}>
        <Field row label={t('macros.calories')} value={form.kcal} onChangeText={set('kcal')} keyboardType="number-pad" suffix="kcal" error={err(errors.kcal, L.kcal)} />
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
    </Screen>
  );
}
