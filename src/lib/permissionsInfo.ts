import { router } from 'expo-router';
import { Alert, Linking, Platform } from 'react-native';

type Translate = (key: string) => string;

/**
 * Ajustes › «Permisos» (QA encargo 51: it opened «Qué sale de tu teléfono», the same page as the Legal row, with no
 * permission in it). The app asks for each permission only when it is used, and the phone's own settings are where they are
 * seen and changed: the row says which ones and why, and opens those settings. On the web (no phone permissions, no
 * Alert) it keeps opening the privacy page.
 */
export function showPermissionsInfo(t: Translate) {
  if (Platform.OS === 'web') {
    router.push('/privacy-info');
    return;
  }
  Alert.alert(t('editorial.settingsPermissions'), t('editorial.permissionsBody'), [
    { text: t('common.close'), style: 'cancel' },
    { text: t('settings.privacyInfo'), onPress: () => router.push('/privacy-info') },
    { text: t('editorial.permissionsOpen'), onPress: () => void Linking.openSettings().catch(() => undefined) },
  ], { cancelable: true });
}
