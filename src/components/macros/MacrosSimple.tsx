import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useWindowDimensions, View } from 'react-native';

import type { GoalNote } from '../../lib/goalNotes';
import { macroPercents } from '../../lib/nutrition';
import { currentLocale } from '../../i18n';
import { formatPercent } from '../../lib/format';
import { GoalNotes } from '../GoalNotes';
import type { ActivityLevel, GoalType, Goals, Profile, Sex, UnitSystem } from '../../lib/types';
import { ftInToCm, inputWeightToKg, kgToLb, parseDecimal } from '../../lib/units';
import { font, radius, spacing, type, useColors } from '../../theme';
import { Text } from '../typography';
import { Body, Button, Card, Field, OptionCard, SectionTitle, Segmented, Small, WordFitText } from '../ui';
import { draftIsUnderweight, estimateGuestMacros, formatWeeklyRate, initialMacrosDraft, type MacrosSimpleDraft } from './guestMacros';
import { MacrosAreaNav, type MacrosAreaNavItem } from './MacrosAreaNav';
import { roundMacrosDraft, withExactPrefill } from './macrosDraftDisplay';
import { UseAsGoal } from './UseAsGoal';

type SimpleView = 'estimate' | 'result' | 'help';

function simpleNav(t: ReturnType<typeof useTranslation>['t']): readonly MacrosAreaNavItem<SimpleView>[] {
  return [
    { id: 'estimate', label: t('macrosArea.estimateTab'), icon: 'calculator-outline' },
    { id: 'result', label: t('macrosArea.resultTab'), icon: 'pie-chart-outline' },
    { id: 'help', label: t('macrosArea.helpTab'), icon: 'help-circle-outline' },
  ];
}

function activities(t: ReturnType<typeof useTranslation>['t']): { value: ActivityLevel; title: string; subtitle: string }[] {
  return [
    { value: 'sedentary', title: t('macrosArea.sedentary'), subtitle: t('macrosArea.sedentaryHint') },
    { value: 'light', title: t('macrosArea.light'), subtitle: t('macrosArea.lightHint') },
    { value: 'moderate', title: t('macrosArea.moderate'), subtitle: t('macrosArea.moderateHint') },
    { value: 'active', title: t('macrosArea.active'), subtitle: t('macrosArea.activeHint') },
    { value: 'very_active', title: t('macrosArea.veryActive'), subtitle: t('macrosArea.veryActiveHint') },
  ];
}

function goalChoices(t: ReturnType<typeof useTranslation>['t'], loseDisabled: boolean): { value: GoalType; title: string; disabled?: boolean }[] {
  return [
    { value: 'lose', title: t('macrosArea.lose'), disabled: loseDisabled },
    { value: 'maintain', title: t('macrosArea.maintain') },
    { value: 'gain', title: t('macrosArea.gain') },
  ];
}

