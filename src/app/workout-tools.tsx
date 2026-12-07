import { Redirect, router, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Button, PageHeader, Screen } from '../components/ui';
import { useAdvanced } from '../store/app';

export default function WorkoutTools() {
  const { t } = useTranslation();
  const advanced = useAdvanced();
  const prefix = 'areas.training.tools.';
  if (!advanced) return <Redirect href="/training" />;
  return (
    <Screen>
      <Stack.Screen options={{ title: '' }} />
      <PageHeader title={t(prefix + 'title')} subtitle={t(prefix + 'subtitle')} />
      <Button title={t(prefix + 'compare')} onPress={() => router.push('/records-compare')} />
      <Button title={t(prefix + 'records')} variant="secondary" onPress={() => router.push('/records')} />
      <Button title={t(prefix + 'progress')} variant="secondary" onPress={() => router.navigate('/progress')} />
    </Screen>
  );
}
