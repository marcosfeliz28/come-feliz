import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View, type ImageSourcePropType } from 'react-native';
import { Text } from './typography';

import { currentLocale } from '../i18n';
import { formatNumber } from '../lib/format';
import { DEFAULT_MACRO_STYLE, isOwnBodyFatPct, isUnderweight, OWN_BODY_FAT_RANGE } from '../lib/nutrition';
import type { ActivityLevel, GoalType, MacroStyle, Profile, Sex, UnitSystem } from '../lib/types';
import { displayWeight, ftInToCm, heightForDisplay, inputWeightToKg, kgToLb, parseDecimal, weightUnit } from '../lib/units';
import { firstInvalid } from '../lib/formErrors';
import { calculatedGoalsProblem, MIN_AGE } from '../lib/validate';
import { font, spacing, type, useColors } from '../theme';
import { useFormErrorFocus } from './formErrorFocus';
import { PAQUETE_OBJECTS } from './paqueteUnico';
import { Field, OptionCard, Segmented, Small, SubHeading, type IconName } from './ui';

export const ACTIVITIES: ActivityLevel[] = ['sedentary', 'light', 'moderate', 'active', 'very_active'];
export const GOALS: GoalType[] = ['lose', 'maintain', 'gain'];
export const MACRO_STYLES: MacroStyle[] = ['high_protein', 'balanced'];
/** kg per week for each pace: gentle / recommended / fast. */
export const RATES: Record<Exclude<GoalType, 'maintain'>, [number, number, number]> = {
  lose: [0.25, 0.5, 0.75],
  gain: [0.15, 0.25, 0.5],
};

const GOAL_ICONS: Record<GoalType, IconName> = { lose: 'trending-down', maintain: 'remove', gain: 'trending-up' };
/** P-PAQUETE-UNICO F 70-72: báscula con cinta, balanza de latón, mancuerna con batido. */
const GOAL_OBJECTS: Record<GoalType, ImageSourcePropType> = { lose: PAQUETE_OBJECTS.bajarPeso.row, maintain: PAQUETE_OBJECTS.mantenerPeso.row, gain: PAQUETE_OBJECTS.ganarMusculo.row };

type Values = {
  name: string;
  sex: Sex;
  birthYear: string;
  units: UnitSystem;
  heightCm: string;
  heightFt: string;
  heightIn: string;
  weight: string;
  activity: ActivityLevel;
  goal: GoalType;
  rateIndex: number;
  macroStyle: MacroStyle;
  /** Optional body-fat % as typed; '' = not given (protein then uses the estimate). */
  bodyFat: string;
};

function initialValues(p?: Profile | null): Values {
  const units = p?.units ?? 'imperial';
  // The same rounding as the Macros form (one decimal), so opening and saving the profile does not move the height.
  const height = heightForDisplay(p?.heightCm ?? 165);
  const rateIndex = p && p.goal !== 'maintain' ? Math.max(0, RATES[p.goal].indexOf(p.weeklyRateKg)) : 1;
  return {
    name: p?.name ?? '',
    sex: p?.sex ?? 'female',
    birthYear: p ? String(p.birthYear) : '',
    units,
    heightCm: p ? String(height.cm) : '',
    heightFt: p ? String(height.ft) : '',
    heightIn: p ? String(height.inches) : '',
    weight: p ? String(displayWeight(p.weightKg, units)) : '',
    activity: p?.activity ?? 'light',
    goal: p?.goal ?? 'lose',
    rateIndex,
    macroStyle: p?.macroStyle ?? DEFAULT_MACRO_STYLE,
    bodyFat: p?.bodyFatPct !== undefined ? String(p.bodyFatPct) : '',
  };
}

/** Oldest accepted age: a year before this is surely a typo. */
const MAX_AGE = 100;

/**
 * What is wrong with the year of birth, so the message can say it (Dot's web review of 6 Dec 2026: one generic message
 * for every field, and the age message even with the field empty): not a 4-digit year yet, too far back, or under age.
 */
export function birthYearError(raw: string, year: number): 'missing' | 'old' | 'young' | null {
  const birthYear = Number(raw);
  if (!/^\d{4}$/.test(raw) || !Number.isInteger(birthYear) || birthYear > year) return 'missing';
  if (birthYear < year - MAX_AGE) return 'old';
  if (birthYear > year - MIN_AGE) return 'young';
  return null;
}