export function MacrosSimple({
  baseProfile,
  initialGoals,
  initialNotes = [],
  onResult,
}: {
  baseProfile: Profile | null;
  initialGoals: Goals | null;
  /** The notes that go with `initialGoals` (minimum, ceiling, pregnancy…). */
  initialNotes?: readonly GoalNote[];
  onResult: (goals: Goals, notes: readonly GoalNote[]) => void;
}) {
  const { t } = useTranslation();
  const c = useColors();
  const { width, fontScale } = useWindowDimensions();
  const [view, setView] = useState<SimpleView>('estimate');
  // Point 76: the form shows prefilled numbers rounded (no «164.99396 lb»); untouched ones are calculated at full precision.
  const [prefill, setPrefill] = useState(() => {
    const raw = initialMacrosDraft(baseProfile);
    return { raw, shown: roundMacrosDraft(raw) };
  });
  const [draft, setDraft] = useState<MacrosSimpleDraft>(() => prefill.shown);
  const [result, setResult] = useState<Goals | null>(initialGoals);
  const [notes, setNotes] = useState<readonly GoalNote[]>(initialNotes);
  const underweight = draftIsUnderweight(withExactPrefill(draft, prefill));
  const [error, setError] = useState<SimpleError | null>(null);
  const compact = width < 370 || fontScale > 1.15;
  const set = <K extends keyof MacrosSimpleDraft>(key: K, value: MacrosSimpleDraft[K]) => setDraft((current) => ({ ...current, [key]: value }));

  const switchUnits = (units: UnitSystem) => {
    if (units === draft.units) return;
    // From the exact numbers (an untouched prefill keeps its precision); the new units are shown rounded again.
    const current = withExactPrefill(draft, prefill);
    const parsedWeight = parseDecimal(current.weight);
    const weightKg = inputWeightToKg(parsedWeight, current.units);
    const heightCm = current.units === 'metric'
      ? parseDecimal(current.heightCm)
      : ftInToCm(parseDecimal(current.heightFt), parseDecimal(current.heightIn || '0'));
    const next = { ...current, units };
    if (Number.isFinite(weightKg)) next.weight = String(units === 'imperial' ? Math.round(kgToLb(weightKg) * 100000) / 100000 : Math.round(weightKg * 100) / 100);
    if (Number.isFinite(heightCm)) {
      const totalInches = heightCm / 2.54;
      const heightFt = Math.floor(totalInches / 12);
      next.heightCm = String(Math.round(heightCm * 10) / 10);
      next.heightFt = String(heightFt);
      next.heightIn = String(Math.round((totalInches - heightFt * 12) * 10000) / 10000);
    }
    if (current.weeklyRate.trim()) {
      const rateKg = inputWeightToKg(parseDecimal(current.weeklyRate), current.units);
      if (Number.isFinite(rateKg)) next.weeklyRate = formatWeeklyRate(rateKg, units);
    }
    const shown = roundMacrosDraft(next);
    setPrefill({ raw: next, shown });
    setDraft(shown);
  };

  const calculate = () => {
    const outcome = estimateGuestMacros(withExactPrefill(draft, prefill), baseProfile);
    if (!outcome.ok) {
      setError(outcome);
      return;
    }
    setError(null);
    setResult(outcome.goals);
    setNotes(outcome.notes);
    onResult(outcome.goals, outcome.notes);
    setView('result');
  };

  return (
    <View style={{ gap: spacing.md }}>
      {view === 'estimate' && (
        <>
          <View style={{ gap: spacing.xs }}>
            <SectionTitle>{t('macrosArea.estimateTitle')}</SectionTitle>
            <Small>{baseProfile ? t('macrosArea.existingProfile') : t('macrosArea.guestProfile')}</Small>
          </View>
          <Card style={{ gap: spacing.md }}>
            <View style={{ gap: spacing.xs }}>
              <Small style={{ fontWeight: '600' }}>{t('macrosArea.formulaSex')}</Small>
              <Segmented<Sex | ''>
                value={draft.sex}
                onChange={(value) => set('sex', value)}
                options={[{ value: 'female', label: t('macrosArea.female') }, { value: 'male', label: t('macrosArea.male') }]}
              />
            </View>
            <Field
              label={t('macrosArea.birthYear')}
              value={draft.birthYear}
              onChangeText={(value) => set('birthYear', value.replace(/\D/g, '').slice(0, 4))}
              keyboardType="number-pad"
              placeholder={t('macrosArea.birthYearExample')}
            />
            <View style={{ gap: spacing.xs }}>
              <Small style={{ fontWeight: '600' }}>{t('macrosArea.units')}</Small>
              <Segmented<UnitSystem>
                value={draft.units}
                onChange={switchUnits}
                options={[{ value: 'metric', label: 'kg · cm' }, { value: 'imperial', label: 'lb · ft/in' }]}
              />
            </View>
            {draft.units === 'metric' ? (
              <Field label={t('macrosArea.height')} suffix="cm" value={draft.heightCm} onChangeText={(value) => set('heightCm', value)} keyboardType="decimal-pad" />
            ) : (
              <View style={{ flexDirection: compact ? 'column' : 'row', gap: spacing.sm }}>
                <Field label={t('macrosArea.heightFeet')} suffix="ft" value={draft.heightFt} onChangeText={(value) => set('heightFt', value)} keyboardType="number-pad" containerStyle={{ flex: 1 }} />
                <Field label={t('macrosArea.heightInches')} suffix="in" value={draft.heightIn} onChangeText={(value) => set('heightIn', value)} keyboardType="decimal-pad" containerStyle={{ flex: 1 }} />
              </View>
            )}
            <Field label={t('macrosArea.weight')} suffix={draft.units === 'metric' ? 'kg' : 'lb'} value={draft.weight} onChangeText={(value) => set('weight', value)} keyboardType="decimal-pad" />
            <ChoiceGrid title={t('macrosArea.activity')} compact options={activities(t)} value={draft.activity} onChange={(value) => set('activity', value)} />
            <ChoiceGrid title={t('macrosArea.goal')} compact options={goalChoices(t, underweight)} value={draft.goal} onChange={(value) => set('goal', value)} />
            {underweight ? <Small style={draft.goal === 'lose' ? { color: c.danger } : undefined}>{t('macrosArea.underweightLose')}</Small> : null}
            {draft.goal && draft.goal !== 'maintain' ? (
              <Field
                label={t('macrosArea.weeklyRate')}
                suffix={draft.units === 'metric' ? 'kg' : 'lb'}
                value={draft.weeklyRate}
                onChangeText={(value) => set('weeklyRate', value)}
                keyboardType="decimal-pad"
              />
            ) : null}
            {error ? <Body style={{ color: c.danger }}>{errorText(error, t)}</Body> : null}
            <Button title={t('macrosArea.calculate')} icon="calculator-outline" onPress={calculate} />
          </Card>
        </>
      )}

      {view === 'result' && (result ? <MacrosResult goals={result} notes={notes} units={draft.units} onAdjust={() => setView('estimate')} /> : <EmptyResult onEstimate={() => setView('estimate')} />)}

      {view === 'help' && (
        <Card style={{ gap: spacing.md, backgroundColor: c.primarySoft }}>
          <SectionTitle>{t('macrosArea.helpTitle')}</SectionTitle>
          <Body muted>{t('macrosArea.helpPrivacy')}</Body>
          <Small>{t('macrosArea.helpAccess')}</Small>
        </Card>
      )}

      <MacrosAreaNav items={simpleNav(t)} value={view} onChange={setView} />
    </View>
  );
}

