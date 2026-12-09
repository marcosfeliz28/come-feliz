import { Redirect, router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { EdButton } from '../components/editorial';
import { EdSubScreen } from '../components/edSubScreen';
import { useAdvanced } from '../store/app';

export default function WorkoutTools() {
  const { t } = useTranslation();
  const advanced = useAdvanced();
  const prefix = 'areas.training.tools.';
  if (!advanced) return <Redirect href="/training" />;
  return (
    <EdSubScreen fallback="/training" title={t(prefix + 'title')} subtitle={t(prefix + 'subtitle')} gap={12}>
      <EdButton tone="peach" icon="git-compare-outline" title={t(prefix + 'compare')} onPress={() => router.push('/records-compare')} />
      <EdButton tone="outline" icon="trophy-outline" title={t(prefix + 'records')} onPress={() => router.push('/records')} />
      {/* QA encargo 51: «Ver progreso» opened the general Progreso (weight), not the sets this screen is about; the sets'
          progress is «Ver historial», so the button is gone. */}
    </EdSubScreen>
  );
}