/** The message under a field of «Sobre ti»: what is expected, in the units chosen, with an example. */
export function aboutFieldMessage(
  field: 'birthYear' | 'height' | 'weight',
  error: string | null,
  units: UnitSystem,
  t: (key: string, options?: Record<string, unknown>) => string,
  year: number = new Date().getFullYear(),
): string | null {
  if (!error) return null;
  if (field === 'birthYear') {
    if (error === 'young') return t('profile.ageError', { age: MIN_AGE });
    if (error === 'old') return t('profile.birthYearTooOld', { min: year - MAX_AGE });
    return t('profile.birthYearMissing');
  }
  if (field === 'height') return t(units === 'metric' ? 'profile.heightErrorMetric' : 'profile.heightErrorImperial');
  return t(units === 'metric' ? 'profile.weightErrorMetric' : 'profile.weightErrorImperial');
}

export type ProfileFormState = ReturnType<typeof useProfileForm>;

/** What can stop «Guardar» / «Siguiente», top to bottom on the screen (QA encargo 51: the first one is brought into view). */
export const PROFILE_ERROR_ORDER = ['birthYear', 'adult', 'height', 'weight', 'bodyFat', 'goal', 'goalsProblem'] as const;
export type ProfileErrorKey = (typeof PROFILE_ERROR_ORDER)[number];

type Translate = (key: string, options?: Record<string, unknown>) => string;

/**
 * The first reason the profile cannot be saved, with the message the screen shows for it (the same words, so a screen reader
 * hears what is written under the field). `about` only: just the «Sobre ti» part (the welcome's step 1).
 */
export function profileFirstError(
  form: Pick<ProfileFormState, 'errors' | 'values' | 'goalsProblem' | 'lossBlocked'>,
  t: Translate,
  about = false,
): { key: ProfileErrorKey; message: string } | null {
  const { errors, values } = form;
  const key = firstInvalid(PROFILE_ERROR_ORDER, {
    birthYear: errors.birthYear,
    // The box says nothing when the year already says «para mayores de 18» (AdultConfirmation).
    adult: errors.adult && errors.birthYear !== 'young',
    height: errors.height,
    weight: errors.weight,
    bodyFat: errors.bodyFat,
    goal: !about && form.lossBlocked,
    goalsProblem: !about && !!form.goalsProblem,
  });
  if (!key) return null;
  const message =
    key === 'birthYear' || key === 'height' || key === 'weight'
      ? (aboutFieldMessage(key, errors[key], values.units, t) ?? '')
      : key === 'adult'
        ? t('profile.adultRequired', { age: MIN_AGE })
        : key === 'bodyFat'
          ? t('profile.bodyFatError', OWN_BODY_FAT_RANGE)
          : key === 'goal'
            ? t('profile.underweightLose')
            : t('profile.goalsOutOfRange');
  return { key, message };
}