type SimpleError = Exclude<ReturnType<typeof estimateGuestMacros>, { ok: true }>;

function errorText(error: SimpleError, t: ReturnType<typeof useTranslation>['t']): string {
  switch (error.reason) {
    case 'missing_fields':
      return t('macrosArea.missingFields');
    case 'invalid_profile':
      return t('macrosArea.invalidProfile');
    case 'invalid_rate':
      return t('macrosArea.invalidRate');
    case 'underweight_lose':
      return t('macrosArea.underweightLose');
    case 'goal_out_of_range':
      return t('macrosArea.invalidGoal', { field: t(error.field === 'kcal' ? 'macros.calories' : 'macros.' + error.field).toLocaleLowerCase() });
  }
}

function ChoiceGrid<T extends string>({ title, options, value, onChange, compact }: {
  title: string;
  options: { value: T; title: string; subtitle?: string; disabled?: boolean }[];
  value: T | '';
  onChange: (value: T) => void;
  compact: boolean;
}) {
  return (
    <View accessibilityRole="radiogroup" style={{ gap: spacing.sm }}>
      <Small style={{ fontWeight: '600' }}>{title}</Small>
      {/* A column must not wrap: wrapped columns size to their content and the card's text column (flex: 1) gets
          no width, leaving only the radio circle (QA encargo 32, step 4). One card per row, full width. */}
      <View style={compact ? { flexDirection: 'column', gap: spacing.sm } : { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {options.map((option) => (
          <View key={option.value} style={compact ? { alignSelf: 'stretch' } : { flexGrow: 1, flexBasis: 120 }}>
            <OptionCard title={option.title} subtitle={option.subtitle} selected={value === option.value} disabled={option.disabled} onPress={() => onChange(option.value)} />
          </View>
        ))}
      </View>
    </View>
  );
}

function EmptyResult({ onEstimate }: { onEstimate: () => void }) {
  const { t } = useTranslation();
  return (
    <Card style={{ gap: spacing.md }}>
      <SectionTitle>{t('macrosArea.emptyTitle')}</SectionTitle>
      <Body muted>{t('macrosArea.emptyCopy')}</Body>
      <Button title={t('macrosArea.emptyAction')} onPress={onEstimate} />
    </Card>
  );
}

function MacrosResult({ goals, notes, units, onAdjust }: { goals: Goals; notes: readonly GoalNote[]; units: UnitSystem; onAdjust: () => void }) {
  const { t } = useTranslation();
  const c = useColors();
  const percentages = macroPercents(goals);
  const { width, fontScale } = useWindowDimensions();
  const rows = width < 400 || fontScale > 1.15;
  return (
    <Card style={{ gap: spacing.md }}>
      <View>
        <Small style={{ color: c.primary, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 }}>{t('macrosArea.resultTitle')}</Small>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: spacing.sm, marginTop: spacing.xs }}>
          <Text accessibilityRole="header" style={{ color: c.text, ...type.numLg }}>{goals.kcal.toLocaleString(currentLocale() === 'en' ? 'en-US' : 'es-DO')}</Text>
          <Text style={{ color: c.textMuted, fontSize: font.meta }}>{t('macrosArea.dailyKcal')}</Text>
        </View>
      </View>
      {/* Point 76: below 400 dp (or with large text) one macro per row, so «Carbohidratos» never breaks inside the word. */}
      <View style={rows ? { gap: spacing.sm } : { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        <MacroMetric label={t('macros.protein')} value={goals.protein} percent={percentages.protein} color={c.protein} ink={c.protein} row={rows} />
        <MacroMetric label={t('macros.carbs')} value={goals.carbs} percent={percentages.carbs} color={c.carbs} ink={c.carbsText} row={rows} />
        <MacroMetric label={t('macros.fat')} value={goals.fat} percent={percentages.fat} color={c.fat} ink={c.fatText} row={rows} />
      </View>
      {/* The same notes as the onboarding (points 67, 68, 73): pace, minimum, ceiling, high protein and pregnancy. */}
      <GoalNotes notes={notes} units={units} />
      <Small>{t('macrosArea.resultNotice')}</Small>
      <UseAsGoal result={goals} />
      <Button title={t('macrosArea.adjust')} variant="secondary" onPress={onAdjust} />
    </Card>
  );
}

function MacroMetric({ label, value, percent, color, ink, row }: { label: string; value: number; percent: number; color: string; ink: string; row: boolean }) {
  const c = useColors();
  if (row) {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 48, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.md, backgroundColor: c.surfaceAlt }}>
        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
        <Text style={{ flex: 1, minWidth: 0, color: ink, fontSize: font.body, fontWeight: '600' }}>{label}</Text>
        <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{`${value} g`}</Text>
        <Small>{formatPercent(percent, currentLocale())}</Small>
      </View>
    );
  }
  return (
    <View style={{ flexGrow: 1, flexBasis: 92, minWidth: 0, padding: spacing.md, borderRadius: radius.md, backgroundColor: c.surfaceAlt, gap: 2 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
      <Text style={{ color: c.text, fontSize: font.body, fontWeight: '600' }}>{`${value} g`}</Text>
      {/* The name on its own line, shrunk only if its one word is wider than the box; the share under it. */}
      <WordFitText text={label} style={{ color: ink, fontSize: font.small, fontWeight: '600' }} />
      <Small>{formatPercent(percent, currentLocale())}</Small>
    </View>
  );
}
