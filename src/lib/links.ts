import * as WebBrowser from 'expo-web-browser';
import { Alert } from 'react-native';

import i18n from '../i18n';

/**
 * Opens a page in the in-app browser. If it can't (this build has no server address, so the link
 * isn't a web address, or the browser fails to open), it says so instead of doing nothing.
 */
export async function openPage(url: string): Promise<void> {
  if (!/^https?:\/\/[^/]/.test(url)) {
    Alert.alert(i18n.t('common.linkFailed'));
    return;
  }
  try {
    await WebBrowser.openBrowserAsync(url);
  } catch {
    Alert.alert(i18n.t('common.linkFailed'));
  }
}
