import { applicationId } from 'expo-application';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Platform } from 'react-native';

import type { LibraryPdfPort } from '../lib/libraryPdf';
import { createLibraryPdfQaController, libraryPdfQaEnabled } from '../lib/libraryPdfQa';
import { Button } from './ui';

const loadAndroidPort = async (): Promise<LibraryPdfPort> => (await import('../lib/libraryPdfIntent')).androidLibraryPdfPort;

/** Integration slot for Biblioteca/diagnostics; never adds a public route. `loadPort` is for tests only. */
export function LibraryPdfQaButton({ loadPort = loadAndroidPort }: { loadPort?: () => Promise<LibraryPdfPort> } = {}) {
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
        controller.current = createLibraryPdfQaController(await loadPort());
      }
      const result = await controller.current.open(Platform.OS, applicationId);
      if (result.status === 'unavailable') Alert.alert(t('diagnostics.pdfQaUnavailable'));
      else if (result.status === 'not_allowed') Alert.alert(t('diagnostics.pdfQaNotAllowed'));
      else if (result.status === 'viewer_busy') Alert.alert(t('diagnostics.pdfQaViewerOpen'));
      // 'returned' (also when the viewer's result is unknown: foreground return or timeout): just re-enable.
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
