import * as WebBrowser from 'expo-web-browser';
import { Alert, Linking } from 'react-native';

import { BRAND, LEGAL_URLS } from '../config';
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

/**
 * Opens an email to Marcos (BRAND.contactEmail) with this subject and body, for the person to read and send themselves; with
 * no mail app (or no address), the server's support page instead, like the «Report this ad» link (src/components/AdBanner.tsx).
 */
export async function mailMarcosOrSupport(locale: string, subject: string, body: string): Promise<void> {
  const email = BRAND.contactEmail;
  if (email) {
    try {
      await Linking.openURL(`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
      return;
    } catch {
      // No mail app: the support page instead.
    }
  }
  await openPage(LEGAL_URLS.support(locale));
}
