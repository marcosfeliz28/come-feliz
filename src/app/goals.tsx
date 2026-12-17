import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';

import { EdSubScreen } from '../components/edSubScreen';
import { Button, Card, Field, Small } from '../components/ui';
import { currentLocale } from '../i18n';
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
  const overlay = useApp((s) => s.macroOverlay);
  const goals = useApp((s) => s.goals);
  return overlay && goals ? <PlanGoals key={overlay.plan.id} goals={goals} /> : <PersonalGoals />;
}

function PlanGoals({ goals }: { goals: Goals }) {
  const { t } = useTranslation();
  const locale = currentLocale();
  const saveGoals = useApp((s) => s.saveGoals);
  const [water, setWater] = useState(() => toForm(goals).water);
  const [saving, setSaving] = useState(false);
  const waterMl = parseDecimal(water) * 1000;
  const valid = Number.isFinite(waterMl) && waterMl >= GOAL_LIMITS.waterMl.min && waterMl <= GOAL_LIMITS.waterMl.max;
  const saveWater = async () => {
    if (!valid || saving || !useApp.getState().macroOverlay) return;
    setSaving(true);
    try {
      await saveGoals({ ...goals, waterMl });
      router.back();
    } catch {
      Alert.alert(t('common.error'), t('portions.saveError'));
    } finally {
      setSaving(false);
    }
  };
  return (
    <EdSubScreen fallback="/settings" title={t('settings.goals')}>
      <Card style={{ gap: spacing.md }}>
        <Small>{t('settings.planMacros')}</Small>
        <Small>{`${t('macros.calories')} ${formatNumber(goals.kcal, locale)} kcal`}</Small>
        <Small>{t('macros.protein')} {formatNumber(goals.protein, locale)} g</Small>
        <Small>{t('macros.carbs')} {formatNumber(goals.carbs, locale)} g</Small>
        <Small>{t('macros.fat')} {formatNumber(goals.fat, locale)} g</Small>
        <Field row label={t('macros.water')} value={water} onChangeText={setWater} keyboardType="decimal-pad" suffix="L" />
      </Card>
      <Button title={t('common.save')} icon="checkmark" onPress={saveWater} loading={saving} disabled={!valid} />
    </EdSubScreen>
  );
}

function PersonalGoals() {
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

  // QA encargo 51/52: «Recalcular» never replaces the person's goal on its own. It shows the goal the profile gives and
  // saves it only after «Usar esta meta»; «Cancelar» leaves the goal and the form as they were.
  const applyCalculated = async (g: Goals) => {
    await saveGoals(g);
    setForm(toForm(g));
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
