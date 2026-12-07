import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { adsState, bannerUnitId, loadAdsModule, onAdsChange } from '../lib/ads';
import { useAccess } from '../store/access';
import { spacing } from '../theme';

/**
 * Adaptive banner. Renders nothing while anything bought removes ads (src/lib/access.ts: a tool, a running plan or reto, a
 * retired tier; overlapping grants all count) or when ads aren't ready.
 */
export function AdBanner() {
  const { noAds } = useAccess();
  const [ads, setAds] = useState(adsState());
  const [failedEpoch, setFailedEpoch] = useState<number | null>(null);

  useEffect(() => onAdsChange(setAds), []);

  if (noAds || !ads.ready || failedEpoch === ads.epoch) return null;
  const sdk = loadAdsModule();
  const unitId = bannerUnitId();
  if (!sdk || !unitId) return null;
  const { BannerAd, BannerAdSize } = sdk;
  return (
    <View style={{ alignItems: 'center', marginVertical: spacing.sm }}>
      <BannerAd
        // A new privacy choice → a new banner, so its request uses that choice.
        key={ads.epoch}
        unitId={unitId}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: ads.nonPersonalized }}
        onAdFailedToLoad={() => setFailedEpoch(ads.epoch)}
      />
    </View>
  );
}
