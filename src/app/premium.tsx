import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Platform, View } from 'react-native';
import { Text } from '../components/typography';

import { NoCardNote } from '../components/NoCardNote';
import { PhotoPackCard } from '../components/PhotoPackCard';
import { TANDA3_OBJECTS } from '../components/approvedObjects';
import { Button, Card, ErrorNote, InfoNote, ListRow, PageHeader, Screen, Small, StatusPill } from '../components/ui';
import { PLAN_PHOTOS } from '../components/higgsfieldFotos';
import { FEATURES, LEGAL_URLS, REVENUECAT } from '../config';
import { currentLocale } from '../i18n';
import { accessLabelKey } from '../lib/accessLabel';
import { refreshAccessServices } from '../lib/accessServices';
import { refreshCredits } from '../lib/credits';
import { openPage } from '../lib/links';
import { syncPlans } from '../lib/planSyncRunner';
import { loadProducts, offeredTools, ownsSomething, purchase, purchasesAvailable, restore, type ProductMap, type ToolKey } from '../lib/purchases';
import { useApp, useTier } from '../store/app';
import { useAccess } from '../store/access';
import { radius, spacing, type, useColors } from '../theme';
import { ScreenImage } from '../components/ScreenImage';

const TOOL_PHOTOS: Record<ToolKey, (typeof PLAN_PHOTOS)[keyof typeof PLAN_PHOTOS]> = {
  macrosAvanzada: PLAN_PHOTOS.basic,
  rutinaAvanzada: PLAN_PHOTOS.plus,
  completa: PLAN_PHOTOS.plus,
};

/**
 * «Versión completa» (owner, 7 Dec 2026; audit §7): the tools bought once (Macros Avanzada and the Versión completa, both
 * Avanzadas; Rutina Avanzada is not offered until Marcos's programmes exist) and the AI photo packs, for anyone. A price only
 * ever comes from the store's catalogue (no reference prices here, in any build); on the web, in a version without purchases
 * or while the store doesn't answer, the card says so instead. «Planes» is kept for the services with a coach (/plans).
 * The retired tiers (Básico, Plus, Coach) are never offered; whoever has one keeps no ads and their photo credits.
 */