export function useProfileForm(initial?: Profile | null) {
  const [values, setValues] = useState<Values>(() => initialValues(initial));
  const [showErrors, setShowErrors] = useState(false);
  // The birth year alone can't tell 17 from 18, so new profiles also confirm it explicitly.
  const [adultConfirmed, setAdultConfirmed] = useState(!!initial);
  const set = <K extends keyof Values>(key: K, value: Values[K]) => setValues((v) => ({ ...v, [key]: value }));
  /** Scrolls to, focuses and announces the first field in error when saving fails (pass its `scrollRef` to the scroll view). */
  const errorFocus = useFormErrorFocus<ProfileErrorKey>();

  const year = new Date().getFullYear();
  const birthYear = Number(values.birthYear);
  const heightCm =
    values.units === 'metric'
      ? parseDecimal(values.heightCm)
      : ftInToCm(parseDecimal(values.heightFt || 'x'), parseDecimal(values.heightIn || '0'));
  const weightKg = inputWeightToKg(parseDecimal(values.weight), values.units);
  const bodyFatText = values.bodyFat.trim();
  const bodyFatPct = bodyFatText ? Math.round(parseDecimal(bodyFatText) * 10) / 10 : undefined;

  const errors = {
    birthYear: birthYearError(values.birthYear, year),
    height: Number.isFinite(heightCm) && heightCm >= 100 && heightCm <= 250 ? null : 'height',
    weight: Number.isFinite(weightKg) && weightKg >= 30 && weightKg <= 300 ? null : 'weight',
    adult: adultConfirmed ? null : 'adult',
    bodyFat: bodyFatPct === undefined || isOwnBodyFatPct(bodyFatPct) ? null : 'bodyFat',
  };

  const aboutValid = !errors.birthYear && !errors.height && !errors.weight && !errors.adult && !errors.bodyFat;
  // Point 68: with a BMI under 18.5 «Bajar» is not offered; a profile that already had it must pick another goal.
  const underweight = !errors.height && !errors.weight && isUnderweight({ weightKg, heightCm });
  const lossBlocked = underweight && values.goal === 'lose';

  const toProfile = (): Profile | null => {
    if (!aboutValid) return null;
    return {
      name: values.name.trim() || undefined,
      sex: values.sex,
      birthYear,
      heightCm: Math.round(heightCm * 10) / 10,
      weightKg: Math.round(weightKg * 100) / 100,
      activity: values.activity,
      goal: values.goal,
      weeklyRateKg: values.goal === 'maintain' ? 0 : RATES[values.goal][values.rateIndex],
      units: values.units,
      macroStyle: values.macroStyle,
      ...(bodyFatPct !== undefined ? { bodyFatPct } : {}),
    };
  };

  // Goals calculated from this profile must fit the app's limits, or they couldn't be restored later.
  const candidate = toProfile();
  const goalsProblem = candidate ? calculatedGoalsProblem(candidate) : null;

  return {
    values,
    set,
    errors,
    aboutValid,
    showErrors,
    setShowErrors,
    toProfile,
    goalsProblem,
    underweight,
    lossBlocked,
    adultConfirmed,
    setAdultConfirmed,
    errorFocus,
  };
}

/**
 * «Guardar» or «Siguiente» could not go on: shows the messages, then brings the first one into view and says it. Returns
 * false when nothing stops the form.
 */
export function revealProfileErrors(form: ProfileFormState, t: Translate, about = false): boolean {
  const first = profileFirstError(form, t, about);
  if (!first) return false;
  form.setShowErrors(true);
  form.errorFocus.reveal(first.key, first.message);
  return true;
}

