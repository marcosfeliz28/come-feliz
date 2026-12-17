import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { GoalNotes } from '../components/GoalNotes';
import { ActivityFields, AboutYouFields, GoalFields, GoalsProblemNote, MacroStyleFields, revealProfileErrors, useProfileForm } from '../components/ProfileForm';
import { EdPanel, EdSubScreen } from '../components/edSubScreen';
import { Button, SectionTitle, Small } from '../components/ui';
import { goalNotes } from '../lib/goalNotes';
import { useApp } from '../store/app';
import { spacing } from '../theme';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const profile = useApp((s) => s.profile);
  const goals = useApp((s) => s.goals);
  const overlay = useApp((s) => s.macroOverlay);
  const saveProfile = useApp((s) => s.saveProfile);
  const form = useProfileForm(profile);
  const [saving, setSaving] = useState(false);
  const candidate = form.toProfile();

  const save = async () => {
    const next = form.toProfile();
    // QA encargo 51: the reason was out of view and «Guardar» seemed dead. The first one is brought into view and said.
    if (revealProfileErrors(form, t) || !next) return;
    setSaving(true);
    try {
      await saveProfile(next);
      router.back();
    } finally {
      setSaving(false);
    }
  };

  return (
    <EdSubScreen fallback="/settings" title={t('settings.profile')} scrollRef={form.errorFocus.scrollRef}>
      <EdPanel style={{ gap: spacing.md }}>
        <AboutYouFields form={form} />
      </EdPanel>
      <SectionTitle>{t('profile.activityTitle')}</SectionTitle>
      <ActivityFields form={form} />
      <SectionTitle>{t('profile.goalTitle')}</SectionTitle>
      <GoalFields form={form} />
      <GoalsProblemNote form={form} />
      {/* What the calculation does with this profile (minimum, real pace, ceiling) and the pregnancy note (points 67, 68). */}
      {candidate && !form.lossBlocked && <GoalNotes notes={goalNotes(candidate, undefined, { calculated: !goals?.custom })} units={candidate.units} />}
      <SectionTitle>{t('profile.macroTitle')}</SectionTitle>
      {overlay ? <Small>{t('settings.planMacros')}</Small> : <MacroStyleFields form={form} />}
      {!overlay && goals?.custom && <Small>{t('settings.goalsHint')}</Small>}
      <Button title={t('common.save')} icon="checkmark" onPress={save} loading={saving} />
    </EdSubScreen>
  );
}
