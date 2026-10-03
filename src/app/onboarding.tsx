import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Text } from '../components/typography';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActivityFields, AboutYouFields, GoalFields, GoalsProblemNote, MacroStyleFields, useProfileForm } from '../components/ProfileForm';
import { Body, Button, Card, OptionCard, Small, Title } from '../components/ui';
import { BRAND, FEATURES } from '../config';
import { setWeight } from '../db/repo';
import { currentLocale } from '../i18n';
import { todayKey } from '../lib/dates';
import { formatNumber } from '../lib/format';
import { calculateGoals, MAX_PROTEIN_G, macroPercents, proteinCap } from '../lib/nutrition';
import type { StartTab } from '../lib/plans';
import type { AppMode } from '../lib/types';
import { useApp } from '../store/app';
import { font, spacing, useColors } from '../theme';

const STEPS = 5;

export default function OnboardingScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const locale = currentLocale();
  const saveProfile = useApp((s) => s.saveProfile);
  const setMode = useApp((s) => s.setMode);
  const setStartTab = useApp((s) => s.setStartTab);
  // The two paths of the first screen (proposal v2, section 1): only where the plans preview is on.
  const [path, setPath] = useState<StartTab | null>(FEATURES.plansPreview ? null : 'today');
  const [pathError, setPathError] = useState(false);
  const [mode, chooseMode] = useState<AppMode>('simple');
  const form = useProfileForm();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  const profile = form.toProfile();
  const goals = profile && !form.goalsProblem ? calculateGoals(profile) : null;
  const percents = goals ? macroPercents(goals) : null;

  const next = () => {
    if (step === 0 && !path) {
      setPathError(true);
      return;
    }
    if (step === 1 && !form.aboutValid) {
      form.setShowErrors(true);
      return;
    }
    if (step === 3 && form.goalsProblem) return;
    setStep((s) => Math.min(s + 1, STEPS - 1));
  };

  const finish = async () => {
    if (!profile || form.goalsProblem) return;
    setSaving(true);
    try {
      await setWeight(todayKey(), profile.weightKg);
      await setMode(mode);
      await setStartTab(path ?? 'today');
      // Saving the profile switches the navigator to the main tabs.
      await saveProfile(profile);
    } finally {
      setSaving(false);
    }
  };

  const f = (n: number) => formatNumber(n, locale);

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.xl, gap: spacing.xl, flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        {step > 0 && <Small>{t('onboarding.step', { current: step, total: STEPS - 1 })}</Small>}

        {step === 0 && (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.xl }}>
            <View style={{ backgroundColor: c.primarySoft, borderRadius: 999, padding: spacing.xl }}>
              <Ionicons name="happy" size={72} color={c.primary} />
            </View>
            <Title style={{ textAlign: 'center', fontSize: font.hero - 4 }}>{t('onboarding.welcomeTitle')}</Title>
            <Body center muted>
              {t('onboarding.welcomeBody')}
            </Body>
            <Small>{t('onboarding.byCoach', { coach: BRAND.coachName })}</Small>
            {FEATURES.plansPreview && (
              <View style={{ alignSelf: 'stretch', gap: spacing.md }}>
                <Title style={{ fontSize: font.large }}>{t('onboarding.pathTitle')}</Title>
                <OptionCard
                  icon="barbell-outline"
                  title={t('onboarding.pathPlans', { coach: BRAND.coachName.split(' ')[0] })}
                  subtitle={t('onboarding.pathPlansHint')}
                  selected={path === 'plans'}
                  onPress={() => {
                    setPath('plans');
                    setPathError(false);
                  }}
                />
                <OptionCard
                  icon="restaurant-outline"
                  title={t('onboarding.pathCounter')}
                  subtitle={t('onboarding.pathCounterHint')}
                  selected={path === 'today'}
                  onPress={() => {
                    setPath('today');
                    setPathError(false);
                  }}
                />
                <Small>{t(pathError ? 'onboarding.pathRequired' : 'onboarding.pathChange')}</Small>
              </View>
            )}
          </View>
        )}

        {step === 1 && (
          <>
            <Title>{t('onboarding.aboutYou')}</Title>
            <AboutYouFields form={form} />
          </>
        )}

        {step === 2 && (
          <>
            <Title>{t('profile.activityTitle')}</Title>
            <ActivityFields form={form} />
          </>
        )}

        {step === 3 && (
          <>
            <Title>{t('profile.goalTitle')}</Title>
            <GoalFields form={form} />
            <GoalsProblemNote form={form} />
          </>
        )}

        {step === 4 && goals && (
          <>
            <Title>{t('onboarding.resultTitle')}</Title>
            <Card style={{ alignItems: 'center', gap: spacing.sm }}>
              <Text style={{ color: c.primary, fontSize: 48, fontWeight: '700' }}>{f(goals.kcal)}</Text>
              <Text style={{ color: c.textMuted, fontSize: font.body }}>{t('onboarding.perDay')}</Text>
              <View style={{ flexDirection: 'row', gap: spacing.lg, marginTop: spacing.md }}>
                <Goal label={t('macros.protein')} value={`${f(goals.protein)} g`} share={percents?.protein} color={c.protein} />
                <Goal label={t('macros.carbs')} value={`${f(goals.carbs)} g`} share={percents?.carbs} color={c.carbs} />
                <Goal label={t('macros.fat')} value={`${f(goals.fat)} g`} share={percents?.fat} color={c.fat} />
                <Goal label={t('macros.water')} value={`${formatNumber(goals.waterMl / 1000, locale, 1)} L`} color={c.water} />
              </View>
            </Card>
            {profile && percents && proteinCap(profile) === 'per_kg' && <Small>{t('onboarding.proteinCeiling', percents)}</Small>}
            {profile && percents && proteinCap(profile) === 'app_max' && (
              <Small>{t('onboarding.proteinAppMax', { ...percents, grams: MAX_PROTEIN_G })}</Small>
            )}
            <Body muted>{t('onboarding.resultBody')}</Body>
            <Title style={{ fontSize: font.large }}>{t('profile.macroTitle')}</Title>
            <MacroStyleFields form={form} />
            <Title style={{ fontSize: font.large }}>{t('onboarding.modeTitle')}</Title>
            <OptionCard
              icon="leaf-outline"
              title={t('settings.modeSimple')}
              subtitle={t('settings.modeSimpleHint')}
              selected={mode === 'simple'}
              onPress={() => chooseMode('simple')}
            />
            <OptionCard
              icon="options-outline"
              title={t('settings.modeAdvanced')}
              subtitle={t('settings.modeAdvancedHint')}
              selected={mode === 'advanced'}
              onPress={() => chooseMode('advanced')}
            />
            <Small>{t('onboarding.modeHint')}</Small>
            <Small>{t('onboarding.disclaimer')}</Small>
          </>
        )}

        <View style={{ gap: spacing.md, marginTop: 'auto' }}>
          {step < STEPS - 1 ? (
            <Button title={step === 0 ? t('onboarding.start') : t('common.next')} onPress={next} icon={step === 0 ? undefined : 'arrow-forward'} />
          ) : (
            <Button title={t('onboarding.finish')} onPress={finish} loading={saving} icon="checkmark" />
          )}
          {step > 0 && <Button title={t('common.back')} variant="ghost" onPress={() => setStep((s) => s - 1)} />}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Goal({ label, value, color, share }: { label: string; value: string; color: string; share?: number }) {
  const c = useColors();
  return (
    <View style={{ alignItems: 'center', gap: 4 }}>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
      <Text style={{ color: c.text, fontWeight: '700' }}>{value}</Text>
      {share !== undefined && <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '600' }}>{`${share} %`}</Text>}
      <Text style={{ color: c.textMuted, fontSize: font.small }}>{label}</Text>
    </View>
  );
}
