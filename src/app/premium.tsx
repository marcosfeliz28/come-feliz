import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Platform, View } from 'react-native';
import { Text } from '../components/typography';

import { PhotoPackCard } from '../components/PhotoPackCard';
import { TANDA3_OBJECTS } from '../components/approvedObjects';
import { Button, Card, ErrorNote, InfoNote, ListRow, PageHeader, Screen, Small, StatusPill } from '../components/ui';
import { PLAN_PHOTOS } from '../components/higgsfieldFotos';
import { BRAND, FEATURES, LEGAL_URLS } from '../config';
import { currentLocale } from '../i18n';
import { refreshCredits } from '../lib/credits';
import { openPage } from '../lib/links';
import { loadProducts, PAID_TIERS, purchase, purchasesAvailable, restore, type PaidTier, type ProductMap } from '../lib/purchases';
import { coachTimeActive, hasFeature, tierRank } from '../lib/tiers';
import { useApp, useTier } from '../store/app';
import { font, radius, spacing, useColors } from '../theme';
import { ScreenImage } from '../components/ScreenImage';

/**
 * Plans (redesign of 2 October 2026, PLA01–PLA03): Básico, Plus and Coach with what each brings and
 * whether it can be bought here and now. A price only ever comes from the store's catalogue; on the
 * web, in a version without purchases or while the store doesn't answer, the card says so instead.
 * Codes for Coach months have their own screen (src/app/redeem.tsx).
 */
