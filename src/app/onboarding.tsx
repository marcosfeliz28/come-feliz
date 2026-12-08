import { useState } from 'react';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, useWindowDimensions, View } from 'react-native';
import { Text } from '../components/typography';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LogoCEntrance } from '../components/LogoCEntrance';
import { PAQUETE_OBJECTS } from '../components/paqueteUnico';
import { TopInsetCover } from '../components/TopInsetCover';
import { ActivityFields, AboutYouFields, GoalFields, GoalsProblemNote, MacroStyleFields, useProfileForm } from '../components/ProfileForm';
import { Body, Button, Card, OptionCard, Small, Title } from '../components/ui';
import { BRAND } from '../config';
import { setWeight } from '../db/repo';
import { currentLocale } from '../i18n';
import { todayKey } from '../lib/dates';
import { formatNumber, formatPercent } from '../lib/format';
import { GoalNotes } from '../components/GoalNotes';
import { goalNotes } from '../lib/goalNotes';
import { calculateGoals, macroPercents } from '../lib/nutrition';
import { backOrHome, sanitizeReturnTo } from '../lib/navigation';
import type { AppMode } from '../lib/types';
import { useApp } from '../store/app';
import { font, isWide, spacing, titleType, typeSize, useColors } from '../theme';

const STEPS = 5;

export default function OnboardingScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const locale = currentLocale();
  const params = useLocalSearchParams<{ returnTo?: string | string[] }>();
  const returnTo = sanitizeReturnTo(params.returnTo);
  const existingProfile = useApp((s) => s.profile);
  const saveProfile = useApp((s) => s.saveProfile);
  const setMode = useApp((s) => s.setMode);
  const setStartTab = useApp((s) => s.setStartTab);
  const [mode, chooseMode] = useState<AppMode>('simple');
  const form = useProfileForm();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  const profile = form.toProfile();
  const goals = profile && !form.goalsProblem ? calculateGoals(profile) : null;
  const percents = goals ? macroPercents(goals) : null;

  const next = () => {
    if (step === 1 && !form.aboutValid) {
      form.setShowErrors(true);
      return;
    }
    if (step === 3 && (form.goalsProblem || form.lossBlocked)) return;
    setStep((s) => Math.min(s + 1, STEPS - 1));
  };

  const finish = async () => {
    if (!profile || form.goalsProblem || form.lossBlocked) return;
    setSaving(true);
    try {
      await setWeight(todayKey(), profile.weightKg);
      await setMode(mode);
      // Keep the legacy preference for backup compatibility; Inicio no longer auto-redirects.
      await setStartTab(returnTo === '/plans' ? 'plans' : 'today');
      await saveProfile(profile);
      router.replace(returnTo);
    } finally {
      setSaving(false);
    }
  };

  const f = (n: number) => formatNumber(n, locale);

  // Existing people never see setup again, including through an old /onboarding deep link.
  if (existingProfile) return <Redirect href={returnTo} />;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TopInsetCover color={c.background} />
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.xl, gap: spacing.xl, flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        {step > 0 && <Small>{t('onboarding.step', { current: step, total: STEPS - 1 })}</Small>}

        {step === 0 && (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.xl }}>
            <LogoCEntrance size={160} />
            <Title style={{ textAlign: 'center', fontSize: typeSize('h2') }}>{t('onboarding.welcomeTitle')}</Title>
            <Body center muted>
              {t('onboarding.welcomeBody')}
            </Body>
            <Small>{t('onboarding.byCoach', { coach: BRAND.coachName })}</Small>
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
              <Text style={{ color: c.primary, ...titleType('display', isWide(width)) }}>{f(goals.kcal)}</Text>
              <Text style={{ color: c.textMuted, fontSize: font.body }}>{t('onboarding.perDay')}</Text>
              <View style={{ flexDirection: 'row', gap: spacing.lg, marginTop: spacing.md }}>
                <Goal label={t('macros.protein')} value={`${f(goals.protein)} g`} share={percents?.protein} color={c.protein} />
                <Goal label={t('macros.carbs')} value={`${f(goals.carbs)} g`} share={percents?.carbs} color={c.carbs} />
                <Goal label={t('macros.fat')} value={`${f(goals.fat)} g`} share={percents?.fat} color={c.fat} />
                <Goal label={t('macros.water')} value={`${formatNumber(goals.waterMl / 1000, locale, 1)} L`} color={c.water} />
              </View>
            </Card>
            {/* Minimum, real pace, protein ceiling and pregnancy notes (points 67, 68, 72): the same as Simple and the profile. */}
            {profile && <GoalNotes notes={goalNotes(profile)} units={profile.units} />}
            <Body muted>{t('onboarding.resultBody')}</Body>
            <Title style={{ fontSize: font.large }}>{t('profile.macroTitle')}</Title>
            <MacroStyleFields form={form} />
            <Title style={{ fontSize: font.large }}>{t('onboarding.modeTitle')}</Title>
            <OptionCard
              icon="leaf-outline"
              image={PAQUETE_OBJECTS.modoSencillo.row}
              title={t('settings.modeSimple')}
              subtitle={t('settings.modeSimpleHint')}
              selected={mode === 'simple'}
              onPress={() => chooseMode('simple')}
            />
            <OptionCard
              icon="options-outline"
              image={PAQUETE_OBJECTS.modoAvanzado.row}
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
          {/* The welcome also has a way out (Dot's web review, 6 Dec 2026): where the person came from, or Inicio. */}
          <Button
            title={step > 0 ? t('common.back') : t('onboarding.welcomeBack')}
            variant="ghost"
            onPress={() => (step > 0 ? setStep((s) => s - 1) : backOrHome(router))}
          />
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
      <Text style={{ color: c.text, fontWeight: '600' }}>{value}</Text>
      {share !== undefined && <Text style={{ color: c.textMuted, fontSize: font.small, fontWeight: '600' }}>{formatPercent(share, currentLocale())}</Text>}
      <Text style={{ color: c.textMuted, fontSize: font.meta }}>{label}</Text>
    </View>
  );
}
