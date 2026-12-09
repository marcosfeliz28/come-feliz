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
      {/* QA encargo 51: «Ver progreso» opened the general Progreso (weight), not the sets this screen is about; the sets'
          progress is «Ver historial» above, so the button is gone. */}
    </Screen>
  );
}