export function AboutYouFields({ form }: { form: ProfileFormState }) {
  const { t } = useTranslation();
  const c = useColors();
  const { values, set, errors, showErrors } = form;
  const err = (field: 'birthYear' | 'height' | 'weight') =>
    showErrors ? aboutFieldMessage(field, errors[field], values.units, t as (key: string, options?: Record<string, unknown>) => string) : null;

  const switchUnits = (units: UnitSystem) => {
    if (units === values.units) return;
    // Convert what was already typed so the user doesn't have to retype it.
    const w = parseDecimal(values.weight);
    const kg = inputWeightToKg(w, values.units);
    const cm =
      values.units === 'metric'
        ? parseDecimal(values.heightCm)
        : ftInToCm(parseDecimal(values.heightFt || 'x'), parseDecimal(values.heightIn || '0'));
    form.set('units', units);
    if (Number.isFinite(kg)) form.set('weight', String(displayWeight(kg, units)));
    if (Number.isFinite(cm)) {
      const height = heightForDisplay(cm);
      form.set('heightCm', String(height.cm));
      form.set('heightFt', String(height.ft));
      form.set('heightIn', String(height.inches));
    }
  };

  return (
    <View style={{ gap: spacing.lg }}>
      <Field
        label={`${t('profile.name')} (${t('common.optional')})`}
        value={values.name}
        onChangeText={(v) => set('name', v)}
        placeholder={t('profile.namePlaceholder')}
        autoCapitalize="words"
        maxLength={40}
      />
      <View style={{ gap: spacing.xs }}>
        <SubHeading>{t('profile.sex')}</SubHeading>
        <Segmented<Sex>
          value={values.sex}
          onChange={(v) => set('sex', v)}
          options={[
            { value: 'female', label: t('profile.female') },
            { value: 'male', label: t('profile.male') },
          ]}
        />
      </View>
      <Field
        label={t('profile.birthYear')}
        value={values.birthYear}
        onChangeText={(v) => set('birthYear', v.replace(/\D/g, '').slice(0, 4))}
        keyboardType="number-pad"
        placeholder="1990"
        error={err('birthYear')}
        ref={form.errorFocus.target('birthYear')}
      />
      <AdultConfirmation form={form} />
      <View style={{ gap: spacing.xs }}>
        <SubHeading>{t('profile.units')}</SubHeading>
        <Segmented<UnitSystem>
          value={values.units}
          onChange={switchUnits}
          options={[
            { value: 'imperial', label: t('profile.imperial') },
            { value: 'metric', label: t('profile.metric') },
          ]}
        />
      </View>
      {values.units === 'metric' ? (
        <Field
          label={t('profile.height')}
          value={values.heightCm}
          onChangeText={(v) => set('heightCm', v)}
          keyboardType="decimal-pad"
          suffix="cm"
          placeholder="165"
          error={err('height')}
          ref={form.errorFocus.target('height')}
        />
      ) : (
        <View style={{ gap: spacing.xs }}>
          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <Field
              label={t('profile.height')}
              value={values.heightFt}
              onChangeText={(v) => set('heightFt', v.replace(/\D/g, '').slice(0, 1))}
              keyboardType="number-pad"
              suffix={t('profile.ft')}
              accessibilityLabel={t('profile.heightFeetA11y')}
              placeholder="5"
              containerStyle={{ flex: 1 }}
              error={err('height')}
              errorText={false}
              ref={form.errorFocus.target('height')}
            />
            <Field
              label=" "
              accessibilityLabel={t('profile.heightInchesA11y')}
              value={values.heightIn}
              onChangeText={(v) => set('heightIn', v.replace(/[^\d.,]/g, '').slice(0, 4))}
              keyboardType="decimal-pad"
              suffix={t('profile.in')}
              placeholder="6"
              containerStyle={{ flex: 1 }}
              error={err('height')}
              errorText={false}
            />
          </View>
          {/* One message for feet and inches, the full width of the row (two half-width columns wrapped it at 320). */}
          {err('height') ? (
            <Text accessibilityLiveRegion="polite" style={{ color: c.danger, fontSize: font.small }}>
              {err('height')}
            </Text>
          ) : null}
        </View>
      )}
      <Field
        label={t('profile.weight')}
        value={values.weight}
        onChangeText={(v) => set('weight', v)}
        keyboardType="decimal-pad"
        suffix={weightUnit(values.units)}
        placeholder={values.units === 'imperial' ? '160' : '72'}
        error={err('weight')}
        ref={form.errorFocus.target('weight')}
      />
      <BodyFatField form={form} />
    </View>
  );
}

/**
 * Optional body-fat % (owner, 7 Dec 2026): with it, protein is calculated on the lean mass, weight × (1 − body fat);
 * empty, the app keeps estimating it from BMI, age and sex.
 */
function BodyFatField({ form }: { form: ProfileFormState }) {
  const { t } = useTranslation();
  const c = useColors();
  const error = form.showErrors && form.errors.bodyFat ? t('profile.bodyFatError', OWN_BODY_FAT_RANGE) : null;
  return (
    <View style={{ gap: spacing.xs }}>
      <Field
        label={`${t('profile.bodyFat')} (${t('common.optional')})`}
        value={form.values.bodyFat}
        onChangeText={(v) => form.set('bodyFat', v.replace(/[^\d.,]/g, '').slice(0, 4))}
        keyboardType="decimal-pad"
        suffix="%"
        placeholder="25"
        error={error}
        ref={form.errorFocus.target('bodyFat')}
      />
      <Text style={[{ color: c.textMuted }, type.caption]}>{t('profile.bodyFatHint')}</Text>
    </View>
  );
}

