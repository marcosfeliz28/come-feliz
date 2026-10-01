import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ActivityFields, AboutYouFields, GoalFields, GoalsProblemNote, MacroStyleFields, useProfileForm } from '../components/ProfileForm';
import { Button, Card, Screen, SectionTitle, Small } from '../components/ui';
import { useApp } from '../store/app';
import { spacing } from '../theme';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const profile = useApp((s) => s.profile);
  const goals = useApp((s) => s.goals);
  const saveProfile = useApp((s) => s.saveProfile);
  const form = useProfileForm(profile);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const next = form.toProfile();
    if (!next) {
      form.setShowErrors(true);
      return;
    }
    if (form.goalsProblem) return;
    setSaving(true);
    try {
      await saveProfile(next);
      router.back();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <Card style={{ gap: spacing.md }}>
        <AboutYouFields form={form} />
      </Card>
      <SectionTitle>{t('profile.activityTitle')}</SectionTitle>
      <ActivityFields form={form} />
      <SectionTitle>{t('profile.goalTitle')}</SectionTitle>
      <GoalFields form={form} />
      <GoalsProblemNote form={form} />
      <SectionTitle>{t('profile.macroTitle')}</SectionTitle>
      <MacroStyleFields form={form} />
      {goals?.custom && <Small>{t('settings.goalsHint')}</Small>}
      <Button title={t('common.save')} icon="checkmark" onPress={save} loading={saving} />
    </Screen>
  );
}
