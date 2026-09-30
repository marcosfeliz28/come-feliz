import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, ScrollView, Text, TextInput, View } from 'react-native';

import { Body, Button, Card, Field, Small, Title } from '../components/ui';
import { BRAND, LEGAL_URLS } from '../config';
import { currentLocale } from '../i18n';
import { ApiError, redeemCode } from '../lib/api';
import { formatDateFull } from '../lib/format';
import {
  loadProducts,
  PAID_TIERS,
  purchase,
  purchasesAvailable,
  restore,
  type PaidTier,
  type ProductMap,
} from '../lib/purchases';
import { tierRank } from '../lib/tiers';
import { useApp, useTier } from '../store/app';
import { font, radius, spacing, useColors } from '../theme';

export default function PremiumScreen() {
  const { t } = useTranslation();
  const c = useColors();
  const locale = currentLocale();
  const params = useLocalSearchParams<{ focus?: string }>();
  const tier = useTier();
  const purchasedTier = useApp((s) => s.purchasedTier);
  const setPurchasedTier = useApp((s) => s.setPurchasedTier);
  const setCoach = useApp((s) => s.setCoach);
  const deviceId = useApp((s) => s.deviceId);
  const [products, setProducts] = useState<ProductMap>({});
  const [buying, setBuying] = useState<PaidTier | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [code, setCode] = useState('');
  const [redeeming, setRedeeming] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);
  const scrollRef = useRef<ScrollView>(null);
  const codeRef = useRef<TextInput>(null);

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

  /** Real store price, or a placeholder: never a price the store hasn't confirmed. */
  const priceOf = (plan: PaidTier) =>
    products[plan]?.priceString ??
    (productsState === 'loading' ? t('premium.priceLoading') : t('premium.priceUnavailable'));

  useEffect(() => {
    if (params.focus === 'code') {
      const id = setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
        codeRef.current?.focus();
      }, 400);
      return () => clearTimeout(id);
    }
  }, [params.focus]);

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
        await setPurchasedTier(result.tier);
        Alert.alert(t('premium.thanks'));
      } else if (result.status === 'error') {
        Alert.alert(t('premium.purchaseError'), result.message);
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
      if (restored) await setPurchasedTier(restored);
      Alert.alert(restored && restored !== 'free' ? t('premium.restored') : t('premium.nothingToRestore'));
    } catch {
      Alert.alert(t('premium.purchaseError'));
    } finally {
      setRestoring(false);
    }
  };

  const redeem = async () => {
    const trimmed = code.trim();
    if (!trimmed) return;
    setRedeeming(true);
    setCodeError(null);
    try {
      const res = await redeemCode(trimmed, deviceId);
      await setCoach({ token: res.token, expiresAt: res.expiresAt, clientName: res.clientName });
      setCode('');
      Alert.alert(t('premium.codeSuccess', { date: formatDateFull(new Date(res.expiresAt), locale) }));
    } catch (e) {
      const known = [
        'invalid_code',
        'expired',
        'revoked',
        'device_limit',
        'too_many_attempts',
        'network',
        'not_configured',
      ];
      const key = e instanceof ApiError && known.includes(e.code) ? e.code : 'generic';
      setCodeError(t(`premium.codeErrors.${key}`));
    } finally {
      setRedeeming(false);
    }
  };

  const features = (plan: 'free' | PaidTier) =>
    (t(`premium.features.${plan}`, { returnObjects: true }) as string[]).map((f) =>
      f.replace('{{coach}}', BRAND.coachName),
    );

  return (
    <ScrollView
      ref={scrollRef}
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl * 2 }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={{ alignItems: 'center', gap: spacing.xs }}>
        <Title>{BRAND.appName}</Title>
        <Body muted>{t('premium.subtitle')}</Body>
        <Small>{t('premium.current', { tier: t(`tiers.${tier}`) })}</Small>
      </View>

      {PAID_TIERS.map((plan) => {
        const owned = tierRank(purchasedTier) >= tierRank(plan);
        const included = !owned && tierRank(tier) >= tierRank(plan);
        const highlight = plan === 'plus';
        return (
          <Card
            key={plan}
            style={{
              gap: spacing.md,
              borderWidth: highlight ? 2 : undefined,
              borderColor: highlight ? c.primary : c.border,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: c.text, fontSize: font.title, fontWeight: '800' }}>{t(`tiers.${plan}`)}</Text>
              <Text style={{ color: c.primary, fontSize: font.large, fontWeight: '800' }}>{priceOf(plan)}</Text>
            </View>
            <View style={{ gap: spacing.sm }}>
              {features(plan).map((f) => (
                <View key={f} style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' }}>
                  <Ionicons name="checkmark-circle" size={20} color={c.success} />
                  <Text style={{ color: c.text, fontSize: font.body, flex: 1 }}>{f}</Text>
                </View>
              ))}
            </View>
            {owned || included ? (
              <View
                style={{
                  backgroundColor: c.surfaceAlt,
                  borderRadius: radius.pill,
                  paddingVertical: spacing.sm,
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: c.success, fontWeight: '700' }}>
                  {owned ? t('premium.owned') : t('premium.included')}
                </Text>
              </View>
            ) : (
              <Button
                title={
                  products[plan] ? t('premium.buy', { price: products[plan].priceString }) : t('premium.buyUnavailable')
                }
                variant={highlight ? 'primary' : 'secondary'}
                loading={buying === plan || (productsState === 'loading' && !products[plan])}
                disabled={buying !== null || !products[plan]}
                onPress={() => buy(plan)}
              />
            )}
          </Card>
        );
      })}

      {productsState === 'error' && (
        <Card style={{ gap: spacing.sm, borderColor: c.danger }}>
          <Body>{t('premium.productsError')}</Body>
          <Button title={t('common.retry')} icon="refresh" variant="secondary" small onPress={fetchProducts} />
        </Card>
      )}
      {productsState === 'unavailable' && <Small style={{ textAlign: 'center' }}>{t('premium.unavailable')}</Small>}
      <Small style={{ textAlign: 'center' }}>{t('premium.separateNote')}</Small>
      <Button title={t('premium.restore')} variant="ghost" icon="refresh" loading={restoring} onPress={doRestore} />

      <Card style={{ gap: spacing.md }}>
        <Text style={{ color: c.text, fontSize: font.large, fontWeight: '700' }}>{t('premium.codeTitle')}</Text>
        <Body muted>{t('premium.codeBody', { coach: BRAND.coachName })}</Body>
        <Field
          ref={codeRef}
          value={code}
          onChangeText={(v) => {
            setCode(v.toUpperCase());
            setCodeError(null);
          }}
          placeholder={t('premium.codePlaceholder')}
          autoCapitalize="characters"
          autoCorrect={false}
          error={codeError}
          onSubmitEditing={redeem}
        />
        <Button
          title={t('premium.redeem')}
          icon="key-outline"
          onPress={redeem}
          loading={redeeming}
          disabled={!code.trim()}
        />
      </Card>

      <Small style={{ textAlign: 'center' }}>{t('premium.legal')}</Small>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.lg }}>
        <Button
          title={t('settings.terms')}
          variant="ghost"
          small
          onPress={() => WebBrowser.openBrowserAsync(LEGAL_URLS.terms(locale))}
        />
        <Button
          title={t('settings.privacy')}
          variant="ghost"
          small
          onPress={() => WebBrowser.openBrowserAsync(LEGAL_URLS.privacy(locale))}
        />
      </View>
    </ScrollView>
  );
}
