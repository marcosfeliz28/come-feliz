import { useState } from 'react';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, useWindowDimensions, View } from 'react-native';
import { Text } from '../components/typography';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { KeyboardRevealScrollView } from '../components/keyboardReveal';
import { LogoCEntrance } from '../components/LogoCEntrance';
import { PAQUETE_OBJECTS } from '../components/paqueteUnico';
import { TopInsetCover } from '../components/TopInsetCover';
import { useUnsavedChangesGuard } from '../components/useUnsavedChangesGuard';
import { ActivityFields, AboutYouFields, GoalFields, GoalsProblemNote, MacroStyleFields, revealProfileErrors, useProfileForm } from '../components/ProfileForm';
import { Body, Button, Card, IconButton, OptionCard, SectionTitle, Small, Title } from '../components/ui';
import { BRAND } from '../config';
import { setWeight } from '../db/repo';
import { currentLocale } from '../i18n';
import { todayKey } from '../lib/dates';
import { formatNumber, formatPercent, formatTime } from '../lib/format';
import { GoalNotes } from '../components/GoalNotes';
import { goalNotes } from '../lib/goalNotes';
import { calculateGoals, macroPercents } from '../lib/nutrition';
import { backOrHome, sanitizeReturnTo } from '../lib/navigation';
import { applyReminders, ensurePermission, reminderTexts } from '../lib/notifications';
import { formSnapshot, isFormDirty, onboardingDraft } from '../lib/unsavedChanges';
import type { AppMode } from '../lib/types';
import { useApp, type ReminderSettings } from '../store/app';
import { font, isWide, spacing, titleType, type, typeSize, useColors } from '../theme';

/** L3-17: the last step offers meal reminders (never on the web, which has no notifications). */
const REMINDER_STEP = 5;
const STEPS = Platform.OS === 'web' ? 5 : 6;
const MEALS = ['breakfast', 'lunch', 'dinner'] as const;
type Meal = (typeof MEALS)[number];
const DAY_MINUTES = 24 * 60;