export default function PremiumScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const legacyTier = useTier();
  const access = useAccess();
  const entitlements = useApp((s) => s.toolEntitlements);
  const [showAll, setShowAll] = useState(false);
  const [products, setProducts] = useState<ProductMap>({});
  const [buying, setBuying] = useState<ToolKey | null>(null);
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

  const buy = async (tool: ToolKey) => {
    const product = products[tool];
    if (!purchasesAvailable() || !product) {
      Alert.alert(t('premium.unavailable'));
      return;
    }
    setBuying(tool);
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
      // The same button brings back the photo count and, with the linked account, the plans and retos (audit T6). Restoring
      // twice never adds credits nor services: the server keeps both per store transaction.
      refreshCredits(true);
      if (FEATURES.plansStore) void syncPlans().then(() => refreshAccessServices());
      Alert.alert(ownsSomething(restored) ? t('premium.restored') : t('premium.nothingToRestore'));
    } catch {
      Alert.alert(t('premium.purchaseError'));
    } finally {
      setRestoring(false);
    }
  };

  const ownsMacros = entitlements.includes(REVENUECAT.entitlements.macrosAvanzada);
  const ownsTraining = entitlements.includes(REVENUECAT.entitlements.rutinaAvanzada);
  const owned = (tool: ToolKey) => (tool === 'macrosAvanzada' ? ownsMacros : tool === 'rutinaAvanzada' ? ownsTraining : ownsMacros && ownsTraining);
  const includedNow = (tool: ToolKey) =>
    tool === 'macrosAvanzada' ? access.macrosAdvanced : tool === 'rutinaAvanzada' ? access.trainingAdvanced : access.macrosAdvanced && access.trainingAdvanced;
  // Whoever already has Macros Avanzada is not offered the Versión completa while Rutina Avanzada is not sold: it would make
  // them pay for Macros Avanzada twice (audit §7.6).
  const tools = offeredTools().filter((tool) => !(tool === 'completa' && ownsMacros && !ownsTraining));

  const web = Platform.OS === 'web';
  /** Where a tool stands here and now; never a price the store hasn't confirmed. */
  const status = (tool: ToolKey): { label: string; tone: 'sage' | 'neutral' } | null => {
    if (owned(tool)) return { label: t('premium.owned'), tone: 'sage' };
    if (includedNow(tool)) return { label: t('premium.included'), tone: 'sage' };
    if (products[tool]) return null;
    if (web) return { label: t('premium.status.web'), tone: 'neutral' };
    if (productsState === 'loading') return { label: t('premium.priceLoading'), tone: 'neutral' };
    if (productsState === 'unavailable') return { label: t('premium.status.unavailable'), tone: 'neutral' };
    return { label: t('premium.status.noPrice'), tone: 'neutral' };
  };

  return (
    <Screen>
      <View style={{ gap: spacing.sm }}>
        <PageHeader title={t('premium.title')} subtitle={t('premium.lead')} />
        <StatusPill tone="sage" icon="person-circle-outline" label={t('premium.current', { tier: t(accessLabelKey(access, legacyTier)) })} />
      </View>

      {tools.map((tool) => {
        const st = status(tool);
        const product = products[tool];
        const list = t(`premium.features.${tool}`, { returnObjects: true }) as string[];
        return (
          // As on board 5: the icon on the left; name with its status (or price) on the right, and the benefits under them.
          <Card key={tool} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md }}>
            <ScreenImage
              resizeMethod="resize"
              source={TOOL_PHOTOS[tool]}
              accessible={false}
              accessibilityElementsHidden
              importantForAccessibility="no"
              resizeMode="cover"
              style={{ width: 52, height: 52, borderRadius: radius.lg, backgroundColor: c.surfaceAlt }}
            />
            <View style={{ flex: 1, minWidth: 0, gap: spacing.sm }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, paddingTop: spacing.xs }}>
                <Text accessibilityRole="header" style={{ color: c.text, ...type.title }}>
                  {t(`premium.tools.${tool}`)}
                </Text>
                {product && !st && <Text style={{ color: c.text, ...type.subtitle }}>{product.priceString}</Text>}
                {st && <StatusPill tone={st.tone === 'sage' ? 'sage' : 'peach'} icon={st.tone === 'sage' ? 'checkmark-circle-outline' : undefined} label={st.label} />}
              </View>
              <View style={{ gap: spacing.sm }}>
                {(showAll ? list : list.slice(0, 2)).map((f) => (
                  <View key={f} style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' }}>
                    <Ionicons name="checkmark-circle" size={20} color={c.brand} accessibilityElementsHidden importantForAccessibility="no" />
                    <Text style={{ color: c.text, ...type.body, flex: 1 }}>{f}</Text>
                  </View>
                ))}
              </View>
              {product && !owned(tool) && (
                <Button
                  title={t('premium.buy', { price: product.priceString })}
                  loading={buying === tool}
                  disabled={buying !== null}
                  onPress={() => buy(tool)}
                />
              )}
              {/* L3-24: offeredTools() lists only published tools, so this sits only next to a product that can be bought. */}
              {product && !owned(tool) && <NoCardNote />}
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

      {legacyTier !== 'free' && <InfoNote icon="information-circle-outline" text={t('premium.legacyNote', { tier: t(`tiers.${legacyTier}`) })} />}

      {web ? (
        <InfoNote icon="information-circle-outline" text={t('premium.webNote')} />
      ) : productsState === 'unavailable' ? (
        <InfoNote icon="information-circle-outline" text={t('premium.unavailable')} />
      ) : productsState === 'error' ? (
        <ErrorNote text={t('premium.productsError')} onRetry={fetchProducts} retryLabel={t('common.retry')} />
      ) : productsState === 'ready' ? (
        <Small style={{ textAlign: 'center' }}>{`${t('premium.subtitle')} ${t('premium.separateNote')}`}</Small>
      ) : null}

      {/* AI photos are for anyone (audit §7.7): packs of 30 that never expire. */}
      {!web && <PhotoPackCard />}

      {!web && <Button title={t('premium.restore')} variant="ghost" icon="refresh" loading={restoring} onPress={doRestore} />}
      {!web && <Small style={{ textAlign: 'center' }}>{t('premium.restorePlansNote')}</Small>}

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