function AdultConfirmation({ form }: { form: ProfileFormState }) {
  const { t } = useTranslation();
  const c = useColors();
  const checked = form.adultConfirmed;
  // The year already says «para mayores de 18»: the box does not repeat it underneath.
  const error = form.showErrors && !checked && form.errors.birthYear !== 'young';
  return (
    <View style={{ gap: spacing.xs }}>
      <Pressable
        ref={form.errorFocus.target('adult')}
        onPress={() => form.setAdultConfirmed(!checked)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        aria-checked={checked}
        accessibilityLabel={t('profile.adultConfirm', { age: MIN_AGE })}
        style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 48, paddingVertical: spacing.xs }}
      >
        <Ionicons name={checked ? 'checkbox' : 'square-outline'} size={24} color={error ? c.danger : c.primary} />
        <Text style={{ color: c.text, fontSize: font.body, flex: 1 }}>{t('profile.adultConfirm', { age: MIN_AGE })}</Text>
      </Pressable>
      {error && (
        <Text style={{ color: c.danger, fontSize: font.small }} accessibilityLiveRegion="polite">
          {t('profile.adultRequired', { age: MIN_AGE })}
        </Text>
      )}
    </View>
  );
}

/** Explains, instead of saving, when the goals calculated from the profile fall outside the app's limits. */
export function GoalsProblemNote({ form }: { form: ProfileFormState }) {
  const { t } = useTranslation();
  const c = useColors();
  if (!form.goalsProblem) return null;
  return (
    <Text ref={form.errorFocus.target('goalsProblem')} style={{ color: c.danger, fontSize: font.body }} accessibilityLiveRegion="polite">
      {t('profile.goalsOutOfRange')}
    </Text>
  );
}

export function ActivityFields({ form }: { form: ProfileFormState }) {
  const { t } = useTranslation();
  return (
    <View style={{ gap: spacing.md }}>
      <Small>{t('profile.activityHint')}</Small>
      {ACTIVITIES.map((a) => (
        <OptionCard
          key={a}
          title={t(`profile.activity.${a}`)}
          subtitle={t(`profile.activityDesc.${a}`)}
          selected={form.values.activity === a}
          onPress={() => form.set('activity', a)}
        />
      ))}
    </View>
  );
}

/** How the calories are split: high protein (default) or balanced. */
export function MacroStyleFields({ form }: { form: ProfileFormState }) {
  const { t } = useTranslation();
  return (
    <View style={{ gap: spacing.md }}>
      {MACRO_STYLES.map((style) => (
        <OptionCard
          key={style}
          title={t(`profile.macroStyle.${style}`)}
          subtitle={t(`profile.macroStyleDesc.${style}`)}
          selected={form.values.macroStyle === style}
          onPress={() => form.set('macroStyle', style)}
        />
      ))}
      {form.values.macroStyle === 'high_protein' && <Small>{t('profile.highProteinNote')}</Small>}
    </View>
  );
}

export function GoalFields({ form }: { form: ProfileFormState }) {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const { values } = form;
  const rateLabel = (kg: number) => {
    const amount = values.units === 'imperial' ? `${formatNumber(kgToLb(kg), locale, 1)} lb` : `${formatNumber(kg, locale, 2)} kg`;
    return t('common.perWeek', { amount });
  };
  return (
    <View ref={form.errorFocus.target('goal')} style={{ gap: spacing.md }}>
      {GOALS.map((g) => (
        <OptionCard
          key={g}
          title={t(`profile.goal.${g}`)}
          icon={GOAL_ICONS[g]}
          image={GOAL_OBJECTS[g]}
          selected={values.goal === g}
          disabled={g === 'lose' && form.underweight}
          onPress={() => form.set('goal', g)}
        />
      ))}
      {form.underweight && (
        <Text style={{ color: form.lossBlocked ? c.danger : c.textMuted, fontSize: font.body }} accessibilityLiveRegion="polite">
          {t('profile.underweightLose')}
        </Text>
      )}
      {values.goal !== 'maintain' && !form.lossBlocked && (
        <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
          <SubHeading>{t('profile.rateTitle')}</SubHeading>
          {(['slow', 'recommended', 'fast'] as const).map((key, i) => (
            <OptionCard
              key={key}
              title={t(`profile.rate.${key}`)}
              subtitle={rateLabel(RATES[values.goal as 'lose' | 'gain'][i])}
              selected={values.rateIndex === i}
              onPress={() => form.set('rateIndex', i)}
            />
          ))}
        </View>
      )}
    </View>
  );
}
