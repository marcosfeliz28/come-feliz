import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, View } from 'react-native';

import { useFormErrorFocus } from '../components/formErrorFocus';
import { EdCard } from '../components/editorial';
import { EdSubScreen } from '../components/edSubScreen';
import { Button, ErrorNote, Field, Small, SubHeading } from '../components/ui';
import { useUnsavedChangesGuard } from '../components/useUnsavedChangesGuard';
import { deleteCustomFood, getCustomFood, saveCustomFood } from '../db/repo';
import { errorAnnouncement, firstInvalid } from '../lib/formErrors';
import { loadKeepingData } from '../lib/loadGuard';
import { CUSTOM_FOOD_LIMITS as L, customFoodProblems, kcalRoundingShift, macroEnergyMismatch, type CustomFoodField } from '../lib/validate';
import { parseDecimal } from '../lib/units';
import { formSnapshot, isFormDirty } from '../lib/unsavedChanges';
import { spacing, useColors } from '../theme';

type Form = {
  name: string;
  brand: string;
  barcode: string;
  servingLabel: string;
  servingGrams: string;
  kcal: string;
  protein: string;
  carbs: string;
  fat: string;
};

const emptyForm = (barcode?: string): Form => ({
  name: '',
  brand: '',
  barcode: barcode ?? '',
  servingLabel: '',
  servingGrams: '100',
  kcal: '',
  protein: '',
  carbs: '',
  fat: '',
});

const NUMERIC: (keyof Form)[] = ['servingGrams', 'kcal', 'protein', 'carbs', 'fat'];
/** The fields that can be in error, top to bottom (QA encargo 51: «Guardar» goes to the first one). */
const ERROR_ORDER = ['name', ...NUMERIC] as const;
const LABELS: Partial<Record<keyof Form, string>> = {
  name: 'custom.name',
  servingGrams: 'custom.servingGrams',
  kcal: 'macros.calories',
  protein: 'macros.protein',
  carbs: 'macros.carbs',
  fat: 'macros.fat',
};

