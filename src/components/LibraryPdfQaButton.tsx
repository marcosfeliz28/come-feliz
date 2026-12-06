import { applicationId } from 'expo-application';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Platform } from 'react-native';

import { createLibraryPdfQaController, libraryPdfQaEnabled } from '../lib/libraryPdfQa';
import { Button } from './ui';

/** Integration slot for Biblioteca/diagnostics; never adds a public route. */
export function LibraryPdfQaButton() {
  const { t } = useTranslation();
  const controller = useRef<ReturnType<typeof createLibraryPdfQaController> | null>(null);
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  if (!libraryPdfQaEnabled(Platform.OS, applicationId)) return null;
  const open = async () => {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    try {
      if (!controller.current) {
        const { androidLibraryPdfPort } = await import('../lib/libraryPdfIntent');
        controller.current = createLibraryPdfQaController(androidLibraryPdfPort);
      }
      const result = await controller.current.open(Platform.OS, applicationId);
      if (result.status === 'unavailable') Alert.alert(t('diagnostics.pdfQaUnavailable'));
      else if (result.status === 'not_allowed') Alert.alert(t('diagnostics.pdfQaNotAllowed'));
    } catch {
      Alert.alert(t('diagnostics.pdfQaFailed'));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };
  return (
    <Button
      title={t('diagnostics.pdfQaOpen')}
      icon="document-text-outline"
      variant="secondary"
      loading={busy}
      onPress={() => { void open(); }}
    />
  );
}
