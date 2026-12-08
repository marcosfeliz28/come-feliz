import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Platform, Pressable, View } from 'react-native';

import { BRAND, LEGAL_URLS } from '../config';
import { currentLocale } from '../i18n';
import { adsState, bannerUnitId, loadAdsModule, onAdsChange } from '../lib/ads';
import { openPage } from '../lib/links';
import { useAccess } from '../store/access';
import { spacing, type, useColors } from '../theme';
import { Text } from './typography';

/**
 * Apple 2.5.18: «Apps that contain ads must also include the ability for users to report any inappropriate or
 * age-inappropriate ads.» Checked 8 Dec 2026 with react-native-google-mobile-ads 17.2.0 (iOS Google Mobile Ads SDK 13.6.0):
 * the library sets nothing about AdChoices on banners (its `adChoicesPlacement` is only for native ads). Google's Ad Manager
 * help (answer 2695279, not an AdMob page) says the AdChoices icon of Google-demand ads opens «About this ad», which «contains
 * links to … methods for users to report illegal or policy-violating content»; no AdMob doc found says the same for every ad a
 * banner may show (third-party bidding), and it can't be checked without a signed iPhone. So the iPhone app adds its own link
 * under the banner (this task scopes it to iOS).
 */
export function reportAdMailto(email: string, subject: string, body: string): string {
  return email ? `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` : '';
}

export async function reportAd(locale: string, subject: string, body: string): Promise<void> {
  const mail = reportAdMailto(BRAND.contactEmail, subject, body);
  if (mail) {
    try {
      await Linking.openURL(mail);
      return;
    } catch {
      // No mail app: the support page instead.
    }
  }
  await openPage(LEGAL_URLS.support(locale));
}

/**
 * Adaptive banner. Renders nothing while anything bought removes ads (src/lib/access.ts: a tool, a running plan or reto, a
 * retired tier; overlapping grants all count) or when ads aren't ready. On iPhone, once an ad has loaded, a «Report this ad»
 * link sits under it, spaced apart so it isn't tapped instead of the ad.
 */
export function AdBanner() {
  const { t } = useTranslation();
  const c = useColors();
  const { noAds } = useAccess();
  const [ads, setAds] = useState(adsState());
  const [failedEpoch, setFailedEpoch] = useState<number | null>(null);
  const [loadedEpoch, setLoadedEpoch] = useState<number | null>(null);

  useEffect(() => onAdsChange(setAds), []);

  if (noAds || !ads.ready || failedEpoch === ads.epoch) return null;
  const sdk = loadAdsModule();
  const unitId = bannerUnitId();
  if (!sdk || !unitId) return null;
  const { BannerAd, BannerAdSize } = sdk;
  const showReport = Platform.OS === 'ios' && loadedEpoch === ads.epoch;
  return (
    <View style={{ alignItems: 'center', marginVertical: spacing.sm }}>
      <BannerAd
        // A new privacy choice → a new banner, so its request uses that choice.
        key={ads.epoch}
        unitId={unitId}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: ads.nonPersonalized }}
        onAdLoaded={() => setLoadedEpoch(ads.epoch)}
        onAdFailedToLoad={() => setFailedEpoch(ads.epoch)}
      />
      {showReport ? (
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={t('settings.reportAd')}
          hitSlop={{ top: 4, bottom: 8, left: 8, right: 8 }}
          onPress={() => void reportAd(currentLocale(), t('settings.reportAdSubject'), t('settings.reportAdBody'))}
          style={{ marginTop: spacing.md, minHeight: 44, justifyContent: 'center' }}
        >
          <Text style={{ color: c.textMuted, ...type.caption, textDecorationLine: 'underline' }}>{t('settings.reportAd')}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
