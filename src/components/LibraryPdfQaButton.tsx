import { applicationId } from 'expo-application';
import { useRef, useState } from 'react';
import { Alert, Platform, Pressable, Text } from 'react-native';

import { type LibraryPdfLocale } from '../lib/libraryPdf';
import { createLibraryPdfQaController, libraryPdfQaEnabled } from '../lib/libraryPdfQa';

/** Integration slot for Biblioteca/diagnostics; never adds a public route. */
export function LibraryPdfQaButton({ locale }: { locale: LibraryPdfLocale }) {
  const controller = useRef<ReturnType<typeof createLibraryPdfQaController> | null>(null);
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  if (!libraryPdfQaEnabled(Platform.OS, applicationId)) return null;
  const label = locale === 'en' ? 'Open test PDF (QA)' : 'Abrir PDF de prueba (QA)';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: busy, busy }}
      disabled={busy}
      style={{ minHeight: 48, padding: 12 }}
      onPress={async () => {
        if (pending.current) return;
        pending.current = true;
        setBusy(true);
        try {
          if (!controller.current) {
            const { androidLibraryPdfPort } = await import('../lib/libraryPdfIntent');
            controller.current = createLibraryPdfQaController(androidLibraryPdfPort);
          }
          const result = await controller.current.open(Platform.OS, applicationId, locale);
          if (result.status === 'unavailable' || result.status === 'not_allowed') Alert.alert(result.message);
        } catch {
          Alert.alert(locale === 'en' ? 'The test PDF could not be opened.' : 'No se pudo abrir el PDF de prueba.');
        } finally {
          pending.current = false;
          setBusy(false);
        }
      }}
    >
      <Text>{label}</Text>
    </Pressable>
  );
}