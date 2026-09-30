import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { adsReady, bannerUnitId, loadAdsModule, onAdsReady } from '../lib/ads';
import { hasFeature } from '../lib/tiers';
import { useTier } from '../store/app';
import { spacing } from '../theme';

/** Adaptive banner for the free plan. Renders nothing for paying users or when ads aren't ready. */
export function AdBanner() {
  const tier = useTier();
  const [ready, setReady] = useState(adsReady());
  const [failed, setFailed] = useState(false);

  useEffect(() => onAdsReady(setReady), []);

  if (hasFeature(tier, 'noAds') || !ready || failed) return null;
  const ads = loadAdsModule();
  const unitId = bannerUnitId();
  if (!ads || !unitId) return null;
  const { BannerAd, BannerAdSize } = ads;
  return (
    <View style={{ alignItems: 'center', marginVertical: spacing.sm }}>
      <BannerAd unitId={unitId} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} onAdFailedToLoad={() => setFailed(true)} />
    </View>
  );
}