export default function CustomFoodScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const params = useLocalSearchParams<{ id?: string; barcode?: string; meal?: string; date?: string; mode?: string }>();
  const editingId = params.id ? Number(params.id) : undefined;
  const [form, setForm] = useState<Form>(() => emptyForm(params.barcode));
  // What «nothing typed» is: the empty form, or the saved food once it has been read (null until then: never dirty).
  const [baseline, setBaseline] = useState<string | null>(() => (editingId ? null : formSnapshot(emptyForm(params.barcode))));
  const { allowLeave } = useUnsavedChangesGuard(isFormDirty(baseline, form));
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const errorFocus = useFormErrorFocus<keyof Form>();

  /** Reading the food to edit failed: only the note is shown, never an empty form that could be saved over it. */
  const [loadError, setLoadError] = useState(false);
  const load = useCallback(() => {
    if (!editingId) return;
    void loadKeepingData(
      () => getCustomFood(editingId),
      (f) => {
        if (!f) return;
        const saved: Form = {
          name: f.name,
          brand: f.brand ?? '',
          barcode: f.barcode ?? '',
          servingLabel: f.servingLabel,
          servingGrams: String(f.servingGrams),
          kcal: String(f.kcal),
          protein: String(f.protein),
          carbs: String(f.carbs),
          fat: String(f.fat),
        };
        setForm(saved);
        setBaseline(formSnapshot(saved));
      },
      setLoadError,
    );
  }, [editingId]);
  useEffect(() => {
    load();
  }, [load]);

  const set = (key: keyof Form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const num = (key: keyof Form) => parseDecimal(form[key] || (key === 'kcal' || key === 'servingGrams' ? '' : '0'));
  const errors: Partial<Record<keyof Form, string>> = {};
  if (!form.name.trim()) errors.name = t('common.required');
  const problems = customFoodProblems({
    servingGrams: num('servingGrams'),
    kcal: num('kcal'),
    protein: num('protein'),
    carbs: num('carbs'),
    fat: num('fat'),
  });
  for (const key of NUMERIC) {
    const p = problems[key as CustomFoodField];
    if (p) {
      errors[key] = t(
        p === 'kcalPer100' ? 'custom.kcalTooHigh' : p === 'macroOverServing' ? 'custom.macroOverServing' : p === 'macroSumOverServing' ? 'custom.macroSumOverServing' : 'common.invalidNumber',
      );
    }
  }
  const valid = Object.keys(errors).length === 0;
  const show = (key: keyof Form) => (submitted ? errors[key] : null);

  // Calories far from 4-4-9: a warning under the fields and a confirmation before saving (point 83).
  const expectedKcal = valid ? macroEnergyMismatch({ kcal: num('kcal'), protein: num('protein'), carbs: num('carbs'), fat: num('fat') }) : null;

  const roundedKcal = valid ? kcalRoundingShift(num('kcal')) : null;

  const save = async (confirmed = false) => {
    setSubmitted(true);
    if (!valid) {
      // QA encargo 51: «Obligatorio» under Nombre was out of view and «Guardar» seemed dead.
      const key = firstInvalid(ERROR_ORDER, errors);
      if (key) errorFocus.reveal(key, errorAnnouncement(LABELS[key] ? t(LABELS[key]) : undefined, errors[key] ?? ''));
      return;
    }
    if (!confirmed && expectedKcal !== null) {
      Alert.alert(t('custom.energyMismatchTitle'), t('custom.energyMismatch', { expected: expectedKcal, kcal: num('kcal') }), [
        { text: t('custom.review'), style: 'cancel' },
        { text: t('custom.saveAnyway'), onPress: () => void save(true) },
      ]);
      return;
    }
    if (!confirmed && roundedKcal !== null) {
      Alert.alert(t('custom.kcalRoundingTitle'), t('custom.kcalRounding', { kcal: form.kcal.trim(), shown: roundedKcal }), [
        { text: t('custom.review'), style: 'cancel' },
        { text: t('custom.saveAnyway'), onPress: () => void save(true) },
      ]);
      return;
    }
    setSaving(true);
    try {
      const servingGrams = num('servingGrams');
      const id = await saveCustomFood({
        id: editingId,
        name: form.name.trim(),
        brand: form.brand.trim() || null,
        barcode: form.barcode.replace(/\D/g, '') || null,
        servingLabel: form.servingLabel.trim() || `${servingGrams} g`,
        servingGrams,
        kcal: num('kcal'),
        protein: num('protein'),
        carbs: num('carbs'),
        fat: num('fat'),
      });
      allowLeave();
      if (!editingId && (params.meal || params.mode === 'recipe')) {
        router.replace({ pathname: '/food', params: { key: `custom:${id}`, meal: params.meal, date: params.date, mode: params.mode } });
      } else if (router.canGoBack()) {
        router.back();
      } else {
        // Opened by a link there is nothing to go back to (QA 61: «Guardar» saved and seemed to do nothing): say it and open the list.
        router.replace('/my-foods');
        Alert.alert(t('custom.savedTitle'), t('custom.savedText', { name: form.name.trim() }));
      }
    } finally {
      setSaving(false);
    }
  };

  const remove = () => {
    if (!editingId) return;
    Alert.alert(t('custom.deleteConfirm'), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          await deleteCustomFood(editingId);
          allowLeave();
          router.back();
        },
      },
    ]);
  };

  if (loadError) {
    return (
      <EdSubScreen title={t('custom.titleEdit')}>
        <ErrorNote text={t('common.loadError')} retryLabel={t('common.retry')} onRetry={load} />
      </EdSubScreen>
    );
  }

  return (
    <EdSubScreen title={editingId ? t('custom.titleEdit') : t('custom.titleNew')} scrollRef={errorFocus.scrollRef}>
      <EdCard style={{ gap: spacing.md }}>
        <Field label={t('custom.name')} value={form.name} onChangeText={set('name')} placeholder={t('custom.namePlaceholder')} error={show('name')} maxLength={L.nameLength} ref={errorFocus.target('name')} />
        <Field label={`${t('custom.brand')} (${t('common.optional')})`} value={form.brand} onChangeText={set('brand')} maxLength={L.brandLength} />
        <Field
          label={`${t('custom.barcode')} (${t('common.optional')})`}
          value={form.barcode}
          onChangeText={set('barcode')}
          keyboardType="number-pad"
          maxLength={L.barcodeLength}
        />
      </EdCard>
      <EdCard style={{ gap: spacing.md }}>
        <SubHeading>{t('custom.valuesPer')}</SubHeading>
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <Field
            label={t('custom.servingLabel')}
            value={form.servingLabel}
            onChangeText={set('servingLabel')}
            placeholder={t('custom.servingPlaceholder')}
            containerStyle={{ flex: 1.3 }}
            maxLength={L.servingLabelLength}
          />
          <Field
            label={t('custom.servingGrams')}
            value={form.servingGrams}
            onChangeText={set('servingGrams')}
            keyboardType="decimal-pad"
            suffix="g"
            containerStyle={{ flex: 1 }}
            error={show('servingGrams')}
            ref={errorFocus.target('servingGrams')}
          />
        </View>
        <Field label={t('macros.calories')} value={form.kcal} onChangeText={set('kcal')} keyboardType="decimal-pad" suffix="kcal" error={show('kcal')} ref={errorFocus.target('kcal')} />
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <Field label={t('macros.protein')} value={form.protein} onChangeText={set('protein')} keyboardType="decimal-pad" suffix="g" containerStyle={{ flex: 1 }} error={show('protein')} ref={errorFocus.target('protein')} />
          <Field label={t('macros.carbs')} value={form.carbs} onChangeText={set('carbs')} keyboardType="decimal-pad" suffix="g" containerStyle={{ flex: 1 }} error={show('carbs')} ref={errorFocus.target('carbs')} />
          <Field label={t('macros.fat')} value={form.fat} onChangeText={set('fat')} keyboardType="decimal-pad" suffix="g" containerStyle={{ flex: 1 }} error={show('fat')} ref={errorFocus.target('fat')} />
        </View>
        {expectedKcal !== null && (
          <Small style={{ color: c.warningText }}>
            {t('custom.energyMismatch', { expected: expectedKcal, kcal: num('kcal') })}
          </Small>
        )}
        {roundedKcal !== null && (
          <Small style={{ color: c.warningText }}>{t('custom.kcalRounding', { kcal: form.kcal.trim(), shown: roundedKcal })}</Small>
        )}
      </EdCard>
      <Button title={t('common.save')} icon="checkmark" onPress={() => void save()} loading={saving} />
      {editingId ? <Button title={t('common.delete')} variant="ghost" icon="trash-outline" onPress={remove} /> : null}
    </EdSubScreen>
  );
}