export default function PremiumScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const tier = useTier();
  const purchasedTier = useApp((s) => s.purchasedTier);
  const [showAll, setShowAll] = useState(false);
  const [products, setProducts] = useState<ProductMap>({});
  const [buying, setBuying] = useState<PaidTier | null>(null);
  const [restoring, setRestoring] = useState(false);

  const [productsState, setProductsState] = useState<'loading' | 'ready' | 'error' | 'unavailable'>('loading');

  const showProducts = useCallback((request: Promise<ProductMap>) => {
    request
      .then((map) => {
        setProducts(map);
        setProductsState(!purchasesAvailable() ? 'unavailable' : Object.keys(map).length > 0 ? 'ready' : 'error');
      })
      .catch((e) => {
        console.warn('Products', e);
        setProductsState('error');
      });
  }, []);

  useEffect(() => {
    showProducts(loadProducts());
  }, [showProducts]);

  const fetchProducts = () => {
    setProductsState('loading');
    showProducts(loadProducts());
  };

  const buy = async (plan: PaidTier) => {
    const product = products[plan];
    if (!purchasesAvailable() || !product) {
      Alert.alert(t('premium.unavailable'));
      return;
    }
    setBuying(plan);
    try {
      const result = await purchase(product);
      if (result.status === 'success') {
        refreshCredits(true);
        Alert.alert(t('premium.thanks'));
      } else if (result.status === 'error') {
        // A lost connection does not prove nothing was charged: offer to check (restore) before buying again.
        Alert.alert(
          t('premium.purchaseError'),
          t(`premium.purchaseFailure.${result.reason}`),
          result.reason === 'network' ? [{ text: t('premium.checkAgain'), onPress: () => void doRestore() }, { text: t('common.done') }] : undefined,
        );
      }
    } finally {
      setBuying(null);
    }
  };

  const doRestore = async () => {
    if (!purchasesAvailable()) {
      Alert.alert(t('premium.unavailable'));
      return;
    }
    setRestoring(true);
    try {
      const restored = await restore();
      refreshCredits(true);
      const hasSomething = !!restored && (restored.tier !== 'free' || coachTimeActive(restored.coachUntil));
      Alert.alert(hasSomething ? t('premium.restored') : t('premium.nothingToRestore'));
    } catch {
      Alert.alert(t('premium.purchaseError'));
    } finally {
      setRestoring(false);
    }
  };

  const features = (plan: 'free' | PaidTier) =>
    (t(`premium.features.${plan}`, { returnObjects: true }) as string[]).map((f) =>
      f.replace('{{coach}}', BRAND.coachName),
    );

  const web = Platform.OS === 'web';
  /** Where a plan stands here and now; never a price the store hasn't confirmed. */
  const status = (plan: PaidTier): { label: string; tone: 'sage' | 'neutral' } | null => {
    if (tierRank(purchasedTier) >= tierRank(plan)) return { label: t('premium.owned'), tone: 'sage' };
    if (tierRank(tier) >= tierRank(plan)) return { label: t('premium.included'), tone: 'sage' };
    if (products[plan]) return null;
    if (web) return { label: t('premium.status.web'), tone: 'neutral' };
    if (productsState === 'loading') return { label: t('premium.priceLoading'), tone: 'neutral' };
    if (productsState === 'unavailable') return { label: t('premium.status.unavailable'), tone: 'neutral' };
    return { label: t('premium.status.noPrice'), tone: 'neutral' };
  };

  return (
    <Screen>
      <View style={{ gap: spacing.sm }}>
        <PageHeader title={t('premium.title')} subtitle={t('premium.lead')} />
        <StatusPill tone="sage" icon="person-circle-outline" label={t('premium.current', { tier: t(`tiers.${tier}`) })} />
      </View>

      {PAID_TIERS.map((plan) => {
        const st = status(plan);
        const product = products[plan];
        const list = features(plan);
        return (
          // As on board 5: the icon on the left; name with its status (or price) on the right, and the benefits under them.
          <Card key={plan} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md }}>
            <ScreenImage resizeMethod="resize"
              source={PLAN_PHOTOS[plan]}
              accessible={false}
              accessibilityElementsHidden
              importantForAccessibility="no"
              resizeMode="cover"
              style={{ width: 52, height: 52, borderRadius: radius.lg, backgroundColor: c.surfaceAlt }}
            />
            <View style={{ flex: 1, minWidth: 0, gap: spacing.sm }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, paddingTop: spacing.xs }}>
                <Text accessibilityRole="header" style={{ color: c.text, fontSize: font.title, fontWeight: '600' }}>
                  {t(`tiers.${plan}`)}
                </Text>
                {product && !st && <Text style={{ color: c.text, fontSize: font.large, fontWeight: '600' }}>{product.priceString}</Text>}
                {st && <StatusPill tone={st.tone === 'sage' ? 'sage' : 'peach'} icon={st.tone === 'sage' ? 'checkmark-circle-outline' : undefined} label={st.label} />}
              </View>
              <View style={{ gap: spacing.sm }}>
                {(showAll ? list : list.slice(0, 2)).map((f) => (
                  <View key={f} style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' }}>
                    <Ionicons name="checkmark-circle" size={20} color={c.brand} accessibilityElementsHidden importantForAccessibility="no" />
                    <Text style={{ color: c.text, fontSize: font.body, flex: 1 }}>{f}</Text>
                  </View>
                ))}
              </View>
              {product && !st && (
                <Button
                  title={t('premium.buy', { price: product.priceString })}
                  loading={buying === plan}
                  disabled={buying !== null}
                  onPress={() => buy(plan)}
                />
              )}
            </View>
          </Card>
        );
      })}

      <Button
        title={showAll ? t('premium.lessBenefits') : t('premium.allBenefits')}
        icon={showAll ? 'chevron-up' : undefined}
        onPress={() => setShowAll((v) => !v)}
        accessibilityLabel={showAll ? t('premium.lessBenefits') : t('premium.allBenefits')}
      />

      {web ? (
        <InfoNote icon="information-circle-outline" text={t('premium.webNote')} />
      ) : productsState === 'unavailable' ? (
        <InfoNote icon="information-circle-outline" text={t('premium.unavailable')} />
      ) : productsState === 'error' ? (
        <ErrorNote text={t('premium.productsError')} onRetry={fetchProducts} retryLabel={t('common.retry')} />
      ) : productsState === 'ready' ? (
        <Small style={{ textAlign: 'center' }}>{`${t('premium.subtitle')} ${t('premium.separateNote')}`}</Small>
      ) : null}

      {!web && <Button title={t('premium.restore')} variant="ghost" icon="refresh" loading={restoring} onPress={doRestore} />}

      {hasFeature(tier, 'aiPhoto') && <PhotoPackCard />}

      {FEATURES.codeRedemption && (
        <Card style={{ paddingVertical: spacing.xs }}>
          <ListRow
            icon="pricetag-outline"
            image={TANDA3_OBJECTS.inv54.row}
            title={t('coach.haveCode')}
            subtitle={t('premium.codeRow')}
            chevron
            onPress={() => router.push('/redeem')}
          />
        </Card>
      )}

      <Small style={{ textAlign: 'center' }}>{t('premium.legal')}</Small>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: spacing.lg }}>
        <Button title={t('settings.terms')} variant="ghost" small onPress={() => openPage(LEGAL_URLS.terms(locale))} />
        <Button title={t('settings.privacy')} variant="ghost" small onPress={() => openPage(LEGAL_URLS.privacy(locale))} />
      </View>
    </Screen>
  );
}