export default function OnboardingScreen() {
  const { t } = useTranslation();
  const c = useColors();
  // The question of a step with choices (owner, 8 Dec 2026): bold and in the heading color, apart from the options under it.
  const questionTitle = { color: c.heading, fontWeight: '700' } as const;
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const locale = currentLocale();
  const params = useLocalSearchParams<{ returnTo?: string | string[] }>();
  const returnTo = sanitizeReturnTo(params.returnTo);
  const existingProfile = useApp((s) => s.profile);
  const saveProfile = useApp((s) => s.saveProfile);
  const setMode = useApp((s) => s.setMode);
  const setStartTab = useApp((s) => s.setStartTab);
  const reminders = useApp((s) => s.reminders);
  const setReminders = useApp((s) => s.setReminders);
  // L3-17: three suggested times (the app's defaults), each one can be moved before turning them on.
  const [times, setTimes] = useState<Record<Meal, number>>(() => ({
    breakfast: reminders.breakfast.hour * 60 + reminders.breakfast.minute,
    lunch: reminders.lunch.hour * 60 + reminders.lunch.minute,
    dinner: reminders.dinner.hour * 60 + reminders.dinner.minute,
  }));
  const shift = (meal: Meal, delta: number) => setTimes((tm) => ({ ...tm, [meal]: (tm[meal] + delta + DAY_MINUTES) % DAY_MINUTES }));
  const [mode, chooseMode] = useState<AppMode>('simple');
  const form = useProfileForm();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  // QA encargo 51, punto 3: Atrás (or the header, or «Volver») with something typed or chosen asks before the welcome closes.
  const [baseline] = useState(() => formSnapshot(onboardingDraft(form.values, form.adultConfirmed)));
  const { allowLeave, blockLeave } = useUnsavedChangesGuard(isFormDirty(baseline, onboardingDraft(form.values, form.adultConfirmed)));

  const profile = form.toProfile();
  const goals = profile && !form.goalsProblem ? calculateGoals(profile) : null;
  const percents = goals ? macroPercents(goals) : null;

  const next = () => {
    // QA encargo 51: the first reason is brought into view and said, instead of a «Siguiente» that seems dead.
    if (step === 1 && !form.aboutValid) {
      if (!revealProfileErrors(form, t, true)) form.setShowErrors(true);
      return;
    }
    if (step === 3 && (form.goalsProblem || form.lossBlocked)) {
      revealProfileErrors(form, t);
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS - 1));
  };

  /**
   * L3-17: «Activar recordatorios». The permission is asked only here, after the tap. The choice is saved even if the phone
   * says no (Recordatorios then explains how to allow them); whatever happens, the welcome ends.
   */
  const finishWithReminders = async () => {
    if (!profile || form.goalsProblem || form.lossBlocked || saving) return;
    setSaving(true);
    try {
      const at = (meal: Meal) => ({ enabled: true, hour: Math.floor(times[meal] / 60), minute: times[meal] % 60 });
      const next: ReminderSettings = { ...reminders, breakfast: at('breakfast'), lunch: at('lunch'), dinner: at('dinner') };
      await setReminders(next);
      if (await ensurePermission().catch(() => false)) await applyReminders(next, reminderTexts(t)).catch(() => undefined);
    } catch {
      // A reminder that could not be set never stops the welcome.
    }
    await finish(true);
  };

  /**
   * «Ahora no» (QA 61, B-0): the times the person set here are kept (QA saw them lost), but nothing is switched on and no
   * permission is asked: each reminder keeps its own on/off state, so no notification is ever scheduled by a «no».
   */
  const finishWithoutReminders = async () => {
    if (!profile || form.goalsProblem || form.lossBlocked || saving) return;
    const keep = (meal: Meal) => ({ ...reminders[meal], hour: Math.floor(times[meal] / 60), minute: times[meal] % 60 });
    const changed = (['breakfast', 'lunch', 'dinner'] as Meal[]).some((m) => keep(m).hour !== reminders[m].hour || keep(m).minute !== reminders[m].minute);
    if (changed) {
      try {
        await setReminders({ ...reminders, breakfast: keep('breakfast'), lunch: keep('lunch'), dinner: keep('dinner') });
      } catch {
        // The times are a convenience: a failed save never stops the welcome.
      }
    }
    await finish();
  };

  const finish = async (already = false) => {
    if (!profile || form.goalsProblem || form.lossBlocked || (saving && !already)) return;
    setSaving(true);
    try {
      await setWeight(todayKey(), profile.weightKg);
      await setMode(mode);
      // Keep the legacy preference for backup compatibility; Inicio no longer auto-redirects.
      await setStartTab(returnTo === '/plans' ? 'plans' : 'today');
      // Saving the profile already leaves (this screen then redirects): no question from here on.
      allowLeave();
      await saveProfile(profile);
      router.replace(returnTo);
    } catch (error) {
      blockLeave();
      throw error;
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
      {/* Android draws edge to edge, so the window is not resized for the keyboard: the focused field is scrolled above it. */}
      <KeyboardRevealScrollView
        scrollRef={form.errorFocus.scrollRef}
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
            <Title style={questionTitle}>{t('onboarding.aboutYou')}</Title>
            <AboutYouFields form={form} />
          </>
        )}

        {step === 2 && (
          <>
            <Title style={questionTitle}>{t('profile.activityTitle')}</Title>
            <ActivityFields form={form} />
          </>
        )}

        {step === 3 && (
          <>
            <Title style={questionTitle}>{t('profile.goalTitle')}</Title>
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
            <SectionTitle>{t('profile.macroTitle')}</SectionTitle>
            <MacroStyleFields form={form} />
            <SectionTitle>{t('onboarding.modeTitle')}</SectionTitle>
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

        {step === REMINDER_STEP && (
          <>
            <Title>{t('onboarding.remindersTitle')}</Title>
            <Body muted>{t('onboarding.remindersBody')}</Body>
            <Card style={{ gap: spacing.sm }}>
              {MEALS.map((meal) => {
                const name = t(`meals.${meal}`);
                return (
                  <View key={meal} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                    <Text style={{ flex: 1, color: c.text, ...type.bodyStrong }}>{name}</Text>
                    <IconButton icon="remove-circle-outline" label={t('reminders.earlier', { meal: name })} onPress={() => shift(meal, -15)} />
                    <Text accessibilityLiveRegion="polite" style={{ color: c.text, ...type.subtitle, minWidth: 64, textAlign: 'center' }}>
                      {formatTime(Math.floor(times[meal] / 60), times[meal] % 60)}
                    </Text>
                    <IconButton icon="add-circle-outline" label={t('reminders.later', { meal: name })} onPress={() => shift(meal, 15)} />
                  </View>
                );
              })}
            </Card>
            <Small>{t('onboarding.remindersHint')}</Small>
          </>
        )}

        <View style={{ gap: spacing.md, marginTop: 'auto' }}>
          {step < STEPS - 1 ? (
            <Button title={step === 0 ? t('onboarding.start') : t('common.next')} onPress={next} icon={step === 0 ? undefined : 'arrow-forward'} />
          ) : step === REMINDER_STEP ? (
            <>
              <Button title={t('onboarding.remindersOn')} onPress={() => void finishWithReminders()} loading={saving} icon="notifications-outline" />
              {/* «Ahora no» ends the welcome without asking for anything. */}
              <Button title={t('onboarding.remindersLater')} variant="secondary" onPress={() => void finishWithoutReminders()} disabled={saving} />
            </>
          ) : (
            <Button title={t('onboarding.finish')} onPress={() => void finish()} loading={saving} icon="checkmark" />
          )}
          {/* The welcome also has a way out (Dot's web review, 6 Dec 2026): where the person came from, or Inicio. */}
          <Button
            title={step > 0 ? t('common.back') : t('onboarding.welcomeBack')}
            variant="ghost"
            onPress={() => (step > 0 ? setStep((s) => s - 1) : backOrHome(router))}
          />
        </View>
      </KeyboardRevealScrollView>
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
